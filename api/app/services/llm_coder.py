import json
import time
from typing import Any

import httpx
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.default_codebook import DEFAULT_CODEBOOK_CODES
from app.services.ai_gateway import (
    build_chat_completions_url,
    build_research_headers,
    build_research_payload,
    decrypt_api_key,
    log_ai_execution,
)

CODEBOOK_VERSION = "CB-WORTH-V1"
PROMPT_VERSION = "PROMPT-V1"

CODEBOOK_SUBCODES = [
    "D1-01", "D1-02", "D1-03",
    "D2-01", "D2-02", "D2-03",
    "D3-01", "D3-02", "D3-03",
    "D4-01", "D4-02", "D4-03",
    "D5-01", "D5-02", "D5-03",
    "D6-01", "D6-02", "D6-03",
    "D7-01", "D7-02", "D7-03",
    "D8-01", "D8-02",
    "IND-NEW", "NON-CODE",
]

SENTIMENT_POLARITIES = [
    "POS_WORTH_IT",
    "NEG_NOT_WORTH_IT",
    "COND_DEPENDENT",
    "AMBIVALENT",
]

WORTH_IT_JSON_SCHEMA: dict[str, Any] = {
    "type": "json_schema",
    "json_schema": {
        "name": "worth_it_thematic_coding_v1",
        "strict": True,
        "schema": {
            "type": "object",
            "additionalProperties": False,
            "required": [
                "respondent_id",
                "question_code",
                "rationale",
                "codes",
                "sentiment_polarity",
                "attitude_text_mismatch",
                "inductive_candidate",
            ],
            "properties": {
                "respondent_id": {"type": "string"},
                "question_code": {
                    "type": "string",
                    "enum": ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"],
                },
                "rationale": {"type": "string"},
                "codes": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 3,
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "required": ["sub_code", "verbatim_quote"],
                        "properties": {
                            "sub_code": {"type": "string", "enum": CODEBOOK_SUBCODES},
                            "verbatim_quote": {"type": "string"},
                        },
                    },
                },
                "sentiment_polarity": {"type": "string", "enum": SENTIMENT_POLARITIES},
                "attitude_text_mismatch": {"type": "boolean"},
                "inductive_candidate": {
                    "type": ["object", "null"],
                    "additionalProperties": False,
                    "required": ["proposed_theme", "justification"],
                    "properties": {
                        "proposed_theme": {"type": "string"},
                        "justification": {"type": "string"},
                    },
                },
            },
        },
    },
}

