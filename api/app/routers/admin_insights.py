from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.auth import require_roles
from app.services.market_insight import (
    _serialize_insight,
    generate_market_insight,
    lock_market_insight,
    render_insight_markdown,
)

router = APIRouter(prefix="/api/v1/admin/insights", tags=["admin-insights"])


@router.get("", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor", "strategic_evaluator", "executive_approver"))])
def list_insights(db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT r.id AS region_id, r.code AS region_code, r.name AS region_name,
                   rmi.id, rmi.audit_batch_id, rmi.codebook_version,
                   rmi.total_respondents_coded, rmi.total_items_coded,
                   rmi.dimension_ranking, rmi.sentiment_map, rmi.regional_needs,
                   rmi.verbatim_bank, rmi.is_locked, rmi.locked_at, rmi.updated_at
            FROM regions r
            LEFT JOIN regional_market_insights rmi ON rmi.region_id = r.id
            WHERE r.deleted_at IS NULL
            ORDER BY r.code
            """
        )
    ).mappings().all()

    result = []
    for r in rows:
        if r["id"] is None:
            result.append(
                {
                    "id": None,
                    "region_id": str(r["region_id"]),
                    "region_code": r["region_code"],
                    "region_name": r["region_name"],
                    "is_generated": False,
                    "is_locked": False,
                    "total_respondents_coded": 0,
                    "total_items_coded": 0,
                    "dimension_ranking": [],
                    "sentiment_map": {},
                    "regional_needs": [],
                    "verbatim_bank": [],
                }
            )
        else:
            item = _serialize_insight(r, r["region_code"], r["region_name"])
            item["is_generated"] = True
            result.append(item)
    return result


@router.post("/{region_id}/generate", dependencies=[Depends(require_roles("researcher_admin"))])
def generate_region_insight(region_id: str, db: Session = Depends(get_db)):
    try:
        res = generate_market_insight(db, region_id)
        res["is_generated"] = True
        return res
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/{region_id}/lock", dependencies=[Depends(require_roles("researcher_admin"))])
def lock_region_insight(region_id: str, db: Session = Depends(get_db)):
    try:
        res = lock_market_insight(db, region_id)
        res["is_generated"] = True
        return res
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/{region_id}/export", dependencies=[Depends(require_roles("researcher_admin", "hitl_auditor", "strategic_evaluator", "executive_approver"))])
def export_region_insight(
    region_id: str,
    format: str = Query(default="md", pattern="^(md|json)$"),
    db: Session = Depends(get_db),
):
    row = db.execute(
        text(
            """
            SELECT rmi.*, r.code AS region_code, r.name AS region_name
            FROM regional_market_insights rmi
            JOIN regions r ON r.id = rmi.region_id
            WHERE rmi.region_id = :rid
            """
        ),
        {"rid": region_id},
    ).mappings().first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profil Market Insight belum dibuat.")

    insight = _serialize_insight(row, row["region_code"], row["region_name"])
    if format == "json":
        return insight

    md_text = render_insight_markdown(insight)
    return Response(
        content=md_text,
        media_type="text/markdown; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="market-insight-{row["region_code"].lower()}.md"'
        },
    )
