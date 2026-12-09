import csv
import io

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings
from app.db.database import get_db
from app.services.auth import require_roles
from app.services.demo_seeder import clean_survey_data, seed_demo_respondents
from app.services.llm_coder import CODEBOOK_VERSION, PROMPT_VERSION

router = APIRouter(prefix="/api/v1/admin/hygiene", tags=["admin-hygiene"])


class HygieneOverrideRequest(BaseModel):
    is_valid_hygiene: bool
    hygiene_rejection_reason: str | None = None


@router.get("/summary", dependencies=[Depends(require_roles("researcher_admin"))])
def hygiene_summary(db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT r.id, r.code, r.name, r.campaign_slug, r.target_min_valid, r.target_max_valid,
                   r.is_survey_active,
                   COUNT(resp.id) AS total_count,
                   COUNT(resp.id) FILTER (WHERE resp.is_valid_hygiene = TRUE) AS valid_count,
                   COUNT(resp.id) FILTER (WHERE resp.is_valid_hygiene = FALSE) AS flagged_count,
                   COUNT(resp.id) FILTER (
                       WHERE resp.is_valid_hygiene = TRUE
                         AND (
                             SELECT COUNT(*)
                             FROM survey_responses sr
                             JOIN llm_codings lc
                               ON lc.survey_response_id = sr.id
                              AND lc.codebook_version = :cb_ver
                              AND lc.prompt_version = :pr_ver
                             WHERE sr.respondent_id = resp.id
                         ) >= 8
                   ) AS translated_count
            FROM regions r
            LEFT JOIN respondents resp ON resp.region_id = r.id
            WHERE r.deleted_at IS NULL
            GROUP BY r.id
            ORDER BY r.code
            """
        ),
        {"cb_ver": CODEBOOK_VERSION, "pr_ver": PROMPT_VERSION},
    ).mappings().all()

    regions_data = [
        {
            "region_id": str(row["id"]),
            "code": row["code"],
            "name": row["name"],
            "campaign_slug": row["campaign_slug"],
            "target_min_valid": row["target_min_valid"],
            "target_max_valid": row["target_max_valid"],
            "is_survey_active": row["is_survey_active"],
            "total_count": row["total_count"],
            "valid_count": row["valid_count"],
            "flagged_count": row["flagged_count"],
            "translated_count": row["translated_count"],
        }
        for row in rows
    ]

    return {
        "demo_seeder_enabled": settings.enable_demo_seeder,
        "kpi": {
            "total_forms": len(regions_data),
            "total_respondents": sum(r["total_count"] for r in regions_data),
            "valid_respondents": sum(r["valid_count"] for r in regions_data),
            "invalid_respondents": sum(r["flagged_count"] for r in regions_data),
            "translated_respondents": sum(r["translated_count"] for r in regions_data),
        },
        "regions": regions_data,
    }


@router.post("/seed-demo", dependencies=[Depends(require_roles("researcher_admin"))])
def run_demo_seeder(db: Session = Depends(get_db)):
    if not settings.enable_demo_seeder:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seeder simulasi dinonaktifkan di lingkungan production.",
        )
    return seed_demo_respondents(db)


@router.post("/clean-demo", dependencies=[Depends(require_roles("researcher_admin"))])
def run_clean_survey_data(db: Session = Depends(get_db)):
    if not settings.enable_demo_seeder:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Pembersihan data kuesioner dinonaktifkan di lingkungan production.",
        )
    return clean_survey_data(db)


@router.get("/respondents", dependencies=[Depends(require_roles("researcher_admin"))])
def list_respondents(
    region_id: str | None = Query(default=None),
    filter_status: str = Query(default="all", pattern="^(valid|flagged|all)$"),
    db: Session = Depends(get_db),
):
    conditions = ["1=1"]
    params: dict = {"cb_ver": CODEBOOK_VERSION, "pr_ver": PROMPT_VERSION}

    if region_id and region_id != "all":
        conditions.append("resp.region_id = :rid")
        params["rid"] = region_id

    if filter_status == "valid":
        conditions.append("resp.is_valid_hygiene = TRUE")
    elif filter_status == "flagged":
        conditions.append("resp.is_valid_hygiene = FALSE")

    where_sql = " AND ".join(conditions)
    rows = db.execute(
        text(
            f"""
            SELECT resp.id, resp.respondent_code, resp.status_segment, resp.funding_scheme,
                   resp.mobility_preference, resp.info_channel, resp.duration_seconds,
                   resp.attention_check_passed, resp.domicile_verified,
                   resp.is_valid_hygiene, resp.hygiene_rejection_reason, resp.submitted_at,
                   reg.code AS region_code, reg.name AS region_name,
                   (
                       SELECT COUNT(*)
                       FROM survey_responses sr
                       JOIN llm_codings lc
                         ON lc.survey_response_id = sr.id
                        AND lc.codebook_version = :cb_ver
                        AND lc.prompt_version = :pr_ver
                       WHERE sr.respondent_id = resp.id
                   ) AS coded_items_count,
                   (
                       SELECT COUNT(*)
                       FROM survey_responses sr
                       JOIN llm_codings lc
                         ON lc.survey_response_id = sr.id
                        AND lc.codebook_version = :cb_ver
                        AND lc.prompt_version = :pr_ver
                       WHERE sr.respondent_id = resp.id
                         AND lc.status = 'NEEDS_MANUAL_REVIEW'
                   ) AS manual_review_count
            FROM respondents resp
            JOIN regions reg ON reg.id = resp.region_id
            WHERE {where_sql}
            ORDER BY resp.created_at DESC
            LIMIT 100
            """
        ),
        params,
    ).mappings().all()

    return [
        {
            "id": str(r["id"]),
            "respondent_code": r["respondent_code"],
            "region_code": r["region_code"],
            "region_name": r["region_name"],
            "status_segment": r["status_segment"],
            "funding_scheme": r["funding_scheme"],
            "mobility_preference": r["mobility_preference"],
            "info_channel": r["info_channel"],
            "duration_seconds": r["duration_seconds"],
            "attention_check_passed": r["attention_check_passed"],
            "domicile_verified": r["domicile_verified"],
            "is_valid_hygiene": r["is_valid_hygiene"],
            "hygiene_rejection_reason": r["hygiene_rejection_reason"],
            "submitted_at": r["submitted_at"].isoformat() if r["submitted_at"] else None,
            "coded_items_count": r["coded_items_count"],
            "manual_review_count": r["manual_review_count"],
            "translation_status": (
                "BELUM"
                if r["coded_items_count"] == 0
                else ("PERLU_TINJAUAN" if r["manual_review_count"] > 0 else ("SELESAI" if r["coded_items_count"] >= 8 else "SEBAGIAN"))
            ),
        }
        for r in rows
    ]


@router.get(
    "/respondents/{respondent_id}",
    dependencies=[Depends(require_roles("researcher_admin"))],
)
def get_respondent_detail(respondent_id: str, db: Session = Depends(get_db)):
    resp = db.execute(
        text(
            """
            SELECT resp.*, reg.code AS region_code, reg.name AS region_name
            FROM respondents resp
            JOIN regions reg ON reg.id = resp.region_id
            WHERE resp.id = :id
            """
        ),
        {"id": respondent_id},
    ).mappings().first()

    if not resp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Responden tidak ditemukan."
        )

    answers = db.execute(
        text(
            """
            SELECT dimension_code, stance, reason_text, char_count,
                   screen_duration_seconds, is_gibberish_flagged
            FROM survey_responses
            WHERE respondent_id = :id
            ORDER BY dimension_code
            """
        ),
        {"id": respondent_id},
    ).mappings().all()

    return {
        "id": str(resp["id"]),
        "respondent_code": resp["respondent_code"],
        "region_code": resp["region_code"],
        "region_name": resp["region_name"],
        "status_segment": resp["status_segment"],
        "funding_scheme": resp["funding_scheme"],
        "mobility_preference": resp["mobility_preference"],
        "info_channel": resp["info_channel"],
        "other_details": resp["other_details"],
        "subdistrict_name": resp["subdistrict_name"],
        "domicile_verified": resp["domicile_verified"],
        "attention_check_passed": resp["attention_check_passed"],
        "duration_seconds": resp["duration_seconds"],
        "is_valid_hygiene": resp["is_valid_hygiene"],
        "hygiene_rejection_reason": resp["hygiene_rejection_reason"],
        "submitted_at": resp["submitted_at"].isoformat() if resp["submitted_at"] else None,
        "answers": [dict(a) for a in answers],
    }


@router.patch(
    "/respondents/{respondent_id}",
    dependencies=[Depends(require_roles("researcher_admin"))],
)
def override_hygiene(
    respondent_id: str, payload: HygieneOverrideRequest, db: Session = Depends(get_db)
):
    reason = None if payload.is_valid_hygiene else (payload.hygiene_rejection_reason or "MANUAL_EXCLUSION")
    updated = db.execute(
        text(
            """
            UPDATE respondents
            SET is_valid_hygiene = :valid,
                hygiene_rejection_reason = :reason
            WHERE id = :id
            RETURNING id
            """
        ),
        {"id": respondent_id, "valid": payload.is_valid_hygiene, "reason": reason},
    ).first()

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Responden tidak ditemukan."
        )
    db.commit()
    return {"id": respondent_id, "is_valid_hygiene": payload.is_valid_hygiene, "reason": reason}


@router.get("/export", dependencies=[Depends(require_roles("researcher_admin"))])
def export_clean_corpus_csv(
    region_id: str | None = Query(default=None), db: Session = Depends(get_db)
):
    conditions = ["resp.is_valid_hygiene = TRUE"]
    params: dict = {"cb_ver": CODEBOOK_VERSION, "pr_ver": PROMPT_VERSION}
    if region_id and region_id != "all":
        conditions.append("resp.region_id = :rid")
        params["rid"] = region_id

    where_sql = " AND ".join(conditions)
    rows = db.execute(
        text(
            f"""
            SELECT resp.respondent_code, reg.code AS region_code, resp.status_segment,
                   resp.funding_scheme, resp.mobility_preference, resp.info_channel,
                   resp.duration_seconds, sr.dimension_code, sr.stance, sr.reason_text
            FROM survey_responses sr
            JOIN respondents resp ON resp.id = sr.respondent_id
            JOIN regions reg ON reg.id = resp.region_id
            WHERE {where_sql}
            ORDER BY resp.created_at, sr.dimension_code
            """
        ),
        params,
    ).mappings().all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "respondent_code",
            "region",
            "status_segment",
            "funding_scheme",
            "mobility_preference",
            "info_channel",
            "duration_seconds",
            "dimension_code",
            "stance",
            "reason_text",
        ]
    )
    for r in rows:
        writer.writerow(
            [
                r["respondent_code"],
                r["region_code"],
                r["status_segment"],
                r["funding_scheme"],
                r["mobility_preference"],
                r["info_channel"],
                r["duration_seconds"],
                r["dimension_code"],
                r["stance"],
                r["reason_text"],
            ]
        )

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=korpus-bersih-fase1.csv"},
    )
