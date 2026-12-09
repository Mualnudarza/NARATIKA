from fastapi.testclient import TestClient

from app.db.database import init_db_and_seed
from app.main import app
from app.services import llm_coder
from app.services.hitl_audit import (
    compute_cohens_kappa,
    compute_gwets_ac1,
    compute_krippendorffs_alpha_nominal,
)


def _login(client: TestClient, email: str) -> str:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": "password123"})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_reliability_math_exact():
    perfect = [("D1-01", "D1-01"), ("D2-01", "D2-01"), ("D3-01", "D3-01"), ("D4-01", "D4-01")]
    assert compute_cohens_kappa(perfect) == 1.0
    assert compute_gwets_ac1(perfect) == 1.0
    assert compute_krippendorffs_alpha_nominal(perfect) == 1.0

    mixed = [
        ("D1-01", "D1-01"),
        ("D2-01", "D2-01"),
        ("D3-01", "D3-02"),
        ("D4-01", "D4-01"),
        ("D5-01", "D5-01"),
    ]
    assert 0.6 <= compute_cohens_kappa(mixed) < 1.0
    assert 0.6 <= compute_gwets_ac1(mixed) < 1.0
    assert 0.6 <= compute_krippendorffs_alpha_nominal(mixed) < 1.0


def test_llm_coding_provenance_retry_and_hitl_blind_audit(monkeypatch):
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Clean and seed 20 demo respondents (BATU & BLITAR)
    client.post("/api/v1/admin/hygiene/clean-demo", headers=admin_headers)
    seed_res = client.post("/api/v1/admin/hygiene/seed-demo", headers=admin_headers)
    assert seed_res.status_code == 200

    # Cleanup any leftover test gateway from an interrupted run
    existing_gws = client.get("/api/v1/admin/gateways", headers=admin_headers).json()
    for eg in existing_gws:
        if eg["name"] == "Test-Gateway-Sprint3":
            client.delete(f"/api/v1/admin/gateways/{eg['id']}", headers=admin_headers)

    # Create active test AI Gateway
    gw_res = client.post(
        "/api/v1/admin/gateways",
        headers=admin_headers,
        json={
            "name": "Test-Gateway-Sprint3",
            "provider_type": "9router",
            "base_url": "http://127.0.0.1:20128/v1",
            "api_key": "",
            "model_id": "claude-sonnet-4",
            "timeout_seconds": 30,
            "is_active": True,
        },
    )
    assert gw_res.status_code == 201
    gw_id = gw_res.json()["id"]

    # Pick 1 valid BATU respondent
    sum_data = client.get("/api/v1/admin/hygiene/summary", headers=admin_headers).json()
    batu_region = next(r for r in sum_data["regions"] if r["code"] == "BATU")
    resp_list = client.get(
        f"/api/v1/admin/hygiene/respondents?region_id={batu_region['region_id']}&filter_status=valid",
        headers=admin_headers,
    ).json()
    target_resp_id = resp_list[0]["id"]

    # Mock _invoke_gateway_once: first call for D1 returns fabricated quote (triggers 1x retry)
    call_counter = {"count": 0}

    def _fake_invoke(gateway, messages):
        import json

        call_counter["count"] += 1
        user_msg = json.loads(messages[1]["content"])
        raw_text = user_msg["raw_text"]
        q_code = user_msg["question_code"]
        sub = f"{q_code}-01"

        # Simulate hallucinated quote on very first D1 call only
        if q_code == "D1" and len(messages) == 2:
            quote = "kalimat rekayasa yang tidak ada di teks"
        else:
            quote = raw_text[:25]

        return (
            {
                "respondent_id": user_msg["respondent_id"],
                "question_code": q_code,
                "rationale": "Alasan sesuai dimensi.",
                "codes": [{"sub_code": sub, "verbatim_quote": quote}],
                "sentiment_polarity": "POS_WORTH_IT",
                "attitude_text_mismatch": False,
                "inductive_candidate": None,
            },
            120,
        )

    monkeypatch.setattr(llm_coder, "_invoke_gateway_once", _fake_invoke)

    code_res = client.post(
        f"/api/v1/admin/coding/respondent/{target_resp_id}",
        headers=admin_headers,
    )
    assert code_res.status_code == 200
    code_body = code_res.json()
    assert code_body["total_items"] == 8
    assert code_body["verified_count"] == 8
    d1_item = next(x for x in code_body["items"] if x["dimension_code"] == "D1")
    assert d1_item["retry_count"] == 1
    assert d1_item["provenance_verified"] is True

    # Summary translated_respondents should now be >= 1
    sum_after = client.get("/api/v1/admin/hygiene/summary", headers=admin_headers).json()
    assert sum_after["kpi"]["translated_respondents"] >= 1

    # Create 25% stratified HITL audit batch for BATU
    batch_res = client.post(
        "/api/v1/admin/audit/batches",
        headers=admin_headers,
        json={"region_id": batu_region["region_id"], "sample_ratio": 0.25, "random_seed": 20261206},
    )
    assert batch_res.status_code == 201
    batch_id = batch_res.json()["id"]

    # Blind mode: AI labels must be hidden before unlock
    items_res = client.get(f"/api/v1/admin/audit/batches/{batch_id}/items", headers=admin_headers)
    assert items_res.status_code == 200
    assert items_res.json()["is_unlocked"] is False
    audit_items = items_res.json()["items"]
    assert len(audit_items) >= 2
    assert audit_items[0]["llm_primary_sub_code"] is None

    # Submit blind coding matching the expected dimension sub-code
    for it in audit_items:
        sub_res = client.post(
            f"/api/v1/admin/audit/items/{it['audit_item_id']}",
            headers=admin_headers,
            json={
                "human_sub_code": f"{it['dimension_code']}-01",
                "human_sentiment_polarity": "POS_WORTH_IT",
                "quote_integrity_valid": True,
                "auditor_notes": "Sesuai",
            },
        )
        assert sub_res.status_code == 200

    # Unlock batch & verify reliability metrics
    unlock_res = client.post(f"/api/v1/admin/audit/batches/{batch_id}/unlock", headers=admin_headers)
    assert unlock_res.status_code == 200
    unlocked = unlock_res.json()
    assert unlocked["is_unlocked"] is True
    assert unlocked["cohens_kappa"] == 1.0
    assert unlocked["gwets_ac1"] == 1.0
    assert unlocked["krippendorffs_alpha"] == 1.0
    assert unlocked["strict_hallucination_rate"] == 0.0
    assert unlocked["gate_status"] == "LOLOS_FASE_2"

    # Generate & lock Regional Market Insight Profile (FR-2.7)
    gen_res = client.post(
        f"/api/v1/admin/insights/{batu_region['region_id']}/generate",
        headers=admin_headers,
    )
    assert gen_res.status_code == 200
    gen_body = gen_res.json()
    assert gen_body["total_respondents_coded"] >= 1
    assert gen_body["total_items_coded"] == 8
    assert len(gen_body["dimension_ranking"]) == 8
    assert len(gen_body["verbatim_bank"]) >= 8

    lock_res = client.post(
        f"/api/v1/admin/insights/{batu_region['region_id']}/lock",
        headers=admin_headers,
    )
    assert lock_res.status_code == 200
    assert lock_res.json()["is_locked"] is True

    exp_md = client.get(
        f"/api/v1/admin/insights/{batu_region['region_id']}/export?format=md",
        headers=admin_headers,
    )
    assert exp_md.status_code == 200
    assert "Profil Market Insight Wilayah" in exp_md.text

    # Cleanup
    client.post("/api/v1/admin/hygiene/clean-demo", headers=admin_headers)
    client.delete(f"/api/v1/admin/gateways/{gw_id}", headers=admin_headers)


