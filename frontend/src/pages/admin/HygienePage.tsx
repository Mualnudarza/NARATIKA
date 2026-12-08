import { useEffect, useState } from 'react';
import { Download, Eye, X } from 'lucide-react';
import { Banner, Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';

interface HygieneSummaryItem {
  region_id: string;
  code: string;
  name: string;
  campaign_slug: string;
  target_min_valid: number;
  target_max_valid: number;
  total_count: number;
  valid_count: number;
  flagged_count: number;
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

export function HygienePage() {
  const { authFetch } = useAuth();
  const [summaries, setSummaries] = useState<HygieneSummaryItem[]>([]);
  const [rows, setRows] = useState<RespondentRow[]>([]);
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'flagged'>('all');
  const [detail, setDetail] = useState<RespondentDetail | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    const [sumRes, listRes] = await Promise.all([
      authFetch('/api/v1/admin/hygiene/summary'),
      authFetch(
        `/api/v1/admin/hygiene/respondents?region_id=${regionFilter}&filter_status=${statusFilter}`,
      ),
    ]);
    if (sumRes.ok) setSummaries(await sumRes.json());
    if (listRes.ok) setRows(await listRes.json());
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionFilter, statusFilter]);

  const openDetail = async (id: string) => {
    const res = await authFetch(`/api/v1/admin/hygiene/respondents/${id}`);
    if (res.ok) {
      setDetail(await res.json());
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
      setFeedback(makeValid ? 'Responden ditandai VALID.' : 'Responden dieksklusi.');
      await loadData();
      if (detail && detail.id === id) {
        await openDetail(id);
      }
    }
  };

  const handleExportCsv = async () => {
    const res = await authFetch(`/api/v1/admin/hygiene/export?region_id=${regionFilter}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'korpus-bersih-fase1.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Data Hygiene & Pemantauan Kuota">
      <Stack gap={6}>
        {feedback && <Banner status="success" title="Status Diperbarui" description={feedback} />}

        <div className="admin-grid-2">
          {summaries.map((s) => {
            const pct = Math.min(100, Math.round((s.valid_count / Math.max(1, s.target_min_valid)) * 100));
            return (
              <div key={s.region_id} className="survey-card-surface" style={{ padding: 20 }}>
                <Stack gap={3}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text weight="bold" size="lg">
                      {s.name}
                    </Text>
                    <span className="sp-badge-accent">{pct}% dari min.</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span>
                      Valid: <strong style={{ color: '#047857' }}>{s.valid_count}</strong> / {s.target_min_valid}–{s.target_max_valid}
                    </span>
                    <span style={{ color: '#be123c' }}>Flagged: {s.flagged_count}</span>
                  </div>
                  <div className="sp-progress-track">
                    <div className="sp-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </Stack>
              </div>
            );
          })}
        </div>

        <div className="survey-card-surface" style={{ padding: 20 }}>
          <Stack gap={4}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(
                  [
                    ['all', 'Semua'],
                    ['valid', 'Valid'],
                    ['flagged', 'Flagged / Excluded'],
                  ] as ['all' | 'valid' | 'flagged', string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`sp-tab-btn ${statusFilter === key ? 'sp-tab-btn--active' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  className="sp-input-inline"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  <option value="all">Semua Wilayah</option>
                  {summaries.map((s) => (
                    <option key={s.region_id} value={s.region_id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="sp-btn-primary" onClick={handleExportCsv}>
                  <Download size={15} />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Wilayah</th>
                    <th>Status & Pembiayaan</th>
                    <th>Durasi</th>
                    <th>Hygiene</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.respondent_code}</td>
                      <td>{r.region_code}</td>
                      <td>
                        <div>{r.status_segment}</div>
                        <div style={{ fontSize: 12, color: '#71717a' }}>{r.funding_scheme}</div>
                      </td>
                      <td>{r.duration_seconds}s</td>
                      <td>
                        <span
                          className={r.is_valid_hygiene ? 'sp-badge-accent' : 'sp-badge-muted'}
                          style={
                            r.is_valid_hygiene
                              ? {}
                              : { backgroundColor: '#fff1f2', color: '#be123c' }
                          }
                        >
                          {r.is_valid_hygiene ? 'VALID' : r.hygiene_rejection_reason || 'EXCLUDED'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="sp-btn-secondary"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => openDetail(r.id)}
                          >
                            <Eye size={13} />
                            <span>Detail</span>
                          </button>
                          <button
                            type="button"
                            className="sp-btn-secondary"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => handleOverride(r.id, !r.is_valid_hygiene)}
                          >
                            {r.is_valid_hygiene ? 'Eksklusi' : 'Validkan'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#71717a' }}>
                        Belum ada data responden pada filter ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Stack>
        </div>
      </Stack>

      {/* Drawer Detail Jawaban Responden */}
      {detail && (
        <div className="admin-drawer-overlay" onClick={() => setDetail(null)}>
          <div className="admin-detail-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e4e4e7',
                paddingBottom: 14,
              }}
            >
              <div>
                <Text as="h3" size="lg" weight="bold">
                  {detail.respondent_code}
                </Text>
                <Text size="sm" color="secondary">
                  {detail.region_name} &middot; Durasi: {detail.duration_seconds}s &middot; Attention:{' '}
                  {detail.attention_check_passed ? 'LOLOS' : 'GAGAL'}
                </Text>
              </div>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => setDetail(null)}
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ overflowY: 'auto', flex: 1, paddingTop: 16 }}>
              <Stack gap={4}>
                <div className="vignette-card">
                  <div className="vignette-header">Profil Bagian 1</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                    <div>Domisili: {detail.domicile_verified ? 'Dalam Daerah' : 'Luar Daerah'} ({detail.subdistrict_name || '-'})</div>
                    <div>Status: {detail.status_segment}</div>
                    <div>Pembiayaan: {detail.funding_scheme}</div>
                    <div>Mobilitas: {detail.mobility_preference}</div>
                    <div>Saluran Info: {detail.info_channel}</div>
                    {detail.other_details && Object.keys(detail.other_details).length > 0 && (
                      <div>Isian Manual Lainnya: {JSON.stringify(detail.other_details)}</div>
                    )}
                  </div>
                </div>

                <Text weight="bold">Jawaban Bagian 2 (D1–D8)</Text>
                {detail.answers.map((ans) => (
                  <div
                    key={ans.dimension_code}
                    style={{
                      border: '1px solid #e4e4e7',
                      borderRadius: 10,
                      padding: 12,
                      backgroundColor: '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="sp-badge-accent">{ans.dimension_code}</span>
                      <span className="sp-badge-muted">
                        {ans.stance} &middot; {ans.char_count} kar.
                      </span>
                    </div>
                    <Text size="sm">{ans.reason_text}</Text>
                  </div>
                ))}
              </Stack>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
