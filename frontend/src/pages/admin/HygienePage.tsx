import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  Eye,
  Languages,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface HygieneSummaryItem {
  region_id: string;
  code: string;
  name: string;
  campaign_slug: string;
  target_min_valid: number;
  target_max_valid: number;
  is_survey_active: boolean;
  total_count: number;
  valid_count: number;
  flagged_count: number;
  translated_count: number;
}

interface HygieneSummaryResponse {
  demo_seeder_enabled: boolean;
  kpi: {
    total_forms: number;
    total_respondents: number;
    valid_respondents: number;
    invalid_respondents: number;
    translated_respondents: number;
  };
  regions: HygieneSummaryItem[];
}

interface RespondentRow {
  id: string;
  respondent_code: string;
  region_code: string;
  region_name: string;
  status_segment: string;
  funding_scheme: string;
  mobility_preference: string;
  info_channel: string;
  duration_seconds: number;
  attention_check_passed: boolean;
  domicile_verified: boolean;
  is_valid_hygiene: boolean;
  hygiene_rejection_reason: string | null;
  submitted_at: string | null;
  coded_items_count?: number;
  manual_review_count?: number;
  translation_status?: 'BELUM' | 'SEBAGIAN' | 'PERLU_TINJAUAN' | 'SELESAI';
}

interface LlmCodingItem {
  id: string;
  dimension_code: string;
  primary_sub_code: string;
  codes: { sub_code: string; verbatim_quote: string }[];
  sentiment_polarity: string;
  attitude_text_mismatch: boolean;
  rationale: string;
  provenance_verified: boolean;
  status: string;
}

interface RespondentDetail extends RespondentRow {
  other_details: Record<string, string>;
  subdistrict_name: string | null;
  answers: {
    dimension_code: string;
    stance: string;
    reason_text: string;
    char_count: number;
    screen_duration_seconds: number;
    is_gibberish_flagged: boolean;
  }[];
}

const REJECTION_REASON_LABELS: Record<string, string> = {
  EXCLUDED_SPEEDING: 'Pengisian terlalu cepat',
  EXCLUDED_FAILED_AC: 'Tidak lolos cek perhatian',
  EXCLUDED_GIBBERISH: 'Jawaban tidak bermakna',
  EXCLUDED_QUOTA_FULL: 'Kuota wilayah sudah penuh',
  EXCLUDED_DOMICILE: 'Domisili di luar wilayah',
  MANUAL_EXCLUSION: 'Ditolak manual oleh peneliti',
};

function formatRejectionReason(reason: string | null): string {
  if (!reason) return 'Tidak memenuhi kriteria validasi';
  return REJECTION_REASON_LABELS[reason] ?? reason;
}