SYSTEM_PROMPT = """Anda adalah analis riset kualitatif akademik untuk penelitian persepsi "Worth It" terhadap Perguruan Tinggi Swasta (PTS).
Tugas Anda adalah mengkodekan satu jawaban terbuka responden berdasarkan codebook berikut tanpa mengubah atau mengarang kutipan:

RINGKASAN CODEBOOK DEDUKTIF:
- D1 (Biaya & Kewajaran Harga): D1-01 (Beban biaya total/uang gedung berat), D1-02 (Transparansi & rincian biaya/cicilan), D1-03 (Beasiswa/potongan prestasi penentu kelayakan).
- D2 (Pengorbanan Waktu & Peluang): D2-01 (Waktu 4 tahun vs langsung kerja/usaha), D2-02 (Fleksibilitas kuliah sambil kerja), D2-03 (Kesiapan investasi waktu jangka panjang).
- D3 (Kualitas Pembelajaran & Dosen): D3-01 (Bimbingan dosen & praktik nyata), D3-02 (Beban tugas/kurikulum terlalu teoritis), D3-03 (Fasilitas laboratorium & pendukung).
- D4 (Lingkungan & Komunitas): D4-01 (Komunitas teknologi/kewirausahaan aktif), D4-02 (Jaringan pertemanan & kolaborasi), D4-03 (Lingkungan sosial kurang relevan/menyita waktu).
- D5 (Format & Aksesibilitas): D5-01 (Kendala jarak/ongkos transportasi), D5-02 (Kebutuhan kelas hybrid/fleksibel), D5-03 (Preferensi tatap muka penuh).
- D6 (Prospek Karier & Sertifikasi): D6-01 (Program magang & penyaluran kerja mitra), D6-02 (Biaya tambahan sertifikasi/syarat pengabdian memberatkan), D6-03 (Jaringan alumni & rekam jejak kerja).
- D7 (Reputasi & Akreditasi): D7-01 (Akreditasi resmi menenangkan orang tua), D7-02 (Kesenjangan popularitas kampus vs kualitas), D7-03 (Nama baik & kepercayaan masyarakat).
- D8 (Faktor Penentu Utama): D8-01 (Dominasi faktor finansial & akses), D8-02 (Dominasi faktor kualitas, karier & fleksibilitas).
- IND-NEW: Tema baru di luar kategori deduktif (wajib isi inductive_candidate).
- NON-CODE: Jawaban tidak memiliki makna tematik yang dapat dikodekan.

ATURAN WAJIB:
1. Setiap `verbatim_quote` HARUS merupakan substring persis (sama huruf besar/kecil, tanda baca, dan ejaan) dari `raw_text`. Dilarang memparafrase atau menggabungkan dua kalimat terpisah.
2. Pilih 1 sampai 3 `codes` paling relevan. Setiap elemen `codes` HARUS objek JSON `{"sub_code": "...", "verbatim_quote": "..."}` (BUKAN string).
3. Klasifikasikan `sentiment_polarity` menjadi `POS_WORTH_IT`, `NEG_NOT_WORTH_IT`, `COND_DEPENDENT`, atau `AMBIVALENT`.
4. Keluarkan HANYA objek JSON valid tanpa markdown atau teks tambahan, persis mengikuti struktur contoh berikut:
{
  "respondent_id": "BATU-001",
  "question_code": "D1",
  "rationale": "Penjelasan singkat 2 kalimat.",
  "codes": [{"sub_code": "D1-01", "verbatim_quote": "kutipan persis dari raw_text"}],
  "sentiment_polarity": "COND_DEPENDENT",
  "attitude_text_mismatch": false,
  "inductive_candidate": null
}"""


def normalize_codes(raw_codes: Any) -> list[dict[str, str]]:
    if not isinstance(raw_codes, list):
        return []
    normalized: list[dict[str, str]] = []
    for entry in raw_codes:
        if isinstance(entry, dict):
            sub_code = str(entry.get("sub_code") or "NON-CODE").strip()
            quote = str(entry.get("verbatim_quote") or "")
            normalized.append({"sub_code": sub_code, "verbatim_quote": quote})
        elif isinstance(entry, str):
            normalized.append({"sub_code": entry.strip(), "verbatim_quote": ""})
    return normalized


def verify_quotes_provenance(codes: list[dict[str, Any]], raw_text: str) -> tuple[bool, list[str]]:
    if not codes:
        return False, ["(codes kosong)"]
    invalid_quotes: list[str] = []
    for item in codes:
        if not isinstance(item, dict):
            invalid_quotes.append(str(item))
            continue
        quote = (item.get("verbatim_quote") or "").strip()
        if not quote or quote not in raw_text:
            invalid_quotes.append(item.get("verbatim_quote") or "")
    return len(invalid_quotes) == 0, invalid_quotes


def _parse_json_content(raw_content: str) -> dict[str, Any]:
    text_clean = raw_content.strip()
    if text_clean.startswith("```"):
        lines = text_clean.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text_clean = "\n".join(lines).strip()
    return json.loads(text_clean)


def get_active_gateway(db: Session) -> dict[str, Any]:
    row = db.execute(
        text(
            """
            SELECT id, name, provider_type, base_url, api_key_encrypted, model_id, timeout_seconds
            FROM ai_gateways
            WHERE is_active = TRUE
            LIMIT 1
            """
        )
    ).mappings().first()
    if not row:
        raise ValueError("Belum ada AI Gateway yang aktif. Silakan aktifkan di menu AI Gateway.")
    return {
        "id": str(row["id"]),
        "name": row["name"],
        "provider_type": row["provider_type"],
        "base_url": row["base_url"],
        "api_key": decrypt_api_key(row["api_key_encrypted"] or ""),
        "model_id": row["model_id"],
        "timeout_seconds": row["timeout_seconds"],
    }


