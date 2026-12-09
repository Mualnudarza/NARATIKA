import { useEffect, useState, type FormEvent } from 'react';
import { Copy, ExternalLink, Plus, RotateCcw, Save, Search, Trash2 } from 'lucide-react';
import { Stack, Text, TextInput } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface FormOption {
  value: string;
  label: string;
}

interface Part1Question {
  id: string;
  field: string;
  type: 'binary_domicile' | 'single_choice' | 'attention_check';
  prompt: string;
  options: FormOption[];
  sub_question?: {
    field: string;
    show_when: string;
    label: string;
    placeholder: string;
  };
  allow_other?: boolean;
  other_label?: string;
  other_placeholder?: string;
  is_required?: boolean;
}

interface Part2Question {
  code: string;
  vignette: string;
  prompt: string;
  has_stance: boolean;
  reason_label: string;
  placeholder: string;
  min_chars?: number;
  max_chars?: number;
}

interface FormConfig {
  welcome: {
    badge_label: string;
    estimated_time_label: string;
    title: string;
    subtitle: string;
    consent_label: string;
  };
  part1: Part1Question[];
  part2: Part2Question[];
  thank_you: {
    title: string;
    message: string;
    footer_note: string;
  };
}

interface RegionRecord {
  id: string;
  code: string;
  name: string;
  campaign_slug: string;
  province: string;
  target_min_valid: number;
  target_max_valid: number;
  is_survey_active: boolean;
  badge_label: string;
  welcome_title: string;
  form_config: FormConfig;
  deleted_at: string | null;
  total_count: number;
  valid_count: number;
}

type EditorTab = 'welcome' | 'part1' | 'part2' | 'thank_you';

