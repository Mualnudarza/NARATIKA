import json
import secrets
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.hygiene import evaluate_hygiene

DEMO_PROFILES = [
    ("siswa_sma_smk", "biaya_mandiri_ortu", "tetap_di_daerah", "media_sosial", "ya_worth_it", 145, True),
    ("siswa_sma_smk", "beasiswa_penuh", "komuter", "guru_bk_sekolah", "netral", 180, True),
    ("gap_year", "beasiswa_parsial_kerja", "hybrid_fleksibel", "media_sosial", "ya_worth_it", 160, True),
    ("mahasiswa_aktif", "biaya_mandiri_ortu", "merantau_kota_sekitar", "keluarga_teman_alumni", "netral", 210, True),
    ("alumni_muda", "beasiswa_parsial_kerja", "tetap_di_daerah", "web_google", "ya_worth_it", 175, True),
    ("orang_tua_wali", "biaya_mandiri_ortu", "tetap_di_daerah", "keluarga_teman_alumni", "ya_worth_it", 230, True),
    ("pekerja_masyarakat", "tidak_berencana_kuliah", "tidak_berencana_kuliah", "tidak_pernah", "gak_sih", 155, True),
    ("pekerja_masyarakat", "lainnya", "hybrid_fleksibel", "media_sosial", "netral", 190, True),
    # 2 contoh tidak valid (speeding & failed attention check)
    ("siswa_sma_smk", "biaya_mandiri_ortu", "komuter", "media_sosial", "gak_sih", 28, True),
    ("gap_year", "beasiswa_penuh", "tetap_di_daerah", "web_google", "netral", 130, False),
]

DEMO_REASONS = {
    "BATU": {
        "D1": "Menurut saya biaya kuliah di PTS masih cukup berat jika uang gedung Rp12 juta dibayar sekaligus, tetapi adanya cicilan tanpa bunga sangat membantu keluarga kami.",
        "D2": "Waktu 4 tahun terasa sepadan asalkan lulusannya lebih mudah naik jabatan dibandingkan hanya mengandalkan ijazah SMA di sektor pariwisata dan jasa.",
        "D3": "Dosen yang mau membimbing di luar jam kelas dan banyak praktik kasus kerja nyata sangat menentukan kualitas, meski tugas proyeknya memang padat.",
        "D4": "Komunitas teknologi dan kewirausahaan di kampus penting untuk membangun jaringan usaha lokal di Kota Batu meski menyita waktu akhir pekan.",
        "D5": "Opsi kuliah campuran tatap muka dan online sangat menghemat ongkos transportasi ke kota sebelah, asalkan jadwal praktikum laboratorium jelas.",
        "D6": "Tambahan biaya sertifikasi profesi masih masuk akal jika perusahaan mitra benar-benar merekrut mahasiswa magang setelah lulus nanti.",
        "D7": "Akreditasi program studi yang jelas jauh lebih menenangkan orang tua daripada sekadar gedung bagus tetapi status resminya belum pasti.",
        "D8": "Faktor paling menentukan di Kota Batu adalah fleksibilitas jadwal kuliah sambil kerja dan transparansi biaya cicilan SPP per bulan.",
    },
    "BLITAR": {
        "D1": "Untuk ukuran ekonomi keluarga di Blitar, uang gedung Rp12 juta dan biaya SKS tambahan terasa tinggi sehingga beasiswa atau potongan prestasi menjadi penentu utama.",
        "D2": "Kuliah 4 tahun layak diperjuangkan kalau memang membuka peluang kerja formal dan gaji awal yang lebih stabil daripada langsung merantau.",
        "D3": "Kami tidak masalah dengan standar tugas proyek yang disiplin asalkan dosennya komunikatif dan materi kuliahnya nyambung dengan kebutuhan industri.",
        "D4": "Keberadaan komunitas bisnis UMKM dan organisasi kreatif sangat membantu mahasiswa daerah melatih kepercayaan diri sebelum terjun ke dunia kerja.",
        "D5": "Jarak tempuh dari Blitar ke kampus kota besar cukup jauh sehingga kuliah hybrid atau akses kampus yang dekat sangat mengurangi biaya kos.",
        "D6": "Program magang wajib dan penyaluran alumni harus benar-benar terbukti menyalurkan kerja, bukan sekadar syarat administratif berbayar.",
        "D7": "Status akreditasi baik dan layanan administrasi yang cepat sangat penting agar mahasiswa dari kabupaten tidak bolak-balik mengurus berkas.",
        "D8": "Yang paling menentukan di Blitar adalah biaya kuliah yang terjangkau tanpa biaya tersembunyi serta jaminan penyaluran magang kerja yang nyata.",
    },
}