export function HygienePage() {
  const { authFetch } = useAuth();
  const [summary, setSummary] = useState<HygieneSummaryResponse | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [regionSearch, setRegionSearch] = useState('');
  const [regionActiveFilter, setRegionActiveFilter] = useState<'all' | 'active'>('all');

  const [rows, setRows] = useState<RespondentRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'flagged'>('all');
  const [respondentSearch, setRespondentSearch] = useState('');
  const [detail, setDetail] = useState<RespondentDetail | null>(null);
  const [detailCodings, setDetailCodings] = useState<LlmCodingItem[]>([]);
  const toast = useToast();
  const [seeding, setSeeding] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [confirmClean, setConfirmClean] = useState(false);
  const [codingBatch, setCodingBatch] = useState(false);
  const [codingRespondentId, setCodingRespondentId] = useState<string | null>(null);

  const loadSummary = async () => {
    const res = await authFetch('/api/v1/admin/hygiene/summary');
    if (res.ok) {
      setSummary(await res.json());
    }
  };

  const loadRespondents = async (regionId: string, filter: 'all' | 'valid' | 'flagged') => {
    const res = await authFetch(
      `/api/v1/admin/hygiene/respondents?region_id=${regionId}&filter_status=${filter}`,
    );
    if (res.ok) {
      setRows(await res.json());
    }
  };

  useEffect(() => {
    loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedRegionId) {
      loadRespondents(selectedRegionId, statusFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegionId, statusFilter]);

  const selectedRegion = useMemo(
    () => summary?.regions.find((r) => r.region_id === selectedRegionId) ?? null,
    [summary, selectedRegionId],
  );

  const filteredRegions = useMemo(() => {
    const regions = summary?.regions ?? [];
    const q = regionSearch.trim().toLowerCase();
    return regions.filter((r) => {
      if (regionActiveFilter === 'active' && !r.is_survey_active) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.campaign_slug.toLowerCase().includes(q)
      );
    });
  }, [summary, regionSearch, regionActiveFilter]);

  const filteredRows = useMemo(() => {
    const q = respondentSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.respondent_code.toLowerCase().includes(q) ||
        r.status_segment.toLowerCase().includes(q) ||
        r.funding_scheme.toLowerCase().includes(q),
    );
  }, [rows, respondentSearch]);

  const openDetail = async (id: string) => {
    const [detailRes, codingRes] = await Promise.all([
      authFetch(`/api/v1/admin/hygiene/respondents/${id}`),
      authFetch(`/api/v1/admin/coding/respondent/${id}`),
    ]);
    if (detailRes.ok) {
      setDetail(await detailRes.json());
    }
    if (codingRes.ok) {
      setDetailCodings(await codingRes.json());
    } else {
      setDetailCodings([]);
    }
  };

  const handleCodeRespondent = async (id: string) => {
    setCodingRespondentId(id);
    try {
      const res = await authFetch(`/api/v1/admin/coding/respondent/${id}`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(
          `Penerjemahan selesai (${data.verified_count ?? 0}/${data.total_items ?? 0} terverifikasi).`,
        );
        await loadSummary();
        if (selectedRegionId) {
          await loadRespondents(selectedRegionId, statusFilter);
        }
        if (detail && detail.id === id) {
          await openDetail(id);
        }
      } else {
        toast.error(data.detail ?? 'Gagal menerjemahkan responden.');
      }
    } finally {
      setCodingRespondentId(null);
    }
  };

  const handleCodeRegionBatch = async () => {
    if (!selectedRegionId) return;
    setCodingBatch(true);
    try {
      const res = await authFetch(`/api/v1/admin/coding/region/${selectedRegionId}/batch?limit=10`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(
          data.processed_respondents > 0
            ? `Selesai menerjemahkan ${data.processed_respondents} responden (${data.verified_count}/${data.total_items} butir terverifikasi).`
            : 'Semua responden valid di wilayah ini sudah diterjemahkan.',
        );
        await loadSummary();
        await loadRespondents(selectedRegionId, statusFilter);
      } else {
        toast.error(data.detail ?? 'Gagal memproses terjemahan batch.');
      }
    } finally {
      setCodingBatch(false);
    }
  };

  const handleOverride = async (id: string, makeValid: boolean) => {
    const res = await authFetch(`/api/v1/admin/hygiene/respondents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        is_valid_hygiene: makeValid,
        hygiene_rejection_reason: makeValid ? null : 'MANUAL_EXCLUSION',
      }),
    });
    if (res.ok) {
      toast.success(makeValid ? 'Responden ditandai Valid.' : 'Responden ditandai Tidak Valid.');
      await loadSummary();
      if (selectedRegionId) {
        await loadRespondents(selectedRegionId, statusFilter);
      }
      if (detail && detail.id === id) {
        await openDetail(id);
      }
    } else {
      toast.error('Gagal memperbarui status responden.');
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      const res = await authFetch('/api/v1/admin/hygiene/seed-demo', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(
          `Data simulasi berhasil diisi (${data.inserted_respondents ?? 0} responden ditambahkan).`,
        );
        await loadSummary();
        if (selectedRegionId) {
          await loadRespondents(selectedRegionId, statusFilter);
        }
      } else {
        toast.error(data.detail ?? 'Gagal mengisi data simulasi.');
      }
    } finally {
      setSeeding(false);
    }
  };

  const handleCleanDemo = async () => {
    setCleaning(true);
    try {
      const res = await authFetch('/api/v1/admin/hygiene/clean-demo', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setConfirmClean(false);
        setSelectedRegionId(null);
        setDetail(null);
        toast.success(
          `Data kuesioner dibersihkan (${data.deleted_respondents ?? 0} responden dihapus).`,
        );
        await loadSummary();
      } else {
        toast.error(data.detail ?? 'Gagal membersihkan data kuesioner.');
      }
    } finally {
      setCleaning(false);
    }
  };

  const handleExportCsv = async (regionId: string, slug: string) => {
    const res = await authFetch(`/api/v1/admin/hygiene/export?region_id=${regionId}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naratika-responden-${slug}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const kpi = summary?.kpi ?? {
    total_forms: 0,
    total_respondents: 0,
    valid_respondents: 0,
    invalid_respondents: 0,
    translated_respondents: 0,
  };

  const activeFormsCount = (summary?.regions ?? []).filter((r) => r.is_survey_active).length;

  return (
    <AdminLayout title="Responden & Validasi">
      <Stack gap={5}>
        {!selectedRegion ? (
          <>
            {/* Level 1: 4 KPI Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 16,
              }}
            >
              <div className="survey-card-surface" style={{ padding: 18 }}>
                <Stack gap={2}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="sm" color="secondary" weight="semibold">
                      TOTAL FORM AKTIF
                    </Text>
                    <Database size={16} color="#64748b" />
                  </div>
                  <Text size="xl" weight="bold">
                    {activeFormsCount} / {kpi.total_forms}
                  </Text>
                  <Text size="sm" color="secondary">
                    Kampanye daerah terdaftar
                  </Text>
                </Stack>
              </div>

              <div className="survey-card-surface" style={{ padding: 18 }}>
                <Stack gap={2}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="sm" color="secondary" weight="semibold">
                      TOTAL RESPONDEN
                    </Text>
                    <Users size={16} color="#64748b" />
                  </div>
                  <Text size="xl" weight="bold">
                    {kpi.total_respondents}
                  </Text>
                  <Text size="sm" color="secondary">
                    Seluruh kiriman masuk
                  </Text>
                </Stack>
              </div>

              <div className="survey-card-surface" style={{ padding: 18 }}>
                <Stack gap={2}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="sm" color="secondary" weight="semibold">
                      VALID / TIDAK VALID
                    </Text>
                    <CheckCircle2 size={16} color="#16a34a" />
                  </div>
                  <Text size="xl" weight="bold">
                    {kpi.valid_respondents}{' '}
                    <span style={{ fontSize: 14, fontWeight: 500, color: '#dc2626' }}>
                      / {kpi.invalid_respondents}
                    </span>
                  </Text>
                  <Text size="sm" color="secondary">
                    Hasil penyaringan kualitas data
                  </Text>
                </Stack>
              </div>

              <div className="survey-card-surface" style={{ padding: 18 }}>
                <Stack gap={2}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="sm" color="secondary" weight="semibold">
                      PENERJEMAHAN AI
                    </Text>
                    <Languages size={16} color="#64748b" />
                  </div>
                  <Text size="xl" weight="bold">
                    {kpi.translated_respondents} / {kpi.valid_respondents}
                  </Text>
                  <Text size="sm" color="secondary">
                    Siap diproses pada Sprint 3
                  </Text>
                </Stack>
              </div>
            </div>

            {/* Search, Filter & Demo Seeder Toolbar */}
            <div
              className="survey-card-surface"
              style={{
                padding: 16,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', flex: 1 }}>
                <div style={{ position: 'relative', minWidth: 240, flex: '1 1 240px', maxWidth: 340 }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748b',
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    style={{ paddingLeft: 36, width: '100%' }}
                    placeholder="Cari nama daerah atau kode..."
                    value={regionSearch}
                    onChange={(e) => setRegionSearch(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={regionActiveFilter === 'all' ? 'sp-btn-primary' : 'sp-btn-secondary'}
                    onClick={() => setRegionActiveFilter('all')}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    className={regionActiveFilter === 'active' ? 'sp-btn-primary' : 'sp-btn-secondary'}
                    onClick={() => setRegionActiveFilter('active')}
                  >
                    Aktif
                  </button>
                </div>
              </div>

              {summary?.demo_seeder_enabled && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={handleSeedDemo}
                    disabled={seeding || cleaning}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <Sparkles size={15} />
                    <span>{seeding ? 'Mengisi Data...' : 'Isi Data Simulasi'}</span>
                  </button>

                  {!confirmClean ? (
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => setConfirmClean(true)}
                      disabled={seeding || cleaning || kpi.total_respondents === 0}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        color: '#dc2626',
                      }}
                    >
                      <Trash2 size={15} />
                      <span>Bersihkan Data</span>
                    </button>
                  ) : (
                    <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="sp-btn-primary"
                        onClick={handleCleanDemo}
                        disabled={cleaning}
                        style={{ background: '#dc2626', color: '#ffffff' }}
                      >
                        {cleaning ? 'Menghapus...' : 'Ya, Hapus Semua'}
                      </button>
                      <button
                        type="button"
                        className="sp-btn-secondary"
                        onClick={() => setConfirmClean(false)}
                        disabled={cleaning}
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Region Cards 3-Column Grid */}
            {filteredRegions.length === 0 ? (
              <div className="survey-card-surface" style={{ padding: 32, textAlign: 'center' }}>
                <Text color="secondary">Tidak ada kampanye daerah yang cocok dengan pencarian.</Text>
              </div>
            ) : (
              <div className="admin-grid-3">
                {filteredRegions.map((item) => {
                  const pct = Math.min(
                    100,
                    Math.round((item.valid_count / Math.max(1, item.target_max_valid)) * 100),
                  );
                  return (
                    <button
                      key={item.region_id}
                      type="button"
                      className="survey-card-surface"
                      onClick={() => {
                        setSelectedRegionId(item.region_id);
                        setStatusFilter('all');
                        setRespondentSearch('');
                      }}
                      style={{
                        padding: 20,
                        textAlign: 'left',
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'transform 150ms ease, box-shadow 150ms ease',
                      }}
                    >
                      <Stack gap={3}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 8,
                          }}
                        >
                          <div>
                            <Text size="lg" weight="bold">
                              {item.name}
                            </Text>
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                              /s/{item.campaign_slug} · {item.code}
                            </div>
                          </div>
                          <span className={item.is_survey_active ? 'sp-badge-accent' : 'sp-badge-muted'}>
                            {item.is_survey_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>

                        <div>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 13,
                              marginBottom: 6,
                            }}
                          >
                            <span>Progres Kuota Valid</span>
                            <strong>
                              {item.valid_count} / {item.target_min_valid}–{item.target_max_valid}
                            </strong>
                          </div>
                          <div className="sp-progress-track">
                            <div className="sp-progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13,
                            color: '#475569',
                            paddingTop: 4,
                            borderTop: '1px solid #e2e8f0',
                          }}
                        >
                          <span>Total: {item.total_count}</span>
                          <span style={{ color: '#16a34a', fontWeight: 600 }}>
                            Valid: {item.valid_count}
                          </span>
                          <span style={{ color: '#dc2626', fontWeight: 600 }}>
                            Tidak Valid: {item.flagged_count}
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: 12,
                            color: '#64748b',
                          }}
                        >
                          <span>
                            Terjemahan AI: {item.translated_count}/{item.valid_count}
                          </span>
                          <span style={{ fontWeight: 700, color: '#0f172a' }}>Buka Tabel &rarr;</span>
                        </div>
                      </Stack>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Level 2: Region Respondent Table */}
            <div
              className="survey-card-surface"
              style={{
                padding: 18,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => {
                    setSelectedRegionId(null);
                    setDetail(null);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ArrowLeft size={15} />
                  <span>Daftar Daerah</span>
                </button>
                <div>
                  <Text size="lg" weight="bold">
                    {selectedRegion.name} ({selectedRegion.code})
                  </Text>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    Valid: {selectedRegion.valid_count} · Tidak Valid: {selectedRegion.flagged_count} ·
                    Target: {selectedRegion.target_min_valid}–{selectedRegion.target_max_valid}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={handleCodeRegionBatch}
                  disabled={codingBatch || selectedRegion.valid_count === 0}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Languages size={15} />
                  <span>{codingBatch ? 'Menerjemahkan...' : 'Terjemahkan Semua'}</span>
                </button>
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => handleExportCsv(selectedRegion.region_id, selectedRegion.campaign_slug)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Download size={15} />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </div>

            {/* Filter Tabs & Search */}
            <div
              className="survey-card-surface"
              style={{
                padding: 14,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(
                  [
                    { key: 'all', label: `Semua (${selectedRegion.total_count})` },
                    { key: 'valid', label: `Valid (${selectedRegion.valid_count})` },
                    { key: 'flagged', label: `Tidak Valid (${selectedRegion.flagged_count})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={statusFilter === tab.key ? 'sp-btn-primary' : 'sp-btn-secondary'}
                    onClick={() => setStatusFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', minWidth: 220, flex: '0 1 280px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748b',
                  }}
                />
                <input
                  type="text"
                  className="sp-input"
                  style={{ paddingLeft: 34, width: '100%' }}
                  placeholder="Cari kode atau segmen..."
                  value={respondentSearch}
                  onChange={(e) => setRespondentSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Respondent Table */}
            <div className="survey-card-surface" style={{ padding: 16, overflowX: 'auto' }}>
              {filteredRows.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center' }}>
                  <Text color="secondary">Belum ada data responden untuk filter ini.</Text>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Kode</th>
                      <th style={{ padding: '10px 8px' }}>Profil Responden</th>
                      <th style={{ padding: '10px 8px' }}>Durasi</th>
                      <th style={{ padding: '10px 8px' }}>Status Validasi</th>
                      <th style={{ padding: '10px 8px' }}>Penerjemahan AI</th>
                      <th style={{ padding: '10px 8px', textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 8px', fontWeight: 700 }}>{row.respondent_code}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <div>{row.status_segment}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{row.funding_scheme}</div>
                        </td>
                        <td style={{ padding: '12px 8px' }}>{row.duration_seconds} dtk</td>
                        <td style={{ padding: '12px 8px' }}>
                          {row.is_valid_hygiene ? (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#dcfce7',
                                color: '#166534',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              <CheckCircle2 size={13} />
                              Valid
                            </span>
                          ) : (
                            <div>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 10px',
                                  borderRadius: 999,
                                  background: '#fee2e2',
                                  color: '#991b1b',
                                  fontSize: 12,
                                  fontWeight: 600,
                                }}
                              >
                                <XCircle size={13} />
                                Tidak Valid
                              </span>
                              <div style={{ fontSize: 12, color: '#991b1b', marginTop: 4 }}>
                                {formatRejectionReason(row.hygiene_rejection_reason)}
                              </div>
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          {row.translation_status === 'SELESAI' ? (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#dcfce7',
                                color: '#166534',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              Selesai ({row.coded_items_count ?? 8}/8)
                            </span>
                          ) : row.translation_status === 'PERLU_TINJAUAN' ? (
                            <span
                              style={{
                                display: 'inline-flex',
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#fef3c7',
                                color: '#92400e',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              Perlu Tinjauan ({row.manual_review_count})
                            </span>
                          ) : row.translation_status === 'SEBAGIAN' ? (
                            <span className="sp-badge-accent">
                              Sebagian ({row.coded_items_count}/8)
                            </span>
                          ) : (
                            <span className="sp-badge-muted">Belum Diterjemahkan</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            {row.is_valid_hygiene && (
                              <button
                                type="button"
                                className="sp-btn-secondary"
                                onClick={() => handleCodeRespondent(row.id)}
                                disabled={codingRespondentId === row.id || codingBatch}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 10px' }}
                              >
                                <Languages size={14} />
                                <span>{codingRespondentId === row.id ? 'Proses...' : 'Terjemahkan'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="sp-btn-secondary"
                              onClick={() => openDetail(row.id)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 10px' }}
                            >
                              <Eye size={14} />
                              <span>Detail</span>
                            </button>
                            {row.is_valid_hygiene ? (
                              <button
                                type="button"
                                className="sp-btn-secondary"
                                onClick={() => handleOverride(row.id, false)}
                                style={{ padding: '6px 10px', color: '#dc2626' }}
                              >
                                Tolak
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="sp-btn-primary"
                                onClick={() => handleOverride(row.id, true)}
                                style={{ padding: '6px 10px' }}
                              >
                                Validkan
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* Respondent Detail Drawer */}
        {detail && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.45)',
              display: 'flex',
              justifyContent: 'flex-end',
              zIndex: 60,
            }}
            onClick={() => setDetail(null)}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 560,
                height: '100%',
                background: '#ffffff',
                padding: 24,
                overflowY: 'auto',
                boxShadow: '-8px 0 24px rgba(15, 23, 42, 0.14)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Stack gap={4}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text size="lg" weight="bold">
                      Detail Responden {detail.respondent_code}
                    </Text>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      {detail.region_name} · Durasi {detail.duration_seconds} detik
                    </div>
                  </div>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => setDetail(null)}
                    aria-label="Tutup detail"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: detail.is_valid_hygiene ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${detail.is_valid_hygiene ? '#bbf7d0' : '#fecaca'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      Status: {detail.is_valid_hygiene ? 'Valid' : 'Tidak Valid'}
                    </div>
                    {!detail.is_valid_hygiene && (
                      <div style={{ fontSize: 13, color: '#991b1b' }}>
                        Alasan: {formatRejectionReason(detail.hygiene_rejection_reason)}
                      </div>
                    )}
                  </div>
                  {detail.is_valid_hygiene ? (
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => handleOverride(detail.id, false)}
                      style={{ color: '#dc2626' }}
                    >
                      Tandai Tidak Valid
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="sp-btn-primary"
                      onClick={() => handleOverride(detail.id, true)}
                    >
                      Validkan Responden
                    </button>
                  )}
                </div>

                <div className="survey-card-surface" style={{ padding: 14 }}>
                  <Stack gap={2}>
                    <Text size="sm" weight="bold">
                      Profil Responden (Bagian 1)
                    </Text>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                      <div>
                        <strong>Segmen:</strong> {detail.status_segment}
                      </div>
                      <div>
                        <strong>Pendanaan:</strong> {detail.funding_scheme}
                      </div>
                      <div>
                        <strong>Mobilitas:</strong> {detail.mobility_preference}
                      </div>
                      <div>
                        <strong>Kanal Info:</strong> {detail.info_channel}
                      </div>
                      {detail.subdistrict_name && (
                        <div>
                          <strong>Kecamatan:</strong> {detail.subdistrict_name}
                        </div>
                      )}
                      {detail.other_details && Object.keys(detail.other_details).length > 0 && (
                        <div>
                          <strong>Isian Lainnya:</strong>{' '}
                          {Object.entries(detail.other_details)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' | ')}
                        </div>
                      )}
                    </div>
                  </Stack>
                </div>

                <Stack gap={3}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="sm" weight="bold">
                      Jawaban Dimensi (D1–D8) & Koding AI
                    </Text>
                    {detail.is_valid_hygiene && (
                      <button
                        type="button"
                        className="sp-btn-primary"
                        onClick={() => handleCodeRespondent(detail.id)}
                        disabled={codingRespondentId === detail.id}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
                      >
                        <Languages size={14} />
                        <span>
                          {codingRespondentId === detail.id ? 'Menerjemahkan...' : 'Terjemahkan AI'}
                        </span>
                      </button>
                    )}
                  </div>
                  {detail.answers.map((ans) => {
                    const coding = detailCodings.find((c) => c.dimension_code === ans.dimension_code);
                    return (
                      <div key={ans.dimension_code} className="survey-card-surface" style={{ padding: 14 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 6,
                          }}
                        >
                          <span className="sp-badge-accent">{ans.dimension_code}</span>
                          <span style={{ fontSize: 12, color: '#64748b' }}>
                            {ans.stance} · {ans.char_count} karakter · {ans.screen_duration_seconds} dtk
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{ans.reason_text}</p>

                        {coding && (
                          <div
                            style={{
                              marginTop: 10,
                              padding: 10,
                              borderRadius: 10,
                              background: coding.provenance_verified ? '#f0fdf4' : '#fef3c7',
                              fontSize: 12.5,
                              lineHeight: 1.5,
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 6,
                                marginBottom: 4,
                              }}
                            >
                              <strong>
                                {coding.primary_sub_code} · {coding.sentiment_polarity}
                              </strong>
                              <span style={{ fontWeight: 700 }}>
                                {coding.provenance_verified ? 'Provenance Verified' : 'Perlu Tinjauan Manual'}
                              </span>
                            </div>
                            <div style={{ color: '#334155', marginBottom: 4 }}>{coding.rationale}</div>
                            {coding.codes?.map((c, idx) => (
                              <div key={idx} style={{ color: '#475569' }}>
                                <code>{c.sub_code}</code>: &ldquo;{c.verbatim_quote}&rdquo;
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Stack>
              </Stack>
            </div>
          </div>
        )}
      </Stack>
    </AdminLayout>
  );
}
