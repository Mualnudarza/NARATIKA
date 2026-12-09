import json
import math
import time
from typing import Any

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.ai_gateway import log_ai_execution
from app.services.llm_coder import _invoke_gateway_once, get_active_gateway

RUBRIC_WEIGHTS = {"D1": 0.30, "D2": 0.25, "D3": 0.25, "D4": 0.20}

DEFAULT_INTERNAL_DOMAINS = [
    {"domain_code": "D-INT-1", "label": "SDM & Kualitas Dosen", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-2", "label": "Kurikulum & Akademik", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-3", "label": "Fasilitas & Infrastruktur", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-4", "label": "Teknologi & Sistem Digital", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-5", "label": "Struktur Keuangan & Skema Biaya", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-6", "label": "Program Unggulan & Ekosistem Komunitas", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-7", "label": "Proses Bisnis & Layanan Administrasi", "respondent_name": "", "notes": ""},
    {"domain_code": "D-INT-8", "label": "Keterbatasan Sumber Daya Saat Ini", "respondent_name": "", "notes": ""},
]


def build_external_factors_from_insight(insight: dict[str, Any], region_code: str) -> list[dict[str, Any]]:
    factors: list[dict[str, Any]] = []
    dim_ranking = insight.get("dimension_ranking") or []
    o_idx = 1
    t_idx = 1
    for d in dim_ranking[:8]:
        dim = d.get("dimension_code", "D1")
        pos_cond = round(float(d.get("pos_pct", 0)) + float(d.get("cond_pct", 0)), 1)
        neg = round(float(d.get("neg_pct", 0)), 1)
        if neg >= 30.0 or t_idx <= o_idx - 2:
            factors.append(
                {
                    "factor_id": f"EXT-{region_code}-T{t_idx}",
                    "type": "THREAT",
                    "dimension_ref": dim,
                    "label": f"[{dim}] {neg}% responden menilai aspek ini belum worth it / menjadi hambatan utama di wilayah {region_code}.",
                    "prevalence_pct": neg,
                }
            )
            t_idx += 1
        else:
            factors.append(
                {
                    "factor_id": f"EXT-{region_code}-O{o_idx}",
                    "type": "OPPORTUNITY",
                    "dimension_ref": dim,
                    "label": f"[{dim}] {pos_cond}% responden menilai aspek ini layak/bersyarat sebagai pendorong keputusan kuliah PTS di {region_code}.",
                    "prevalence_pct": pos_cond,
                }
            )
            o_idx += 1
    return factors[:8]


def _assign_midranks(values: list[float]) -> list[float]:
    n = len(values)
    indexed = sorted(enumerate(values), key=lambda x: -x[1])
    ranks = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and abs(indexed[j + 1][1] - indexed[i][1]) < 1e-9:
            j += 1
        avg_rank = (i + 1 + j + 1) / 2.0
        for k in range(i, j + 1):
            ranks[indexed[k][0]] = avg_rank
        i = j + 1
    return ranks


def _z_scores(values: list[float]) -> list[float]:
    n = len(values)
    if n == 0:
        return []
    mean = sum(values) / n
    var = sum((v - mean) ** 2 for v in values) / n
    sd = math.sqrt(var)
    if sd < 1e-9:
        return [0.0] * n
    return [round((v - mean) / sd, 4) for v in values]


def compute_spearman_rho(ranks_p: list[float], ranks_s: list[float]) -> float:
    n = len(ranks_p)
    if n < 2 or n != len(ranks_s):
        return 0.0
    mean_p = sum(ranks_p) / n
    mean_s = sum(ranks_s) / n
    num = sum((rp - mean_p) * (rs - mean_s) for rp, rs in zip(ranks_p, ranks_s))
    den_p = math.sqrt(sum((rp - mean_p) ** 2 for rp in ranks_p))
    den_s = math.sqrt(sum((rs - mean_s) ** 2 for rs in ranks_s))
    if den_p < 1e-12 or den_s < 1e-12:
        return 1.0 if ranks_p == ranks_s else 0.0
    return round(num / (den_p * den_s), 4)


