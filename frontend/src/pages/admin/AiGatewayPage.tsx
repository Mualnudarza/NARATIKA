import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Pencil,
  Play,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

type ProviderType = '9router' | 'openai' | 'openrouter' | 'anthropic' | 'custom';

interface AiGatewayItem {
  id: string;
  name: string;
  provider_type: ProviderType;
  base_url: string;
  normalized_endpoint: string;
  has_api_key: boolean;
  api_key_masked: string;
  model_id: string;
  default_temperature: number;
  token_saver_header: string;
  timeout_seconds: number;
  is_active: boolean;
  last_tested_at: string | null;
  last_test_status: string | null;
  last_test_message: string | null;
  last_latency_ms: number | null;
}

interface ExecutionLogItem {
  id: string;
  gateway_name: string;
  model_id: string;
  task_type: string;
  reference_id: string | null;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  latency_ms: number;
  status: 'success' | 'error';
  error_message: string | null;
  created_at: string | null;
}

interface ExecutionLogsResponse {
  summary: {
    total_calls: number;
    success_calls: number;
    error_calls: number;
    total_prompt_tokens: number;
    total_completion_tokens: number;
    avg_latency_ms: number;
  };
  logs: ExecutionLogItem[];
}

const PROVIDER_PRESETS: Record<
  ProviderType,
  { label: string; baseUrl: string; modelId: string; apiKeyOptional: boolean }
> = {
  '9router': {
    label: '9Router (Lokal / Docker)',
    baseUrl: 'http://127.0.0.1:20128/v1',
    modelId: 'claude-sonnet-4',
    apiKeyOptional: true,
  },
  openai: {
    label: 'OpenAI Direct',
    baseUrl: 'https://api.openai.com/v1',
    modelId: 'gpt-4o-2024-08-06',
    apiKeyOptional: false,
  },
  openrouter: {
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    modelId: 'openai/gpt-4o',
    apiKeyOptional: false,
  },
  anthropic: {
    label: 'Anthropic (OpenAI-Compatible)',
    baseUrl: 'https://api.anthropic.com/v1',
    modelId: 'claude-3-5-sonnet-20241022',
    apiKeyOptional: false,
  },
  custom: {
    label: 'Custom OpenAI-Compatible',
    baseUrl: 'http://127.0.0.1:11434/v1',
    modelId: 'llama3.1',
    apiKeyOptional: true,
  },
};

