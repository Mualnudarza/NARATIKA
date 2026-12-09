import json
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.auth import require_roles
from app.services.phase3_engine import (
    DEFAULT_INTERNAL_DOMAINS,
    build_external_factors_from_insight,
    compute_head_to_head,
    compute_primary_qspm,
    render_phase3_markdown,
    run_secondary_ai_assessment,
)

router = APIRouter(prefix="/api/v1/admin/phase3", tags=["admin-phase3"])


class BaselineUpdateRequest(BaseModel):
    external_factors: list[dict]
    internal_domains: list[dict]
    internal_factors: list[dict]
    alternatives: list[dict]


class PrimarySubmitRequest(BaseModel):
    external_weights: dict[str, float]
    internal_weights: dict[str, float]
    attractiveness_scores: dict[str, int]


class DecisionSubmitRequest(BaseModel):
    management_status: Literal["PENDING", "APPROVED", "REVISION", "REJECTED"]
    chosen_alternative_id: str | None = None
    management_notes: str = ""
    deviations: list[dict] = Field(default_factory=list)
    eval_perceived_usefulness: int | None = Field(default=None, ge=1, le=5)
    eval_algorithmic_trust: int | None = Field(default=None, ge=1, le=5)
    eval_value_alignment: int | None = Field(default=None, ge=1, le=5)


def _get_or_create_baseline(db: Session, region_id: str):
    region = db.execute(
        text("SELECT id, code, name FROM regions WHERE id = :rid AND deleted_at IS NULL"),
        {"rid": region_id},
    ).mappings().first()
    if not region:
        raise HTTPException(status_code=404, detail="Wilayah tidak ditemukan.")

    sb = db.execute(
        text("SELECT * FROM strategic_baselines WHERE region_id = :rid"),
        {"rid": region_id},
    ).mappings().first()

    if not sb:
        sb = db.execute(
            text(
                """
                INSERT INTO strategic_baselines (region_id, internal_domains)
                VALUES (:rid, CAST(:domains AS jsonb))
                RETURNING *
                """
            ),
            {"rid": region_id, "domains": json.dumps(DEFAULT_INTERNAL_DOMAINS, ensure_ascii=False)},
        ).mappings().first()
        db.commit()

    return sb, region


@router.get("/baselines/{region_id}", dependencies=[Depends(require_roles("researcher_admin", "strategic_evaluator", "executive_approver"))])
def get_baseline_bundle(region_id: str, db: Session = Depends(get_db)):
    sb, region = _get_or_create_baseline(db, region_id)
    bid = str(sb["id"])

    subs = db.execute(
        text(
            """
            SELECT evaluator_id, evaluator_name, evaluator_role,
                   external_weights, internal_weights, attractiveness_scores, submitted_at
            FROM qspm_individual_scores
            WHERE baseline_id = :bid
            ORDER BY submitted_at ASC
            """
        ),
        {"bid": bid},
    ).mappings().all()

    primary_res = compute_primary_qspm(
        sb["external_factors"] or [],
        sb["internal_factors"] or [],
        sb["alternatives"] or [],
        [dict(s) for s in subs],
    )

    sec_row = db.execute(
        text("SELECT * FROM secondary_ai_assessments WHERE baseline_id = :bid"),
        {"bid": bid},
    ).mappings().first()
    secondary_res = (
        {
            "id": str(sec_row["id"]),
            "gateway_model_id": sec_row["gateway_model_id"],
            "rubric_weights": sec_row["rubric_weights"],
            "evaluations": sec_row["evaluations"],
            "gates_passed": sec_row["gates_passed"],
            "status": sec_row["status"],
            "updated_at": sec_row["updated_at"].isoformat() if sec_row["updated_at"] else None,
        }
        if sec_row
        else None
    )

    comparison = compute_head_to_head(sb["alternatives"] or [], primary_res, secondary_res)

    dec_row = db.execute(
        text("SELECT * FROM comparison_decisions WHERE baseline_id = :bid"),
        {"bid": bid},
    ).mappings().first()
    decision = (
        {
            "management_status": dec_row["management_status"],
            "chosen_alternative_id": dec_row["chosen_alternative_id"],
            "management_notes": dec_row["management_notes"],
            "deviations": dec_row["deviations"],
            "eval_perceived_usefulness": dec_row["eval_perceived_usefulness"],
            "eval_algorithmic_trust": dec_row["eval_algorithmic_trust"],
            "eval_value_alignment": dec_row["eval_value_alignment"],
            "decided_at": dec_row["decided_at"].isoformat() if dec_row["decided_at"] else None,
        }
        if dec_row
        else None
    )

    return {
        "baseline": {
            "id": bid,
            "region_id": str(sb["region_id"]),
            "region_code": region["code"],
            "region_name": region["name"],
            "external_factors": sb["external_factors"] or [],
            "internal_domains": sb["internal_domains"] or [],
            "internal_factors": sb["internal_factors"] or [],
            "alternatives": sb["alternatives"] or [],
            "is_locked": sb["is_locked"],
            "locked_at": sb["locked_at"].isoformat() if sb["locked_at"] else None,
        },
        "primary_submissions": [
            {
                "evaluator_id": str(s["evaluator_id"]),
                "evaluator_name": s["evaluator_name"],
                "evaluator_role": s["evaluator_role"],
                "submitted_at": s["submitted_at"].isoformat() if s["submitted_at"] else None,
            }
            for s in subs
        ],
        "primary_result": primary_res,
        "secondary_result": secondary_res,
        "comparison": comparison,
        "decision": decision,
    }


