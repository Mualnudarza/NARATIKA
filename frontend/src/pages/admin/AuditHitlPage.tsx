import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lock, Plus, ShieldCheck, Unlock, XCircle } from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface RegionOption {
  region_id: string;
  code: string;
  name: string;
  translated_count: number;
}

interface AuditBatch {
  id: string;
  region_id: string;
  region_code: string;
  region_name: string;
  codebook_version: string;
  sample_ratio: number;
  random_seed: number;
  total_items: number;
  sampled_items: number;
  audited_count: number;
  is_unlocked: boolean;
  cohens_kappa: number | null;
  gwets_ac1: number | null;
  krippendorffs_alpha: number | null;
  strict_hallucination_rate: number | null;
  gate_status: string;
}

interface AuditItem {
  audit_item_id: string;
  stratum_key: string;
  respondent_code: string;
  status_segment: string;
  dimension_code: string;
  stance: string;
  reason_text: string;
  human_sub_code: string | null;
  human_sentiment_polarity: string | null;
  quote_integrity_valid: boolean | null;
  auditor_notes: string | null;
  audited_at: string | null;
  llm_primary_sub_code: string | null;
  llm_codes: { sub_code: string; verbatim_quote: string }[] | null;
  llm_sentiment_polarity: string | null;
  llm_rationale: string | null;
  llm_provenance_verified: boolean | null;
  is_agreement: boolean | null;
}

