import { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Download, GitCompare, Layers, Send, XCircle } from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface RegionOption {
  region_id: string;
  code: string;
  name: string;
}

interface FactorItem {
  factor_id: string;
  type: string;
  label: string;
}

interface AltItem {
  alternative_id: string;
  title: string;
}

interface BundleResponse {
  baseline: {
    id: string;
    region_id: string;
    region_code: string;
    region_name: string;
    external_factors: FactorItem[];
    internal_factors: FactorItem[];
    alternatives: AltItem[];
    is_locked: boolean;
  };
  primary_submissions: { evaluator_name: string; evaluator_role: string }[];
  primary_result: {
    evaluator_count: number;
    near_tie: boolean;
    ranking: { alternative_id: string; title: string; stas: number; norm_score: number; rank: number }[];
  };
  secondary_result: {
    gateway_model_id: string;
    status: string;
    gates_passed: Record<string, boolean>;
    evaluations: {
      alternative_id: string;
      title: string;
      scores: Record<string, number>;
      sais: number;
      norm_score: number;
      rank: number;
      evidence_refs: string[];
      strategic_narrative: string;
    }[];
  } | null;
  comparison: {
    spearman_rho: number;
    top_choice_match: boolean;
    matrix: {
      alternative_id: string;
      title: string;
      stas: number;
      primary_rank: number;
      sais: number;
      secondary_rank: number;
      delta_z: number;
      delta_norm: number;
    }[];
  } | null;
  decision: {
    management_status: 'PENDING' | 'APPROVED' | 'REVISION' | 'REJECTED';
    chosen_alternative_id: string | null;
    management_notes: string;
    eval_perceived_usefulness: number | null;
    eval_algorithmic_trust: number | null;
    eval_value_alignment: number | null;
  } | null;
}

