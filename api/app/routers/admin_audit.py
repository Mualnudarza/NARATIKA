from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.auth import require_roles
from app.services.hitl_audit import create_audit_batch, unlock_audit_batch
from app.services.llm_coder import CODEBOOK_SUBCODES, SENTIMENT_POLARITIES, get_active_codebook

router = APIRouter(prefix="/api/v1/admin/audit", tags=["admin-audit"])


class CreateBatchRequest(BaseModel):
    region_id: str
    sample_ratio: float = Field(default=0.25, ge=0.20, le=0.30)
    random_seed: int = Field(default=20261206, ge=1)


class SubmitBlindAuditRequest(BaseModel):
    human_sub_code: str
    human_sentiment_polarity: str
    quote_integrity_valid: bool = True
    auditor_notes: str = ""


@router.get("/codebook", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def get_codebook_options(db: Session = Depends(get_db)):
    cb = get_active_codebook(db)
    return {
        "version": cb["version"],
        "title": cb["title"],
        "sub_codes": cb["sub_codes"],
        "code_definitions": cb["codes"],
        "sentiment_polarities": SENTIMENT_POLARITIES,
    }


@router.get("/batches", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def list_batches(region_id: str | None = Query(default=None), db: Session = Depends(get_db)):
    cond = "WHERE 1=1"
    params: dict = {}
    if region_id and region_id != "all":
        cond += " AND b.region_id = :rid"
        params["rid"] = region_id

    rows = db.execute(
        text(
            f"""
            SELECT b.id, b.region_id, r.code AS region_code, r.name AS region_name,
                   b.codebook_version, b.sample_ratio, b.random_seed,
                   b.total_items, b.sampled_items, b.is_unlocked, b.unlocked_at,
                   b.cohens_kappa, b.gwets_ac1, b.krippendorffs_alpha,
                   b.strict_hallucination_rate, b.gate_status, b.created_at,
                   COUNT(ha.id) FILTER (WHERE ha.audited_at IS NOT NULL) AS audited_count
            FROM hitl_audit_batches b
            JOIN regions r ON r.id = b.region_id
            LEFT JOIN hitl_audits ha ON ha.batch_id = b.id
            {cond}
            GROUP BY b.id, r.code, r.name
            ORDER BY b.created_at DESC
            """
        ),
        params,
    ).mappings().all()

    return [
        {
            "id": str(r["id"]),
            "region_id": str(r["region_id"]),
            "region_code": r["region_code"],
            "region_name": r["region_name"],
            "codebook_version": r["codebook_version"],
            "sample_ratio": float(r["sample_ratio"]),
            "random_seed": r["random_seed"],
            "total_items": r["total_items"],
            "sampled_items": r["sampled_items"],
            "audited_count": r["audited_count"],
            "is_unlocked": r["is_unlocked"],
            "unlocked_at": r["unlocked_at"].isoformat() if r["unlocked_at"] else None,
            "cohens_kappa": float(r["cohens_kappa"]) if r["cohens_kappa"] is not None else None,
            "gwets_ac1": float(r["gwets_ac1"]) if r["gwets_ac1"] is not None else None,
            "krippendorffs_alpha": (
                float(r["krippendorffs_alpha"]) if r["krippendorffs_alpha"] is not None else None
            ),
            "strict_hallucination_rate": (
                float(r["strict_hallucination_rate"])
                if r["strict_hallucination_rate"] is not None
                else None
            ),
            "gate_status": r["gate_status"],
            "created_at": r["created_at"].isoformat() if r["created_at"] else None,
        }
        for r in rows
    ]


@router.post(
    "/batches",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))],
)
def create_batch(
    payload: CreateBatchRequest,
    user: dict = Depends(require_roles("researcher_admin", "hitl_auditor")),
    db: Session = Depends(get_db),
):
    try:
        return create_audit_batch(
            db,
            region_id=payload.region_id,
            created_by=user["id"],
            sample_ratio=payload.sample_ratio,
            random_seed=payload.random_seed,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/batches/{batch_id}/items", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def get_batch_items(batch_id: str, db: Session = Depends(get_db)):
    batch = db.execute(
        text("SELECT id, is_unlocked FROM hitl_audit_batches WHERE id = :bid"),
        {"bid": batch_id},
    ).mappings().first()
    if not batch:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Batch audit tidak ditemukan.")

    is_unlocked = bool(batch["is_unlocked"])

    rows = db.execute(
        text(
            """
            SELECT ha.id AS audit_item_id, ha.stratum_key,
                   ha.human_sub_code, ha.human_sentiment_polarity,
                   ha.quote_integrity_valid, ha.is_agreement,
                   ha.auditor_notes, ha.audited_at,
                   sr.dimension_code, sr.stance, sr.reason_text,
                   resp.respondent_code, resp.status_segment,
                   lc.primary_sub_code, lc.codes, lc.sentiment_polarity,
                   lc.rationale, lc.provenance_verified
            FROM hitl_audits ha
            JOIN llm_codings lc ON lc.id = ha.llm_coding_id
            JOIN survey_responses sr ON sr.id = lc.survey_response_id
            JOIN respondents resp ON resp.id = sr.respondent_id
            WHERE ha.batch_id = :bid
            ORDER BY sr.dimension_code, resp.respondent_code
            """
        ),
        {"bid": batch_id},
    ).mappings().all()

    items = []
    for r in rows:
        item = {
            "audit_item_id": str(r["audit_item_id"]),
            "stratum_key": r["stratum_key"],
            "respondent_code": r["respondent_code"],
            "status_segment": r["status_segment"],
            "dimension_code": r["dimension_code"],
            "stance": r["stance"],
            "reason_text": r["reason_text"],
            "human_sub_code": r["human_sub_code"],
            "human_sentiment_polarity": r["human_sentiment_polarity"],
            "quote_integrity_valid": r["quote_integrity_valid"],
            "auditor_notes": r["auditor_notes"],
            "audited_at": r["audited_at"].isoformat() if r["audited_at"] else None,
            # Blind coding: label AI hanya tampil jika batch sudah di-unlock
            "llm_primary_sub_code": r["primary_sub_code"] if is_unlocked else None,
            "llm_codes": r["codes"] if is_unlocked else None,
            "llm_sentiment_polarity": r["sentiment_polarity"] if is_unlocked else None,
            "llm_rationale": r["rationale"] if is_unlocked else None,
            "llm_provenance_verified": r["provenance_verified"] if is_unlocked else None,
            "is_agreement": r["is_agreement"] if is_unlocked else None,
        }
        items.append(item)

    return {"batch_id": batch_id, "is_unlocked": is_unlocked, "items": items}


@router.post("/items/{audit_item_id}", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def submit_blind_audit(
    audit_item_id: str,
    payload: SubmitBlindAuditRequest,
    user: dict = Depends(require_roles("researcher_admin", "hitl_auditor")),
    db: Session = Depends(get_db),
):
    cb = get_active_codebook(db)
    allowed_codes = set(cb["sub_codes"]) | set(CODEBOOK_SUBCODES)
    if payload.human_sub_code not in allowed_codes:
        raise HTTPException(status_code=422, detail="Sub-kode tidak valid.")
    if payload.human_sentiment_polarity not in SENTIMENT_POLARITIES:
        raise HTTPException(status_code=422, detail="Polaritas sentimen tidak valid.")

    row = db.execute(
        text(
            """
            SELECT ha.id, b.is_unlocked, lc.primary_sub_code
            FROM hitl_audits ha
            JOIN hitl_audit_batches b ON b.id = ha.batch_id
            JOIN llm_codings lc ON lc.id = ha.llm_coding_id
            WHERE ha.id = :aid
            """
        ),
        {"aid": audit_item_id},
    ).mappings().first()

    if not row:
        raise HTTPException(status_code=404, detail="Item audit tidak ditemukan.")
    if row["is_unlocked"]:
        raise HTTPException(status_code=400, detail="Batch sudah di-unlock; penilaian blind tidak dapat diubah.")

    is_agreement = payload.human_sub_code == row["primary_sub_code"]

    db.execute(
        text(
            """
            UPDATE hitl_audits
            SET auditor_id = :uid,
                human_sub_code = :hcode,
                human_sentiment_polarity = :hpol,
                quote_integrity_valid = :qvalid,
                is_agreement = :agree,
                auditor_notes = :notes,
                audited_at = NOW()
            WHERE id = :aid
            """
        ),
        {
            "aid": audit_item_id,
            "uid": user["id"],
            "hcode": payload.human_sub_code,
            "hpol": payload.human_sentiment_polarity,
            "qvalid": payload.quote_integrity_valid,
            "agree": is_agreement,
            "notes": payload.auditor_notes,
        },
    )
    db.commit()
    return {"saved": True, "audit_item_id": audit_item_id}


@router.post("/batches/{batch_id}/unlock", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def unlock_batch(batch_id: str, db: Session = Depends(get_db)):
    try:
        return unlock_audit_batch(db, batch_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
