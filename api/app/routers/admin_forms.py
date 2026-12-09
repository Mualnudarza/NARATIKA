import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.default_form_config import build_default_form_config
from app.services.auth import require_roles

router = APIRouter(prefix="/api/v1/admin/regions", tags=["admin-forms"])


class RegionCreateRequest(BaseModel):
    code: str = Field(min_length=2, max_length=20)
    name: str = Field(min_length=2, max_length=100)
    campaign_slug: str = Field(min_length=2, max_length=50, pattern="^[a-z0-9-]+$")
    province: str = Field(default="Jawa Timur", max_length=80)
    target_min_valid: int = Field(default=100, ge=100)
    target_max_valid: int = Field(default=150, ge=100)
    badge_label: str | None = None
    welcome_title: str | None = None


class RegionUpdateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    province: str = Field(default="Jawa Timur", max_length=80)
    target_min_valid: int = Field(default=100, ge=100)
    target_max_valid: int = Field(default=150, ge=100)
    is_survey_active: bool = True
    badge_label: str = Field(max_length=160)
    welcome_title: str = Field(max_length=255)
    form_config: dict[str, Any]


@router.get("", dependencies=[Depends(require_roles("researcher_admin"))])
def list_regions(db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT r.id, r.code, r.name, r.campaign_slug, r.province,
                   r.target_min_valid, r.target_max_valid, r.is_survey_active,
                   r.badge_label, r.welcome_title, r.form_config, r.baseline_locked, r.deleted_at,
                   COUNT(resp.id) AS total_count,
                   COUNT(resp.id) FILTER (WHERE resp.is_valid_hygiene = TRUE) AS valid_count
            FROM regions r
            LEFT JOIN respondents resp ON resp.region_id = r.id
            GROUP BY r.id
            ORDER BY (r.deleted_at IS NOT NULL), r.code
            """
        )
    ).mappings().all()

    return [
        {
            "id": str(row["id"]),
            "code": row["code"],
            "name": row["name"],
            "campaign_slug": row["campaign_slug"],
            "province": row["province"],
            "target_min_valid": row["target_min_valid"],
            "target_max_valid": row["target_max_valid"],
            "is_survey_active": row["is_survey_active"],
            "badge_label": row["badge_label"],
            "welcome_title": row["welcome_title"],
            "form_config": row["form_config"],
            "baseline_locked": row["baseline_locked"],
            "deleted_at": row["deleted_at"].isoformat() if row["deleted_at"] else None,
            "total_count": row["total_count"],
            "valid_count": row["valid_count"],
        }
        for row in rows
    ]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("researcher_admin"))],
)
def create_region(payload: RegionCreateRequest, db: Session = Depends(get_db)):
    code = payload.code.strip().upper()
    slug = payload.campaign_slug.strip().lower()

    exists = db.execute(
        text("SELECT 1 FROM regions WHERE code = :code OR campaign_slug = :slug"),
        {"code": code, "slug": slug},
    ).first()
    if exists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kode wilayah atau campaign_slug sudah digunakan.",
        )

    badge = (
        payload.badge_label
        or f"RISET PASAR PENDIDIKAN TINGGI JAWA TIMUR · {payload.name.upper()}"
    )
    welcome = (
        payload.welcome_title
        or f"Memahami Persepsi Masyarakat terhadap Nilai Pendidikan Tinggi Swasta di {payload.name}"
    )
    cfg = build_default_form_config(payload.name, badge, welcome)

    new_id = db.execute(
        text(
            """
            INSERT INTO regions (
                code, name, campaign_slug, badge_label, welcome_title,
                form_config, province, target_min_valid, target_max_valid, is_survey_active
            ) VALUES (
                :code, :name, :slug, :badge, :welcome,
                CAST(:cfg AS jsonb), :prov, :tmin, :tmax, TRUE
            )
            RETURNING id
            """
        ),
        {
            "code": code,
            "name": payload.name.strip(),
            "slug": slug,
            "badge": badge,
            "welcome": welcome,
            "cfg": json.dumps(cfg),
            "prov": payload.province.strip(),
            "tmin": payload.target_min_valid,
            "tmax": payload.target_max_valid,
        },
    ).scalar_one()
    db.commit()

    return {"id": str(new_id), "code": code, "campaign_slug": slug}


@router.put("/{region_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def update_region(
    region_id: str, payload: RegionUpdateRequest, db: Session = Depends(get_db)
):
    updated = db.execute(
        text(
            """
            UPDATE regions
            SET name = :name,
                province = :prov,
                target_min_valid = :tmin,
                target_max_valid = :tmax,
                is_survey_active = :active,
                badge_label = :badge,
                welcome_title = :welcome,
                form_config = CAST(:cfg AS jsonb)
            WHERE id = :rid
            RETURNING id
            """
        ),
        {
            "rid": region_id,
            "name": payload.name.strip(),
            "prov": payload.province.strip(),
            "tmin": payload.target_min_valid,
            "tmax": payload.target_max_valid,
            "active": payload.is_survey_active,
            "badge": payload.badge_label.strip(),
            "welcome": payload.welcome_title.strip(),
            "cfg": json.dumps(payload.form_config),
        },
    ).first()

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Wilayah tidak ditemukan."
        )

    db.commit()
    return {"status": "updated", "id": region_id}


@router.delete("/{region_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def delete_region(region_id: str, db: Session = Depends(get_db)):
    """Soft delete kampanye daerah: menonaktifkan akses publik tanpa menghapus konfigurasi & data responden."""
    archived = db.execute(
        text(
            """
            UPDATE regions
            SET deleted_at = NOW(),
                is_survey_active = FALSE
            WHERE id = :rid AND deleted_at IS NULL
            RETURNING id
            """
        ),
        {"rid": region_id},
    ).first()
    if not archived:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wilayah tidak ditemukan atau sudah diarsipkan.",
        )
    db.commit()
    return {"status": "archived", "id": region_id}


@router.post("/{region_id}/restore", dependencies=[Depends(require_roles("researcher_admin"))])
def restore_region(region_id: str, db: Session = Depends(get_db)):
    """Memulihkan kampanye daerah beserta konfigurasi form dan data respondennya."""
    restored = db.execute(
        text(
            """
            UPDATE regions
            SET deleted_at = NULL
            WHERE id = :rid AND deleted_at IS NOT NULL
            RETURNING id
            """
        ),
        {"rid": region_id},
    ).first()
    if not restored:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wilayah tidak ditemukan di arsip.",
        )
    db.commit()
    return {"status": "restored", "id": region_id}