def compute_primary_qspm(
    external_factors: list[dict[str, Any]],
    internal_factors: list[dict[str, Any]],
    alternatives: list[dict[str, Any]],
    submissions: list[dict[str, Any]],
) -> dict[str, Any]:
    if not submissions or not alternatives:
        return {"evaluator_count": len(submissions), "mean_weights": {}, "ranking": [], "near_tie": False}

    k = len(submissions)
    all_factors = external_factors + internal_factors
    mean_weights: dict[str, float] = {}

    for f in external_factors:
        fid = f["factor_id"]
        mean_weights[fid] = round(sum(float(s["external_weights"].get(fid, 0.0)) for s in submissions) / k, 4)
    for f in internal_factors:
        fid = f["factor_id"]
        mean_weights[fid] = round(sum(float(s["internal_weights"].get(fid, 0.0)) for s in submissions) / k, 4)

    alt_totals: list[float] = []
    alt_details: list[dict[str, Any]] = []

    for alt in alternatives:
        aid = alt["alternative_id"]
        stas = 0.0
        tas_rows = []
        for f in all_factors:
            fid = f["factor_id"]
            key = f"{fid}|{aid}"
            mean_as = sum(float(s["attractiveness_scores"].get(key, 0.0)) for s in submissions) / k
            tas = mean_weights[fid] * mean_as
            stas += tas
            tas_rows.append(
                {
                    "factor_id": fid,
                    "mean_weight": mean_weights[fid],
                    "mean_as": round(mean_as, 2),
                    "tas": round(tas, 4),
                }
            )
        stas_rounded = round(stas, 4)
        alt_totals.append(stas_rounded)
        alt_details.append(
            {
                "alternative_id": aid,
                "title": alt["title"],
                "stas": stas_rounded,
                "norm_score": round((stas_rounded / 8.0) * 100.0, 2),
                "tas_breakdown": tas_rows,
            }
        )

    ranks = _assign_midranks(alt_totals)
    z_vals = _z_scores(alt_totals)
    for idx, item in enumerate(alt_details):
        item["rank"] = ranks[idx]
        item["z_score"] = z_vals[idx]

    sorted_ranking = sorted(alt_details, key=lambda x: (x["rank"], -x["stas"]))
    near_tie = False
    if len(sorted_ranking) >= 2:
        near_tie = abs(sorted_ranking[0]["stas"] - sorted_ranking[1]["stas"]) <= 0.05

    return {
        "evaluator_count": k,
        "mean_weights": mean_weights,
        "ranking": sorted_ranking,
        "near_tie": near_tie,
    }


def _build_secondary_prompt() -> str:
    return """Anda adalah evaluator strategi perguruan tinggi (Mode Secondary AI-Assisted).
Evaluasilah setiap alternatif strategi HANYA berdasarkan SharedInputBaseline JSON yang diberikan. Dilarang mengarang faktor baru di luar baseline.

Untuk SETIAP alternatif strategi, berikan skor rubrik skala integer 1 sampai 4 pada 4 dimensi:
- D1: Kesesuaian Pasar Daerah (bobot 0.30)
- D2: Kesiapan Kapabilitas Internal (bobot 0.25)
- D3: Kelayakan Sumber Daya & Biaya (bobot 0.25)
- D4: Dampak Daya Saing (bobot 0.20)

Sertakan `evidence_refs` berupa array `factor_id` yang PERSIS ada di `external_factors` atau `internal_factors` baseline, `rationale` singkat per dimensi, dan `strategic_narrative` (A-B-C-D).
Keluarkan HANYA objek JSON valid dengan format:
{
  "evaluations": [
    {
      "alternative_id": "ALT-1",
      "scores": {"D1": 4, "D2": 3, "D3": 3, "D4": 4},
      "evidence_refs": ["EXT-BATU-O1", "INT-1"],
      "rationale": {"D1": "...", "D2": "...", "D3": "...", "D4": "..."},
      "strategic_narrative": "..."
    }
  ]
}"""