def seed_demo_respondents(db: Session) -> dict[str, int]:
    """Mengisi data simulasi responden pada Kota Batu dan Blitar untuk uji coba."""
    regions = db.execute(
        text("SELECT id, code, name FROM regions WHERE code IN ('BATU', 'BLITAR') AND deleted_at IS NULL")
    ).mappings().all()

    inserted_total = 0
    for reg in regions:
        reg_id = str(reg["id"])
        reg_code = reg["code"]
        reasons_map = DEMO_REASONS.get(reg_code, DEMO_REASONS["BATU"])

        existing_count = db.execute(
            text("SELECT COUNT(*) FROM respondents WHERE region_id = :rid"),
            {"rid": reg_id},
        ).scalar_one()

        for idx, (seg, fund, mob, chan, stance, dur, ac_ok) in enumerate(DEMO_PROFILES, start=1):
            seq = existing_count + idx
            code = f"{reg_code}-SIM-{seq:03d}-{secrets.token_hex(2).upper()}"
            other_details = {"funding_scheme": "Bantuan koperasi warga"} if fund == "lainnya" else {}

            reason_list = [reasons_map[f"D{d}"] for d in range(1, 9)]
            is_valid, reason, flags = evaluate_hygiene(
                is_completed=True,
                domicile_verified=True,
                attention_check_passed=ac_ok,
                duration_seconds=dur,
                reason_texts=reason_list,
            )

            resp_id = db.execute(
                text(
                    """
                    INSERT INTO respondents (
                        region_id, respondent_code, status_segment, funding_scheme,
                        mobility_preference, info_channel, other_details, subdistrict_name,
                        domicile_verified, attention_check_passed, duration_seconds,
                        is_completed, is_valid_hygiene, hygiene_rejection_reason,
                        started_at, submitted_at
                    ) VALUES (
                        :rid, :code, :seg, :fund,
                        :mob, :chan, CAST(:other AS jsonb), :sub,
                        TRUE, :ac, :dur,
                        TRUE, :valid, :reason,
                        NOW() - (:dur * INTERVAL '1 second'), NOW()
                    )
                    RETURNING id
                    """
                ),
                {
                    "rid": reg_id,
                    "code": code,
                    "seg": seg,
                    "fund": fund,
                    "mob": mob,
                    "chan": chan,
                    "other": json.dumps(other_details),
                    "sub": "Kecamatan Batu" if reg_code == "BATU" else "Kepanjenkidul",
                    "ac": ac_ok,
                    "dur": dur,
                    "valid": is_valid,
                    "reason": reason,
                },
            ).scalar_one()

            for d_idx, r_text in enumerate(reason_list, start=1):
                dim = f"D{d_idx}"
                db.execute(
                    text(
                        """
                        INSERT INTO survey_responses (
                            respondent_id, dimension_code, stance, reason_text,
                            screen_duration_seconds, is_gibberish_flagged
                        ) VALUES (
                            :resp_id, :dim, :stance, :rtext, :sdur, :gib
                        )
                        """
                    ),
                    {
                        "resp_id": str(resp_id),
                        "dim": dim,
                        "stance": "netral" if dim == "D8" else stance,
                        "rtext": r_text,
                        "sdur": max(3, dur // 8),
                        "gib": flags[d_idx - 1],
                    },
                )
            inserted_total += 1

    db.commit()
    return {"inserted_respondents": inserted_total}


def clean_survey_data(db: Session) -> dict:
    res_answers = db.execute(text("DELETE FROM survey_responses"))
    res_respondents = db.execute(text("DELETE FROM respondents"))
    db.commit()
    return {
        "deleted_respondents": res_respondents.rowcount or 0,
        "deleted_answers": res_answers.rowcount or 0,
    }