def _build_json_schema(sub_codes: list[str]) -> dict[str, Any]:
    schema = json.loads(json.dumps(WORTH_IT_JSON_SCHEMA))
    schema["json_schema"]["schema"]["properties"]["codes"]["items"]["properties"]["sub_code"]["enum"] = sub_codes
    return schema


def _build_system_prompt(codes: list[dict[str, Any]]) -> str:
    lines = [
        'Anda adalah analis riset kualitatif akademik untuk penelitian persepsi "Worth It" terhadap Perguruan Tinggi Swasta (PTS).',
        "Tugas Anda adalah mengkodekan satu jawaban terbuka responden berdasarkan codebook berikut tanpa mengubah atau mengarang kutipan:",
        "",
        "RINGKASAN CODEBOOK:",
    ]
    for c in codes:
        cid = c.get("code_id", "")
        dim = c.get("dimension", "")
        label = c.get("label", "")
        defn = c.get("definition", "")
        lines.append(f"- {cid} [{dim}]: {label}. {defn}")
    lines.extend(
        [
            "",
            "ATURAN WAJIB:",
            "1. Setiap `verbatim_quote` HARUS merupakan substring persis (sama huruf besar/kecil, tanda baca, dan ejaan) dari `raw_text`. Dilarang memparafrase atau menggabungkan dua kalimat terpisah.",
            '2. Pilih 1 sampai 3 `codes` paling relevan. Setiap elemen `codes` HARUS objek JSON `{"sub_code": "...", "verbatim_quote": "..."}` (BUKAN string).',
            "3. Klasifikasikan `sentiment_polarity` menjadi `POS_WORTH_IT`, `NEG_NOT_WORTH_IT`, `COND_DEPENDENT`, atau `AMBIVALENT`.",
            "4. Keluarkan HANYA objek JSON valid tanpa markdown atau teks tambahan.",
        ]
    )
    return "\n".join(lines)


def get_active_codebook(db: Session) -> dict[str, Any]:
    row = db.execute(
        text(
            """
            SELECT id, version, title, description, codes, is_frozen
            FROM codebooks
            WHERE is_active = TRUE
            LIMIT 1
            """
        )
    ).mappings().first()

    if not row:
        codes = DEFAULT_CODEBOOK_CODES
        sub_codes = [c["code_id"] for c in codes]
        return {
            "id": None,
            "version": CODEBOOK_VERSION,
            "title": "Codebook Default",
            "description": "",
            "codes": codes,
            "sub_codes": sub_codes,
            "is_frozen": False,
            "system_prompt": SYSTEM_PROMPT,
            "json_schema": WORTH_IT_JSON_SCHEMA,
        }

    codes = row["codes"] or DEFAULT_CODEBOOK_CODES
    sub_codes = [c["code_id"] for c in codes if isinstance(c, dict) and c.get("code_id")]
    if not sub_codes:
        sub_codes = CODEBOOK_SUBCODES
    return {
        "id": str(row["id"]),
        "version": row["version"],
        "title": row["title"],
        "description": row["description"],
        "codes": codes,
        "sub_codes": sub_codes,
        "is_frozen": bool(row["is_frozen"]),
        "system_prompt": _build_system_prompt(codes),
        "json_schema": _build_json_schema(sub_codes),
    }