def run_secondary_ai_assessment(db: Session, baseline_id: str) -> dict[str, Any]:
    row = db.execute(
        text(
            """
            SELECT sb.*, r.code AS region_code, r.name AS region_name
            FROM strategic_baselines sb
            JOIN regions r ON r.id = sb.region_id
            WHERE sb.id = :bid
            """
        ),
        {"bid": baseline_id},
    ).mappings().first()
    if not row:
        raise ValueError("Baseline strategis tidak ditemukan.")
    if not row["is_locked"]:
        raise ValueError("Shared Input Baseline wajib dikunci sebelum menjalankan Mode Secondary AI.")

    gateway = get_active_gateway(db)

    baseline_payload = {
        "target_region": row["region_name"],
        "external_factors": row["external_factors"],
        "internal_domains": row["internal_domains"],
        "internal_factors": row["internal_factors"],
        "alternatives": row["alternatives"],
    }
    valid_factor_ids = {
        f["factor_id"]
        for f in (row["external_factors"] or []) + (row["internal_factors"] or [])
        if isinstance(f, dict) and f.get("factor_id")
    }

    messages = [
        {"role": "system", "content": _build_secondary_prompt()},
        {"role": "user", "content": json.dumps(baseline_payload, ensure_ascii=False)},
    ]

    started = time.perf_counter()
    try:
        parsed, latency_ms = _invoke_gateway_once(gateway, messages, response_format=None)
        usage = parsed.pop("_usage", {}) if isinstance(parsed, dict) else {}
        log_ai_execution(
            db,
            gateway_id=gateway["id"],
            gateway_name=gateway["name"],
            model_id=gateway["model_id"],
            task_type="phase3_secondary",
            reference_id=str(baseline_id),
            prompt_tokens=int(usage.get("prompt_tokens") or 0),
            completion_tokens=int(usage.get("completion_tokens") or 0),
            latency_ms=latency_ms,
            status="success",
        )
    except Exception as exc:
        err_latency = int((time.perf_counter() - started) * 1000)
        log_ai_execution(
            db,
            gateway_id=gateway["id"],
            gateway_name=gateway["name"],
            model_id=gateway["model_id"],
            task_type="phase3_secondary",
            reference_id=str(baseline_id),
            prompt_tokens=0,
            completion_tokens=0,
            latency_ms=err_latency,
            status="error",
            error_message=str(exc)[:500],
        )
        db.commit()
        raise

    raw_evals = parsed.get("evaluations") or []
    eval_by_alt = {e.get("alternative_id"): e for e in raw_evals if isinstance(e, dict)}

    alternatives = row["alternatives"] or []
    computed_evals: list[dict[str, Any]] = []
    sais_values: list[float] = []

    quality_ok = True
    provenance_ok = True
    explainability_ok = True

    for alt in alternatives:
        aid = alt["alternative_id"]
        ev = eval_by_alt.get(aid) or {}
        scores = ev.get("scores") or {}

        sais = 0.0
        clean_scores: dict[str, int] = {}
        for dim, w in RUBRIC_WEIGHTS.items():
            raw_val = scores.get(dim)
            if not isinstance(raw_val, (int, float)) or int(raw_val) < 1 or int(raw_val) > 4:
                quality_ok = False
                val = 1
            else:
                val = int(raw_val)
            clean_scores[dim] = val
            sais += w * val

        refs = [str(r) for r in (ev.get("evidence_refs") or [])]
        if not refs or not all(r in valid_factor_ids for r in refs):
            provenance_ok = False

        narrative = str(ev.get("strategic_narrative") or "").strip()
        rationale = ev.get("rationale") or {}
        if not narrative or not isinstance(rationale, dict) or len(rationale) < 4:
            explainability_ok = False

        sais_rounded = round(sais, 4)
        sais_values.append(sais_rounded)
        computed_evals.append(
            {
                "alternative_id": aid,
                "title": alt["title"],
                "scores": clean_scores,
                "sais": sais_rounded,
                "norm_score": round(((sais_rounded - 1.0) / 3.0) * 100.0, 2),
                "evidence_refs": refs,
                "rationale": rationale,
                "strategic_narrative": narrative,
            }
        )

    ranks = _assign_midranks(sais_values)
    z_vals = _z_scores(sais_values)
    for idx, item in enumerate(computed_evals):
        item["rank"] = ranks[idx]
        item["z_score"] = z_vals[idx]

    sorted_evals = sorted(computed_evals, key=lambda x: (x["rank"], -x["sais"]))
    gates_passed = {
        "quality": quality_ok,
        "provenance": provenance_ok,
        "explainability": explainability_ok,
        "accountability": True,
        "all_passed": quality_ok and provenance_ok and explainability_ok,
    }
    status_label = "ready_for_review" if gates_passed["all_passed"] else "failed_gates"

    saved = db.execute(
        text(
            """
            INSERT INTO secondary_ai_assessments (
                baseline_id, gateway_id, gateway_model_id, rubric_weights,
                evaluations, gates_passed, status
            )
            VALUES (
                :bid, :gw_id, :gw_model, CAST(:rw AS jsonb),
                CAST(:evals AS jsonb), CAST(:gates AS jsonb), :status_label
            )
            ON CONFLICT (baseline_id)
            DO UPDATE SET
                gateway_id = EXCLUDED.gateway_id,
                gateway_model_id = EXCLUDED.gateway_model_id,
                evaluations = EXCLUDED.evaluations,
                gates_passed = EXCLUDED.gates_passed,
                status = EXCLUDED.status,
                updated_at = NOW()
            RETURNING id, baseline_id, gateway_model_id, rubric_weights,
                      evaluations, gates_passed, status, updated_at
            """
        ),
        {
            "bid": baseline_id,
            "gw_id": gateway["id"],
            "gw_model": gateway["model_id"],
            "rw": json.dumps(RUBRIC_WEIGHTS),
            "evals": json.dumps(sorted_evals, ensure_ascii=False),
            "gates": json.dumps(gates_passed),
            "status_label": status_label,
        },
    ).mappings().first()
    db.commit()

    return {
        "id": str(saved["id"]),
        "baseline_id": str(saved["baseline_id"]),
        "gateway_model_id": saved["gateway_model_id"],
        "rubric_weights": saved["rubric_weights"],
        "evaluations": saved["evaluations"],
        "gates_passed": saved["gates_passed"],
        "status": saved["status"],
        "updated_at": saved["updated_at"].isoformat() if saved["updated_at"] else None,
    }


