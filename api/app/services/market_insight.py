import json
from collections import Counter, defaultdict
from typing import Any

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.llm_coder import CODEBOOK_VERSION


def generate_market_insight(db: Session, region_id: str) -> dict[str, Any]:
    region = db.execute(
        text("SELECT id, code, name FROM regions WHERE id = :rid AND deleted_at IS NULL"),
        {"rid": region_id},
    ).mappings().first()
    if not region:
        raise ValueError("Wilayah tidak ditemukan.")

    rows = db.execute(
        text(
            """
            SELECT lc.id AS coding_id, lc.primary_sub_code, lc.codes, lc.sentiment_polarity,
                   lc.inductive_candidate, lc.provenance_verified,
                   sr.dimension_code, sr.stance,
                   resp.id AS respondent_id, resp.respondent_code, resp.status_segment
            FROM llm_codings lc
            JOIN survey_responses sr ON sr.id = lc.survey_response_id
            JOIN respondents resp ON resp.id = sr.respondent_id
            WHERE resp.region_id = :rid
              AND resp.is_valid_hygiene = TRUE
              AND lc.codebook_version = :cb_ver
            ORDER BY sr.dimension_code, resp.respondent_code
            """
        ),
        {"rid": region_id, "cb_ver": CODEBOOK_VERSION},
    ).mappings().all()

    if not rows:
        raise ValueError("Belum ada data terjemahan AI yang valid untuk wilayah ini.")

    respondent_ids = {str(r["respondent_id"]) for r in rows}
    total_items = len(rows)

    dim_stats: dict[str, dict[str, Any]] = defaultdict(
        lambda: {
            "dimension_code": "",
            "total": 0,
            "POS_WORTH_IT": 0,
            "NEG_NOT_WORTH_IT": 0,
            "COND_DEPENDENT": 0,
            "AMBIVALENT": 0,
        }
    )
    overall_sentiment = Counter()
    sub_code_counter = Counter()
    inductive_items: list[dict[str, Any]] = []
    verbatim_bank: list[dict[str, Any]] = []

    for r in rows:
        dim = r["dimension_code"]
        pol = r["sentiment_polarity"]
        dim_stats[dim]["dimension_code"] = dim
        dim_stats[dim]["total"] += 1
        if pol in dim_stats[dim]:
            dim_stats[dim][pol] += 1
        overall_sentiment[pol] += 1

        codes = r["codes"] or []
        for c in codes:
            if isinstance(c, dict):
                sc = c.get("sub_code") or r["primary_sub_code"]
                sub_code_counter[sc] += 1
                if r["provenance_verified"] and c.get("verbatim_quote"):
                    verbatim_bank.append(
                        {
                            "respondent_code": r["respondent_code"],
                            "status_segment": r["status_segment"],
                            "dimension_code": dim,
                            "sub_code": sc,
                            "sentiment_polarity": pol,
                            "verbatim_quote": c["verbatim_quote"],
                        }
                    )

        if r["inductive_candidate"]:
            inductive_items.append(
                {
                    "respondent_code": r["respondent_code"],
                    "dimension_code": dim,
                    "candidate": r["inductive_candidate"],
                }
            )

    dimension_ranking = []
    for dim, st in sorted(dim_stats.items(), key=lambda x: (-x[1]["POS_WORTH_IT"], x[0])):
        t = max(1, st["total"])
        dimension_ranking.append(
            {
                "dimension_code": dim,
                "total": st["total"],
                "pos_pct": round((st["POS_WORTH_IT"] / t) * 100, 1),
                "cond_pct": round((st["COND_DEPENDENT"] / t) * 100, 1),
                "neg_pct": round((st["NEG_NOT_WORTH_IT"] / t) * 100, 1),
                "amb_pct": round((st["AMBIVALENT"] / t) * 100, 1),
            }
        )

    sentiment_map = {
        "overall": dict(overall_sentiment),
        "by_dimension": {k: dict(v) for k, v in sorted(dim_stats.items())},
    }

    regional_needs = [
        {"sub_code": sc, "frequency": freq, "pct": round((freq / total_items) * 100, 1)}
        for sc, freq in sub_code_counter.most_common(15)
    ]
    if inductive_items:
        for idx_item in inductive_items[:10]:
            cand = idx_item["candidate"]
            if isinstance(cand, dict):
                regional_needs.append(
                    {
                        "sub_code": "IND-NEW",
                        "frequency": 1,
                        "pct": round((1 / total_items) * 100, 1),
                        "proposed_theme": cand.get("proposed_theme"),
                        "justification": cand.get("justification"),
                        "dimension_code": idx_item["dimension_code"],
                    }
                )

    latest_passed_batch = db.execute(
        text(
            """
            SELECT id FROM hitl_audit_batches
            WHERE region_id = :rid AND is_unlocked = TRUE AND gate_status = 'LOLOS_FASE_2'
            ORDER BY unlocked_at DESC
            LIMIT 1
            """
        ),
        {"rid": region_id},
    ).mappings().first()

    saved = db.execute(
        text(
            """
            INSERT INTO regional_market_insights (
                region_id, audit_batch_id, codebook_version,
                total_respondents_coded, total_items_coded,
                dimension_ranking, sentiment_map, regional_needs, verbatim_bank,
                is_locked, locked_at
            )
            VALUES (
                :rid, :bid, :cb_ver,
                :resp_cnt, :item_cnt,
                CAST(:dim_rank AS jsonb), CAST(:sent_map AS jsonb),
                CAST(:needs AS jsonb), CAST(:vbank AS jsonb),
                FALSE, NULL
            )
            ON CONFLICT (region_id)
            DO UPDATE SET
                audit_batch_id = EXCLUDED.audit_batch_id,
                codebook_version = EXCLUDED.codebook_version,
                total_respondents_coded = EXCLUDED.total_respondents_coded,
                total_items_coded = EXCLUDED.total_items_coded,
                dimension_ranking = EXCLUDED.dimension_ranking,
                sentiment_map = EXCLUDED.sentiment_map,
                regional_needs = EXCLUDED.regional_needs,
                verbatim_bank = EXCLUDED.verbatim_bank,
                is_locked = FALSE,
                locked_at = NULL,
                updated_at = NOW()
            RETURNING id, region_id, audit_batch_id, codebook_version,
                      total_respondents_coded, total_items_coded,
                      dimension_ranking, sentiment_map, regional_needs, verbatim_bank,
                      is_locked, locked_at, updated_at
            """
        ),
        {
            "rid": region_id,
            "bid": str(latest_passed_batch["id"]) if latest_passed_batch else None,
            "cb_ver": CODEBOOK_VERSION,
            "resp_cnt": len(respondent_ids),
            "item_cnt": total_items,
            "dim_rank": json.dumps(dimension_ranking, ensure_ascii=False),
            "sent_map": json.dumps(sentiment_map, ensure_ascii=False),
            "needs": json.dumps(regional_needs, ensure_ascii=False),
            "vbank": json.dumps(verbatim_bank[:100], ensure_ascii=False),
        },
    ).mappings().first()
    db.commit()

    return _serialize_insight(saved, region["code"], region["name"])