export function AiGatewayPage() {
  const { authFetch } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'gateways' | 'logs'>('gateways');
  const [gateways, setGateways] = useState<AiGatewayItem[]>([]);
  const [logsData, setLogsData] = useState<ExecutionLogsResponse | null>(null);
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | 'success' | 'error'>('all');
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AiGatewayItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [providerType, setProviderType] = useState<ProviderType>('9router');
  const [baseUrl, setBaseUrl] = useState(PROVIDER_PRESETS['9router'].baseUrl);
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState(PROVIDER_PRESETS['9router'].modelId);
  const [timeoutSeconds, setTimeoutSeconds] = useState(60);
  const [isActive, setIsActive] = useState(true);

  const loadGateways = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/v1/admin/gateways');
      if (res.ok) {
        setGateways(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async (statusFilter: 'all' | 'success' | 'error' = logStatusFilter) => {
    setLoadingLogs(true);
    try {
      const res = await authFetch(`/api/v1/admin/gateways/logs?status_filter=${statusFilter}&limit=100`);
      if (res.ok) {
        setLogsData(await res.json());
      }
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadGateways();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeTab === 'logs') {
      loadLogs(logStatusFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, logStatusFilter]);

  const openCreateModal = () => {
    setEditing(null);
    setName('');
    setProviderType('9router');
    setBaseUrl(PROVIDER_PRESETS['9router'].baseUrl);
    setApiKey('');
    setModelId(PROVIDER_PRESETS['9router'].modelId);
    setTimeoutSeconds(60);
    setIsActive(gateways.length === 0);
    setModalOpen(true);
  };

  const openEditModal = (gw: AiGatewayItem) => {
    setEditing(gw);
    setName(gw.name);
    setProviderType(gw.provider_type);
    setBaseUrl(gw.base_url);
    setApiKey('');
    setModelId(gw.model_id);
    setTimeoutSeconds(gw.timeout_seconds);
    setIsActive(gw.is_active);
    setModalOpen(true);
  };

  const handleProviderChange = (nextType: ProviderType) => {
    setProviderType(nextType);
    if (!editing) {
      setBaseUrl(PROVIDER_PRESETS[nextType].baseUrl);
      setModelId(PROVIDER_PRESETS[nextType].modelId);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/v1/admin/gateways/${editing.id}`
        : '/api/v1/admin/gateways';
      const method = editing ? 'PUT' : 'POST';
      const bodyPayload: Record<string, unknown> = {
        name,
        provider_type: providerType,
        base_url: baseUrl,
        model_id: modelId,
        timeout_seconds: timeoutSeconds,
        is_active: isActive,
      };
      if (!editing || apiKey.trim() !== '') {
        bodyPayload.api_key = apiKey;
      }

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.detail ?? 'Gagal menyimpan konfigurasi AI Gateway.');
        return;
      }
      setModalOpen(false);
      await loadGateways();
      toast.success(
        editing ? 'Konfigurasi AI Gateway diperbarui.' : 'AI Gateway baru berhasil ditambahkan.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async (gw: AiGatewayItem) => {
    const res = await authFetch(`/api/v1/admin/gateways/${gw.id}/activate`, {
      method: 'POST',
    });
    if (res.ok) {
      await loadGateways();
      toast.success(`"${gw.name}" diaktifkan sebagai AI Gateway utama.`);
    } else {
      toast.error('Gagal mengaktifkan AI Gateway.');
    }
  };

  const handleTest = async (gw: AiGatewayItem) => {
    setTestingId(gw.id);
    try {
      const res = await authFetch(`/api/v1/admin/gateways/${gw.id}/test`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      await loadGateways();
      if (res.ok && data.test_result?.ok) {
        toast.success(data.test_result.message);
      } else {
        toast.error(data.test_result?.message ?? data.detail ?? 'Uji koneksi AI Gateway gagal.');
      }
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (gw: AiGatewayItem) => {
    const res = await authFetch(`/api/v1/admin/gateways/${gw.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadGateways();
      toast.success(`AI Gateway "${gw.name}" dihapus.`);
    } else {
      toast.error('Gagal menghapus AI Gateway.');
    }
  };

  const activeGateway = gateways.find((g) => g.is_active) ?? null;

  return (
    <AdminLayout title="AI Gateway">
      <Stack gap={5}>
        {/* Header & Guardrails Summary */}
        <div
          className="survey-card-surface"
          style={{
            padding: 20,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
              <Cpu size={18} />
              <Text size="lg" weight="bold">
                Konfigurasi AI Gateway
              </Text>
              {activeGateway ? (
                <span className="sp-badge-accent">
                  Aktif: {activeGateway.name} ({activeGateway.model_id})
                </span>
              ) : (
                <span className="sp-badge-muted">Belum Ada Gateway Aktif</span>
              )}
            </div>
            <Text size="sm" color="secondary">
              Pilih penyedia LLM aktif dan uji konektivitas sebelum analisis dijalankan.
            </Text>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={activeTab === 'gateways' ? 'sp-btn-primary' : 'sp-btn-secondary'}
              onClick={() => setActiveTab('gateways')}
            >
              Daftar Gateway
            </button>
            <button
              type="button"
              className={activeTab === 'logs' ? 'sp-btn-primary' : 'sp-btn-secondary'}
              onClick={() => setActiveTab('logs')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Activity size={15} />
              <span>Log Eksekusi AI</span>
            </button>
            {activeTab === 'gateways' && (
              <button
                type="button"
                className="sp-btn-primary"
                onClick={openCreateModal}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Plus size={16} />
                <span>Tambah AI Gateway</span>
              </button>
            )}
          </div>
        </div>

        {activeTab === 'logs' ? (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 14,
              }}
            >
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Total Panggilan LLM
                </Text>
                <Text size="xl" weight="bold">
                  {logsData?.summary.total_calls ?? 0}
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Sukses / Error
                </Text>
                <Text size="xl" weight="bold">
                  {logsData?.summary.success_calls ?? 0}{' '}
                  <span style={{ fontSize: 14, color: '#dc2626', fontWeight: 500 }}>
                    / {logsData?.summary.error_calls ?? 0}
                  </span>
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Total Token (In / Out)
                </Text>
                <Text size="xl" weight="bold">
                  {(logsData?.summary.total_prompt_tokens ?? 0).toLocaleString()} /{' '}
                  {(logsData?.summary.total_completion_tokens ?? 0).toLocaleString()}
                </Text>
              </div>
              <div className="survey-card-surface" style={{ padding: 16 }}>
                <Text size="sm" color="secondary">
                  Rata-rata Latensi
                </Text>
                <Text size="xl" weight="bold">
                  {logsData?.summary.avg_latency_ms ?? 0} ms
                </Text>
              </div>
            </div>

            <div
              className="survey-card-surface"
              style={{
                padding: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                {(['all', 'success', 'error'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={logStatusFilter === st ? 'sp-btn-primary' : 'sp-btn-secondary'}
                    onClick={() => setLogStatusFilter(st)}
                  >
                    {st === 'all' ? 'Semua' : st === 'success' ? 'Sukses' : 'Error'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => loadLogs(logStatusFilter)}
                disabled={loadingLogs}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <RefreshCw size={14} />
                <span>{loadingLogs ? 'Memuat...' : 'Muat Ulang'}</span>
              </button>
            </div>

            <div className="survey-card-surface" style={{ padding: 16, overflowX: 'auto' }}>
              {!logsData || logsData.logs.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center' }}>
                  <Text color="secondary">Belum ada riwayat panggilan LLM yang tercatat.</Text>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Waktu</th>
                      <th style={{ padding: '10px 8px' }}>Gateway & Model</th>
                      <th style={{ padding: '10px 8px' }}>Tugas</th>
                      <th style={{ padding: '10px 8px' }}>Token (In / Out)</th>
                      <th style={{ padding: '10px 8px' }}>Latensi</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logsData.logs.map((log) => (
                      <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 8px', whiteSpace: 'nowrap', color: '#64748b' }}>
                          {log.created_at ? new Date(log.created_at).toLocaleString('id-ID') : '-'}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <div style={{ fontWeight: 600 }}>{log.gateway_name || '-'}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            <code>{log.model_id}</code>
                          </div>
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <span className="sp-badge-muted">{log.task_type}</span>
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          {log.prompt_tokens} / {log.completion_tokens}
                        </td>
                        <td style={{ padding: '10px 8px' }}>{log.latency_ms} ms</td>
                        <td style={{ padding: '10px 8px' }}>
                          {log.status === 'success' ? (
                            <span style={{ color: '#166534', fontWeight: 700 }}>Sukses</span>
                          ) : (
                            <div>
                              <span style={{ color: '#dc2626', fontWeight: 700 }}>Error</span>
                              {log.error_message && (
                                <div style={{ fontSize: 12, color: '#991b1b', maxWidth: 280 }}>
                                  {log.error_message}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <>

        {/* Gateway List */}
        {loading ? (
          <div className="survey-card-surface" style={{ padding: 28, textAlign: 'center' }}>
            <Text color="secondary">Memuat daftar AI Gateway...</Text>
          </div>
        ) : gateways.length === 0 ? (
          <div className="survey-card-surface" style={{ padding: 32, textAlign: 'center' }}>
            <Stack gap={3}>
              <Text size="lg" weight="bold">
                Belum Ada AI Gateway Terdaftar
              </Text>
              <Text size="sm" color="secondary">
                Tambahkan minimal satu penyedia LLM (misalnya 9Router lokal atau OpenRouter) untuk
                mempersiapkan pipeline penerjemahan & koding tematik pada Sprint 3.
              </Text>
              <div>
                <button type="button" className="sp-btn-primary" onClick={openCreateModal}>
                  Tambah Gateway Pertama
                </button>
              </div>
            </Stack>
          </div>
        ) : (
          <div className="admin-grid-3">
            {gateways.map((gw) => (
              <div
                key={gw.id}
                className="survey-card-surface"
                style={{
                  padding: 20,
                  border: gw.is_active ? '2px solid #fae345' : '1px solid #e2e8f0',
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
                        {gw.name}
                      </Text>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                        {PROVIDER_PRESETS[gw.provider_type]?.label ?? gw.provider_type}
                      </div>
                    </div>
                    <span className={gw.is_active ? 'sp-badge-accent' : 'sp-badge-muted'}>
                      {gw.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gap: 8,
                      padding: 12,
                      borderRadius: 10,
                      background: '#f8fafc',
                      fontSize: 13,
                      color: '#334155',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: '#64748b' }}>Model</span>
                      <code style={{ fontWeight: 600 }}>{gw.model_id}</code>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: '#64748b', flexShrink: 0 }}>Base URL</span>
                      <code style={{ wordBreak: 'break-all', textAlign: 'right' }}>{gw.base_url}</code>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: '#64748b' }}>API Key</span>
                      <code>{gw.has_api_key ? gw.api_key_masked : 'Lokal (tanpa key)'}</code>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: '#64748b' }}>Timeout</span>
                      <span>{gw.timeout_seconds} detik</span>
                    </div>
                  </div>

                  {/* Last Test Status */}
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background:
                        gw.last_test_status === 'SUCCESS'
                          ? '#f0fdf4'
                          : gw.last_test_status === 'FAILED'
                            ? '#fef2f2'
                            : '#f8fafc',
                      fontSize: 12,
                    }}
                  >
                    {gw.last_test_status ? (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        {gw.last_test_status === 'SUCCESS' ? (
                          <CheckCircle2 size={14} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                        ) : (
                          <XCircle size={14} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                        )}
                        <div>
                          <div style={{ fontWeight: 700 }}>
                            {gw.last_test_status === 'SUCCESS' ? 'Koneksi Berhasil' : 'Koneksi Gagal'}
                            {gw.last_latency_ms !== null ? ` (${gw.last_latency_ms} ms)` : ''}
                          </div>
                          {gw.last_test_message && (
                            <div style={{ color: '#475569', marginTop: 2, wordBreak: 'break-word' }}>
                              {gw.last_test_message}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: '#64748b' }}>Belum pernah diuji konektivitasnya.</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
                    <button
                      type="button"
                      className="sp-btn-primary"
                      onClick={() => handleTest(gw)}
                      disabled={testingId === gw.id}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px' }}
                    >
                      <Play size={14} />
                      <span>{testingId === gw.id ? 'Menguji...' : 'Uji Koneksi'}</span>
                    </button>

                    {!gw.is_active && (
                      <button
                        type="button"
                        className="sp-btn-secondary"
                        onClick={() => handleActivate(gw)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px' }}
                      >
                        <Power size={14} />
                        <span>Aktifkan</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => openEditModal(gw)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 10px' }}
                    >
                      <Pencil size={14} />
                      <span>Ubah</span>
                    </button>

                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => handleDelete(gw)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 10px',
                        color: '#dc2626',
                      }}
                    >
                      <Trash2 size={14} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </Stack>
              </div>
            ))}
          </div>
        )}
          </>
        )}

        {/* Modal Create / Edit */}
        {modalOpen && (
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
            onClick={() => setModalOpen(false)}
          >
            <div
              className="survey-card-surface"
              style={{
                width: '100%',
                maxWidth: 520,
                padding: 24,
                background: '#ffffff',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSubmit}>
                <Stack gap={4}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text size="lg" weight="bold">
                      {editing ? `Ubah Gateway: ${editing.name}` : 'Tambah AI Gateway Baru'}
                    </Text>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => setModalOpen(false)}
                      aria-label="Tutup modal"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Nama Konfigurasi
                    </label>
                    <input
                      type="text"
                      className="sp-input"
                      style={{ width: '100%' }}
                      placeholder="Contoh: 9Router-Local atau OpenRouter-Sonnet"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Provider Type
                    </label>
                    <select
                      className="sp-input"
                      style={{ width: '100%' }}
                      value={providerType}
                      onChange={(e) => handleProviderChange(e.target.value as ProviderType)}
                    >
                      {(Object.keys(PROVIDER_PRESETS) as ProviderType[]).map((key) => (
                        <option key={key} value={key}>
                          {PROVIDER_PRESETS[key].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Base URL
                    </label>
                    <input
                      type="text"
                      className="sp-input"
                      style={{ width: '100%' }}
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Model ID
                    </label>
                    <input
                      type="text"
                      className="sp-input"
                      style={{ width: '100%' }}
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      API Key{' '}
                      {editing
                        ? '(kosongkan jika tidak ingin mengubah)'
                        : PROVIDER_PRESETS[providerType].apiKeyOptional
                          ? '(opsional untuk lokal)'
                          : '(wajib)'}
                    </label>
                    <input
                      type="password"
                      className="sp-input"
                      style={{ width: '100%' }}
                      placeholder={editing && editing.has_api_key ? editing.api_key_masked : 'sk-...'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      required={!editing && !PROVIDER_PRESETS[providerType].apiKeyOptional}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                        Timeout (detik)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        className="sp-input"
                        style={{ width: '100%' }}
                        value={timeoutSeconds}
                        onChange={(e) => setTimeoutSeconds(Number(e.target.value) || 60)}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 8 }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                        />
                        <span>Jadikan Gateway Aktif</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => setModalOpen(false)}
                    >
                      Batal
                    </button>
                    <button type="submit" className="sp-btn-primary" disabled={saving}>
                      {saving ? 'Menyimpan...' : 'Simpan Konfigurasi'}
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
