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

CREATE TABLE IF NOT EXISTS llm_codings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_response_id UUID NOT NULL REFERENCES survey_responses(id) ON DELETE CASCADE,
    gateway_id UUID REFERENCES ai_gateways(id) ON DELETE SET NULL,
    gateway_model_id VARCHAR(120) NOT NULL DEFAULT '',
    codebook_version VARCHAR(40) NOT NULL DEFAULT 'CB-WORTH-V1',
    prompt_version VARCHAR(40) NOT NULL DEFAULT 'PROMPT-V1',
    primary_sub_code VARCHAR(32) NOT NULL,
    codes JSONB NOT NULL DEFAULT '[]'::jsonb,
    sentiment_polarity VARCHAR(32) NOT NULL,
    attitude_text_mismatch BOOLEAN NOT NULL DEFAULT FALSE,
    rationale TEXT NOT NULL,
    inductive_candidate JSONB,
    provenance_verified BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(32) NOT NULL DEFAULT 'VERIFIED',
    retry_count INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER,
    raw_llm_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (survey_response_id, codebook_version, prompt_version)
);

CREATE TABLE IF NOT EXISTS hitl_audit_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    codebook_version VARCHAR(40) NOT NULL DEFAULT 'CB-WORTH-V1',
    sample_ratio NUMERIC(4,2) NOT NULL DEFAULT 0.25,
    random_seed INTEGER NOT NULL DEFAULT 20261206,
    total_items INTEGER NOT NULL DEFAULT 0,
    sampled_items INTEGER NOT NULL DEFAULT 0,
    is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
    unlocked_at TIMESTAMPTZ,
    cohens_kappa NUMERIC(6,4),
    gwets_ac1 NUMERIC(6,4),
    krippendorffs_alpha NUMERIC(6,4),
    strict_hallucination_rate NUMERIC(6,4),
    gate_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hitl_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID NOT NULL REFERENCES hitl_audit_batches(id) ON DELETE CASCADE,
    llm_coding_id UUID NOT NULL REFERENCES llm_codings(id) ON DELETE CASCADE,
    auditor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    stratum_key VARCHAR(120) NOT NULL,
    human_sub_code VARCHAR(32),
    human_sentiment_polarity VARCHAR(32),
    quote_integrity_valid BOOLEAN,
    is_agreement BOOLEAN,
    auditor_notes TEXT,
    audited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (batch_id, llm_coding_id)
);

CREATE INDEX IF NOT EXISTS idx_llm_codings_response ON llm_codings(survey_response_id);
CREATE INDEX IF NOT EXISTS idx_hitl_audits_batch ON hitl_audits(batch_id);

CREATE TABLE IF NOT EXISTS ai_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gateway_id UUID REFERENCES ai_gateways(id) ON DELETE SET NULL,
    gateway_name VARCHAR(80) NOT NULL DEFAULT '',
    model_id VARCHAR(120) NOT NULL,
    task_type VARCHAR(40) NOT NULL,
    reference_id VARCHAR(120),
    prompt_tokens INTEGER NOT NULL DEFAULT 0,
    completion_tokens INTEGER NOT NULL DEFAULT 0,
    total_tokens INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_execution_logs_created ON ai_execution_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS codebooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version VARCHAR(40) NOT NULL UNIQUE,
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    codes JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    is_frozen BOOLEAN NOT NULL DEFAULT FALSE,
    frozen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS regional_market_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL UNIQUE REFERENCES regions(id) ON DELETE CASCADE,
    audit_batch_id UUID REFERENCES hitl_audit_batches(id) ON DELETE SET NULL,
    codebook_version VARCHAR(40) NOT NULL DEFAULT 'CB-WORTH-V1',
    total_respondents_coded INTEGER NOT NULL DEFAULT 0,
    total_items_coded INTEGER NOT NULL DEFAULT 0,
    dimension_ranking JSONB NOT NULL DEFAULT '[]'::jsonb,
    sentiment_map JSONB NOT NULL DEFAULT '{}'::jsonb,
    regional_needs JSONB NOT NULL DEFAULT '[]'::jsonb,
    verbatim_bank JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    locked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS strategic_baselines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL UNIQUE REFERENCES regions(id) ON DELETE CASCADE,
    market_insight_id UUID REFERENCES regional_market_insights(id) ON DELETE SET NULL,
    external_factors JSONB NOT NULL DEFAULT '[]'::jsonb,
    internal_domains JSONB NOT NULL DEFAULT '[]'::jsonb,
    internal_factors JSONB NOT NULL DEFAULT '[]'::jsonb,
    alternatives JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    locked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS qspm_individual_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    baseline_id UUID NOT NULL REFERENCES strategic_baselines(id) ON DELETE CASCADE,
    evaluator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    evaluator_name VARCHAR(120) NOT NULL,
    evaluator_role VARCHAR(60) NOT NULL,
    external_weights JSONB NOT NULL DEFAULT '{}'::jsonb,
    internal_weights JSONB NOT NULL DEFAULT '{}'::jsonb,
    attractiveness_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (baseline_id, evaluator_id)
);

CREATE TABLE IF NOT EXISTS secondary_ai_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    baseline_id UUID NOT NULL UNIQUE REFERENCES strategic_baselines(id) ON DELETE CASCADE,
    gateway_id UUID REFERENCES ai_gateways(id) ON DELETE SET NULL,
    gateway_model_id VARCHAR(120) NOT NULL DEFAULT '',
    rubric_weights JSONB NOT NULL DEFAULT '{"D1": 0.30, "D2": 0.25, "D3": 0.25, "D4": 0.20}'::jsonb,
    evaluations JSONB NOT NULL DEFAULT '[]'::jsonb,
    gates_passed JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(32) NOT NULL DEFAULT 'ready_for_review',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS comparison_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    baseline_id UUID NOT NULL UNIQUE REFERENCES strategic_baselines(id) ON DELETE CASCADE,
    spearman_rho NUMERIC(6,4),
    top_choice_match BOOLEAN,
    comparison_matrix JSONB NOT NULL DEFAULT '[]'::jsonb,
    deviations JSONB NOT NULL DEFAULT '[]'::jsonb,
    management_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    chosen_alternative_id VARCHAR(40),
    management_notes TEXT NOT NULL DEFAULT '',
    eval_perceived_usefulness INTEGER,
    eval_algorithmic_trust INTEGER,
    eval_value_alignment INTEGER,
    decided_by UUID REFERENCES users(id) ON DELETE SET NULL,
    decided_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
