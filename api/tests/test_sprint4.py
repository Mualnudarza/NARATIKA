from fastapi.testclient import TestClient

from app.db.database import init_db_and_seed
from app.main import app
from app.services import phase3_engine
from app.services.phase3_engine import compute_primary_qspm, compute_spearman_rho


def _login(client: TestClient, email: str) -> str:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": "password123"})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_spearman_and_qspm_math():
    assert compute_spearman_rho([1.0, 2.0, 3.0, 4.0], [1.0, 2.0, 3.0, 4.0]) == 1.0
    assert compute_spearman_rho([1.0, 2.0, 3.0, 4.0], [4.0, 3.0, 2.0, 1.0]) == -1.0

    ext = [{"factor_id": "O1", "type": "OPPORTUNITY", "label": "O1"}, {"factor_id": "T1", "type": "THREAT", "label": "T1"}]
    int_f = [{"factor_id": "S1", "type": "STRENGTH", "label": "S1"}, {"factor_id": "W1", "type": "WEAKNESS", "label": "W1"}]
    alts = [{"alternative_id": "ALT-1", "title": "A1"}, {"alternative_id": "ALT-2", "title": "A2"}]
    subs = [
        {
            "external_weights": {"O1": 0.6, "T1": 0.4},
            "internal_weights": {"S1": 0.5, "W1": 0.5},
            "attractiveness_scores": {
                "O1|ALT-1": 4, "T1|ALT-1": 3, "S1|ALT-1": 4, "W1|ALT-1": 3,
                "O1|ALT-2": 2, "T1|ALT-2": 2, "S1|ALT-2": 2, "W1|ALT-2": 2,
            },
        }
    ]
    res = compute_primary_qspm(ext, int_f, alts, subs)
    assert res["ranking"][0]["alternative_id"] == "ALT-1"
    # 0.6*4 + 0.4*3 + 0.5*4 + 0.5*3 = 2.4 + 1.2 + 2.0 + 1.5 = 7.1
    assert res["ranking"][0]["stas"] == 7.1


