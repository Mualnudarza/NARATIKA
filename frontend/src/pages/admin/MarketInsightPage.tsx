import { useEffect, useState } from 'react';
import { BarChart3, Download, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface DimensionRank {
  dimension_code: string;
  total: number;
  pos_pct: number;
  cond_pct: number;
  neg_pct: number;
  amb_pct: number;
}

interface RegionalNeed {
  sub_code: string;
  frequency: number;
  pct: number;
  proposed_theme?: string;
  justification?: string;
  dimension_code?: string;
}

interface VerbatimItem {
  respondent_code: string;
  status_segment: string;
  dimension_code: string;
  sub_code: string;
  sentiment_polarity: string;
  verbatim_quote: string;
}

interface MarketInsightItem {
  id: string | null;
  region_id: string;
  region_code: string;
  region_name: string;
  is_generated: boolean;
  is_locked: boolean;
  locked_at?: string | null;
  codebook_version?: string;
  total_respondents_coded: number;
  total_items_coded: number;
  dimension_ranking: DimensionRank[];
  sentiment_map: {
    overall?: Record<string, number>;
  };
  regional_needs: RegionalNeed[];
  verbatim_bank: VerbatimItem[];
}

export function MarketInsightPage() {
  const { authFetch, user } = useAuth();
  const toast = useToast();

  const [insights, setInsights] = useState<MarketInsightItem[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [locking, setLocking] = useState(false);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/v1/admin/insights');
      if (res.ok) {
        const list: MarketInsightItem[] = await res.json();
        setInsights(list);
        if (list.length > 0 && !selectedRegionId) {
          setSelectedRegionId(list[0].region_id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = insights.find((i) => i.region_id === selectedRegionId) ?? null;
  const isAdmin = user?.role === 'researcher_admin';

  const handleGenerate = async () => {
    if (!active) return;
    setGenerating(true);
    try {
      const res = await authFetch(`/api/v1/admin/insights/${active.region_id}/generate`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Profil Market Insight ${active.region_name} berhasil diperbarui.`);
        await loadInsights();
      } else {
        toast.error(data.detail ?? 'Gagal membuat Profil Market Insight.');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleLock = async () => {
    if (!active) return;
    setLocking(true);
    try {
      const res = await authFetch(`/api/v1/admin/insights/${active.region_id}/lock`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Profil ${active.region_name} dikunci untuk Fase 3 (Shared Input Baseline).`);
        await loadInsights();
      } else {
        toast.error(data.detail ?? 'Gagal mengunci Profil Market Insight.');
      }
    } finally {
      setLocking(false);
    }
  };

  const handleExport = async (format: 'md' | 'json') => {
    if (!active) return;
    const res = await authFetch(`/api/v1/admin/insights/${active.region_id}/export?format=${format}`);
    if (!res.ok) {
      toast.error('Gagal mengekspor profil.');
      return;
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market-insight-${active.region_code.toLowerCase()}.${format}`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Profil Market Insight">
      <Stack gap={5}>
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
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <BarChart3 size={18} />
              <Text size="lg" weight="bold">
                Ringkasan Insight Wilayah (Output Fase 2)
              </Text>
              {active?.is_locked && <span className="sp-badge-accent">Terkunci untuk Fase 3</span>}
            </div>
            <Text size="sm" color="secondary">
              Agregasi hasil koding LLM dan bank kutipan verbatim terverifikasi per daerah.
            </Text>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="sp-input"
              value={selectedRegionId}
              onChange={(e) => setSelectedRegionId(e.target.value)}
            >
              {insights.map((item) => (
                <option key={item.region_id} value={item.region_id}>
                  {item.region_name} ({item.region_code})
                </option>
              ))}
            </select>

            {isAdmin && active && (
              <>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={handleGenerate}
                  disabled={generating}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {generating ? <RefreshCw size={15} /> : <Sparkles size={15} />}
                  <span>{generating ? 'Memproses...' : 'Generate Profil'}</span>
                </button>
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={handleLock}
                  disabled={locking || !active.is_generated || active.is_locked}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Lock size={15} />
                  <span>{active.is_locked ? 'Sudah Terkunci' : 'Kunci untuk Fase 3'}</span>
                </button>
              </>
            )}

            {active?.is_generated && (
              <>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => handleExport('md')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Download size={14} />
                  <span>Markdown</span>
                </button>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => handleExport('json')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Download size={14} />
                  <span>JSON</span>
                </button>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <div className="survey-card-surface" style={{ padding: 28, textAlign: 'center' }}>
            <Text color="secondary">Memuat Profil Market Insight...</Text>
          </div>
        ) : !active || !active.is_generated ? (
          <div className="survey-card-surface" style={{ padding: 32, textAlign: 'center' }}>
            <Stack gap={3}>
              <Text size="lg" weight="bold">
                Profil Market Insight Belum Dibuat
              </Text>
              <Text size="sm" color="secondary">
                Pastikan responden wilayah ini sudah diterjemahkan di menu Responden &amp; Validasi,
                lalu tekan tombol Generate Profil.
              </Text>
            </Stack>
          </div>
        ) : (
          <>
            {/* Overview KPIs */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 14,
              }}
            >
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Responden Terkode
                </Text>
                <Text size="xl" weight="bold">
                  {active.total_respondents_coded}
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Total Butir D1–D8
                </Text>
                <Text size="xl" weight="bold">
                  {active.total_items_coded}
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Sentimen Dominan
                </Text>
                <Text size="lg" weight="bold">
                  POS: {active.sentiment_map.overall?.POS_WORTH_IT ?? 0} · COND:{' '}
                  {active.sentiment_map.overall?.COND_DEPENDENT ?? 0}
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Kutipan Terverifikasi
                </Text>
                <Text size="xl" weight="bold">
                  {active.verbatim_bank.length}
                </Text>
              </div>
            </div>

            {/* 1. Peringkat Dimensi */}
            <div className="survey-card-surface" style={{ padding: 18, overflowX: 'auto' }}>
              <Stack gap={3}>
                <Text size="lg" weight="bold">
                  1. Peringkat Dimensi Penentu Worth It
                </Text>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '8px' }}>Dimensi</th>
                      <th style={{ padding: '8px' }}>Total</th>
                      <th style={{ padding: '8px' }}>Worth It</th>
                      <th style={{ padding: '8px' }}>Kondisional</th>
                      <th style={{ padding: '8px' }}>Tidak Worth It</th>
                      <th style={{ padding: '8px' }}>Ambivalen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.dimension_ranking.map((d) => (
                      <tr key={d.dimension_code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', fontWeight: 700 }}>{d.dimension_code}</td>
                        <td style={{ padding: '8px' }}>{d.total}</td>
                        <td style={{ padding: '8px', color: '#166534', fontWeight: 600 }}>{d.pos_pct}%</td>
                        <td style={{ padding: '8px' }}>{d.cond_pct}%</td>
                        <td style={{ padding: '8px', color: '#dc2626' }}>{d.neg_pct}%</td>
                        <td style={{ padding: '8px' }}>{d.amb_pct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Stack>
            </div>

            {/* 2. Kebutuhan & Tema Dominan */}
            <div className="survey-card-surface" style={{ padding: 18 }}>
              <Stack gap={3}>
                <Text size="lg" weight="bold">
                  2. Kebutuhan &amp; Tema Dominan Daerah
                </Text>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {active.regional_needs.map((n, idx) => (
                    <div
                      key={`${n.sub_code}-${idx}`}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: 13,
                      }}
                    >
                      <strong>{n.sub_code}</strong>: {n.frequency}x ({n.pct}%)
                      {n.proposed_theme && (
                        <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                          Tema Induktif: {n.proposed_theme}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Stack>
            </div>

            {/* 3. Bank Bukti Verbatim */}
            <div className="survey-card-surface" style={{ padding: 18 }}>
              <Stack gap={3}>
                <Text size="lg" weight="bold">
                  3. Bank Bukti Verbatim Terverifikasi
                </Text>
                <Stack gap={2}>
                  {active.verbatim_bank.slice(0, 20).map((v, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: '#f8fafc',
                        fontSize: 13.5,
                      }}
                    >
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                        <span className="sp-badge-accent">{v.sub_code}</span> · {v.respondent_code} (
                        {v.status_segment}) · {v.sentiment_polarity}
                      </div>
                      <div>&ldquo;{v.verbatim_quote}&rdquo;</div>
                    </div>
                  ))}
                </Stack>
              </Stack>
            </div>
          </>
        )}
      </Stack>
    </AdminLayout>
  );
}