export function StrategicPanelPage() {
  const { authFetch, user } = useAuth();
  const toast = useToast();

  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [bundle, setBundle] = useState<BundleResponse | null>(null);
  const [tab, setTab] = useState<'primary' | 'secondary' | 'compare'>('primary');

  const [extWeights, setExtWeights] = useState<Record<string, number>>({});
  const [intWeights, setIntWeights] = useState<Record<string, number>>({});
  const [asScores, setAsScores] = useState<Record<string, number>>({});
  const [submittingPrimary, setSubmittingPrimary] = useState(false);
  const [runningSecondary, setRunningSecondary] = useState(false);

  const [mStatus, setMStatus] = useState<'PENDING' | 'APPROVED' | 'REVISION' | 'REJECTED'>('APPROVED');
  const [chosenAlt, setChosenAlt] = useState('');
  const [mNotes, setMNotes] = useState('');
  const [evalPu, setEvalPu] = useState(4);
  const [evalTrust, setEvalTrust] = useState(4);
  const [evalAlign, setEvalAlign] = useState(4);
  const [savingDecision, setSavingDecision] = useState(false);

  const isAdmin = user?.role === 'researcher_admin';
  const canDecide = isAdmin || user?.role === 'executive_approver';

  useEffect(() => {
    authFetch('/api/v1/admin/hygiene/summary')
      .then((res) => (res.ok ? res.json() : { regions: [] }))
      .then((data) => {
        const list: RegionOption[] = data.regions ?? [];
        setRegions(list);
        if (list.length > 0) setSelectedRegionId(list[0].region_id);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadBundle = async (rid: string) => {
    if (!rid) return;
    const res = await authFetch(`/api/v1/admin/phase3/baselines/${rid}`);
    if (res.ok) {
      const data: BundleResponse = await res.json();
      setBundle(data);

      const eMap: Record<string, number> = {};
      const eList = data.baseline.external_factors;
      eList.forEach((f, i) => {
        eMap[f.factor_id] =
          i === eList.length - 1
            ? Number((1 - (eList.length - 1) * Number((1 / Math.max(1, eList.length)).toFixed(2))).toFixed(2))
            : Number((1 / Math.max(1, eList.length)).toFixed(2));
      });
      setExtWeights(eMap);

      const iMap: Record<string, number> = {};
      const iList = data.baseline.internal_factors;
      iList.forEach((f, i) => {
        iMap[f.factor_id] =
          i === iList.length - 1
            ? Number((1 - (iList.length - 1) * Number((1 / Math.max(1, iList.length)).toFixed(2))).toFixed(2))
            : Number((1 / Math.max(1, iList.length)).toFixed(2));
      });
      setIntWeights(iMap);

      const aMap: Record<string, number> = {};
      for (const f of [...eList, ...iList]) {
        for (const a of data.baseline.alternatives) {
          aMap[`${f.factor_id}|${a.alternative_id}`] = 3;
        }
      }
      setAsScores(aMap);

      if (data.decision) {
        setMStatus(data.decision.management_status);
        setChosenAlt(data.decision.chosen_alternative_id ?? '');
        setMNotes(data.decision.management_notes ?? '');
        setEvalPu(data.decision.eval_perceived_usefulness ?? 4);
        setEvalTrust(data.decision.eval_algorithmic_trust ?? 4);
        setEvalAlign(data.decision.eval_value_alignment ?? 4);
      } else if (data.baseline.alternatives.length > 0) {
        setChosenAlt(data.baseline.alternatives[0].alternative_id);
      }
    }
  };

  useEffect(() => {
    if (selectedRegionId) loadBundle(selectedRegionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegionId]);

  const handlePrimarySubmit = async () => {
    if (!bundle) return;
    setSubmittingPrimary(true);
    try {
      const res = await authFetch(`/api/v1/admin/phase3/baselines/${bundle.baseline.region_id}/primary-submit`, {
        method: 'POST',
        body: JSON.stringify({
          external_weights: extWeights,
          internal_weights: intWeights,
          attractiveness_scores: asScores,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBundle(data);
        toast.success('Skor QSPM individu berhasil disimpan dan diagregasi.');
      } else {
        toast.error(data.detail ?? 'Gagal menyimpan skor QSPM.');
      }
    } finally {
      setSubmittingPrimary(false);
    }
  };

  const handleRunSecondary = async () => {
    if (!bundle) return;
    setRunningSecondary(true);
    try {
      const res = await authFetch(`/api/v1/admin/phase3/baselines/${bundle.baseline.region_id}/secondary-run`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBundle(data);
        toast.success('Evaluasi AI Mode Secondary selesai dijalankan.');
      } else {
        toast.error(data.detail ?? 'Gagal menjalankan Mode Secondary AI.');
      }
    } finally {
      setRunningSecondary(false);
    }
  };

  const handleSaveDecision = async () => {
    if (!bundle) return;
    setSavingDecision(true);
    try {
      const res = await authFetch(`/api/v1/admin/phase3/baselines/${bundle.baseline.region_id}/decision`, {
        method: 'POST',
        body: JSON.stringify({
          management_status: mStatus,
          chosen_alternative_id: chosenAlt || null,
          management_notes: mNotes,
          eval_perceived_usefulness: evalPu,
          eval_algorithmic_trust: evalTrust,
          eval_value_alignment: evalAlign,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBundle(data);
        toast.success('Keputusan manajemen dan evaluasi berhasil disimpan.');
      } else {
        toast.error(data.detail ?? 'Gagal menyimpan keputusan.');
      }
    } finally {
      setSavingDecision(false);
    }
  };

  const handleExportMd = async () => {
    if (!bundle) return;
    const res = await authFetch(`/api/v1/admin/phase3/baselines/${bundle.baseline.region_id}/export`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-strategis-${bundle.baseline.region_code.toLowerCase()}.md`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const sumExt = Object.values(extWeights).reduce((acc, v) => acc + v, 0);
  const sumInt = Object.values(intWeights).reduce((acc, v) => acc + v, 0);

  return (
    <AdminLayout title="Panel Dual-Mode & Komparasi">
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
            <Text size="lg" weight="bold">
              Evaluasi Dual-Mode: QSPM Primary vs AI Secondary
            </Text>
            <Text size="sm" color="secondary">
              Membaca Shared Input Baseline yang sama persis untuk komparasi Spearman dan keputusan pimpinan.
            </Text>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="sp-input"
              value={selectedRegionId}
              onChange={(e) => setSelectedRegionId(e.target.value)}
            >
              {regions.map((r) => (
                <option key={r.region_id} value={r.region_id}>
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={handleExportMd}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Download size={14} />
              <span>Ekspor Laporan (.md)</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={tab === 'primary' ? 'sp-btn-primary' : 'sp-btn-secondary'}
            onClick={() => setTab('primary')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Layers size={15} />
            <span>1. Mode Primary (QSPM)</span>
          </button>
          <button
            type="button"
            className={tab === 'secondary' ? 'sp-btn-primary' : 'sp-btn-secondary'}
            onClick={() => setTab('secondary')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Cpu size={15} />
            <span>2. Mode Secondary (AI)</span>
          </button>
          <button
            type="button"
            className={tab === 'compare' ? 'sp-btn-primary' : 'sp-btn-secondary'}
            onClick={() => setTab('compare')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <GitCompare size={15} />
            <span>3. Komparasi &amp; Keputusan</span>
          </button>
        </div>

        {bundle && !bundle.baseline.is_locked ? (
          <div className="survey-card-surface" style={{ padding: 28, textAlign: 'center' }}>
            <Text size="lg" weight="bold">
              Shared Input Baseline Belum Dikunci
            </Text>
            <Text size="sm" color="secondary">
              Silakan lengkapi dan kunci Shared Baseline pada menu Shared Baseline sebelum memulai penilaian.
            </Text>
          </div>
        ) : (
          bundle && (
            <>
              {tab === 'primary' && (
                <Stack gap={4}>
                  {/* Aggregate STAS Ranking */}
                  {bundle.primary_result.ranking.length > 0 && (
                    <div className="survey-card-surface" style={{ padding: 18, overflowX: 'auto' }}>
                      <Text size="lg" weight="bold">
                        Hasil Agregat QSPM Panel ({bundle.primary_result.evaluator_count} Evaluator)
                      </Text>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, marginTop: 10 }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: 8 }}>Peringkat</th>
                            <th style={{ padding: 8 }}>Alternatif</th>
                            <th style={{ padding: 8 }}>STAS (0–8)</th>
                            <th style={{ padding: 8 }}>Skor Normalisasi (0–100)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bundle.primary_result.ranking.map((r) => (
                            <tr key={r.alternative_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: 8, fontWeight: 700 }}>#{r.rank}</td>
                              <td style={{ padding: 8 }}>
                                <strong>{r.alternative_id}</strong> — {r.title}
                              </td>
                              <td style={{ padding: 8, fontWeight: 700 }}>{r.stas.toFixed(4)}</td>
                              <td style={{ padding: 8 }}>{r.norm_score}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Individual Evaluator Form */}
                  <div className="survey-card-surface" style={{ padding: 18, overflowX: 'auto' }}>
                    <Stack gap={3}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div>
                          <Text size="lg" weight="bold">
                            Input Bobot (W) &amp; Attractiveness Score (AS) Individu
                          </Text>
                          <div style={{ fontSize: 12.5, color: '#64748b' }}>
                            Sum Eksternal: <strong>{sumExt.toFixed(2)}</strong> (wajib 1.00) · Sum Internal:{' '}
                            <strong>{sumInt.toFixed(2)}</strong> (wajib 1.00)
                          </div>
                        </div>
                        <button
                          type="button"
                          className="sp-btn-primary"
                          onClick={handlePrimarySubmit}
                          disabled={submittingPrimary}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                        >
                          <Send size={14} />
                          <span>{submittingPrimary ? 'Menyimpan...' : 'Kirim Skor QSPM'}</span>
                        </button>
                      </div>

                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: 8 }}>Faktor</th>
                            <th style={{ padding: 8, width: 100 }}>Bobot W</th>
                            {bundle.baseline.alternatives.map((a) => (
                              <th key={a.alternative_id} style={{ padding: 8, width: 95 }}>
                                AS {a.alternative_id}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bundle.baseline.external_factors.map((f) => (
                            <tr key={f.factor_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: 8 }}>
                                <strong>{f.factor_id}</strong> ({f.type}) · {f.label}
                              </td>
                              <td style={{ padding: 8 }}>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  max="1"
                                  className="sp-input"
                                  style={{ width: 80 }}
                                  value={extWeights[f.factor_id] ?? 0}
                                  onChange={(e) =>
                                    setExtWeights((prev) => ({
                                      ...prev,
                                      [f.factor_id]: Number(e.target.value) || 0,
                                    }))
                                  }
                                />
                              </td>
                              {bundle.baseline.alternatives.map((a) => {
                                const key = `${f.factor_id}|${a.alternative_id}`;
                                return (
                                  <td key={key} style={{ padding: 8 }}>
                                    <select
                                      className="sp-input"
                                      value={asScores[key] ?? 0}
                                      onChange={(e) =>
                                        setAsScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                                      }
                                    >
                                      <option value={0}>0 (-)</option>
                                      <option value={1}>1</option>
                                      <option value={2}>2</option>
                                      <option value={3}>3</option>
                                      <option value={4}>4</option>
                                    </select>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                          {bundle.baseline.internal_factors.map((f) => (
                            <tr key={f.factor_id} style={{ borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
                              <td style={{ padding: 8 }}>
                                <strong>{f.factor_id}</strong> ({f.type}) · {f.label}
                              </td>
                              <td style={{ padding: 8 }}>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  max="1"
                                  className="sp-input"
                                  style={{ width: 80 }}
                                  value={intWeights[f.factor_id] ?? 0}
                                  onChange={(e) =>
                                    setIntWeights((prev) => ({
                                      ...prev,
                                      [f.factor_id]: Number(e.target.value) || 0,
                                    }))
                                  }
                                />
                              </td>
                              {bundle.baseline.alternatives.map((a) => {
                                const key = `${f.factor_id}|${a.alternative_id}`;
                                return (
                                  <td key={key} style={{ padding: 8 }}>
                                    <select
                                      className="sp-input"
                                      value={asScores[key] ?? 0}
                                      onChange={(e) =>
                                        setAsScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                                      }
                                    >
                                      <option value={0}>0 (-)</option>
                                      <option value={1}>1</option>
                                      <option value={2}>2</option>
                                      <option value={3}>3</option>
                                      <option value={4}>4</option>
                                    </select>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Stack>
                  </div>
                </Stack>
              )}

              {tab === 'secondary' && (
                <Stack gap={4}>
                  <div
                    className="survey-card-surface"
                    style={{
                      padding: 18,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    <div>
                      <Text size="lg" weight="bold">
                        Mode Secondary: AI-Assisted Assessment (Rubrik 4 Dimensi)
                      </Text>
                      <Text size="sm" color="secondary">
                        LLM memberi skor rubrik 1–4 beserta bukti faktor; skor SAIS dihitung deterministik oleh server.
                      </Text>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        className="sp-btn-primary"
                        onClick={handleRunSecondary}
                        disabled={runningSecondary}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Cpu size={15} />
                        <span>{runningSecondary ? 'Menilai...' : 'Jalankan Evaluasi AI'}</span>
                      </button>
                    )}
                  </div>

                  {bundle.secondary_result && (
                    <>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {(['quality', 'provenance', 'explainability', 'accountability'] as const).map((g) => {
                          const ok = bundle.secondary_result?.gates_passed?.[g];
                          return (
                            <span
                              key={g}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '6px 12px',
                                borderRadius: 999,
                                background: ok ? '#dcfce7' : '#fee2e2',
                                color: ok ? '#166534' : '#991b1b',
                                fontSize: 12.5,
                                fontWeight: 700,
                              }}
                            >
                              {ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                              <span>Gate {g.toUpperCase()}</span>
                            </span>
                          );
                        })}
                      </div>

                      <Stack gap={3}>
                        {bundle.secondary_result.evaluations.map((ev) => (
                          <div key={ev.alternative_id} className="survey-card-surface" style={{ padding: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                              <Text size="lg" weight="bold">
                                #{ev.rank} · {ev.alternative_id} — {ev.title}
                              </Text>
                              <span className="sp-badge-accent">
                                SAIS: {ev.sais.toFixed(4)} ({ev.norm_score}%)
                              </span>
                            </div>
                            <div style={{ fontSize: 13, color: '#475569', marginBottom: 6 }}>
                              Rubrik: D1={ev.scores.D1} · D2={ev.scores.D2} · D3={ev.scores.D3} · D4={ev.scores.D4} |
                              Bukti: {ev.evidence_refs.join(', ')}
                            </div>
                            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>{ev.strategic_narrative}</p>
                          </div>
                        ))}
                      </Stack>
                    </>
                  )}
                </Stack>
              )}

              {tab === 'compare' && (
                <Stack gap={4}>
                  {bundle.comparison ? (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                          gap: 14,
                        }}
                      >
                        <div className="survey-card-surface" style={{ padding: 16 }}>
                          <Text size="sm" color="secondary">
                            Spearman Rank Correlation (rho)
                          </Text>
                          <Text size="xl" weight="bold">
                            {bundle.comparison.spearman_rho.toFixed(4)}
                          </Text>
                        </div>
                        <div className="survey-card-surface" style={{ padding: 16 }}>
                          <Text size="sm" color="secondary">
                            Top-Choice Match
                          </Text>
                          <Text size="xl" weight="bold">
                            {bundle.comparison.top_choice_match ? 'MATCH' : 'MISMATCH'}
                          </Text>
                        </div>
                        <div className="survey-card-surface" style={{ padding: 16 }}>
                          <Text size="sm" color="secondary">
                            Status Keputusan Manajemen
                          </Text>
                          <Text size="xl" weight="bold">
                            {bundle.decision?.management_status ?? 'PENDING'}
                          </Text>
                        </div>
                      </div>

                      <div className="survey-card-surface" style={{ padding: 18, overflowX: 'auto' }}>
                        <Text size="lg" weight="bold">
                          Tabel Komparasi Head-to-Head
                        </Text>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, marginTop: 10 }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                              <th style={{ padding: 8 }}>Alternatif</th>
                              <th style={{ padding: 8 }}>STAS (Primary)</th>
                              <th style={{ padding: 8 }}>Rank P</th>
                              <th style={{ padding: 8 }}>SAIS (Secondary)</th>
                              <th style={{ padding: 8 }}>Rank S</th>
                              <th style={{ padding: 8 }}>Delta Z</th>
                              <th style={{ padding: 8 }}>Delta Norm</th>
                            </tr>
                          </thead>
                          <tbody>
                            {bundle.comparison.matrix.map((row) => (
                              <tr key={row.alternative_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: 8 }}>
                                  <strong>{row.alternative_id}</strong> — {row.title}
                                </td>
                                <td style={{ padding: 8 }}>{row.stas.toFixed(4)}</td>
                                <td style={{ padding: 8, fontWeight: 700 }}>#{row.primary_rank}</td>
                                <td style={{ padding: 8 }}>{row.sais.toFixed(4)}</td>
                                <td style={{ padding: 8, fontWeight: 700 }}>#{row.secondary_rank}</td>
                                <td style={{ padding: 8 }}>{row.delta_z.toFixed(4)}</td>
                                <td style={{ padding: 8 }}>{row.delta_norm}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {canDecide && (
                        <div className="survey-card-surface" style={{ padding: 18 }}>
                          <Stack gap={3}>
                            <Text size="lg" weight="bold">
                              Keputusan Final Pimpinan &amp; Evaluasi Penerimaan
                            </Text>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                              <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                  Status Keputusan
                                </label>
                                <select
                                  className="sp-input"
                                  style={{ width: '100%' }}
                                  value={mStatus}
                                  onChange={(e) =>
                                    setMStatus(e.target.value as 'PENDING' | 'APPROVED' | 'REVISION' | 'REJECTED')
                                  }
                                >
                                  <option value="APPROVED">APPROVED (Disetujui)</option>
                                  <option value="REVISION">REVISION (Revisi)</option>
                                  <option value="REJECTED">REJECTED (Ditolak)</option>
                                  <option value="PENDING">PENDING</option>
                                </select>
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                  Alternatif Strategi Terpilih
                                </label>
                                <select
                                  className="sp-input"
                                  style={{ width: '100%' }}
                                  value={chosenAlt}
                                  onChange={(e) => setChosenAlt(e.target.value)}
                                >
                                  {bundle.baseline.alternatives.map((a) => (
                                    <option key={a.alternative_id} value={a.alternative_id}>
                                      {a.alternative_id} — {a.title}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                              <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                  Perceived Usefulness (1–5)
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  className="sp-input"
                                  style={{ width: '100%' }}
                                  value={evalPu}
                                  onChange={(e) => setEvalPu(Number(e.target.value) || 4)}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                  Algorithmic Trust (1–5)
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  className="sp-input"
                                  style={{ width: '100%' }}
                                  value={evalTrust}
                                  onChange={(e) => setEvalTrust(Number(e.target.value) || 4)}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                  Value Alignment (1–5)
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  className="sp-input"
                                  style={{ width: '100%' }}
                                  value={evalAlign}
                                  onChange={(e) => setEvalAlign(Number(e.target.value) || 4)}
                                />
                              </div>
                            </div>

                            <textarea
                              className="sp-input"
                              rows={3}
                              placeholder="Catatan pimpinan / analisis AI-Induced Deviation..."
                              value={mNotes}
                              onChange={(e) => setMNotes(e.target.value)}
                            />

                            <div>
                              <button
                                type="button"
                                className="sp-btn-primary"
                                onClick={handleSaveDecision}
                                disabled={savingDecision}
                              >
                                {savingDecision ? 'Menyimpan...' : 'Simpan Keputusan Final'}
                              </button>
                            </div>
                          </Stack>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="survey-card-surface" style={{ padding: 28, textAlign: 'center' }}>
                      <Text size="lg" weight="bold">
                        Komparasi Belum Tersedia
                      </Text>
                      <Text size="sm" color="secondary">
                        Pastikan Mode Primary (minimal 1 evaluator) dan Mode Secondary AI sudah dijalankan.
                      </Text>
                    </div>
                  )}
                </Stack>
              )}
            </>
          )
        )}
      </Stack>
    </AdminLayout>
  );
}