def compute_head_to_head(
    alternatives: list[dict[str, Any]],
    primary_res: dict[str, Any],
    secondary_res: dict[str, Any] | None,
) -> dict[str, Any] | None:
    p_list = primary_res.get("ranking") or []
    s_list = (secondary_res or {}).get("evaluations") or []
    if not p_list or not s_list:
        return None

    p_map = {item["alternative_id"]: item for item in p_list}
    s_map = {item["alternative_id"]: item for item in s_list}

    ranks_p: list[float] = []
    ranks_s: list[float] = []
    matrix: list[dict[str, Any]] = []

    for alt in alternatives:
        aid = alt["alternative_id"]
        p = p_map.get(aid)
        s = s_map.get(aid)
        if not p or not s:
            continue
        ranks_p.append(float(p["rank"]))
        ranks_s.append(float(s["rank"]))
        matrix.append(
            {
                "alternative_id": aid,
                "title": alt["title"],
                "stas": p["stas"],
                "primary_rank": p["rank"],
                "primary_norm": p["norm_score"],
                "sais": s["sais"],
                "secondary_rank": s["rank"],
                "secondary_norm": s["norm_score"],
                "delta_z": round(float(s["z_score"]) - float(p["z_score"]), 4),
                "delta_norm": round(float(s["norm_score"]) - float(p["norm_score"]), 2),
            }
        )

    rho = compute_spearman_rho(ranks_p, ranks_s)
    p_top = p_list[0]["alternative_id"] if p_list else None
    s_top = s_list[0]["alternative_id"] if s_list else None
    top_match = p_top == s_top and p_top is not None

    return {
        "spearman_rho": rho,
        "top_choice_match": top_match,
        "matrix": sorted(matrix, key=lambda x: x["primary_rank"]),
    }


def render_phase3_markdown(
    region_name: str,
    baseline: dict[str, Any],
    primary_res: dict[str, Any],
    secondary_res: dict[str, Any] | None,
    comparison: dict[str, Any] | None,
    decision: dict[str, Any] | None,
) -> str:
    lines = [
        f"# Laporan Komparasi Strategis Dual-Mode — {region_name}",
        "",
        "## 1. Market Insight (Faktor Eksternal O/T)",
    ]
    for f in baseline.get("external_factors") or []:
        lines.append(f"- **{f['factor_id']} ({f['type']})**: {f['label']}")

    lines.extend(["", "## 2. Internal Condition (Faktor Internal S/W)"])
    for f in baseline.get("internal_factors") or []:
        lines.append(f"- **{f['factor_id']} ({f['type']})**: {f['label']}")

    lines.extend(["", "## 3. Strategic Alternatives"])
    for a in baseline.get("alternatives") or []:
        lines.append(f"- **{a['alternative_id']} — {a['title']}**: {a.get('description', '')}")

    lines.extend(["", "## 4. Strategic Evaluation (Primary QSPM vs Secondary AI)"])
    if comparison:
        lines.append(f"- **Spearman Rank Correlation (rho)**: {comparison['spearman_rho']}")
        lines.append(f"- **Top-Choice Match**: {'MATCH' if comparison['top_choice_match'] else 'MISMATCH'}")
        lines.append("")
        lines.append("| Alternatif | STAS (Primary) | Rank P | SAIS (Secondary) | Rank S | Delta Z |")
        lines.append("|---|---:|---:|---:|---:|---:|")
        for row in comparison["matrix"]:
            lines.append(
                f"| {row['alternative_id']} | {row['stas']} | {row['primary_rank']} | {row['sais']} | {row['secondary_rank']} | {row['delta_z']} |"
            )

    lines.extend(["", "## 5. Recommended Strategy & Rationale"])
    if primary_res.get("ranking"):
        top_p = primary_res["ranking"][0]
        lines.append(f"- **Rekomendasi Primary (QSPM)**: {top_p['alternative_id']} — {top_p['title']} (STAS={top_p['stas']})")
    if secondary_res and secondary_res.get("evaluations"):
        top_s = secondary_res["evaluations"][0]
        lines.append(f"- **Rekomendasi Secondary (AI)**: {top_s['alternative_id']} — {top_s['title']} (SAIS={top_s['sais']})")
        lines.append(f"- **Narasi AI**: {top_s.get('strategic_narrative', '')}")

    lines.extend(["", "## 6. Management Decision & Evaluasi"])
    if decision:
        lines.append(f"- **Status Keputusan**: {decision.get('management_status', 'PENDING')}")
        lines.append(f"- **Strategi Dipilih**: {decision.get('chosen_alternative_id') or '-'}")
        lines.append(f"- **Catatan Pimpinan**: {decision.get('management_notes') or '-'}")

    return "\n".join(lines) + "\n"