def _invoke_gateway_once(
    gateway: dict[str, Any],
    messages: list[dict[str, str]],
    response_format: dict[str, Any] = WORTH_IT_JSON_SCHEMA,
) -> tuple[dict[str, Any], int]:
    endpoint = build_chat_completions_url(gateway["base_url"])
    headers = build_research_headers(gateway["api_key"])
    payload = build_research_payload(
        model_id=gateway["model_id"],
        base_url=gateway["base_url"],
        messages=messages,
        max_tokens=900,
        response_format=response_format,
    )

    started = time.perf_counter()
    with httpx.Client(timeout=gateway["timeout_seconds"]) as client:
        resp = client.post(endpoint, headers=headers, json=payload)
        if resp.status_code in (400, 422) and "response_format" in payload:
            fallback_payload = dict(payload)
            fallback_payload.pop("response_format", None)
            resp = client.post(endpoint, headers=headers, json=fallback_payload)
    latency_ms = int((time.perf_counter() - started) * 1000)

    if resp.status_code >= 400:
        raise RuntimeError(f"AI Gateway error HTTP {resp.status_code}: {resp.text[:300]}")

    data = resp.json()
    choices = data.get("choices") or []
    if not choices:
        raise RuntimeError("Respons AI Gateway tidak memiliki field choices.")

    choice = choices[0]
    if choice.get("finish_reason") == "length":
        raise RuntimeError("Respons LLM terpotong (finish_reason=length).")

    content = ((choice.get("message") or {}).get("content") or "").strip()
    if not content:
        raise RuntimeError("Konten respons LLM kosong.")

    parsed = _parse_json_content(content)
    usage = data.get("usage") or {}
    parsed["_usage"] = {
        "prompt_tokens": int(usage.get("prompt_tokens") or 0),
        "completion_tokens": int(usage.get("completion_tokens") or 0),
    }
    return parsed, latency_ms


def _invoke_with_audit_log(
    db: Session,
    gateway: dict[str, Any],
    messages: list[dict[str, str]],
    *,
    task_type: str,
    reference_id: str,
) -> tuple[dict[str, Any], int]:
    started = time.perf_counter()
    try:
        parsed, latency_ms = _invoke_gateway_once(gateway, messages)
        usage = parsed.pop("_usage", {}) if isinstance(parsed, dict) else {}
        log_ai_execution(
            db,
            gateway_id=gateway["id"],
            gateway_name=gateway["name"],
            model_id=gateway["model_id"],
            task_type=task_type,
            reference_id=reference_id,
            prompt_tokens=int(usage.get("prompt_tokens") or 0),
            completion_tokens=int(usage.get("completion_tokens") or 0),
            latency_ms=latency_ms,
            status="success",
        )
        return parsed, latency_ms
    except Exception as exc:
        err_latency = int((time.perf_counter() - started) * 1000)
        log_ai_execution(
            db,
            gateway_id=gateway["id"],
            gateway_name=gateway["name"],
            model_id=gateway["model_id"],
            task_type=task_type,
            reference_id=reference_id,
            prompt_tokens=0,
            completion_tokens=0,
            latency_ms=err_latency,
            status="error",
            error_message=str(exc)[:500],
        )
        db.commit()
        raise


