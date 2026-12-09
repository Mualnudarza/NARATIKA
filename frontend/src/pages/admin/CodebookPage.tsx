import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Lock, Plus, Power, Save, Trash2, X } from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface CodeItem {
  code_id: string;
  dimension: string;
  origin: 'deductive' | 'inductive';
  label: string;
  definition: string;
  inclusion_criteria: string;
  example_quote: string;
}

interface CodebookRecord {
  id: string;
  version: string;
  title: string;
  description: string;
  codes: CodeItem[];
  is_active: boolean;
  is_frozen: boolean;
  frozen_at: string | null;
}

export function CodebookPage() {
  const { authFetch } = useAuth();
  const toast = useToast();

  const [codebooks, setCodebooks] = useState<CodebookRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<CodebookRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newVersion, setNewVersion] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const loadCodebooks = async (preferId?: string) => {
    const res = await authFetch('/api/v1/admin/codebooks');
    if (res.ok) {
      const list: CodebookRecord[] = await res.json();
      setCodebooks(list);
      const target = list.find((c) => c.id === (preferId || selectedId)) || list[0] || null;
      if (target) {
        setSelectedId(target.id);
        setDraft(structuredClone(target));
      }
    }
  };

  useEffect(() => {
    loadCodebooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectCodebook = (cb: CodebookRecord) => {
    setSelectedId(cb.id);
    setDraft(structuredClone(cb));
  };

  const handleCreateVersion = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/v1/admin/codebooks', {
      method: 'POST',
      body: JSON.stringify({
        version: newVersion,
        title: newTitle,
        description: newDesc,
        clone_from_id: selectedId || null,
        is_active: false,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.detail ?? 'Gagal membuat versi codebook baru.');
      return;
    }
    setShowNewModal(false);
    setNewVersion('');
    setNewTitle('');
    setNewDesc('');
    await loadCodebooks(data.id);
    toast.success(`Versi codebook "${data.version}" berhasil dibuat.`);
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await authFetch(`/api/v1/admin/codebooks/${draft.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: draft.title,
          description: draft.description,
          codes: draft.codes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.detail ?? 'Gagal menyimpan codebook.');
        return;
      }
      await loadCodebooks(draft.id);
      toast.success(`Codebook ${draft.version} berhasil disimpan.`);
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async () => {
    if (!draft) return;
    const res = await authFetch(`/api/v1/admin/codebooks/${draft.id}/activate`, {
      method: 'POST',
    });
    if (res.ok) {
      await loadCodebooks(draft.id);
      toast.success(`Codebook ${draft.version} diaktifkan untuk pipeline AI.`);
    } else {
      toast.error('Gagal mengaktifkan codebook.');
    }
  };

  const handleFreeze = async () => {
    if (!draft) return;
    const res = await authFetch(`/api/v1/admin/codebooks/${draft.id}/freeze`, {
      method: 'POST',
    });
    if (res.ok) {
      await loadCodebooks(draft.id);
      toast.success(`Codebook ${draft.version} dibekukan (read-only).`);
    } else {
      toast.error('Gagal membekukan codebook.');
    }
  };

  const addCodeRow = () => {
    if (!draft || draft.is_frozen) return;
    const next = structuredClone(draft);
    next.codes.push({
      code_id: `IND-${next.codes.length + 1}`,
      dimension: 'IND',
      origin: 'inductive',
      label: 'Tema baru',
      definition: '',
      inclusion_criteria: '',
      example_quote: '',
    });
    setDraft(next);
  };

  const removeCodeRow = (idx: number) => {
    if (!draft || draft.is_frozen) return;
    const next = structuredClone(draft);
    next.codes.splice(idx, 1);
    setDraft(next);
  };

  return (
    <AdminLayout title="Manajemen Codebook">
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
              <BookOpen size={18} />
              <Text size="lg" weight="bold">
                Codebook Hibrida (Deduktif–Induktif)
              </Text>
            </div>
            <Text size="sm" color="secondary">
              Kelola definisi sub-kode dan kriteria inklusi yang diinjeksikan ke prompt LLM.
            </Text>
          </div>

          <button
            type="button"
            className="sp-btn-primary"
            onClick={() => setShowNewModal(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={15} />
            <span>Buat Versi Baru</span>
          </button>
        </div>

        {/* Version Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {codebooks.map((cb) => (
            <button
              key={cb.id}
              type="button"
              className={cb.id === selectedId ? 'sp-btn-primary' : 'sp-btn-secondary'}
              onClick={() => selectCodebook(cb)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {cb.is_frozen && <Lock size={13} />}
              <span>{cb.version}</span>
              {cb.is_active && <span className="sp-badge-accent">Aktif</span>}
            </button>
          ))}
        </div>

        {draft && (
          <div className="survey-card-surface" style={{ padding: 20 }}>
            <Stack gap={4}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <Text size="lg" weight="bold">
                    {draft.version} — {draft.title}
                  </Text>
                  <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                    {draft.codes.length} definisi kode ·{' '}
                    {draft.is_frozen ? 'Status: Terkunci (Frozen)' : 'Status: Dapat Disunting'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {!draft.is_active && (
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={handleActivate}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Power size={14} />
                      <span>Aktifkan</span>
                    </button>
                  )}
                  {!draft.is_frozen && (
                    <>
                      <button
                        type="button"
                        className="sp-btn-secondary"
                        onClick={handleFreeze}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Lock size={14} />
                        <span>Bekukan Versi</span>
                      </button>
                      <button
                        type="button"
                        className="sp-btn-primary"
                        onClick={handleSave}
                        disabled={saving}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Save size={14} />
                        <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                    Judul Codebook
                  </label>
                  <input
                    type="text"
                    className="sp-input"
                    style={{ width: '100%' }}
                    value={draft.title}
                    disabled={draft.is_frozen}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    className="sp-input"
                    style={{ width: '100%' }}
                    value={draft.description}
                    disabled={draft.is_frozen}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text size="sm" weight="bold">
                  Daftar Kode ({draft.codes.length})
                </Text>
                {!draft.is_frozen && (
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={addCodeRow}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={14} />
                    <span>Tambah Kode</span>
                  </button>
                )}
              </div>

              <Stack gap={3}>
                {draft.codes.map((c, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '110px 90px 120px 1fr auto',
                        gap: 8,
                        alignItems: 'center',
                        marginBottom: 8,
                      }}
                    >
                      <input
                        type="text"
                        className="sp-input"
                        value={c.code_id}
                        disabled={draft.is_frozen}
                        placeholder="Kode"
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].code_id = e.target.value;
                          setDraft(next);
                        }}
                      />
                      <input
                        type="text"
                        className="sp-input"
                        value={c.dimension}
                        disabled={draft.is_frozen}
                        placeholder="Dimensi"
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].dimension = e.target.value;
                          setDraft(next);
                        }}
                      />
                      <select
                        className="sp-input"
                        value={c.origin}
                        disabled={draft.is_frozen}
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].origin = e.target.value as 'deductive' | 'inductive';
                          setDraft(next);
                        }}
                      >
                        <option value="deductive">deductive</option>
                        <option value="inductive">inductive</option>
                      </select>
                      <input
                        type="text"
                        className="sp-input"
                        value={c.label}
                        disabled={draft.is_frozen}
                        placeholder="Label ringkas"
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].label = e.target.value;
                          setDraft(next);
                        }}
                      />
                      {!draft.is_frozen && (
                        <button
                          type="button"
                          className="sp-btn-secondary"
                          onClick={() => removeCodeRow(idx)}
                          style={{ color: '#dc2626', padding: '6px 8px' }}
                          aria-label="Hapus kode"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        type="text"
                        className="sp-input"
                        value={c.definition}
                        disabled={draft.is_frozen}
                        placeholder="Definisi operasional"
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].definition = e.target.value;
                          setDraft(next);
                        }}
                      />
                      <input
                        type="text"
                        className="sp-input"
                        value={c.inclusion_criteria}
                        disabled={draft.is_frozen}
                        placeholder="Kriteria inklusi"
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.codes[idx].inclusion_criteria = e.target.value;
                          setDraft(next);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </Stack>
            </Stack>
          </div>
        )}

        {/* Modal Create New Codebook Version */}
        {showNewModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
              zIndex: 70,
            }}
            onClick={() => setShowNewModal(false)}
          >
            <div
              className="survey-card-surface"
              style={{ width: '100%', maxWidth: 460, padding: 22, background: '#ffffff' }}
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleCreateVersion}>
                <Stack gap={3}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="lg" weight="bold">
                      Buat Versi Codebook Baru
                    </Text>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => setShowNewModal(false)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Kode Versi (mis: CB-WORTH-V2)"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Judul Codebook"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Deskripsi singkat"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => setShowNewModal(false)}
                    >
                      Batal
                    </button>
                    <button type="submit" className="sp-btn-primary">
                      Buat &amp; Kloning Kode
                    </button>
                  </div>
                </Stack>
              </form>
            </div>
          </div>
        )}
      </Stack>
    </AdminLayout>
  );
}
