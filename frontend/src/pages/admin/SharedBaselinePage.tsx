import { useEffect, useState } from 'react';
import { Lock, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface RegionOption {
  region_id: string;
  code: string;
  name: string;
}

interface ExternalFactor {
  factor_id: string;
  type: 'OPPORTUNITY' | 'THREAT';
  dimension_ref: string;
  label: string;
  prevalence_pct: number;
}

interface InternalDomain {
  domain_code: string;
  label: string;
  respondent_name: string;
  notes: string;
}

interface InternalFactor {
  factor_id: string;
  type: 'STRENGTH' | 'WEAKNESS';
  domain_ref: string;
  label: string;
}

interface StrategyAlternative {
  alternative_id: string;
  title: string;
  description: string;
  target_segment: string;
}

interface BaselineData {
  id: string;
  region_id: string;
  region_code: string;
  region_name: string;
  external_factors: ExternalFactor[];
  internal_domains: InternalDomain[];
  internal_factors: InternalFactor[];
  alternatives: StrategyAlternative[];
  is_locked: boolean;
}

export function SharedBaselinePage() {
  const { authFetch, user } = useAuth();
  const toast = useToast();

  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [baseline, setBaseline] = useState<BaselineData | null>(null);
  const [tab, setTab] = useState<'external' | 'domains' | 'internal' | 'alternatives'>('external');
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === 'researcher_admin';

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

  const loadBaseline = async (rid: string) => {
    if (!rid) return;
    const res = await authFetch(`/api/v1/admin/phase3/baselines/${rid}`);
    if (res.ok) {
      const data = await res.json();
      setBaseline(data.baseline);
    }
  };

  useEffect(() => {
    if (selectedRegionId) loadBaseline(selectedRegionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegionId]);

  const handleInitExternal = async () => {
    if (!selectedRegionId) return;
    const res = await authFetch(`/api/v1/admin/phase3/baselines/${selectedRegionId}/init-external`, {
      method: 'POST',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setBaseline(data.baseline);
      toast.success('Faktor Eksternal O/T berhasil ditarik dari Profil Market Insight Fase 2.');
    } else {
      toast.error(data.detail ?? 'Gagal menarik faktor eksternal.');
    }
  };

  const handleSave = async () => {
    if (!baseline) return;
    setSaving(true);
    try {
      const res = await authFetch(`/api/v1/admin/phase3/baselines/${baseline.region_id}`, {
        method: 'PUT',
        body: JSON.stringify({
          external_factors: baseline.external_factors,
          internal_domains: baseline.internal_domains,
          internal_factors: baseline.internal_factors,
          alternatives: baseline.alternatives,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBaseline(data.baseline);
        toast.success('Shared Input Baseline berhasil disimpan.');
      } else {
        toast.error(data.detail ?? 'Gagal menyimpan baseline.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLock = async () => {
    if (!baseline) return;
    const res = await authFetch(`/api/v1/admin/phase3/baselines/${baseline.region_id}/lock`, {
      method: 'POST',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setBaseline(data.baseline);
      toast.success('Shared Input Baseline dikunci. Mode Primary & Secondary siap dijalankan.');
    } else {
      toast.error(data.detail ?? 'Gagal mengunci baseline.');
    }
  };

  const locked = Boolean(baseline?.is_locked);

  return (
    <AdminLayout title="Shared Input Baseline (Fase 3)">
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
              <Text size="lg" weight="bold">
                Single Source of Truth Fase 3
              </Text>
              {locked ? (
                <span className="sp-badge-accent">Terkunci (Read-Only)</span>
              ) : (
                <span className="sp-badge-muted">Draft</span>
              )}
            </div>
            <Text size="sm" color="secondary">
              Faktor Eksternal (O/T), 8 Domain Internal, Faktor Internal (S/W), dan Alternatif Strategi.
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

            {!locked && baseline && (
              <>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={handleSave}
                  disabled={saving}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Save size={15} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Draft'}</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="sp-btn-primary"
                    onClick={handleLock}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Lock size={15} />
                    <span>Kunci Baseline</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(
            [
              { key: 'external', label: `1. Faktor Eksternal (${baseline?.external_factors.length ?? 0})` },
              { key: 'domains', label: '2. 8 Domain Internal' },
              { key: 'internal', label: `3. Faktor Internal (${baseline?.internal_factors.length ?? 0})` },
              { key: 'alternatives', label: `4. Alternatif Strategi (${baseline?.alternatives.length ?? 0})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              className={tab === item.key ? 'sp-btn-primary' : 'sp-btn-secondary'}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {baseline && tab === 'external' && (
          <div className="survey-card-surface" style={{ padding: 18 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <Text size="lg" weight="bold">
                  Faktor Eksternal EFE (Opportunities &amp; Threats)
                </Text>
                {!locked && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {isAdmin && (
                      <button
                        type="button"
                        className="sp-btn-secondary"
                        onClick={handleInitExternal}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Sparkles size={14} />
                        <span>Tarik dari Fase 2</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="sp-btn-primary"
                      onClick={() => {
                        const next = structuredClone(baseline);
                        const idx = next.external_factors.length + 1;
                        next.external_factors.push({
                          factor_id: `EXT-${next.region_code}-${idx}`,
                          type: 'OPPORTUNITY',
                          dimension_ref: 'D1',
                          label: '',
                          prevalence_pct: 0,
                        });
                        setBaseline(next);
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Plus size={14} />
                      <span>Tambah Faktor</span>
                    </button>
                  </div>
                )}
              </div>

              {baseline.external_factors.map((f, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 140px 90px 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <input
                    className="sp-input"
                    value={f.factor_id}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.external_factors[idx].factor_id = e.target.value;
                      setBaseline(next);
                    }}
                  />
                  <select
                    className="sp-input"
                    value={f.type}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.external_factors[idx].type = e.target.value as 'OPPORTUNITY' | 'THREAT';
                      setBaseline(next);
                    }}
                  >
                    <option value="OPPORTUNITY">OPPORTUNITY</option>
                    <option value="THREAT">THREAT</option>
                  </select>
                  <input
                    type="number"
                    className="sp-input"
                    value={f.prevalence_pct}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.external_factors[idx].prevalence_pct = Number(e.target.value) || 0;
                      setBaseline(next);
                    }}
                  />
                  <input
                    className="sp-input"
                    value={f.label}
                    disabled={locked}
                    placeholder="Pernyataan AQCD faktor eksternal..."
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.external_factors[idx].label = e.target.value;
                      setBaseline(next);
                    }}
                  />
                  {!locked && (
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => {
                        const next = structuredClone(baseline);
                        next.external_factors.splice(idx, 1);
                        setBaseline(next);
                      }}
                      style={{ color: '#dc2626' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </Stack>
          </div>
        )}

        {baseline && tab === 'domains' && (
          <div className="survey-card-surface" style={{ padding: 18 }}>
            <Stack gap={3}>
              <Text size="lg" weight="bold">
                Profil Kondisi Internal Kampus (8 Domain)
              </Text>
              {baseline.internal_domains.map((dom, idx) => (
                <div
                  key={dom.domain_code}
                  style={{ padding: 12, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>
                    {dom.domain_code} · {dom.label}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 8 }}>
                    <input
                      className="sp-input"
                      placeholder="Pengisi (Warek/Dekan/PMB)"
                      value={dom.respondent_name}
                      disabled={locked}
                      onChange={(e) => {
                        const next = structuredClone(baseline);
                        next.internal_domains[idx].respondent_name = e.target.value;
                        setBaseline(next);
                      }}
                    />
                    <input
                      className="sp-input"
                      placeholder="Catatan kondisi aktual..."
                      value={dom.notes}
                      disabled={locked}
                      onChange={(e) => {
                        const next = structuredClone(baseline);
                        next.internal_domains[idx].notes = e.target.value;
                        setBaseline(next);
                      }}
                    />
                  </div>
                </div>
              ))}
            </Stack>
          </div>
        )}

        {baseline && tab === 'internal' && (
          <div className="survey-card-surface" style={{ padding: 18 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text size="lg" weight="bold">
                  Faktor Internal IFE (Strengths &amp; Weaknesses)
                </Text>
                {!locked && (
                  <button
                    type="button"
                    className="sp-btn-primary"
                    onClick={() => {
                      const next = structuredClone(baseline);
                      const idx = next.internal_factors.length + 1;
                      next.internal_factors.push({
                        factor_id: `INT-${idx}`,
                        type: 'STRENGTH',
                        domain_ref: 'D-INT-1',
                        label: '',
                      });
                      setBaseline(next);
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={14} />
                    <span>Tambah Faktor</span>
                  </button>
                )}
              </div>

              {baseline.internal_factors.map((f, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '110px 130px 120px 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <input
                    className="sp-input"
                    value={f.factor_id}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.internal_factors[idx].factor_id = e.target.value;
                      setBaseline(next);
                    }}
                  />
                  <select
                    className="sp-input"
                    value={f.type}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.internal_factors[idx].type = e.target.value as 'STRENGTH' | 'WEAKNESS';
                      setBaseline(next);
                    }}
                  >
                    <option value="STRENGTH">STRENGTH</option>
                    <option value="WEAKNESS">WEAKNESS</option>
                  </select>
                  <input
                    className="sp-input"
                    value={f.domain_ref}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.internal_factors[idx].domain_ref = e.target.value;
                      setBaseline(next);
                    }}
                  />
                  <input
                    className="sp-input"
                    value={f.label}
                    disabled={locked}
                    placeholder="Pernyataan faktor internal..."
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.internal_factors[idx].label = e.target.value;
                      setBaseline(next);
                    }}
                  />
                  {!locked && (
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => {
                        const next = structuredClone(baseline);
                        next.internal_factors.splice(idx, 1);
                        setBaseline(next);
                      }}
                      style={{ color: '#dc2626' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </Stack>
          </div>
        )}

        {baseline && tab === 'alternatives' && (
          <div className="survey-card-surface" style={{ padding: 18 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text size="lg" weight="bold">
                  Alternatif Strategi Tersegmentasi (4–5 Strategi)
                </Text>
                {!locked && (
                  <button
                    type="button"
                    className="sp-btn-primary"
                    onClick={() => {
                      const next = structuredClone(baseline);
                      const idx = next.alternatives.length + 1;
                      next.alternatives.push({
                        alternative_id: `ALT-${idx}`,
                        title: '',
                        description: '',
                        target_segment: '',
                      });
                      setBaseline(next);
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={14} />
                    <span>Tambah Alternatif</span>
                  </button>
                )}
              </div>

              {baseline.alternatives.map((a, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 220px auto', gap: 8, marginBottom: 8 }}>
                    <input
                      className="sp-input"
                      value={a.alternative_id}
                      disabled={locked}
                      onChange={(e) => {
                        const next = structuredClone(baseline);
                        next.alternatives[idx].alternative_id = e.target.value;
                        setBaseline(next);
                      }}
                    />
                    <input
                      className="sp-input"
                      placeholder="Judul strategi..."
                      value={a.title}
                      disabled={locked}
                      onChange={(e) => {
                        const next = structuredClone(baseline);
                        next.alternatives[idx].title = e.target.value;
                        setBaseline(next);
                      }}
                    />
                    <input
                      className="sp-input"
                      placeholder="Target segmen..."
                      value={a.target_segment}
                      disabled={locked}
                      onChange={(e) => {
                        const next = structuredClone(baseline);
                        next.alternatives[idx].target_segment = e.target.value;
                        setBaseline(next);
                      }}
                    />
                    {!locked && (
                      <button
                        type="button"
                        className="sp-btn-secondary"
                        onClick={() => {
                          const next = structuredClone(baseline);
                          next.alternatives.splice(idx, 1);
                          setBaseline(next);
                        }}
                        style={{ color: '#dc2626' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <input
                    className="sp-input"
                    style={{ width: '100%' }}
                    placeholder="Deskripsi operasional singkat..."
                    value={a.description}
                    disabled={locked}
                    onChange={(e) => {
                      const next = structuredClone(baseline);
                      next.alternatives[idx].description = e.target.value;
                      setBaseline(next);
                    }}
                  />
                </div>
              ))}
            </Stack>
          </div>
        )}
      </Stack>
    </AdminLayout>
  );
}