def code_single_response_item(
    db: Session,
    gateway: dict[str, Any],
    item: dict[str, Any],
    active_codebook: dict[str, Any] | None = None,
) -> dict[str, Any]:
    cb = active_codebook or get_active_codebook(db)
    user_prompt = json.dumps(
        {
            "respondent_id": item["respondent_code"],
            "region": item["region_name"],
            "respondent_status": item["status_segment"],
            "financing_scheme": item["funding_scheme"],
            "mobility_preference": item["mobility_preference"],
            "question_code": item["dimension_code"],
            "closed_attitude": item["stance"],
            "raw_text": item["reason_text"],
        },
        ensure_ascii=False,
    )

    messages: list[dict[str, str]] = [
        {"role": "system", "content": cb["system_prompt"]},
        {"role": "user", "content": user_prompt},
    ]

    ref_id = str(item["survey_response_id"])
    parsed, latency_ms = _invoke_with_audit_log(
        db,
        gateway,
        messages,
        task_type="phase2_coding",
        reference_id=ref_id,
    )
    codes = normalize_codes(parsed.get("codes"))
    provenance_ok, invalid_quotes = verify_quotes_provenance(codes, item["reason_text"])
    retry_count = 0

    if not provenance_ok:
        retry_count = 1
        correction_msg = (
            f"Format/kutipan verbatim berikut belum valid atau tidak ditemukan persis di raw_text: {invalid_quotes}. "
            f"Pastikan `codes` berisi objek {{\"sub_code\": \"...\", \"verbatim_quote\": \"...\"}} "
            f"dan setiap `verbatim_quote` adalah substring persis dari raw_text: "
            f"{json.dumps(item['reason_text'], ensure_ascii=False)}"
        )
        messages.append({"role": "assistant", "content": json.dumps(parsed, ensure_ascii=False)})
        messages.append({"role": "user", "content": correction_msg})
        parsed, retry_latency = _invoke_with_audit_log(
            db,
            gateway,
            messages,
            task_type="phase2_coding_retry",
            reference_id=ref_id,
        )
        latency_ms += retry_latency
        codes = normalize_codes(parsed.get("codes"))
        provenance_ok, _ = verify_quotes_provenance(codes, item["reason_text"])

    primary_sub_code = codes[0]["sub_code"] if codes else "NON-CODE"
    sentiment_polarity = parsed.get("sentiment_polarity") or "AMBIVALENT"
    if sentiment_polarity not in SENTIMENT_POLARITIES:
        sentiment_polarity = "AMBIVALENT"

    status_label = "VERIFIED" if provenance_ok else "NEEDS_MANUAL_REVIEW"

    saved = db.execute(
        text(
            """
            INSERT INTO llm_codings (
                survey_response_id, gateway_id, gateway_model_id,
                codebook_version, prompt_version, primary_sub_code,
                codes, sentiment_polarity, attitude_text_mismatch,
                rationale, inductive_candidate, provenance_verified,
                status, retry_count, latency_ms, raw_llm_payload
            )
            VALUES (
                :resp_item_id, :gw_id, :gw_model,
                :cb_ver, :pr_ver, :primary_code,
                CAST(:codes AS jsonb), :polarity, :mismatch,
                :rationale, CAST(:inductive AS jsonb), :prov_ok,
                :status_label, :retry_count, :latency_ms, CAST(:raw_payload AS jsonb)
            )
            ON CONFLICT (survey_response_id, codebook_version, prompt_version)
            DO UPDATE SET
                gateway_id = EXCLUDED.gateway_id,
                gateway_model_id = EXCLUDED.gateway_model_id,
                primary_sub_code = EXCLUDED.primary_sub_code,
                codes = EXCLUDED.codes,
                sentiment_polarity = EXCLUDED.sentiment_polarity,
                attitude_text_mismatch = EXCLUDED.attitude_text_mismatch,
                rationale = EXCLUDED.rationale,
                inductive_candidate = EXCLUDED.inductive_candidate,
                provenance_verified = EXCLUDED.provenance_verified,
                status = EXCLUDED.status,
                retry_count = EXCLUDED.retry_count,
                latency_ms = EXCLUDED.latency_ms,
                raw_llm_payload = EXCLUDED.raw_llm_payload,
                created_at = NOW()
            RETURNING id, survey_response_id, primary_sub_code, codes,
                      sentiment_polarity, attitude_text_mismatch, rationale,
                      inductive_candidate, provenance_verified, status,
                      retry_count, latency_ms, created_at
            """
        ),
        {
            "resp_item_id": str(item["survey_response_id"]),
            "gw_id": gateway["id"],
            "gw_model": gateway["model_id"],
            "cb_ver": CODEBOOK_VERSION,
            "pr_ver": PROMPT_VERSION,
            "primary_code": primary_sub_code,
            "codes": json.dumps(codes, ensure_ascii=False),
            "polarity": sentiment_polarity,
            "mismatch": bool(parsed.get("attitude_text_mismatch", False)),
            "rationale": parsed.get("rationale") or "",
            "inductive": json.dumps(parsed.get("inductive_candidate"), ensure_ascii=False)
            if parsed.get("inductive_candidate") is not None
            else "null",
            "prov_ok": provenance_ok,
            "status_label": status_label,
            "retry_count": retry_count,
            "latency_ms": latency_ms,
            "raw_payload": json.dumps(parsed, ensure_ascii=False),
        },
    ).mappings().first()

    return {
        "id": str(saved["id"]),
        "survey_response_id": str(saved["survey_response_id"]),
        "dimension_code": item["dimension_code"],
        "primary_sub_code": saved["primary_sub_code"],
        "codes": saved["codes"],
        "sentiment_polarity": saved["sentiment_polarity"],
        "attitude_text_mismatch": saved["attitude_text_mismatch"],
        "rationale": saved["rationale"],
        "inductive_candidate": saved["inductive_candidate"],
        "provenance_verified": saved["provenance_verified"],
        "status": saved["status"],
        "retry_count": saved["retry_count"],
        "latency_ms": saved["latency_ms"],
    }