@router.put("/baselines/{region_id}", dependencies=[Depends(require_roles("researcher_admin", "strategic_evaluator"))])
def update_baseline(region_id: str, payload: BaselineUpdateRequest, db: Session = Depends(get_db)):
    sb, _ = _get_or_create_baseline(db, region_id)
    if sb["is_locked"]:
        raise HTTPException(status_code=400, detail="Shared Baseline sudah dikunci dan tidak dapat diubah.")

    db.execute(
        text(
            """
            UPDATE strategic_baselines
            SET external_factors = CAST(:ext AS jsonb),
                internal_domains = CAST(:dom AS jsonb),
                internal_factors = CAST(:int_f AS jsonb),
                alternatives = CAST(:alt AS jsonb),
                updated_at = NOW()
            WHERE id = :bid
            """
        ),
        {
            "bid": str(sb["id"]),
            "ext": json.dumps(payload.external_factors, ensure_ascii=False),
            "dom": json.dumps(payload.internal_domains, ensure_ascii=False),
            "int_f": json.dumps(payload.internal_factors, ensure_ascii=False),
            "alt": json.dumps(payload.alternatives, ensure_ascii=False),
        },
    )
    db.commit()
    return get_baseline_bundle(region_id, db)


@router.post("/baselines/{region_id}/init-external", dependencies=[Depends(require_roles("researcher_admin"))])
def init_external_from_phase2(region_id: str, db: Session = Depends(get_db)):
    sb, region = _get_or_create_baseline(db, region_id)
    if sb["is_locked"]:
        raise HTTPException(status_code=400, detail="Shared Baseline sudah dikunci.")

    insight = db.execute(
        text("SELECT * FROM regional_market_insights WHERE region_id = :rid"),
        {"rid": region_id},
    ).mappings().first()
    if not insight:
        raise HTTPException(
            status_code=400,
            detail="Profil Market Insight Fase 2 belum dibuat untuk wilayah ini.",
        )

    factors = build_external_factors_from_insight(dict(insight), region["code"])
    db.execute(
        text(
            """
            UPDATE strategic_baselines
            SET market_insight_id = :mid,
                external_factors = CAST(:ext AS jsonb),
                updated_at = NOW()
            WHERE id = :bid
            """
        ),
        {
            "bid": str(sb["id"]),
            "mid": str(insight["id"]),
            "ext": json.dumps(factors, ensure_ascii=False),
        },
    )
    db.commit()
    return get_baseline_bundle(region_id, db)


@router.post("/baselines/{region_id}/lock", dependencies=[Depends(require_roles("researcher_admin"))])
def lock_baseline(region_id: str, db: Session = Depends(get_db)):
    sb, _ = _get_or_create_baseline(db, region_id)
    if len(sb["external_factors"] or []) < 2 or len(sb["internal_factors"] or []) < 2 or len(sb["alternatives"] or []) < 2:
        raise HTTPException(
            status_code=400,
            detail="Lengkapi minimal Faktor Eksternal, Faktor Internal, dan Alternatif Strategi sebelum mengunci baseline.",
        )
    db.execute(
        text("UPDATE strategic_baselines SET is_locked = TRUE, locked_at = COALESCE(locked_at, NOW()), updated_at = NOW() WHERE id = :bid"),
        {"bid": str(sb["id"])},
    )
    db.commit()
    return get_baseline_bundle(region_id, db)


