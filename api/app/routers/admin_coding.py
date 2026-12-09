from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.auth import require_roles
from app.services.llm_coder import (
    CODEBOOK_VERSION,
    PROMPT_VERSION,
    code_region_batch,
    code_single_respondent,
)

router = APIRouter(prefix="/api/v1/admin/coding", tags=["admin-coding"])


@router.get("/respondent/{respondent_id}", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor"))])
def get_respondent_codings(respondent_id: str, db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT lc.id, lc.survey_response_id, sr.dimension_code, sr.stance, sr.reason_text,
                   lc.gateway_model_id, lc.codebook_version, lc.prompt_version,
                   lc.primary_sub_code, lc.codes, lc.sentiment_polarity,
                   lc.attitude_text_mismatch, lc.rationale, lc.inductive_candidate,
                   lc.provenance_verified, lc.status, lc.retry_count, lc.latency_ms,
                   lc.created_at
            FROM survey_responses sr
            JOIN llm_codings lc ON lc.survey_response_id = sr.id
            WHERE sr.respondent_id = :rid
              AND lc.codebook_version = :cb_ver
              AND lc.prompt_version = :pr_ver
            ORDER BY sr.dimension_code
            """
        ),
        {"rid": respondent_id, "cb_ver": CODEBOOK_VERSION, "pr_ver": PROMPT_VERSION},
    ).mappings().all()

    return [
        {
            "id": str(r["id"]),
            "survey_response_id": str(r["survey_response_id"]),
            "dimension_code": r["dimension_code"],
            "stance": r["stance"],
            "reason_text": r["reason_text"],
            "gateway_model_id": r["gateway_model_id"],
            "codebook_version": r["codebook_version"],
            "primary_sub_code": r["primary_sub_code"],
            "codes": r["codes"],
            "sentiment_polarity": r["sentiment_polarity"],
            "attitude_text_mismatch": r["attitude_text_mismatch"],
            "rationale": r["rationale"],
            "inductive_candidate": r["inductive_candidate"],
            "provenance_verified": r["provenance_verified"],
            "status": r["status"],
            "retry_count": r["retry_count"],
            "latency_ms": r["latency_ms"],
            "created_at": r["created_at"].isoformat() if r["created_at"] else None,
        }
        for r in rows
    ]


@router.post("/respondent/{respondent_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def run_code_respondent(respondent_id: str, db: Session = Depends(get_db)):
    try:
        return code_single_respondent(db, respondent_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gagal memproses penerjemahan AI: {exc}",
        )


@router.post("/region/{region_id}/batch", dependencies=[Depends(require_roles("researcher_admin"))])
def run_code_region_batch(
    region_id: str,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    try:
        return code_region_batch(db, region_id, limit=limit)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gagal memproses batch AI: {exc}",
        )
