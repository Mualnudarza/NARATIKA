from fastapi.testclient import TestClient

from app.db.database import init_db_and_seed
from app.main import app


def _make_answers(reason_prefix: str = "Biaya kuliah di PTS terasa cukup wajar apabila"):
    return [
        {
            "dimension_code": f"D{i}",
            "stance": "netral" if i == 8 else "ya_worth_it",
            "reason_text": f"{reason_prefix} ditinjau pada dimensi D{i} secara menyeluruh.",
            "screen_duration_seconds": 15,
        }
        for i in range(1, 9)
    ]


def test_get_survey_campaign_is_brand_neutral():
    init_db_and_seed()
    client = TestClient(app)
    resp = client.get("/api/v1/survey/batu")
    assert resp.status_code == 200
    body = resp.json()
    assert body["code"] == "BATU"
    assert "ubhinus" not in str(body).lower()
    assert "bhinneka" not in str(body).lower()


def test_submit_rejects_short_reason_under_20_chars():
    init_db_and_seed()
    client = TestClient(app)
    answers = _make_answers()
    answers[0]["reason_text"] = "Terlalu mahal sekali"  # 20? Wait: len("Terlalu mahal sekali") = 20 -> use 17 chars:
    answers[0]["reason_text"] = "Terlalu mahal aja"  # 17 chars < 20

    resp = client.post(
        "/api/v1/survey/batu/submit",
        json={
            "domicile_choice": "in_region",
            "subdistrict_name": "Batu",
            "status_segment": "siswa_sma_smk",
            "funding_scheme": "biaya_mandiri_ortu",
            "mobility_preference": "tetap_di_daerah",
            "info_channel": "media_sosial",
            "attention_check": "opsi_3",
            "duration_seconds": 120,
            "answers": answers,
        },
    )
    assert resp.status_code == 422


def test_non_consumer_valid_and_speeding_flagged():
    init_db_and_seed()
    client = TestClient(app)

    resp_ok = client.post(
        "/api/v1/survey/blitar/submit",
        json={
            "domicile_choice": "in_region",
            "subdistrict_name": "Kepanjenkidul",
            "status_segment": "pekerja_masyarakat",
            "funding_scheme": "tidak_berencana_kuliah",
            "mobility_preference": "tidak_berencana_kuliah",
            "info_channel": "tidak_pernah",
            "attention_check": "opsi_3",
            "duration_seconds": 140,
            "answers": _make_answers(),
        },
    )
    assert resp_ok.status_code == 201
    assert resp_ok.json()["is_valid_hygiene"] is True

    resp_fast = client.post(
        "/api/v1/survey/blitar/submit",
        json={
            "domicile_choice": "in_region",
            "subdistrict_name": "Kepanjenkidul",
            "status_segment": "lainnya",
            "funding_scheme": "lainnya",
            "mobility_preference": "hybrid_fleksibel",
            "info_channel": "guru_bk_sekolah",
            "other_details": {
                "status_segment": "Santri pondok pesantren",
                "funding_scheme": "Bantuan komunitas daerah",
            },
            "attention_check": "opsi_3",
            "duration_seconds": 25,
            "answers": _make_answers(),
        },
    )
    assert resp_fast.status_code == 201
    data_fast = resp_fast.json()
    assert data_fast["is_valid_hygiene"] is False
    assert data_fast["hygiene_rejection_reason"] == "EXCLUDED_SPEEDING"