@router.post("/baselines/{region_id}/primary-submit", dependencies=[Depends(require_roles("researcher_admin", "strategic_evaluator"))])
def submit_primary_qspm(
    region_id: str,
    payload: PrimarySubmitRequest,
    user: dict = Depends(require_roles("researcher_admin", "strategic_evaluator")),
    db: Session = Depends(get_db),
):
    sb, _ = _get_or_create_baseline(db, region_id)
    if not sb["is_locked"]:
        raise HTTPException(status_code=400, detail="Shared Baseline harus dikunci terlebih dahulu.")

    sum_ext = sum(payload.external_weights.values())
    sum_int = sum(payload.internal_weights.values())
    if abs(sum_ext - 1.0) > 0.005 or abs(sum_int - 1.0) > 0.005:
        raise HTTPException(
            status_code=422,
            detail=f"Jumlah bobot eksternal ({sum_ext:.3f}) dan internal ({sum_int:.3f}) masing-masing wajib sama dengan 1.00.",
        )

    for score in payload.attractiveness_scores.values():
        if score not in (0, 1, 2, 3, 4):
            raise HTTPException(status_code=422, detail="Nilai AS harus 0 (tidak relevan) atau 1–4.")

    db.execute(
        text(
            """
            INSERT INTO qspm_individual_scores (
                baseline_id, evaluator_id, evaluator_name, evaluator_role,
                external_weights, internal_weights, attractiveness_scores
            )
            VALUES (
                :bid, :uid, :uname, :urole,
                CAST(:ew AS jsonb), CAST(:iw AS jsonb), CAST(:as_map AS jsonb)
            )
            ON CONFLICT (baseline_id, evaluator_id)
            DO UPDATE SET
                external_weights = EXCLUDED.external_weights,
                internal_weights = EXCLUDED.internal_weights,
                attractiveness_scores = EXCLUDED.attractiveness_scores,
                submitted_at = NOW()
            """
        ),
        {
            "bid": str(sb["id"]),
            "uid": user["id"],
            "uname": user["name"],
            "urole": user["role"],
            "ew": json.dumps(payload.external_weights),
            "iw": json.dumps(payload.internal_weights),
            "as_map": json.dumps(payload.attractiveness_scores),
        },
    )
    db.commit()
    return get_baseline_bundle(region_id, db)


@router.post("/baselines/{region_id}/secondary-run", dependencies=[Depends(require_roles("researcher_admin"))])
def run_secondary(region_id: str, db: Session = Depends(get_db)):
    sb, _ = _get_or_create_baseline(db, region_id)
    try:
        run_secondary_ai_assessment(db, str(sb["id"]))
        return get_baseline_bundle(region_id, db)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gagal menjalankan Mode Secondary AI: {exc}")


@router.post("/baselines/{region_id}/decision", dependencies=[Depends(require_roles("researcher_admin", "executive_approver"))])
def save_decision(
    region_id: str,
    payload: DecisionSubmitRequest,
    user: dict = Depends(require_roles("researcher_admin", "executive_approver")),
    db: Session = Depends(get_db),
):
    bundle = get_baseline_bundle(region_id, db)
    bid = bundle["baseline"]["id"]
    comp = bundle["comparison"] or {}

    db.execute(
        text(
            """
            INSERT INTO comparison_decisions (
                baseline_id, spearman_rho, top_choice_match, comparison_matrix,
                deviations, management_status, chosen_alternative_id, management_notes,
                eval_perceived_usefulness, eval_algorithmic_trust, eval_value_alignment,
                decided_by, decided_at
            )
            VALUES (
                :bid, :rho, :tmatch, CAST(:matrix AS jsonb),
                CAST(:devs AS jsonb), :mstatus, :chosen, :notes,
                :epu, :eat, :eva, :uid, NOW()
            )
            ON CONFLICT (baseline_id)
            DO UPDATE SET
                spearman_rho = EXCLUDED.spearman_rho,
                top_choice_match = EXCLUDED.top_choice_match,
                comparison_matrix = EXCLUDED.comparison_matrix,
                deviations = EXCLUDED.deviations,
                management_status = EXCLUDED.management_status,
                chosen_alternative_id = EXCLUDED.chosen_alternative_id,
                management_notes = EXCLUDED.management_notes,
                eval_perceived_usefulness = EXCLUDED.eval_perceived_usefulness,
                eval_algorithmic_trust = EXCLUDED.eval_algorithmic_trust,
                eval_value_alignment = EXCLUDED.eval_value_alignment,
                decided_by = EXCLUDED.decided_by,
                decided_at = NOW(),
                updated_at = NOW()
            """
        ),
        {
            "bid": bid,
            "rho": comp.get("spearman_rho"),
            "tmatch": comp.get("top_choice_match"),
            "matrix": json.dumps(comp.get("matrix") or [], ensure_ascii=False),
            "devs": json.dumps(payload.deviations, ensure_ascii=False),
            "mstatus": payload.management_status,
            "chosen": payload.chosen_alternative_id,
            "notes": payload.management_notes,
            "epu": payload.eval_perceived_usefulness,
            "eat": payload.eval_algorithmic_trust,
            "eva": payload.eval_value_alignment,
            "uid": user["id"],
        },
    )
    db.commit()
    return get_baseline_bundle(region_id, db)


@router.get("/baselines/{region_id}/export", dependencies=[Depends(require_roles("researcher_admin", "strategic_evaluator", "executive_approver"))])
def export_phase3_report(region_id: str, db: Session = Depends(get_db)):
    bundle = get_baseline_bundle(region_id, db)
    md = render_phase3_markdown(
        bundle["baseline"]["region_name"],
        bundle["baseline"],
        bundle["primary_result"],
        bundle["secondary_result"],
        bundle["comparison"],
        bundle["decision"],
    )
    code = bundle["baseline"]["region_code"].lower()
    return Response(
        content=md,
        media_type="text/markdown; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="laporan-strategis-{code}.md"'},
    )