def lock_market_insight(db: Session, region_id: str) -> dict[str, Any]:
    insight = db.execute(
        text(
            """
            SELECT rmi.id, rmi.region_id, r.code AS region_code, r.name AS region_name
            FROM regional_market_insights rmi
            JOIN regions r ON r.id = rmi.region_id
            WHERE rmi.region_id = :rid
            """
        ),
        {"rid": region_id},
    ).mappings().first()
    if not insight:
        raise ValueError("Profil Market Insight belum dibuat. Silakan generate terlebih dahulu.")

    passed_batch = db.execute(
        text(
            """
            SELECT id FROM hitl_audit_batches
            WHERE region_id = :rid AND is_unlocked = TRUE AND gate_status = 'LOLOS_FASE_2'
            ORDER BY unlocked_at DESC
            LIMIT 1
            """
        ),
        {"rid": region_id},
    ).mappings().first()
    if not passed_batch:
        raise ValueError(
            "Profil belum dapat dikunci ke Fase 3 sebelum wilayah ini memiliki batch Audit HITL berstatus LOLOS_FASE_2."
        )

    updated = db.execute(
        text(
            """
            UPDATE regional_market_insights
            SET audit_batch_id = :bid,
                is_locked = TRUE,
                locked_at = NOW(),
                updated_at = NOW()
            WHERE region_id = :rid
            RETURNING id, region_id, audit_batch_id, codebook_version,
                      total_respondents_coded, total_items_coded,
                      dimension_ranking, sentiment_map, regional_needs, verbatim_bank,
                      is_locked, locked_at, updated_at
            """
        ),
        {"rid": region_id, "bid": str(passed_batch["id"])},
    ).mappings().first()
    db.commit()
    return _serialize_insight(updated, insight["region_code"], insight["region_name"])


def _serialize_insight(row, region_code: str, region_name: str) -> dict[str, Any]:
    return {
        "id": str(row["id"]),
        "region_id": str(row["region_id"]),
        "region_code": region_code,
        "region_name": region_name,
        "audit_batch_id": str(row["audit_batch_id"]) if row["audit_batch_id"] else None,
        "codebook_version": row["codebook_version"],
        "total_respondents_coded": row["total_respondents_coded"],
        "total_items_coded": row["total_items_coded"],
        "dimension_ranking": row["dimension_ranking"],
        "sentiment_map": row["sentiment_map"],
        "regional_needs": row["regional_needs"],
        "verbatim_bank": row["verbatim_bank"],
        "is_locked": row["is_locked"],
        "locked_at": row["locked_at"].isoformat() if row["locked_at"] else None,
        "updated_at": row["updated_at"].isoformat() if row["updated_at"] else None,
    }


def render_insight_markdown(insight: dict[str, Any]) -> str:
    lines = [
        f"# Profil Market Insight Wilayah: {insight['region_name']} ({insight['region_code']})",
        "",
        f"- **Codebook**: `{insight['codebook_version']}`",
        f"- **Responden Terkode**: {insight['total_respondents_coded']}",
        f"- **Total Butir Terkode**: {insight['total_items_coded']}",
        f"- **Status Kunci Fase 3**: {'TERKUNCI' if insight['is_locked'] else 'DRAFT'}",
        "",
        "## 1. Peringkat Dimensi Penentu Worth It",
        "",
        "| Dimensi | Total | Worth It (%) | Kondisional (%) | Tidak Worth It (%) | Ambivalen (%) |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for d in insight["dimension_ranking"]:
        lines.append(
            f"| {d['dimension_code']} | {d['total']} | {d['pos_pct']}% | {d['cond_pct']}% | {d['neg_pct']}% | {d['amb_pct']}% |"
        )
    lines.extend(["", "## 2. Kebutuhan & Tema Dominan", ""])
    for n in insight["regional_needs"][:15]:
        extra = f" — {n['proposed_theme']}" if n.get("proposed_theme") else ""
        lines.append(f"- **{n['sub_code']}**{extra}: {n['frequency']} kemunculan ({n['pct']}%)")

    lines.extend(["", "## 3. Bank Bukti Verbatim Terverifikasi", ""])
    for v in insight["verbatim_bank"][:25]:
        lines.append(
            f"- [{v['dimension_code']} / {v['sub_code']} / {v['respondent_code']}] \"{v['verbatim_quote']}\""
        )
    return "\n".join(lines) + "\n"
