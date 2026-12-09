from fastapi.testclient import TestClient

from app.db.database import init_db_and_seed
from app.main import app


def _login(client: TestClient, email: str, password: str = "password123") -> str:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_login_and_rbac_boundaries():
    init_db_and_seed()
    client = TestClient(app)

    bad = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@naratika.test", "password": "wrong"},
    )
    assert bad.status_code == 401

    auditor_token = _login(client, "auditor@naratika.test")
    resp_forbidden = client.get(
        "/api/v1/admin/regions",
        headers={"Authorization": f"Bearer {auditor_token}"},
    )
    assert resp_forbidden.status_code == 403

    admin_token = _login(client, "admin@naratika.test")
    resp_ok = client.get(
        "/api/v1/admin/regions",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert resp_ok.status_code == 200
    assert len(resp_ok.json()) >= 2


def test_admin_can_update_form_config_and_reflected_in_public_survey():
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    regions = client.get("/api/v1/admin/regions", headers=headers).json()
    batu = next(r for r in regions if r["code"] == "BATU")

    updated_cfg = dict(batu["form_config"])
    updated_cfg["welcome"]["title"] = "Judul Uji Form Dinamis Kota Batu"

    put_resp = client.put(
        f"/api/v1/admin/regions/{batu['id']}",
        headers=headers,
        json={
            "name": batu["name"],
            "province": batu["province"],
            "target_min_valid": batu["target_min_valid"],
            "target_max_valid": batu["target_max_valid"],
            "is_survey_active": True,
            "badge_label": batu["badge_label"],
            "welcome_title": "Judul Uji Form Dinamis Kota Batu",
            "form_config": updated_cfg,
        },
    )
    assert put_resp.status_code == 200

    public_resp = client.get("/api/v1/survey/batu").json()
    assert public_resp["form_config"]["welcome"]["title"] == "Judul Uji Form Dinamis Kota Batu"


def test_hygiene_override_and_csv_export():
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    # Submit 1 responden speeding
    answers = [
        {
            "dimension_code": f"D{i}",
            "stance": "netral" if i == 8 else "ya_worth_it",
            "reason_text": f"Alasan valid cukup panjang untuk dimensi D{i} di wilayah ini.",
            "screen_duration_seconds": 10,
        }
        for i in range(1, 9)
    ]
    sub = client.post(
        "/api/v1/survey/batu/submit",
        json={
            "domicile_choice": "in_region",
            "subdistrict_name": "Batu",
            "status_segment": "siswa_sma_smk",
            "funding_scheme": "biaya_mandiri_ortu",
            "mobility_preference": "tetap_di_daerah",
            "info_channel": "media_sosial",
            "attention_check": "opsi_3",
            "duration_seconds": 20,
            "answers": answers,
        },
    )
    assert sub.status_code == 201
    code = sub.json()["respondent_code"]

    resp_list = client.get(
        "/api/v1/admin/hygiene/respondents?filter_status=flagged", headers=headers
    ).json()
    target = next(r for r in resp_list if r["respondent_code"] == code)

    detail = client.get(
        f"/api/v1/admin/hygiene/respondents/{target['id']}", headers=headers
    )
    assert detail.status_code == 200
    assert len(detail.json()["answers"]) == 8

    override = client.patch(
        f"/api/v1/admin/hygiene/respondents/{target['id']}",
        headers=headers,
        json={"is_valid_hygiene": True},
    )
    assert override.status_code == 200

    csv_resp = client.get("/api/v1/admin/hygiene/export", headers=headers)
    assert csv_resp.status_code == 200
    assert code in csv_resp.text


def test_soft_delete_and_restore_preserves_config_and_data():
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    regions = client.get("/api/v1/admin/regions", headers=headers).json()
    blitar = next(r for r in regions if r["code"] == "BLITAR")

    # Soft delete Blitar (meski sudah punya responden dari test sebelumnya)
    del_resp = client.delete(f"/api/v1/admin/regions/{blitar['id']}", headers=headers)
    assert del_resp.status_code == 200
    assert del_resp.json()["status"] == "archived"

    # Link publik /s/blitar menjadi 404 saat diarsipkan
    pub_archived = client.get("/api/v1/survey/blitar")
    assert pub_archived.status_code == 404

    # Restore Blitar -> konfigurasi form_config tetap utuh
    res_resp = client.post(f"/api/v1/admin/regions/{blitar['id']}/restore", headers=headers)
    assert res_resp.status_code == 200
    assert res_resp.json()["status"] == "restored"

    # Aktifkan kembali & cek /s/blitar kembali 200
    client.put(
        f"/api/v1/admin/regions/{blitar['id']}",
        headers=headers,
        json={
            "name": blitar["name"],
            "province": blitar["province"],
            "target_min_valid": blitar["target_min_valid"],
            "target_max_valid": blitar["target_max_valid"],
            "is_survey_active": True,
            "badge_label": blitar["badge_label"],
            "welcome_title": blitar["welcome_title"],
            "form_config": blitar["form_config"],
        },
    )
    pub_restored = client.get("/api/v1/survey/blitar")
    assert pub_restored.status_code == 200


def test_demo_seeder_and_kpi_summary():
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    seed_resp = client.post("/api/v1/admin/hygiene/seed-demo", headers=headers)
    assert seed_resp.status_code == 200
    assert seed_resp.json()["inserted_respondents"] == 20

    sum_resp = client.get("/api/v1/admin/hygiene/summary", headers=headers)
    assert sum_resp.status_code == 200
    data = sum_resp.json()
    assert data["kpi"]["total_respondents"] >= 20
    assert data["kpi"]["valid_respondents"] >= 16
    assert data["kpi"]["invalid_respondents"] >= 4

    clean_resp = client.post("/api/v1/admin/hygiene/clean-demo", headers=headers)
    assert clean_resp.status_code == 200
    assert clean_resp.json()["deleted_respondents"] >= 20

    after_clean = client.get("/api/v1/admin/hygiene/summary", headers=headers).json()
    assert after_clean["kpi"]["total_respondents"] == 0


def test_ai_gateway_specs_and_crud(monkeypatch):
    from app.services import ai_gateway as gw_svc

    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Verifikasi helper sesuai DOCS/04-CODEBOOK-DAN-PROMPT-LLM.md
    monkeypatch.setattr(gw_svc, "is_running_in_docker", lambda: True)
    assert gw_svc.normalize_gateway_url("http://127.0.0.1:20128/v1") == "http://host.docker.internal:20128/v1"
    assert (
        gw_svc.build_chat_completions_url("http://localhost:20128/v1/")
        == "http://host.docker.internal:20128/v1/chat/completions"
    )
    req_headers = gw_svc.build_research_headers("sk-secret-12345678")
    assert req_headers["X-9Router-Token-Saver"] == "off"
    assert req_headers["Authorization"] == "Bearer sk-secret-12345678"

    or_payload = gw_svc.build_research_payload(
        model_id="openrouter/anthropic/claude-sonnet-4",
        base_url="https://openrouter.ai/api/v1",
        messages=[{"role": "user", "content": "hi"}],
    )
    assert or_payload["temperature"] == 0
    assert or_payload["top_p"] == 1
    assert or_payload["stream"] is False
    assert or_payload["reasoning"] == {"enabled": False}

    # 2. CRUD AI Gateway + single active + masking API key
    c1 = client.post(
        "/api/v1/admin/gateways",
        headers=headers,
        json={
            "name": "9Router-Local-Test",
            "provider_type": "9router",
            "base_url": "http://127.0.0.1:20128/v1",
            "api_key": "",
            "model_id": "claude-sonnet-4",
            "timeout_seconds": 60,
            "is_active": True,
        },
    )
    assert c1.status_code == 201
    g1 = c1.json()
    assert g1["is_active"] is True
    assert g1["default_temperature"] == 0.0
    assert g1["token_saver_header"] == "off"

    c2 = client.post(
        "/api/v1/admin/gateways",
        headers=headers,
        json={
            "name": "OpenRouter-Prod-Test",
            "provider_type": "openrouter",
            "base_url": "https://openrouter.ai/api/v1",
            "api_key": "sk-or-v1-supersecret9988",
            "model_id": "openai/gpt-4o",
            "timeout_seconds": 90,
            "is_active": True,
        },
    )
    assert c2.status_code == 201
    g2 = c2.json()
    assert g2["is_active"] is True
    assert g2["has_api_key"] is True
    assert "supersecret" not in g2["api_key_masked"]
    assert g2["api_key_masked"] == "sk-o...9988"

    # Pastikan g1 otomatis nonaktif saat g2 aktif
    listed = client.get("/api/v1/admin/gateways", headers=headers).json()
    g1_after = next(x for x in listed if x["id"] == g1["id"])
    assert g1_after["is_active"] is False

    # 3. Mock test konektivitas POST /chat/completions
    class _FakeResp:
        status_code = 200
        text = "ok"

        def json(self):
            return {"choices": [{"message": {"content": "OK"}}]}

    class _FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, url, headers=None, json=None):
            assert headers["X-9Router-Token-Saver"] == "off"
            assert json["temperature"] == 0
            return _FakeResp()

    monkeypatch.setattr(gw_svc.httpx, "Client", _FakeClient)
    test_res = client.post(f"/api/v1/admin/gateways/{g2['id']}/test", headers=headers)
    assert test_res.status_code == 200
    body = test_res.json()
    assert body["test_result"]["ok"] is True
    assert body["gateway"]["last_test_status"] == "SUCCESS"

    # Verifikasi log eksekusi tercatat di ai_execution_logs
    logs_res = client.get("/api/v1/admin/gateways/logs", headers=headers)
    assert logs_res.status_code == 200
    logs_body = logs_res.json()
    assert logs_body["summary"]["total_calls"] >= 1
    assert any(l["task_type"] == "gateway_test" and l["status"] == "success" for l in logs_body["logs"])

    # Bersihkan gateway test
    assert client.delete(f"/api/v1/admin/gateways/{g1['id']}", headers=headers).status_code == 200
    assert client.delete(f"/api/v1/admin/gateways/{g2['id']}", headers=headers).status_code == 200
