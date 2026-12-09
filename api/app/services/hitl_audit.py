import math
import random
from collections import Counter, defaultdict
from typing import Any

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.llm_coder import CODEBOOK_VERSION


def compute_cohens_kappa(pairs: list[tuple[str, str]]) -> float:
    n = len(pairs)
    if n == 0:
        return 0.0
    agree = sum(1 for a, b in pairs if a == b)
    po = agree / n
    counts_a = Counter(a for a, _ in pairs)
    counts_b = Counter(b for _, b in pairs)
    all_cats = set(counts_a.keys()) | set(counts_b.keys())
    pe = sum((counts_a[c] / n) * (counts_b[c] / n) for c in all_cats)
    if abs(1.0 - pe) < 1e-12:
        return 1.0 if abs(po - 1.0) < 1e-12 else 0.0
    return round((po - pe) / (1.0 - pe), 4)


def compute_gwets_ac1(pairs: list[tuple[str, str]], categories: list[str] | None = None) -> float:
    n = len(pairs)
    if n == 0:
        return 0.0
    agree = sum(1 for a, b in pairs if a == b)
    po = agree / n
    counts_a = Counter(a for a, _ in pairs)
    counts_b = Counter(b for _, b in pairs)
    cat_set = set(categories or []) | set(counts_a.keys()) | set(counts_b.keys())
    q = max(2, len(cat_set))
    pe = sum(((counts_a[c] + counts_b[c]) / (2.0 * n)) * (1.0 - ((counts_a[c] + counts_b[c]) / (2.0 * n))) for c in cat_set) / (q - 1)
    if abs(1.0 - pe) < 1e-12:
        return 1.0 if abs(po - 1.0) < 1e-12 else 0.0
    return round((po - pe) / (1.0 - pe), 4)


def compute_krippendorffs_alpha_nominal(pairs: list[tuple[str, str]]) -> float:
    n = len(pairs)
    if n == 0:
        return 0.0
    disagreements = sum(1 for a, b in pairs if a != b)
    do = disagreements / n
    total_vals = 2 * n
    counts = Counter()
    for a, b in pairs:
        counts[a] += 1
        counts[b] += 1
    sum_nc_nc_minus_1 = sum(c * (c - 1) for c in counts.values())
    de = 1.0 - (sum_nc_nc_minus_1 / (total_vals * (total_vals - 1))) if total_vals > 1 else 0.0
    if abs(de) < 1e-12:
        return 1.0 if abs(do) < 1e-12 else 0.0
    return round(1.0 - (do / de), 4)


def create_audit_batch(
    db: Session,
    *,
    region_id: str,
    created_by: str,
    sample_ratio: float = 0.25,
    random_seed: int = 20261206,
) -> dict[str, Any]:
    rows = db.execute(
        text(
            """
            SELECT lc.id AS llm_coding_id,
                   reg.code AS region_code,
                   resp.status_segment,
                   sr.stance
            FROM llm_codings lc
            JOIN survey_responses sr ON sr.id = lc.survey_response_id
            JOIN respondents resp ON resp.id = sr.respondent_id
            JOIN regions reg ON reg.id = resp.region_id
            WHERE resp.region_id = :region_id
              AND resp.is_valid_hygiene = TRUE
              AND lc.codebook_version = :cb_ver
            ORDER BY lc.id
            """
        ),
        {"region_id": region_id, "cb_ver": CODEBOOK_VERSION},
    ).mappings().all()

    if not rows:
        raise ValueError("Belum ada hasil koding AI yang siap diaudit untuk wilayah ini.")

    total_items = len(rows)
    n_target = max(1, math.ceil(sample_ratio * total_items))

    strata: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in rows:
        key = f"{row['region_code']}|{row['status_segment']}|{row['stance']}"
        strata[key].append(dict(row))

    rng = random.Random(random_seed)
    sampled: list[tuple[str, str]] = []
    for key in sorted(strata.keys()):
        group = strata[key]
        n_h = max(1, round(n_target * (len(group) / total_items)))
        n_h = min(len(group), n_h)
        chosen = rng.sample(group, n_h)
        for item in chosen:
            sampled.append((str(item["llm_coding_id"]), key))

    batch = db.execute(
        text(
            """
            INSERT INTO hitl_audit_batches (
                region_id, codebook_version, sample_ratio, random_seed,
                total_items, sampled_items, created_by
            )
            VALUES (
                :region_id, :cb_ver, :ratio, :seed,
                :total_items, :sampled_items, :created_by
            )
            RETURNING id, region_id, codebook_version, sample_ratio, random_seed,
                      total_items, sampled_items, is_unlocked, gate_status, created_at
            """
        ),
        {
            "region_id": region_id,
            "cb_ver": CODEBOOK_VERSION,
            "ratio": sample_ratio,
            "seed": random_seed,
            "total_items": total_items,
            "sampled_items": len(sampled),
            "created_by": created_by,
        },
    ).mappings().first()

    batch_id = str(batch["id"])
    for coding_id, stratum_key in sampled:
        db.execute(
            text(
                """
                INSERT INTO hitl_audits (batch_id, llm_coding_id, stratum_key)
                VALUES (:bid, :cid, :stratum)
                """
            ),
            {"bid": batch_id, "cid": coding_id, "stratum": stratum_key},
        )

    db.commit()
    return {
        "id": batch_id,
        "region_id": str(batch["region_id"]),
        "codebook_version": batch["codebook_version"],
        "sample_ratio": float(batch["sample_ratio"]),
        "random_seed": batch["random_seed"],
        "total_items": batch["total_items"],
        "sampled_items": batch["sampled_items"],
        "is_unlocked": batch["is_unlocked"],
        "gate_status": batch["gate_status"],
        "created_at": batch["created_at"].isoformat() if batch["created_at"] else None,
    }