export function AuditHitlPage() {
  const { authFetch } = useAuth();
  const toast = useToast();

  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [batches, setBatches] = useState<AuditBatch[]>([]);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [items, setItems] = useState<AuditItem[]>([]);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const [subCodes, setSubCodes] = useState<string[]>([]);
  const [polarities, setPolarities] = useState<string[]>([]);

  const [drafts, setDrafts] = useState<
    Record<string, { sub_code: string; polarity: string; quote_valid: boolean; notes: string }>
  >({});
  const [savingItemId, setSavingItemId] = useState<string | null>(null);
  const [creatingBatch, setCreatingBatch] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [showCodebook, setShowCodebook] = useState(false);

  const loadInitial = async () => {
    const [sumRes, cbRes, batchRes] = await Promise.all([
      authFetch('/api/v1/admin/hygiene/summary'),
      authFetch('/api/v1/admin/audit/codebook'),
      authFetch('/api/v1/admin/audit/batches'),
    ]);
    if (sumRes.ok) {
      const data = await sumRes.json();
      const regs: RegionOption[] = data.regions ?? [];
      setRegions(regs);
      if (regs.length > 0 && !selectedRegionId) {
        setSelectedRegionId(regs[0].region_id);
      }
    }
    if (cbRes.ok) {
      const cb = await cbRes.json();
      setSubCodes(cb.sub_codes ?? []);
      setPolarities(cb.sentiment_polarities ?? []);
    }
    if (batchRes.ok) {
      const bList: AuditBatch[] = await batchRes.json();
      setBatches(bList);
      if (bList.length > 0 && !activeBatchId) {
        setActiveBatchId(bList[0].id);
      }
    }
  };

  const loadBatchItems = async (batchId: string) => {
    const res = await authFetch(`/api/v1/admin/audit/batches/${batchId}/items`);
    if (res.ok) {
      const data = await res.json();
      setIsUnlocked(Boolean(data.is_unlocked));
      const list: AuditItem[] = data.items ?? [];
      setItems(list);
      const nextDrafts: Record<
        string,
        { sub_code: string; polarity: string; quote_valid: boolean; notes: string }
      > = {};
      for (const it of list) {
        nextDrafts[it.audit_item_id] = {
          sub_code: it.human_sub_code ?? `${it.dimension_code}-01`,
          polarity: it.human_sentiment_polarity ?? 'POS_WORTH_IT',
          quote_valid: it.quote_integrity_valid ?? true,
          notes: it.auditor_notes ?? '',
        };
      }
      setDrafts(nextDrafts);
    }
  };

  useEffect(() => {
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeBatchId) {
      loadBatchItems(activeBatchId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBatchId]);

  const handleCreateBatch = async () => {
    if (!selectedRegionId) return;
    setCreatingBatch(true);
    try {
      const res = await authFetch('/api/v1/admin/audit/batches', {
        method: 'POST',
        body: JSON.stringify({
          region_id: selectedRegionId,
          sample_ratio: 0.25,
          random_seed: 20261206,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Batch sampling 25% dibuat (${data.sampled_items} butir).`);
        await loadInitial();
        setActiveBatchId(data.id);
      } else {
        toast.error(data.detail ?? 'Gagal membuat batch audit.');
      }
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleSaveItem = async (itemId: string) => {
    const draft = drafts[itemId];
    if (!draft) return;
    setSavingItemId(itemId);
    try {
      const res = await authFetch(`/api/v1/admin/audit/items/${itemId}`, {
        method: 'POST',
        body: JSON.stringify({
          human_sub_code: draft.sub_code,
          human_sentiment_polarity: draft.polarity,
          quote_integrity_valid: draft.quote_valid,
          auditor_notes: draft.notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success('Penilaian blind coding disimpan.');
        await loadInitial();
        if (activeBatchId) await loadBatchItems(activeBatchId);
      } else {
        toast.error(data.detail ?? 'Gagal menyimpan penilaian.');
      }
    } finally {
      setSavingItemId(null);
    }
  };

  const handleUnlock = async () => {
    if (!activeBatchId) return;
    setUnlocking(true);
    try {
      const res = await authFetch(`/api/v1/admin/audit/batches/${activeBatchId}/unlock`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(
          `Batch dibuka. Status gerbang: ${data.gate_status === 'LOLOS_FASE_2' ? 'LOLOS FASE 2' : 'PERLU ITERASI'}.`,
        );
        await loadInitial();
        await loadBatchItems(activeBatchId);
      } else {
        toast.error(data.detail ?? 'Gagal membuka batch audit.');
      }
    } finally {
      setUnlocking(false);
    }
  };

  const activeBatch = batches.find((b) => b.id === activeBatchId) ?? null;

  return (
    <AdminLayout title="Audit HITL (Blind Coding)">
      <Stack gap={5}>
        {/* Batch Generator Header */}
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
              <ShieldCheck size={18} />
              <Text size="lg" weight="bold">
                Sampling Terstratifikasi & Audit Reliabilitas
              </Text>
            </div>
            <Text size="sm" color="secondary">
              Label AI disembunyikan selama proses blind coding hingga seluruh sampel selesai diaudit.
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
              onClick={() => setShowCodebook((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <BookOpen size={15} />
              <span>{showCodebook ? 'Tutup Codebook' : 'Panduan Codebook'}</span>
            </button>
            <button
              type="button"
              className="sp-btn-primary"
              onClick={handleCreateBatch}
              disabled={creatingBatch || !selectedRegionId}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={15} />
              <span>{creatingBatch ? 'Membuat...' : 'Buat Batch 25%'}</span>
            </button>
          </div>
        </div>

        {showCodebook && (
          <div className="survey-card-surface" style={{ padding: 16, fontSize: 13, lineHeight: 1.6 }}>
            <Text size="sm" weight="bold">
              Referensi Codebook Deduktif (CB-WORTH-V1)
            </Text>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 8,
                marginTop: 8,
                color: '#334155',
              }}
            >
              <div><strong>D1-01/02/03:</strong> Beban biaya, transparansi cicilan, beasiswa</div>
              <div><strong>D2-01/02/03:</strong> Waktu 4 thn vs kerja, fleksibilitas, investasi</div>
              <div><strong>D3-01/02/03:</strong> Bimbingan dosen, beban tugas, fasilitas lab</div>
              <div><strong>D4-01/02/03:</strong> Komunitas IT/wirausaha, jaringan, waktu</div>
              <div><strong>D5-01/02/03:</strong> Jarak/ongkos, kelas hybrid, tatap muka</div>
              <div><strong>D6-01/02/03:</strong> Magang mitra, biaya sertifikasi, alumni</div>
              <div><strong>D7-01/02/03:</strong> Akreditasi resmi, popularitas, nama baik</div>
              <div><strong>D8-01/02 · IND-NEW · NON-CODE:</strong> Penentu utama / tema baru</div>
            </div>
          </div>
        )}

        {/* Batch Selector Pills */}
        {batches.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {batches.map((b) => (
              <button
                key={b.id}
                type="button"
                className={b.id === activeBatchId ? 'sp-btn-primary' : 'sp-btn-secondary'}
                onClick={() => setActiveBatchId(b.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {b.is_unlocked ? <Unlock size={14} /> : <Lock size={14} />}
                <span>
                  {b.region_code} ({b.audited_count}/{b.sampled_items})
                </span>
              </button>
            ))}
          </div>
        )}

        {activeBatch && (
          <>
            {/* Metrics / Unlock Bar */}
            {activeBatch.is_unlocked ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 14,
                }}
              >
                <div className="survey-card-surface" style={{ padding: 16 }}>
                  <Text size="sm" color="secondary">
                    Cohen&apos;s Kappa (target &ge; 0,75)
                  </Text>
                  <Text size="xl" weight="bold">
                    {activeBatch.cohens_kappa?.toFixed(4)}
                  </Text>
                </div>
                <div className="survey-card-surface" style={{ padding: 16 }}>
                  <Text size="sm" color="secondary">
                    Gwet&apos;s AC1 (target &ge; 0,80)
                  </Text>
                  <Text size="xl" weight="bold">
                    {activeBatch.gwets_ac1?.toFixed(4)}
                  </Text>
                </div>
                <div className="survey-card-surface" style={{ padding: 16 }}>
                  <Text size="sm" color="secondary">
                    Krippendorff&apos;s Alpha (target &ge; 0,80)
                  </Text>
                  <Text size="xl" weight="bold">
                    {activeBatch.krippendorffs_alpha?.toFixed(4)}
                  </Text>
                </div>
                <div className="survey-card-surface" style={{ padding: 16 }}>
                  <Text size="sm" color="secondary">
                    Gerbang Fase 2 (Hallucination:{' '}
                    {((activeBatch.strict_hallucination_rate ?? 0) * 100).toFixed(1)}%)
                  </Text>
                  <div style={{ marginTop: 4 }}>
                    <span
                      className={
                        activeBatch.gate_status === 'LOLOS_FASE_2'
                          ? 'sp-badge-accent'
                          : 'sp-badge-muted'
                      }
                    >
                      {activeBatch.gate_status}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="survey-card-surface"
                style={{
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <Text weight="bold">
                    Mode Blind Aktif · {activeBatch.audited_count} dari {activeBatch.sampled_items} item
                    selesai diaudit
                  </Text>
                  <Text size="sm" color="secondary">
                    Selesaikan seluruh item terlebih dahulu sebelum membuka label AI.
                  </Text>
                </div>
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={handleUnlock}
                  disabled={
                    unlocking || activeBatch.audited_count < activeBatch.sampled_items
                  }
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Unlock size={15} />
                  <span>{unlocking ? 'Menghitung...' : 'Buka Label AI & Hitung Reliabilitas'}</span>
                </button>
              </div>
            )}

            {/* Audit Items List */}
            <Stack gap={3}>
              {items.map((item) => {
                const draft = drafts[item.audit_item_id] ?? {
                  sub_code: `${item.dimension_code}-01`,
                  polarity: 'POS_WORTH_IT',
                  quote_valid: true,
                  notes: '',
                };
                return (
                  <div
                    key={item.audit_item_id}
                    className="survey-card-surface"
                    style={{
                      padding: 16,
                      borderLeft: item.audited_at
                        ? '4px solid #16a34a'
                        : '4px solid #fae345',
                    }}
                  >
                    <Stack gap={3}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="sp-badge-accent">{item.dimension_code}</span>
                          <strong>{item.respondent_code}</strong>
                          <span style={{ fontSize: 12, color: '#64748b' }}>
                            Stratum: {item.stratum_key} · Sikap Awal: {item.stance}
                          </span>
                        </div>
                        {item.audited_at ? (
                          <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 700 }}>
                            Sudah Diaudit
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: '#92400e', fontWeight: 700 }}>
                            Menunggu Audit
                          </span>
                        )}
                      </div>

                      <p
                        style={{
                          margin: 0,
                          padding: 12,
                          borderRadius: 10,
                          background: '#f8fafc',
                          fontSize: 14,
                          lineHeight: 1.55,
                        }}
                      >
                        {item.reason_text}
                      </p>

                      {!isUnlocked ? (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: 10,
                            alignItems: 'end',
                          }}
                        >
                          <div>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                              Sub-Kode Auditor
                            </label>
                            <select
                              className="sp-input"
                              style={{ width: '100%' }}
                              value={draft.sub_code}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [item.audit_item_id]: { ...draft, sub_code: e.target.value },
                                }))
                              }
                            >
                              {subCodes.map((sc) => (
                                <option key={sc} value={sc}>
                                  {sc}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                              Polaritas Sentimen
                            </label>
                            <select
                              className="sp-input"
                              style={{ width: '100%' }}
                              value={draft.polarity}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [item.audit_item_id]: { ...draft, polarity: e.target.value },
                                }))
                              }
                            >
                              {polarities.map((pol) => (
                                <option key={pol} value={pol}>
                                  {pol}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                              <input
                                type="checkbox"
                                checked={draft.quote_valid}
                                onChange={(e) =>
                                  setDrafts((prev) => ({
                                    ...prev,
                                    [item.audit_item_id]: { ...draft, quote_valid: e.target.checked },
                                  }))
                                }
                              />
                              <span>Teks jelas & layak kode</span>
                            </label>
                          </div>

                          <div>
                            <button
                              type="button"
                              className="sp-btn-primary"
                              onClick={() => handleSaveItem(item.audit_item_id)}
                              disabled={savingItemId === item.audit_item_id}
                            >
                              {savingItemId === item.audit_item_id ? 'Menyimpan...' : 'Simpan Audit'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            padding: 12,
                            borderRadius: 10,
                            background: item.is_agreement ? '#f0fdf4' : '#fef2f2',
                            fontSize: 13,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            {item.is_agreement ? (
                              <CheckCircle2 size={16} color="#16a34a" />
                            ) : (
                              <XCircle size={16} color="#dc2626" />
                            )}
                            <strong>
                              Auditor: {item.human_sub_code} ({item.human_sentiment_polarity}) vs AI:{' '}
                              {item.llm_primary_sub_code} ({item.llm_sentiment_polarity})
                            </strong>
                          </div>
                          {item.llm_rationale && (
                            <div style={{ color: '#334155', marginBottom: 4 }}>{item.llm_rationale}</div>
                          )}
                          {item.llm_codes?.map((c, idx) => (
                            <div key={idx} style={{ color: '#475569', fontSize: 12 }}>
                              <code>{c.sub_code}</code>: &ldquo;{c.verbatim_quote}&rdquo;
                            </div>
                          ))}
                        </div>
                      )}
                    </Stack>
                  </div>
                );
              })}
            </Stack>
          </>
        )}
      </Stack>
    </AdminLayout>
  );
}
