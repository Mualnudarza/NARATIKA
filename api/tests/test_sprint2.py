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
