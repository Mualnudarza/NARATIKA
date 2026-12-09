import hashlib
import json
import secrets
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.hygiene import evaluate_hygiene

router = APIRouter(prefix="/api/v1/survey", tags=["survey"])


class DimensionAnswerInput(BaseModel):
    dimension_code: Literal["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"]
    stance: Literal["ya_worth_it", "gak_sih", "netral"]
    reason_text: str
    screen_duration_seconds: int = Field(default=0, ge=0)

    @field_validator("reason_text")
    @classmethod
    def check_length_20_to_600(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 20:
            raise ValueError("Alasan minimal 20 karakter.")
        if len(cleaned) > 600:
            raise ValueError("Alasan maksimal 600 karakter.")
        return cleaned


class SurveySubmitRequest(BaseModel):
    domicile_choice: Literal["in_region", "outside_region"]
    subdistrict_name: str | None = Field(default=None, max_length=100)
    status_segment: Literal[
        "siswa_sma_smk",
        "gap_year",
        "mahasiswa_aktif",
        "alumni_muda",
        "orang_tua_wali",
        "pekerja_masyarakat",
        "lainnya",
    ]
    funding_scheme: Literal[
        "biaya_mandiri_ortu",
        "beasiswa_penuh",
        "beasiswa_parsial_kerja",
        "tidak_berencana_kuliah",
        "lainnya",
    ]
    mobility_preference: Literal[
        "tetap_di_daerah",
        "komuter",
        "merantau_kota_sekitar",
        "hybrid_fleksibel",
        "tidak_berencana_kuliah",
        "lainnya",
    ]
    info_channel: Literal[
        "media_sosial",
        "keluarga_teman_alumni",
        "guru_bk_sekolah",
        "web_google",
        "tidak_pernah",
        "lainnya",
    ]
    other_details: dict[str, str] = Field(default_factory=dict)
    attention_check: str
    duration_seconds: int = Field(ge=0)
    answers: list[DimensionAnswerInput] = Field(min_length=8, max_length=8)


@router.get("/{campaign_slug}")
def get_survey_campaign(campaign_slug: str, db: Session = Depends(get_db)):
    region = db.execute(
        text(
            """
            SELECT id, code, name, campaign_slug, badge_label, welcome_title, form_config, province
            FROM regions
            WHERE campaign_slug = :slug AND is_survey_active = TRUE AND deleted_at IS NULL
            """
        ),
        {"slug": campaign_slug},
    ).mappings().first()

    if not region:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Kampanye survei wilayah tidak ditemukan atau sedang non-aktif.",
        )

    return {
        "region_id": str(region["id"]),
        "code": region["code"],
        "name": region["name"],
        "campaign_slug": region["campaign_slug"],
        "badge_label": region["badge_label"],
        "welcome_title": region["welcome_title"],
        "form_config": region["form_config"],
        "province": region["province"],
    }


@router.post("/{campaign_slug}/submit", status_code=status.HTTP_201_CREATED)
def submit_survey(
    campaign_slug: str,
    payload: SurveySubmitRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    region = db.execute(
        text(
            "SELECT id, code, name FROM regions WHERE campaign_slug = :slug AND is_survey_active = TRUE AND deleted_at IS NULL"
        ),
        {"slug": campaign_slug},
    ).mappings().first()

    if not region:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Kampanye survei wilayah tidak ditemukan atau non-aktif.",
        )

    dims = {a.dimension_code for a in payload.answers}
    if dims != {"D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"}:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Seluruh 8 dimensi (D1-D8) wajib diisi lengkap.",
        )

    domicile_verified = payload.domicile_choice == "in_region"
    attention_passed = payload.attention_check == "opsi_3"
    reason_texts = [a.reason_text for a in payload.answers]

    is_valid, rejection_reason, gibberish_flags = evaluate_hygiene(
        is_completed=True,
        domicile_verified=domicile_verified,
        attention_check_passed=attention_passed,
        duration_seconds=payload.duration_seconds,
        reason_texts=reason_texts,
    )

    seq = db.execute(
        text("SELECT COUNT(*) FROM respondents WHERE region_id = :rid"),
        {"rid": str(region["id"])},
    ).scalar_one() + 1
    respondent_code = f"{region['code']}-{seq:04d}-{secrets.token_hex(2).upper()}"

    client_ip = request.client.host if request.client else "unknown"
    ip_hash = hashlib.sha256(client_ip.encode("utf-8")).hexdigest()
    ua = request.headers.get("user-agent", "")[:255]

    inserted = db.execute(
        text(
            """
            INSERT INTO respondents (
                region_id, respondent_code, status_segment, funding_scheme,
                mobility_preference, info_channel, other_details, subdistrict_name, domicile_verified,
                attention_check_passed, duration_seconds, is_completed,
                is_valid_hygiene, hygiene_rejection_reason, ip_hash, device_meta,
                started_at, submitted_at
            ) VALUES (
                :rid, :code, :seg, :fund,
                :mob, :chan, :other, :sub, :dom,
                :att, :dur, TRUE,
                :valid, :reason, :ip, :meta,
                NOW() - (:dur * INTERVAL '1 second'), NOW()
            )
            RETURNING id
            """
        ),
        {
            "rid": str(region["id"]),
            "code": respondent_code,
            "seg": payload.status_segment,
            "fund": payload.funding_scheme,
            "mob": payload.mobility_preference,
            "chan": payload.info_channel,
            "other": json.dumps(payload.other_details),
            "sub": payload.subdistrict_name.strip() if (domicile_verified and payload.subdistrict_name) else None,
            "dom": domicile_verified,
            "att": attention_passed,
            "dur": payload.duration_seconds,
            "valid": is_valid,
            "reason": rejection_reason,
            "ip": ip_hash,
            "meta": json.dumps({"user_agent": ua}),
        },
    ).scalar_one()

    for ans, gib_flag in zip(payload.answers, gibberish_flags):
        db.execute(
            text(
                """
                INSERT INTO survey_responses (
                    respondent_id, dimension_code, stance, reason_text,
                    screen_duration_seconds, is_gibberish_flagged
                ) VALUES (
                    :resp_id, :dim, :stance, :reason, :sdur, :gib
                )
                """
            ),
            {
                "resp_id": str(inserted),
                "dim": ans.dimension_code,
                "stance": "netral" if ans.dimension_code == "D8" else ans.stance,
                "reason": ans.reason_text,
                "sdur": ans.screen_duration_seconds,
                "gib": gib_flag,
            },
        )

    db.commit()

    return {
        "respondent_code": respondent_code,
        "is_valid_hygiene": is_valid,
        "hygiene_rejection_reason": rejection_reason,
    }