def test_codebook_crud_versioning_and_freeze():
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Default CB-WORTH-V1 seeded & active
    listed = client.get("/api/v1/admin/codebooks", headers=headers)
    assert listed.status_code == 200
    cbs = listed.json()
    v1 = next(c for c in cbs if c["version"] == "CB-WORTH-V1")
    assert v1["is_active"] is True
    assert len(v1["codes"]) >= 25

    # 2. Create cloned version CB-TEST-V2 (use unique version if leftover)
    import uuid
    ver_name = f"CB-TEST-{uuid.uuid4().hex[:6]}"
    c_res = client.post(
        "/api/v1/admin/codebooks",
        headers=headers,
        json={
            "version": ver_name,
            "title": "Codebook Uji Versi 2",
            "description": "Uji CRUD dan freeze",
            "clone_from_id": v1["id"],
            "is_active": False,
        },
    )
    assert c_res.status_code == 201
    v2 = c_res.json()
    assert len(v2["codes"]) == len(v1["codes"])

    # 3. Update title & codes on v2
    updated_codes = list(v2["codes"])
    updated_codes.append(
        {
            "code_id": "IND-UJI",
            "dimension": "IND",
            "origin": "inductive",
            "label": "Tema Uji Baru",
            "definition": "Definisi uji",
            "inclusion_criteria": "Kriteria uji",
            "example_quote": "",
        }
    )
    u_res = client.put(
        f"/api/v1/admin/codebooks/{v2['id']}",
        headers=headers,
        json={"title": "Codebook Uji Versi 2 Updated", "description": "Updated", "codes": updated_codes},
    )
    assert u_res.status_code == 200
    assert len(u_res.json()["codes"]) == len(v1["codes"]) + 1

    # 4. Freeze v2 & verify edits are blocked
    f_res = client.post(f"/api/v1/admin/codebooks/{v2['id']}/freeze", headers=headers)
    assert f_res.status_code == 200
    assert f_res.json()["is_frozen"] is True

    blocked = client.put(
        f"/api/v1/admin/codebooks/{v2['id']}",
        headers=headers,
        json={"title": "Should Fail", "description": "", "codes": updated_codes},
    )
    assert blocked.status_code == 400
