CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(40) NOT NULL CHECK (role IN ('researcher_admin', 'hitl_auditor', 'strategic_evaluator', 'executive_approver')),
    unit_jabatan VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS regions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    campaign_slug VARCHAR(50) NOT NULL UNIQUE,
    badge_label VARCHAR(160) NOT NULL DEFAULT '',
    welcome_title VARCHAR(255) NOT NULL DEFAULT '',
    form_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    province VARCHAR(80) NOT NULL DEFAULT 'Jawa Timur',
    target_min_valid INTEGER NOT NULL DEFAULT 100 CHECK (target_min_valid >= 100),
    target_max_valid INTEGER NOT NULL DEFAULT 150,
    is_survey_active BOOLEAN NOT NULL DEFAULT TRUE,
    baseline_locked BOOLEAN NOT NULL DEFAULT FALSE,
    baseline_locked_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS respondents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE RESTRICT,
    respondent_code VARCHAR(32) NOT NULL UNIQUE,
    status_segment VARCHAR(50) NOT NULL CHECK (status_segment IN (
        'siswa_sma_smk', 'gap_year', 'mahasiswa_aktif', 'alumni_muda', 'orang_tua_wali', 'pekerja_masyarakat', 'lainnya'
    )),
    funding_scheme VARCHAR(60) NOT NULL CHECK (funding_scheme IN (
        'biaya_mandiri_ortu', 'beasiswa_penuh', 'beasiswa_parsial_kerja', 'tidak_berencana_kuliah', 'lainnya'
    )),
    mobility_preference VARCHAR(60) NOT NULL CHECK (mobility_preference IN (
        'tetap_di_daerah', 'komuter', 'merantau_kota_sekitar', 'hybrid_fleksibel', 'tidak_berencana_kuliah', 'lainnya'
    )),
    info_channel VARCHAR(60) NOT NULL CHECK (info_channel IN (
        'media_sosial', 'keluarga_teman_alumni', 'guru_bk_sekolah', 'web_google', 'tidak_pernah', 'lainnya'
    )),
    other_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    subdistrict_name VARCHAR(100),
    domicile_verified BOOLEAN NOT NULL DEFAULT TRUE,
    attention_check_passed BOOLEAN NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    is_valid_hygiene BOOLEAN NOT NULL DEFAULT FALSE,
    hygiene_rejection_reason VARCHAR(120),
    ip_hash VARCHAR(64),
    device_meta JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS survey_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    respondent_id UUID NOT NULL REFERENCES respondents(id) ON DELETE CASCADE,
    dimension_code VARCHAR(10) NOT NULL CHECK (dimension_code IN ('D1','D2','D3','D4','D5','D6','D7','D8')),
    stance VARCHAR(20) NOT NULL CHECK (stance IN ('ya_worth_it', 'gak_sih', 'netral')),
    reason_text TEXT NOT NULL CHECK (char_length(trim(reason_text)) >= 20),
    char_count INTEGER GENERATED ALWAYS AS (char_length(trim(reason_text))) STORED,
    screen_duration_seconds INTEGER DEFAULT 0,
    is_gibberish_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (respondent_id, dimension_code)
);

CREATE INDEX IF NOT EXISTS idx_respondents_region_valid ON respondents(region_id, is_valid_hygiene);
CREATE INDEX IF NOT EXISTS idx_survey_responses_dim ON survey_responses(dimension_code, stance);

CREATE TABLE IF NOT EXISTS ai_gateways (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(80) NOT NULL UNIQUE,
    provider_type VARCHAR(30) NOT NULL CHECK (provider_type IN ('9router', 'openai', 'anthropic', 'openrouter', 'custom')),
    base_url TEXT NOT NULL,
    api_key_encrypted TEXT NOT NULL DEFAULT '',
    model_id VARCHAR(120) NOT NULL,
    default_temperature NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (default_temperature = 0.00),
    token_saver_header VARCHAR(10) NOT NULL DEFAULT 'off' CHECK (token_saver_header = 'off'),
    timeout_seconds INTEGER NOT NULL DEFAULT 60,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    last_tested_at TIMESTAMPTZ,
    last_test_status VARCHAR(30),
    last_test_message TEXT,
    last_latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