def unlock_audit_batch(db: Session, batch_id: str) -> dict[str, Any]:
    rows = db.execute(
        text(
            """
            SELECT ha.id, ha.human_sub_code, ha.human_sentiment_polarity,
                   ha.quote_integrity_valid, ha.audited_at,
                   lc.primary_sub_code, lc.sentiment_polarity
            FROM hitl_audits ha
            JOIN llm_codings lc ON lc.id = ha.llm_coding_id
            WHERE ha.batch_id = :bid
            """
        ),
        {"bid": batch_id},
    ).mappings().all()

    if not rows:
        raise ValueError("Batch audit tidak ditemukan.")

    pending_count = sum(1 for r in rows if r["audited_at"] is None)
    if pending_count > 0:
        raise ValueError(f"Masih ada {pending_count} item yang belum diaudit secara blind.")

    code_pairs = [(r["human_sub_code"], r["primary_sub_code"]) for r in rows]
    kappa = compute_cohens_kappa(code_pairs)
    ac1 = compute_gwets_ac1(code_pairs)
    alpha = compute_krippendorffs_alpha_nominal(code_pairs)

    invalid_quotes = sum(1 for r in rows if r["quote_integrity_valid"] is False)
    hallucination_rate = round(invalid_quotes / len(rows), 4)

    gate_passed = (
        kappa >= 0.75
        and ac1 >= 0.80
        and alpha >= 0.80
        and hallucination_rate == 0.0
    )
    gate_status = "LOLOS_FASE_2" if gate_passed else "PERLU_ITERASI"

    updated = db.execute(
        text(
            """
            UPDATE hitl_audit_batches
            SET is_unlocked = TRUE,
                unlocked_at = NOW(),
                cohens_kappa = :kappa,
                gwets_ac1 = :ac1,
                krippendorffs_alpha = :alpha,
                strict_hallucination_rate = :h_rate,
                gate_status = :gate_status
            WHERE id = :bid
            RETURNING id, region_id, codebook_version, sample_ratio, random_seed,
                      total_items, sampled_items, is_unlocked, unlocked_at,
                      cohens_kappa, gwets_ac1, krippendorffs_alpha,
                      strict_hallucination_rate, gate_status, created_at
            """
        ),
        {
            "bid": batch_id,
            "kappa": kappa,
            "ac1": ac1,
            "alpha": alpha,
            "h_rate": hallucination_rate,
            "gate_status": gate_status,
        },
    ).mappings().first()
    db.commit()

    return {
        "id": str(updated["id"]),
        "region_id": str(updated["region_id"]),
        "is_unlocked": updated["is_unlocked"],
        "cohens_kappa": float(updated["cohens_kappa"]),
        "gwets_ac1": float(updated["gwets_ac1"]),
        "krippendorffs_alpha": float(updated["krippendorffs_alpha"]),
        "strict_hallucination_rate": float(updated["strict_hallucination_rate"]),
        "gate_status": updated["gate_status"],
    }
