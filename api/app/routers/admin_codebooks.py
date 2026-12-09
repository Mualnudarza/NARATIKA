import json
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.default_codebook import DEFAULT_CODEBOOK_CODES
from app.services.auth import require_roles

router = APIRouter(prefix="/api/v1/admin/codebooks", tags=["admin-codebooks"])


class CodeItem(BaseModel):
    code_id: str = Field(..., min_length=2, max_length=32)
    dimension: str = Field(..., min_length=1, max_length=16)
    origin: Literal["deductive", "inductive"] = "deductive"
    label: str = Field(..., min_length=2, max_length=200)
    definition: str = ""
    inclusion_criteria: str = ""
    example_quote: str = ""


class CodebookCreateRequest(BaseModel):
    version: str = Field(..., min_length=2, max_length=40)
    title: str = Field(..., min_length=3, max_length=120)
    description: str = ""
    clone_from_id: str | None = None
    is_active: bool = False


class CodebookUpdateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=120)
    description: str = ""
    codes: list[CodeItem]


def _serialize(row) -> dict:
    return {
        "id": str(row["id"]),
        "version": row["version"],
        "title": row["title"],
        "description": row["description"],
        "codes": row["codes"] or [],
        "is_active": row["is_active"],
        "is_frozen": row["is_frozen"],
        "frozen_at": row["frozen_at"].isoformat() if row["frozen_at"] else None,
        "created_at": row["created_at"].isoformat() if row["created_at"] else None,
        "updated_at": row["updated_at"].isoformat() if row["updated_at"] else None,
    }


@router.get("", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def list_codebooks(db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT id, version, title, description, codes, is_active, is_frozen,
                   frozen_at, created_at, updated_at
            FROM codebooks
            ORDER BY is_active DESC, created_at DESC
            """
        )
    ).mappings().all()
    return [_serialize(r) for r in rows]


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles("researcher_admin"))])
def create_codebook(payload: CodebookCreateRequest, db: Session = Depends(get_db)):
    seed_codes = DEFAULT_CODEBOOK_CODES
    if payload.clone_from_id:
        src = db.execute(
            text("SELECT codes FROM codebooks WHERE id = :cid"),
            {"cid": payload.clone_from_id},
        ).mappings().first()
        if src and src["codes"]:
            seed_codes = src["codes"]

    try:
        if payload.is_active:
            db.execute(text("UPDATE codebooks SET is_active = FALSE"))

        row = db.execute(
            text(
                """
                INSERT INTO codebooks (version, title, description, codes, is_active, is_frozen)
                VALUES (:ver, :title, :desc, CAST(:codes AS jsonb), :active, FALSE)
                RETURNING id, version, title, description, codes, is_active, is_frozen,
                          frozen_at, created_at, updated_at
                """
            ),
            {
                "ver": payload.version.strip(),
                "title": payload.title.strip(),
                "desc": payload.description.strip(),
                "codes": json.dumps(seed_codes, ensure_ascii=False),
                "active": payload.is_active,
            },
        ).mappings().first()
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Versi codebook '{payload.version.strip()}' sudah ada.",
        )
    return _serialize(row)


@router.put("/{codebook_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def update_codebook(codebook_id: str, payload: CodebookUpdateRequest, db: Session = Depends(get_db)):
    existing = db.execute(
        text("SELECT id, is_frozen FROM codebooks WHERE id = :cid"),
        {"cid": codebook_id},
    ).mappings().first()
    if not existing:
        raise HTTPException(status_code=404, detail="Codebook tidak ditemukan.")
    if existing["is_frozen"]:
        raise HTTPException(
            status_code=400,
            detail="Codebook ini sudah dibekukan (frozen). Buat versi baru untuk menyunting kode.",
        )

    row = db.execute(
        text(
            """
            UPDATE codebooks
            SET title = :title,
                description = :desc,
                codes = CAST(:codes AS jsonb),
                updated_at = NOW()
            WHERE id = :cid
            RETURNING id, version, title, description, codes, is_active, is_frozen,
                      frozen_at, created_at, updated_at
            """
        ),
        {
            "cid": codebook_id,
            "title": payload.title.strip(),
            "desc": payload.description.strip(),
            "codes": json.dumps([c.model_dump() for c in payload.codes], ensure_ascii=False),
        },
    ).mappings().first()
    db.commit()
    return _serialize(row)


@router.post("/{codebook_id}/activate", dependencies=[Depends(require_roles("researcher_admin"))])
def activate_codebook(codebook_id: str, db: Session = Depends(get_db)):
    existing = db.execute(
        text("SELECT id FROM codebooks WHERE id = :cid"),
        {"cid": codebook_id},
    ).mappings().first()
    if not existing:
        raise HTTPException(status_code=404, detail="Codebook tidak ditemukan.")

    db.execute(text("UPDATE codebooks SET is_active = FALSE"))
    row = db.execute(
        text(
            """
            UPDATE codebooks
            SET is_active = TRUE, updated_at = NOW()
            WHERE id = :cid
            RETURNING id, version, title, description, codes, is_active, is_frozen,
                      frozen_at, created_at, updated_at
            """
        ),
        {"cid": codebook_id},
    ).mappings().first()
    db.commit()
    return _serialize(row)


@router.post("/{codebook_id}/freeze", dependencies=[Depends(require_roles("researcher_admin"))])
def freeze_codebook(codebook_id: str, db: Session = Depends(get_db)):
    row = db.execute(
        text(
            """
            UPDATE codebooks
            SET is_frozen = TRUE,
                frozen_at = COALESCE(frozen_at, NOW()),
                updated_at = NOW()
            WHERE id = :cid
            RETURNING id, version, title, description, codes, is_active, is_frozen,
                      frozen_at, created_at, updated_at
            """
        ),
        {"cid": codebook_id},
    ).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Codebook tidak ditemukan.")
    db.commit()
    return _serialize(row)