export function FormsManagerPage() {
  const { authFetch } = useAuth();
  const [regions, setRegions] = useState<RegionRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<RegionRecord | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('welcome');

  const [showNewModal, setShowNewModal] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');

  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'active' | 'archived' | 'all'>('active');

  const loadRegions = async (preferId?: string) => {
    const res = await authFetch('/api/v1/admin/regions');
    if (res.ok) {
      const data: RegionRecord[] = await res.json();
      setRegions(data);
      const target =
        data.find((r) => r.id === (preferId || selectedId)) || data[0] || null;
      if (target) {
        setSelectedId(target.id);
        setDraft(structuredClone(target));
      }
    }
  };

  useEffect(() => {
    loadRegions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectRegion = (reg: RegionRecord) => {
    setSelectedId(reg.id);
    setDraft(structuredClone(reg));
    setConfirmDelete(false);
  };

  const handleCreateRegion = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/v1/admin/regions', {
      method: 'POST',
      body: JSON.stringify({
        code: newCode,
        name: newName,
        campaign_slug: newSlug,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.detail ?? 'Gagal membuat kampanye daerah baru.');
      return;
    }
    const created = await res.json();
    setShowNewModal(false);
    setNewCode('');
    setNewName('');
    setNewSlug('');
    await loadRegions(created.id);
    toast.success('Kampanye daerah baru berhasil dibuat dengan template default.');
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const syncedDraft = structuredClone(draft);
      syncedDraft.badge_label = syncedDraft.form_config.welcome.badge_label;
      syncedDraft.welcome_title = syncedDraft.form_config.welcome.title;

      const res = await authFetch(`/api/v1/admin/regions/${draft.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: syncedDraft.name,
          province: syncedDraft.province,
          target_min_valid: syncedDraft.target_min_valid,
          target_max_valid: syncedDraft.target_max_valid,
          is_survey_active: syncedDraft.is_survey_active,
          badge_label: syncedDraft.badge_label,
          welcome_title: syncedDraft.welcome_title,
          form_config: syncedDraft.form_config,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail ?? 'Gagal menyimpan perubahan form.');
      }
      await loadRegions(draft.id);
      toast.success('Konfigurasi form dan setup daerah berhasil disimpan.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRegion = async () => {
    if (!draft) return;
    const res = await authFetch(`/api/v1/admin/regions/${draft.id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.detail ?? 'Gagal menghapus kampanye form daerah.');
      setConfirmDelete(false);
      return;
    }
    setConfirmDelete(false);
    await loadRegions(draft.id);
    setRegionFilter('archived');
    toast.success(
      `Kampanye form "${draft.name}" diarsipkan. Konfigurasi form & data responden tetap aman dan dapat di-restore kapan saja.`,
    );
  };

  const handleRestoreRegion = async () => {
    if (!draft) return;
    const res = await authFetch(`/api/v1/admin/regions/${draft.id}/restore`, {
      method: 'POST',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.detail ?? 'Gagal memulihkan kampanye form.');
      return;
    }
    setRegionFilter('active');
    await loadRegions(draft.id);
    toast.success(`Kampanye form "${draft.name}" berhasil dipulihkan beserta setelan formnya.`);
  };

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/s/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success(`Tautan disalin: ${url}`);
  };

  const addPart1Question = () => {
    if (!draft) return;
    const nextIdx = draft.form_config.part1.length + 1;
    const next = structuredClone(draft);
    next.form_config.part1.push({
      id: `Q${nextIdx}`,
      field: `custom_p1_${nextIdx}`,
      type: 'single_choice',
      prompt: 'Pertanyaan Bagian 1 Baru',
      options: [
        { value: 'opsi_1', label: 'Opsi 1' },
        { value: 'opsi_2', label: 'Opsi 2' },
      ],
      allow_other: true,
      other_label: 'Tuliskan jawaban lainnya',
      other_placeholder: 'Tuliskan di sini...',
      is_required: true,
    });
    setDraft(next);
  };

  const removePart1Question = (idx: number) => {
    if (!draft) return;
    const next = structuredClone(draft);
    next.form_config.part1.splice(idx, 1);
    setDraft(next);
  };

  const addPart2Question = () => {
    if (!draft) return;
    const nextIdx = draft.form_config.part2.length + 1;
    const next = structuredClone(draft);
    next.form_config.part2.push({
      code: `D${nextIdx}`,
      vignette: 'Tuliskan skenario situasi konkret di sini...',
      prompt: 'Apakah menurutmu situasi ini terasa worth it (sepadan)?',
      has_stance: true,
      reason_label: 'Apa alasan utamamu?',
      placeholder: 'Contoh: Menurut saya...',
      min_chars: 20,
      max_chars: 600,
    });
    setDraft(next);
  };

  const removePart2Question = (idx: number) => {
    if (!draft) return;
    const next = structuredClone(draft);
    next.form_config.part2.splice(idx, 1);
    setDraft(next);
  };

  const filteredRegions = regions.filter((r) => {
    const isArchived = Boolean(r.deleted_at);
    if (regionFilter === 'active' && isArchived) return false;
    if (regionFilter === 'archived' && !isArchived) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.campaign_slug.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Pengelolaan Form & Setup Daerah">
      <Stack gap={5}>
        <div className="admin-split-layout">
          {/* Kolom Kiri: Daftar Kampanye Daerah */}
          <div className="survey-card-surface" style={{ padding: 20 }}>
            <Stack gap={4}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text weight="bold" size="lg">
                  Kampanye Daerah
                </Text>
                <button
                  type="button"
                  className="sp-btn-primary"
                  style={{ padding: '6px 12px', fontSize: 13 }}
                  onClick={() => setShowNewModal(!showNewModal)}
                >
                  <Plus size={15} />
                  <span>Tambah</span>
                </button>
              </div>

              {showNewModal && (
                <form
                  onSubmit={handleCreateRegion}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    backgroundColor: '#f4f4f5',
                  }}
                >
                  <Stack gap={3}>
                    <TextInput
                      label="Kode (contoh: MALANG)"
                      value={newCode}
                      onChange={setNewCode}
                      isRequired
                    />
                    <TextInput
                      label="Nama Wilayah (contoh: Kota Malang)"
                      value={newName}
                      onChange={setNewName}
                      isRequired
                    />
                    <TextInput
                      label="Slug URL (contoh: malang)"
                      value={newSlug}
                      onChange={setNewSlug}
                      isRequired
                    />
                    <button type="submit" className="sp-btn-primary">
                      Buat Kampanye
                    </button>
                  </Stack>
                </form>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Search size={15} color="#71717a" />
                <input
                  type="text"
                  className="sp-input-inline"
                  placeholder="Cari nama, kode, atau slug..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(
                  [
                    ['active', 'Aktif'],
                    ['archived', 'Arsip'],
                    ['all', 'Semua'],
                  ] as ['active' | 'archived' | 'all', string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRegionFilter(key)}
                    className={`sp-tab-btn ${regionFilter === key ? 'sp-tab-btn--active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 12 }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <Stack gap={2}>
                {filteredRegions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => selectRegion(r)}
                    className={`sp-option-btn ${selectedId === r.id ? 'sp-option-btn--selected' : ''}`}
                    style={{
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <span>{r.name}</span>
                      <span className="sp-badge-muted">
                        {r.deleted_at ? 'Arsip' : r.is_survey_active ? 'Aktif' : 'Non-Aktif'}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: '#52525b' }}>
                      /s/{r.campaign_slug} &middot; Valid: {r.valid_count}/{r.target_min_valid}
                    </span>
                  </button>
                ))}
                {filteredRegions.length === 0 && (
                  <Text size="sm" color="secondary">
                    Tidak ada kampanye pada filter ini.
                  </Text>
                )}
              </Stack>
            </Stack>
          </div>

          {/* Kolom Kanan: Editor Form 4 Tab ala Google Form */}
          {draft && (
            <div className="survey-card-surface" style={{ padding: 24 }}>
              <Stack gap={5}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    borderBottom: '1px solid #e4e4e7',
                    paddingBottom: 16,
                  }}
                >
                  <Stack gap={1}>
                    <Text as="h2" size="lg" weight="bold">
                      Editor Form: {draft.name}
                    </Text>
                    <Text size="sm" color="secondary">
                      Tautan publik: /s/{draft.campaign_slug}
                    </Text>
                  </Stack>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => handleCopyLink(draft.campaign_slug)}
                    >
                      <Copy size={14} />
                      <span>Salin Tautan</span>
                    </button>
                    <a
                      href={`/s/${draft.campaign_slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="sp-btn-secondary"
                      style={{ textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} />
                      <span>Pratinjau</span>
                    </a>
                    <button
                      type="button"
                      className="sp-btn-primary"
                      disabled={saving}
                      onClick={handleSave}
                    >
                      <Save size={15} />
                      <span>{saving ? 'Menyimpan...' : 'Simpan Form'}</span>
                    </button>
                  </div>
                </div>

                {/* 4 Tab Editor */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(
                    [
                      ['welcome', 'Layar Awal & Setup'],
                      ['part1', `Bagian 1 (${draft.form_config.part1.length})`],
                      ['part2', `Bagian 2 (${draft.form_config.part2.length})`],
                      ['thank_you', 'Layar Selesai'],
                    ] as [EditorTab, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTab(key)}
                      className={`sp-tab-btn ${activeTab === key ? 'sp-tab-btn--active' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Layar Awal & Setup */}
                {activeTab === 'welcome' && (
                  <Stack gap={4}>
                    <div className="options-grid-2">
                      <TextInput
                        label="Nama Wilayah"
                        value={draft.name}
                        onChange={(v) => setDraft({ ...draft, name: v })}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 22 }}>
                        <input
                          id="survey-active-toggle"
                          type="checkbox"
                          checked={draft.is_survey_active}
                          onChange={(e) =>
                            setDraft({ ...draft, is_survey_active: e.target.checked })
                          }
                        />
                        <label htmlFor="survey-active-toggle" style={{ fontSize: 14, fontWeight: 600 }}>
                          Kampanye Survei Aktif
                        </label>
                      </div>
                    </div>

                    <div className="options-grid-2">
                      <TextInput
                        label="Badge Wilayah (Pojok Kiri Atas)"
                        value={draft.form_config.welcome.badge_label}
                        onChange={(v) => {
                          const next = structuredClone(draft);
                          next.form_config.welcome.badge_label = v;
                          setDraft(next);
                        }}
                      />
                      <TextInput
                        label="Estimasi Waktu (Pojok Kanan Atas)"
                        value={draft.form_config.welcome.estimated_time_label}
                        onChange={(v) => {
                          const next = structuredClone(draft);
                          next.form_config.welcome.estimated_time_label = v;
                          setDraft(next);
                        }}
                      />
                    </div>

                    <TextInput
                      label="Judul Utama Layar Awal"
                      value={draft.form_config.welcome.title}
                      onChange={(v) => {
                        const next = structuredClone(draft);
                        next.form_config.welcome.title = v;
                        setDraft(next);
                      }}
                    />

                    <div className="sp-textarea-wrap">
                      <label className="sp-textarea-label">Sub-judul Pengantar</label>
                      <textarea
                        className="sp-textarea"
                        rows={3}
                        value={draft.form_config.welcome.subtitle}
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.form_config.welcome.subtitle = e.target.value;
                          setDraft(next);
                        }}
                      />
                    </div>

                    <TextInput
                      label="Teks Persetujuan (Checkbox)"
                      value={draft.form_config.welcome.consent_label}
                      onChange={(v) => {
                        const next = structuredClone(draft);
                        next.form_config.welcome.consent_label = v;
                        setDraft(next);
                      }}
                    />

                    <div
                      style={{
                        marginTop: 12,
                        padding: 18,
                        borderRadius: 12,
                        border: draft.deleted_at ? '1px solid #fae345' : '1px solid #fecdd3',
                        backgroundColor: draft.deleted_at ? '#fefce8' : '#fff1f2',
                      }}
                    >
                      {draft.deleted_at ? (
                        <Stack gap={3}>
                          <Text weight="bold" size="sm">
                            Kampanye Dalam Arsip
                          </Text>
                          <Text size="sm" color="secondary">
                            Kampanye ini sedang diarsipkan (link /s/{draft.campaign_slug} non-aktif). Seluruh konfigurasi form dan data responden tetap tersimpan.
                          </Text>
                          <div>
                            <button type="button" className="sp-btn-primary" onClick={handleRestoreRegion}>
                              <RotateCcw size={14} />
                              <span>Restore Kampanye Form</span>
                            </button>
                          </div>
                        </Stack>
                      ) : (
                        <Stack gap={3}>
                          <Text weight="bold" size="sm" style={{ color: '#be123c' }}>
                            Danger Zone
                          </Text>
                          <Text size="sm" style={{ color: '#881337' }}>
                            Menghapus kampanye akan mengarsipkan form (tautan publik /s/{draft.campaign_slug} dimatikan), namun konfigurasi form dan data responden tetap tersimpan aman untuk di-restore kapan saja.
                          </Text>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                            {!confirmDelete ? (
                              <button
                                type="button"
                                className="sp-btn-danger-icon"
                                style={{ padding: '8px 14px', fontSize: 13, fontWeight: 600, gap: 6 }}
                                onClick={() => setConfirmDelete(true)}
                              >
                                <Trash2 size={14} />
                                <span>Hapus Form Survei Ini</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={handleDeleteRegion}
                                  style={{
                                    padding: '8px 14px',
                                    borderRadius: 10,
                                    border: 'none',
                                    backgroundColor: '#be123c',
                                    color: '#ffffff',
                                    fontSize: 13,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  Ya, Arsipkan / Hapus
                                </button>
                                <button
                                  type="button"
                                  className="sp-btn-secondary"
                                  onClick={() => setConfirmDelete(false)}
                                >
                                  Batal
                                </button>
                              </>
                            )}
                          </div>
                        </Stack>
                      )}
                    </div>
                  </Stack>
                )}

                {/* Tab 2: Bagian 1 (Pertanyaan Profil & Konteks) */}
                {activeTab === 'part1' && (
                  <Stack gap={4}>
                    {draft.form_config.part1.map((q, qIdx) => (
                      <div
                        key={q.id + qIdx}
                        style={{
                          border: '1px solid #e4e4e7',
                          borderRadius: 12,
                          padding: 16,
                          backgroundColor: '#fafafa',
                        }}
                      >
                        <Stack gap={3}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="sp-badge-accent">
                              {q.id} · {q.field}
                            </span>
                            <button
                              type="button"
                              className="sp-btn-danger-icon"
                              onClick={() => removePart1Question(qIdx)}
                              title="Hapus pertanyaan"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <TextInput
                            label="Pertanyaan"
                            value={q.prompt}
                            onChange={(v) => {
                              const next = structuredClone(draft);
                              next.form_config.part1[qIdx].prompt = v;
                              setDraft(next);
                            }}
                          />

                          <Stack gap={2}>
                            <Text size="sm" weight="semibold">
                              Pilihan Jawaban
                            </Text>
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <input
                                  type="text"
                                  className="sp-input-inline"
                                  value={opt.label}
                                  onChange={(e) => {
                                    const next = structuredClone(draft);
                                    next.form_config.part1[qIdx].options[oIdx].label = e.target.value;
                                    setDraft(next);
                                  }}
                                />
                                <button
                                  type="button"
                                  className="sp-btn-danger-icon"
                                  onClick={() => {
                                    const next = structuredClone(draft);
                                    next.form_config.part1[qIdx].options.splice(oIdx, 1);
                                    setDraft(next);
                                  }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            ))}
                            <div>
                              <button
                                type="button"
                                className="sp-btn-secondary"
                                style={{ fontSize: 12, padding: '6px 10px' }}
                                onClick={() => {
                                  const next = structuredClone(draft);
                                  const count = next.form_config.part1[qIdx].options.length + 1;
                                  next.form_config.part1[qIdx].options.push({
                                    value: `opsi_${count}`,
                                    label: `Opsi ${count}`,
                                  });
                                  setDraft(next);
                                }}
                              >
                                + Tambah Opsi
                              </button>
                            </div>
                          </Stack>
                        </Stack>
                      </div>
                    ))}

                    <div>
                      <button type="button" className="sp-btn-secondary" onClick={addPart1Question}>
                        <Plus size={15} />
                        <span>Tambah Pertanyaan Bagian 1</span>
                      </button>
                    </div>
                  </Stack>
                )}

                {/* Tab 3: Bagian 2 (Situasi & Nilai D1-D8) */}
                {activeTab === 'part2' && (
                  <Stack gap={4}>
                    {draft.form_config.part2.map((q, qIdx) => (
                      <div
                        key={q.code + qIdx}
                        style={{
                          border: '1px solid #e4e4e7',
                          borderRadius: 12,
                          padding: 16,
                          backgroundColor: '#fafafa',
                        }}
                      >
                        <Stack gap={3}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="sp-badge-accent">{q.code}</span>
                            <button
                              type="button"
                              className="sp-btn-danger-icon"
                              onClick={() => removePart2Question(qIdx)}
                              title="Hapus skenario"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <div className="sp-textarea-wrap">
                            <label className="sp-textarea-label">Teks BAYANGKAN SITUASI INI</label>
                            <textarea
                              className="sp-textarea"
                              rows={3}
                              value={q.vignette}
                              onChange={(e) => {
                                const next = structuredClone(draft);
                                next.form_config.part2[qIdx].vignette = e.target.value;
                                setDraft(next);
                              }}
                            />
                          </div>

                          <TextInput
                            label="Pertanyaan Inti"
                            value={q.prompt}
                            onChange={(v) => {
                              const next = structuredClone(draft);
                              next.form_config.part2[qIdx].prompt = v;
                              setDraft(next);
                            }}
                          />

                          <div className="options-grid-2">
                            <TextInput
                              label="Label Kotak Alasan"
                              value={q.reason_label}
                              onChange={(v) => {
                                const next = structuredClone(draft);
                                next.form_config.part2[qIdx].reason_label = v;
                                setDraft(next);
                              }}
                            />
                            <TextInput
                              label="Placeholder Contoh"
                              value={q.placeholder}
                              onChange={(v) => {
                                const next = structuredClone(draft);
                                next.form_config.part2[qIdx].placeholder = v;
                                setDraft(next);
                              }}
                            />
                          </div>
                        </Stack>
                      </div>
                    ))}

                    <div>
                      <button type="button" className="sp-btn-secondary" onClick={addPart2Question}>
                        <Plus size={15} />
                        <span>Tambah Situasi Bagian 2</span>
                      </button>
                    </div>
                  </Stack>
                )}

                {/* Tab 4: Layar Selesai */}
                {activeTab === 'thank_you' && (
                  <Stack gap={4}>
                    <TextInput
                      label="Judul Terima Kasih"
                      value={draft.form_config.thank_you.title}
                      onChange={(v) => {
                        const next = structuredClone(draft);
                        next.form_config.thank_you.title = v;
                        setDraft(next);
                      }}
                    />
                    <div className="sp-textarea-wrap">
                      <label className="sp-textarea-label">Pesan Penutup</label>
                      <textarea
                        className="sp-textarea"
                        rows={3}
                        value={draft.form_config.thank_you.message}
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.form_config.thank_you.message = e.target.value;
                          setDraft(next);
                        }}
                      />
                    </div>
                    <TextInput
                      label="Catatan Kaki"
                      value={draft.form_config.thank_you.footer_note}
                      onChange={(v) => {
                        const next = structuredClone(draft);
                        next.form_config.thank_you.footer_note = v;
                        setDraft(next);
                      }}
                    />
                  </Stack>
                )}
              </Stack>
            </div>
          )}
        </div>
      </Stack>
    </AdminLayout>
  );
}