def code_single_respondent(db: Session, respondent_id: str) -> dict[str, Any]:
    gateway = get_active_gateway(db)
    rows = db.execute(
        text(
            """
            SELECT sr.id AS survey_response_id, sr.dimension_code, sr.stance, sr.reason_text,
                   resp.id AS respondent_id, resp.respondent_code, resp.status_segment,
                   resp.funding_scheme, resp.mobility_preference,
                   reg.name AS region_name
            FROM survey_responses sr
            JOIN respondents resp ON resp.id = sr.respondent_id
            JOIN regions reg ON reg.id = resp.region_id
            WHERE resp.id = :rid
            ORDER BY sr.dimension_code
            """
        ),
        {"rid": respondent_id},
    ).mappings().all()

    if not rows:
        raise ValueError("Responden atau jawaban survei tidak ditemukan.")

    coded_items = []
    for row in rows:
        coded_items.append(code_single_response_item(db, gateway, dict(row)))
    db.commit()

    verified_count = sum(1 for x in coded_items if x["provenance_verified"])
    manual_review_count = len(coded_items) - verified_count
    return {
        "respondent_id": respondent_id,
        "respondent_code": rows[0]["respondent_code"],
        "total_items": len(coded_items),
        "verified_count": verified_count,
        "manual_review_count": manual_review_count,
        "items": coded_items,
    }


def code_region_batch(db: Session, region_id: str, limit: int = 20) -> dict[str, Any]:
    gateway = get_active_gateway(db)
    pending_respondents = db.execute(
        text(
            """
            SELECT resp.id, resp.respondent_code
            FROM respondents resp
            WHERE resp.region_id = :region_id
              AND resp.is_valid_hygiene = TRUE
              AND EXISTS (
                  SELECT 1 FROM survey_responses sr
                  LEFT JOIN llm_codings lc
                    ON lc.survey_response_id = sr.id
                   AND lc.codebook_version = :cb_ver
                   AND lc.prompt_version = :pr_ver
                  WHERE sr.respondent_id = resp.id
                    AND lc.id IS NULL
              )
            ORDER BY resp.created_at ASC
            LIMIT :lim
            """
        ),
        {
            "region_id": region_id,
            "cb_ver": CODEBOOK_VERSION,
            "pr_ver": PROMPT_VERSION,
            "lim": limit,
        },
    ).mappings().all()

    processed_respondents = 0
    total_items = 0
    verified_count = 0
    manual_review_count = 0

    for resp_row in pending_respondents:
        rows = db.execute(
            text(
                """
                SELECT sr.id AS survey_response_id, sr.dimension_code, sr.stance, sr.reason_text,
                       resp.id AS respondent_id, resp.respondent_code, resp.status_segment,
                       resp.funding_scheme, resp.mobility_preference,
                       reg.name AS region_name
                FROM survey_responses sr
                JOIN respondents resp ON resp.id = sr.respondent_id
                JOIN regions reg ON reg.id = resp.region_id
                WHERE resp.id = :rid
                ORDER BY sr.dimension_code
                """
            ),
            {"rid": str(resp_row["id"])},
        ).mappings().all()
        for item in rows:
            res = code_single_response_item(db, gateway, dict(item))
            total_items += 1
            if res["provenance_verified"]:
                verified_count += 1
            else:
                manual_review_count += 1
        db.commit()
        processed_respondents += 1

    return {
        "region_id": region_id,
        "gateway_name": gateway["name"],
        "processed_respondents": processed_respondents,
        "total_items": total_items,
        "verified_count": verified_count,
        "manual_review_count": manual_review_count,
    }
