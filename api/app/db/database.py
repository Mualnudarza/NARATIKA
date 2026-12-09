from pathlib import Path
import json
import bcrypt
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.db.default_codebook import DEFAULT_CODEBOOK_CODES
from app.db.default_form_config import build_default_form_config

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db_and_seed() -> None:
    """Jalankan skema DDL PostgreSQL dan seed data awal secara idempoten."""
    schema_path = Path(__file__).parent / "schema.sql"
    sql_script = schema_path.read_text(encoding="utf-8")

    with engine.begin() as conn:
        conn.execute(text(sql_script))
        conn.execute(text("ALTER TABLE regions ADD COLUMN IF NOT EXISTS badge_label VARCHAR(160) NOT NULL DEFAULT ''"))
        conn.execute(text("ALTER TABLE regions ADD COLUMN IF NOT EXISTS welcome_title VARCHAR(255) NOT NULL DEFAULT ''"))
        conn.execute(text("ALTER TABLE regions ADD COLUMN IF NOT EXISTS form_config JSONB NOT NULL DEFAULT '{}'::jsonb"))
        conn.execute(text("ALTER TABLE regions ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ"))
        conn.execute(text("ALTER TABLE respondents ADD COLUMN IF NOT EXISTS other_details JSONB NOT NULL DEFAULT '{}'::jsonb"))
        conn.execute(text("ALTER TABLE respondents DROP CONSTRAINT IF EXISTS respondents_status_segment_check"))
        conn.execute(text("ALTER TABLE respondents ADD CONSTRAINT respondents_status_segment_check CHECK (status_segment IN ('siswa_sma_smk', 'gap_year', 'mahasiswa_aktif', 'alumni_muda', 'orang_tua_wali', 'pekerja_masyarakat', 'lainnya'))"))
        conn.execute(text("ALTER TABLE respondents DROP CONSTRAINT IF EXISTS respondents_funding_scheme_check"))
        conn.execute(text("ALTER TABLE respondents ADD CONSTRAINT respondents_funding_scheme_check CHECK (funding_scheme IN ('biaya_mandiri_ortu', 'beasiswa_penuh', 'beasiswa_parsial_kerja', 'tidak_berencana_kuliah', 'lainnya'))"))
        conn.execute(text("ALTER TABLE respondents DROP CONSTRAINT IF EXISTS respondents_mobility_preference_check"))
        conn.execute(text("ALTER TABLE respondents ADD CONSTRAINT respondents_mobility_preference_check CHECK (mobility_preference IN ('tetap_di_daerah', 'komuter', 'merantau_kota_sekitar', 'hybrid_fleksibel', 'tidak_berencana_kuliah', 'lainnya'))"))
        conn.execute(text("ALTER TABLE respondents DROP CONSTRAINT IF EXISTS respondents_info_channel_check"))
        conn.execute(text("ALTER TABLE respondents ADD CONSTRAINT respondents_info_channel_check CHECK (info_channel IN ('media_sosial', 'keluarga_teman_alumni', 'guru_bk_sekolah', 'web_google', 'tidak_pernah', 'lainnya'))"))

        # Seed wilayah uji (Kota Batu & Kota/Kabupaten Blitar)
        regions = [
            (
                "BATU",
                "Kota Batu",
                "batu",
                "RISET PASAR PENDIDIKAN TINGGI JAWA TIMUR · KOTA BATU",
                "Memahami Persepsi Masyarakat terhadap Nilai Pendidikan Tinggi Swasta di Kota Batu",
            ),
            (
                "BLITAR",
                "Kota/Kabupaten Blitar",
                "blitar",
                "RISET PASAR PENDIDIKAN TINGGI JAWA TIMUR · KOTA/KABUPATEN BLITAR",
                "Memahami Persepsi Masyarakat terhadap Nilai Pendidikan Tinggi Swasta di Kota/Kabupaten Blitar",
            ),
        ]
        for code, name, slug, badge_label, welcome_title in regions:
            default_cfg = json.dumps(build_default_form_config(name, badge_label, welcome_title))
            conn.execute(
                text(
                    """
                    INSERT INTO regions (code, name, campaign_slug, badge_label, welcome_title, form_config, province, target_min_valid, target_max_valid, is_survey_active)
                    VALUES (:code, :name, :slug, :badge_label, :welcome_title, CAST(:form_config AS jsonb), 'Jawa Timur', 100, 150, TRUE)
                    ON CONFLICT (code) DO UPDATE SET
                        badge_label = CASE WHEN regions.badge_label = '' THEN EXCLUDED.badge_label ELSE regions.badge_label END,
                        welcome_title = CASE WHEN regions.welcome_title = '' THEN EXCLUDED.welcome_title ELSE regions.welcome_title END,
                        form_config = CASE WHEN regions.form_config = '{}'::jsonb THEN EXCLUDED.form_config ELSE regions.form_config END
                    """
                ),
                {
                    "code": code,
                    "name": name,
                    "slug": slug,
                    "badge_label": badge_label,
                    "welcome_title": welcome_title,
                    "form_config": default_cfg,
                },
            )

        # Seed akun RBAC awal
        pw_hash = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
        users = [
            ("Darwanza (Peneliti Admin)", "admin@naratika.test", "researcher_admin", "Peneliti Magister Manajemen"),
            ("Auditor HITL Independen", "auditor@naratika.test", "hitl_auditor", "Auditor Reliabilitas Kualitatif"),
            ("Wakil Rektor UBHINUS", "warek@ubhinus.test", "strategic_evaluator", "Wakil Rektor Bidang Akademik & Pemasaran"),
            ("Dekan Fakultas UBHINUS", "dekan@ubhinus.test", "strategic_evaluator", "Dekan / Wakil Dekan"),
            ("Ketua Program Studi UBHINUS", "kaprodi@ubhinus.test", "strategic_evaluator", "Ketua Program Studi"),
            ("Kepala Pemasaran & PMB UBHINUS", "pmb@ubhinus.test", "strategic_evaluator", "Bagian Pemasaran & PMB"),
            ("Pimpinan Eksekutif UBHINUS", "rektor@ubhinus.test", "executive_approver", "Rektor / Ketua Yayasan"),
        ]
        for name, email, role, unit in users:
            conn.execute(
                text(
                    """
                    INSERT INTO users (name, email, password_hash, role, unit_jabatan, is_active)
                    VALUES (:name, :email, :pw, :role, :unit, TRUE)
                    ON CONFLICT (email) DO NOTHING
                    """
                ),
                {"name": name, "email": email, "pw": pw_hash, "role": role, "unit": unit},
            )

        # Seed codebook default CB-WORTH-V1 jika belum ada
        cb_exists = conn.execute(text("SELECT COUNT(*) FROM codebooks")).scalar() or 0
        if cb_exists == 0:
            conn.execute(
                text(
                    """
                    INSERT INTO codebooks (version, title, description, codes, is_active, is_frozen)
                    VALUES (:ver, :title, :desc, CAST(:codes AS jsonb), TRUE, FALSE)
                    """
                ),
                {
                    "ver": "CB-WORTH-V1",
                    "title": "Codebook Hibrida Persepsi Worth It PTS (v1)",
                    "desc": "Codebook deduktif-induktif berbasis dimensi D1-D8 (Braun & Clarke, 2022) untuk Kota Batu & Blitar.",
                    "codes": json.dumps(DEFAULT_CODEBOOK_CODES, ensure_ascii=False),
                },
            )