def test_phase3_shared_baseline_dual_mode_and_comparison(monkeypatch):
    init_db_and_seed()
    client = TestClient(app)
    admin_token = _login(client, "admin@naratika.test")
    warek_token = _login(client, "warek@ubhinus.test")
    rektor_token = _login(client, "rektor@ubhinus.test")

    admin_h = {"Authorization": f"Bearer {admin_token}"}
    warek_h = {"Authorization": f"Bearer {warek_token}"}
    rektor_h = {"Authorization": f"Bearer {rektor_token}"}

    # Ensure active gateway exists
    existing_gws = client.get("/api/v1/admin/gateways", headers=admin_h).json()
    for eg in existing_gws:
        if eg["name"] == "Test-GW-Phase3":
            client.delete(f"/api/v1/admin/gateways/{eg['id']}", headers=admin_h)

    gw_res = client.post(
        "/api/v1/admin/gateways",
        headers=admin_h,
        json={
            "name": "Test-GW-Phase3",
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

    # Pick BATU region & reset baseline lock if any from prior test
    sum_data = client.get("/api/v1/admin/hygiene/summary", headers=admin_h).json()
    batu = next(r for r in sum_data["regions"] if r["code"] == "BATU")
    rid = batu["region_id"]

    # Clean strategic_baselines for BATU via direct SQL for repeatable test
    from sqlalchemy import text
    from app.db.database import SessionLocal
    db = SessionLocal()
    db.execute(text("DELETE FROM strategic_baselines WHERE region_id = :rid"), {"rid": rid})
    db.commit()
    db.close()

    # 1. Update & lock Shared Input Baseline
    ext_factors = [
        {"factor_id": "EXT-BATU-O1", "type": "OPPORTUNITY", "dimension_ref": "D4", "label": "Minat komunitas IT tinggi", "prevalence_pct": 65.0},
        {"factor_id": "EXT-BATU-T1", "type": "THREAT", "dimension_ref": "D1", "label": "Sensitivitas uang gedung", "prevalence_pct": 48.0},
    ]
    int_factors = [
        {"factor_id": "INT-1", "type": "STRENGTH", "domain_ref": "D-INT-1", "label": "Dosen praktisi aktif"},
        {"factor_id": "INT-2", "type": "WEAKNESS", "domain_ref": "D-INT-8", "label": "Anggaran promosi terbatas"},
    ]
    alternatives = [
        {"alternative_id": "ALT-1", "title": "Program Beasiswa & Komunitas IT", "description": "Fokus skema cicilan & komunitas", "target_segment": "Calon Mahasiswa"},
        {"alternative_id": "ALT-2", "title": "Kelas Hybrid Fleksibel", "description": "Fokus kuliah sambil kerja", "target_segment": "Pekerja"},
        {"alternative_id": "ALT-3", "title": "Kampanye Reputasi Akreditasi", "description": "Sosialisasi ke orang tua", "target_segment": "Orang Tua"},
    ]
    upd = client.put(
        f"/api/v1/admin/phase3/baselines/{rid}",
        headers=admin_h,
        json={
            "external_factors": ext_factors,
            "internal_domains": phase3_engine.DEFAULT_INTERNAL_DOMAINS,
            "internal_factors": int_factors,
            "alternatives": alternatives,
        },
    )
    assert upd.status_code == 200

    lck = client.post(f"/api/v1/admin/phase3/baselines/{rid}/lock", headers=admin_h)
    assert lck.status_code == 200
    assert lck.json()["baseline"]["is_locked"] is True

    # 2. Submit Primary QSPM by Warek
    p_res = client.post(
        f"/api/v1/admin/phase3/baselines/{rid}/primary-submit",
        headers=warek_h,
        json={
            "external_weights": {"EXT-BATU-O1": 0.6, "EXT-BATU-T1": 0.4},
            "internal_weights": {"INT-1": 0.5, "INT-2": 0.5},
            "attractiveness_scores": {
                "EXT-BATU-O1|ALT-1": 4, "EXT-BATU-T1|ALT-1": 4, "INT-1|ALT-1": 4, "INT-2|ALT-1": 3,
                "EXT-BATU-O1|ALT-2": 3, "EXT-BATU-T1|ALT-2": 3, "INT-1|ALT-2": 3, "INT-2|ALT-2": 2,
                "EXT-BATU-O1|ALT-3": 2, "EXT-BATU-T1|ALT-3": 2, "INT-1|ALT-3": 2, "INT-2|ALT-3": 2,
            },
        },
    )
    assert p_res.status_code == 200
    assert p_res.json()["primary_result"]["ranking"][0]["alternative_id"] == "ALT-1"

    # 3. Mock Mode Secondary AI & run
    def _fake_sec(gateway, messages, response_format=None):
        return (
            {
                "evaluations": [
                    {
                        "alternative_id": "ALT-1",
                        "scores": {"D1": 4, "D2": 4, "D3": 3, "D4": 4},
                        "evidence_refs": ["EXT-BATU-O1", "INT-1"],
                        "rationale": {"D1": "Pasar cocok", "D2": "Dosen siap", "D3": "Biaya wajar", "D4": "Unggul"},
                        "strategic_narrative": "Alternatif 1 paling sesuai dengan kebutuhan pasar Kota Batu.",
                    },
                    {
                        "alternative_id": "ALT-2",
                        "scores": {"D1": 3, "D2": 3, "D3": 3, "D4": 3},
                        "evidence_refs": ["EXT-BATU-T1", "INT-2"],
                        "rationale": {"D1": "Cukup", "D2": "Cukup", "D3": "Cukup", "D4": "Cukup"},
                        "strategic_narrative": "Alternatif 2 moderat.",
                    },
                    {
                        "alternative_id": "ALT-3",
                        "scores": {"D1": 2, "D2": 2, "D3": 2, "D4": 2},
                        "evidence_refs": ["EXT-BATU-T1"],
                        "rationale": {"D1": "Kurang", "D2": "Kurang", "D3": "Kurang", "D4": "Kurang"},
                        "strategic_narrative": "Alternatif 3 kurang prioritas.",
                    },
                ]
            },
            150,
        )

    monkeypatch.setattr(phase3_engine, "_invoke_gateway_once", _fake_sec)
    sec_res = client.post(f"/api/v1/admin/phase3/baselines/{rid}/secondary-run", headers=admin_h)
    assert sec_res.status_code == 200
    body = sec_res.json()
    assert body["secondary_result"]["gates_passed"]["all_passed"] is True
    assert body["comparison"]["spearman_rho"] == 1.0
    assert body["comparison"]["top_choice_match"] is True

    # 4. Save Management Decision by Rektor & Export MD
    dec_res = client.post(
        f"/api/v1/admin/phase3/baselines/{rid}/decision",
        headers=rektor_h,
        json={
            "management_status": "APPROVED",
            "chosen_alternative_id": "ALT-1",
            "management_notes": "Disetujui untuk pilot Kota Batu.",
            "eval_perceived_usefulness": 5,
            "eval_algorithmic_trust": 4,
            "eval_value_alignment": 5,
        },
    )
    assert dec_res.status_code == 200
    assert dec_res.json()["decision"]["management_status"] == "APPROVED"

    exp_res = client.get(f"/api/v1/admin/phase3/baselines/{rid}/export", headers=rektor_h)
    assert exp_res.status_code == 200
    assert "Laporan Komparasi Strategis Dual-Mode" in exp_res.text

    # Cleanup
    client.delete(f"/api/v1/admin/gateways/{gw_id}", headers=admin_h)
