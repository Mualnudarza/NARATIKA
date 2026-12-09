import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stack, Text } from '@astryxdesign/core';
import { AdminLayout } from '../layouts/AdminLayout';
import { useAuth } from '../context/AuthContext';

interface RegionSummary {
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

export function DashboardPage() {
  const { user, authFetch } = useAuth();
  const [summaries, setSummaries] = useState<RegionSummary[]>([]);

  useEffect(() => {
    if (user?.role === 'researcher_admin') {
      authFetch('/api/v1/admin/hygiene/summary')
        .then((res) => (res.ok ? res.json() : { regions: [] }))
        .then((data) => setSummaries(data.regions ?? []))
        .catch(() => {});
    }
  }, [user, authFetch]);

  return (
    <AdminLayout title="Alur Kerja & Status">
      <Stack gap={6}>
        <div className="admin-grid-3">
          <div className="survey-card-surface" style={{ padding: 20 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sp-badge-accent">SPRINT 1 & 2 · AKTIF</span>
                <span className="sp-badge-muted">Fase 1</span>
              </div>
              <Text as="h2" size="lg" weight="bold">
                Pengelolaan Form & Responden
              </Text>
              <Text size="sm" color="secondary">
                Atur kampanye wilayah, ubah pertanyaan & skenario studi kasus layaknya Google Form, serta pantau kuota valid 100–150 responden per daerah.
              </Text>
              {user?.role === 'researcher_admin' && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                  <Link to="/admin/forms" className="sp-btn-primary" style={{ textDecoration: 'none' }}>
                    Kelola Form
                  </Link>
                  <Link to="/admin/hygiene" className="sp-btn-secondary" style={{ textDecoration: 'none' }}>
                    Responden & Validasi
                  </Link>
                </div>
              )}
            </Stack>
          </div>

          <div className="survey-card-surface" style={{ padding: 20 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sp-badge-muted">SPRINT 3 · BERIKUTNYA</span>
                <span className="sp-badge-muted">Fase 2</span>
              </div>
              <Text as="h2" size="lg" weight="bold">
                AI Gateway, Koding LLM & Audit HITL
              </Text>
              <Text size="sm" color="secondary">
                Pipeline analisis tematik per-respons (temperature=0), verifikasi kutipan verbatim 0% halusinasi, dan workbench blind coding HITL.
              </Text>
            </Stack>
          </div>

          <div className="survey-card-surface" style={{ padding: 20 }}>
            <Stack gap={3}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sp-badge-muted">SPRINT 4 · BERIKUTNYA</span>
                <span className="sp-badge-muted">Fase 3</span>
              </div>
              <Text as="h2" size="lg" weight="bold">
                Panel Strategis Dual-Mode
              </Text>
              <Text size="sm" color="secondary">
                Shared Input Baseline, QSPM Multi-Evaluator, Mode Secondary AI-Assisted (4 Gerbang Saup), dan komparasi Spearman.
              </Text>
            </Stack>
          </div>
        </div>

        {summaries.length > 0 && (
          <Stack gap={3}>
            <Text as="h3" size="lg" weight="bold">
              Progres Kuota Survei Wilayah
            </Text>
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
                        <span className="sp-badge-muted">/s/{s.campaign_slug}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span>
                          Valid: <strong>{s.valid_count}</strong> / {s.target_min_valid}–{s.target_max_valid}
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
          </Stack>
        )}
      </Stack>
    </AdminLayout>
  );
}
