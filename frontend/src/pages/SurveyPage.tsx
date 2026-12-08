import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  Banner,
  Card,
  CheckboxInput,
  Stack,
  Text,
  TextInput,
} from '@astryxdesign/core';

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

interface RegionInfo {
  region_id: string;
  code: string;
  name: string;
  campaign_slug: string;
  badge_label: string;
  welcome_title: string;
  form_config: FormConfig;
  province: string;
}

type Stance = 'ya_worth_it' | 'netral' | 'gak_sih';

export function SurveyPage() {
  const { campaignSlug = 'batu' } = useParams();
  const storageKey = `naratika_survey_v3_${campaignSlug}`;

  const [region, setRegion] = useState<RegionInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [step, setStep] = useState<number>(0);
  const [consentChecked, setConsentChecked] = useState(false);
  const [startedAt] = useState<number>(() => Date.now());
  const [stepStartedAt, setStepStartedAt] = useState<number>(() => Date.now());
  const [screenDurations, setScreenDurations] = useState<Record<string, number>>({});

  // Dynamic state for Part 1 & Part 2
  const [part1Answers, setPart1Answers] = useState<Record<string, string>>({});
  const [part1Other, setPart1Other] = useState<Record<string, string>>({});
  const [subdistrictName, setSubdistrictName] = useState('');
  const [stances, setStances] = useState<Record<string, Stance | ''>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [submittedDurationSec, setSubmittedDurationSec] = useState<number>(0);

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/survey/${campaignSlug}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Kampanye survei wilayah tidak ditemukan atau sedang non-aktif.');
        }
        return res.json();
      })
      .then((data: RegionInfo) => {
        if (active) setRegion(data);
      })
      .catch((err: Error) => {
        if (active) setLoadError(err.message);
      });

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.part1Answers) setPart1Answers(parsed.part1Answers);
        if (parsed.part1Other) setPart1Other(parsed.part1Other);
        if (parsed.subdistrictName) setSubdistrictName(parsed.subdistrictName);
        if (parsed.stances) setStances(parsed.stances);
        if (parsed.reasons) setReasons(parsed.reasons);
      }
    } catch {
      // Abaikan draf rusak
    }

    return () => {
      active = false;
    };
  }, [campaignSlug, storageKey]);

  const part1 = region?.form_config?.part1 ?? [];
  const part2 = region?.form_config?.part2 ?? [];
  const totalSteps = part1.length + part2.length;
  const thankYouStep = totalSteps + 1;

  useEffect(() => {
    if (step > 0 && step <= totalSteps) {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          part1Answers,
          part1Other,
          subdistrictName,
          stances,
          reasons,
        }),
      );
    }
  }, [step, totalSteps, storageKey, part1Answers, part1Other, subdistrictName, stances, reasons]);

  const currentPart1 = useMemo(() => {
    if (step >= 1 && step <= part1.length) {
      return part1[step - 1];
    }
    return null;
  }, [step, part1]);

  const currentPart2 = useMemo(() => {
    if (step > part1.length && step <= totalSteps) {
      return part2[step - part1.length - 1];
    }
    return null;
  }, [step, part1.length, part2, totalSteps]);

  const recordStepDuration = () => {
    const now = Date.now();
    const sec = Math.max(0, Math.round((now - stepStartedAt) / 1000));
    setScreenDurations((prev) => ({
      ...prev,
      [String(step)]: (prev[String(step)] ?? 0) + sec,
    }));
    setStepStartedAt(now);
  };

  const handleNext = async () => {
    setValidationError(null);
    recordStepDuration();

    if (step === 0) {
      if (!consentChecked) {
        setValidationError('Centang persetujuan partisipasi terlebih dahulu.');
        return;
      }
      setStep(1);
      return;
    }

    if (currentPart1) {
      const val = part1Answers[currentPart1.field] ?? '';
      if (currentPart1.is_required !== false && !val) {
        setValidationError('Pilih salah satu opsi terlebih dahulu.');
        return;
      }
      if (currentPart1.allow_other && val === 'lainnya' && !(part1Other[currentPart1.field] ?? '').trim()) {
        setValidationError('Tuliskan isian manual pada kotak yang tersedia.');
        return;
      }
      setStep(step + 1);
      return;
    }

    if (currentPart2) {
      if (currentPart2.has_stance && !stances[currentPart2.code]) {
        setValidationError('Pilih salah satu sikap terlebih dahulu.');
        return;
      }
      const minChars = currentPart2.min_chars ?? 20;
      const maxChars = currentPart2.max_chars ?? 600;
      const trimmed = (reasons[currentPart2.code] ?? '').trim();

      if (trimmed.length < minChars) {
        setValidationError(
          `Alasan masih terlalu singkat (minimal ${minChars} karakter). Ceritakan sedikit alasan utamanya agar pendapatmu bisa dipahami dengan tepat.`,
        );
        return;
      }
      if (trimmed.length > maxChars) {
        setValidationError(`Alasan maksimal ${maxChars} karakter.`);
        return;
      }

      if (step < totalSteps) {
        setStep(step + 1);
        return;
      }

      await submitAll();
    }
  };

  const handleBack = () => {
    setValidationError(null);
    recordStepDuration();
    if (step > 0 && step <= totalSteps) {
      setStep(step - 1);
    }
  };

  const submitAll = async () => {
    setIsSubmitting(true);
    setValidationError(null);
    const totalSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    try {
      const answers = part2.map((q, idx) => ({
        dimension_code: q.code,
        stance: q.has_stance ? stances[q.code] || 'netral' : 'netral',
        reason_text: (reasons[q.code] ?? '').trim(),
        screen_duration_seconds: screenDurations[String(part1.length + idx + 1)] ?? 0,
      }));

      const otherDetails: Record<string, string> = {};
      for (const q of part1) {
        if (q.allow_other && part1Answers[q.field] === 'lainnya' && (part1Other[q.field] ?? '').trim()) {
          otherDetails[q.field] = part1Other[q.field].trim();
        }
      }

      const res = await fetch(`/api/v1/survey/${campaignSlug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domicile_choice: part1Answers.domicile_choice || 'in_region',
          subdistrict_name:
            part1Answers.domicile_choice === 'in_region' ? subdistrictName.trim() || null : null,
          status_segment: part1Answers.status_segment || 'pekerja_masyarakat',
          funding_scheme: part1Answers.funding_scheme || 'biaya_mandiri_ortu',
          mobility_preference: part1Answers.mobility_preference || 'tetap_di_daerah',
          info_channel: part1Answers.info_channel || 'media_sosial',
          other_details: otherDetails,
          attention_check: part1Answers.attention_check || '',
          duration_seconds: totalSeconds,
          answers,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail ?? 'Gagal mengirim jawaban. Periksa kembali isianmu.');
      }

      const data = await res.json();
      setSubmittedCode(data.respondent_code);
      setSubmittedDurationSec(totalSeconds);
      localStorage.removeItem(storageKey);
      setStep(thankYouStep);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="survey-shell">
        <Banner status="error" title="Survei Tidak Tersedia" description={loadError} />
      </div>
    );
  }

  if (!region || !region.form_config) {
    return (
      <div className="survey-shell">
        <div className="survey-card-surface">
          <Text>Memuat...</Text>
        </div>
      </div>
    );
  }

  const cfg = region.form_config;
  const progressPct = totalSteps > 0 ? Math.round((step / totalSteps) * 100) : 0;
  const currentReasonLen = currentPart2 ? (reasons[currentPart2.code] ?? '').trim().length : 0;
  const currentMinChars = currentPart2?.min_chars ?? 20;
  const currentMaxChars = currentPart2?.max_chars ?? 600;

  return (
    <div className="survey-shell">
      {step > 0 && step <= totalSteps && (
        <Stack gap={2}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text size="sm" color="secondary" weight="medium">
              {currentPart1
                ? 'Bagian 1 dari 2: Profil & Konteks Daerah'
                : step < totalSteps
                  ? 'Bagian 2 dari 2: Penilaian Nilai Kuliah'
                  : 'Pertanyaan Terakhir: Penentu Utama'}
            </Text>
            <span className="sp-badge-accent">{progressPct}%</span>
          </div>
          <div className="sp-progress-track">
            <div className="sp-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </Stack>
      )}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="survey-card-surface">
          {step === 0 && (
            <Stack gap={4}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="sp-badge-accent">
                  {cfg.welcome.badge_label || region.badge_label}
                </span>
                <span className="sp-badge-muted">
                  {cfg.welcome.estimated_time_label || 'Estimasi waktu: 5–7 menit'}
                </span>
              </div>
              <Text as="h1" size="xl" weight="bold">
                {cfg.welcome.title || region.welcome_title}
              </Text>
              <Text color="secondary">{cfg.welcome.subtitle}</Text>
              <CheckboxInput
                label={cfg.welcome.consent_label}
                value={consentChecked}
                onChange={(checked) => setConsentChecked(checked)}
              />
            </Stack>
          )}

          {currentPart1 && (
            <Stack gap={4}>
              <Text as="h2" size="lg" weight="semibold">
                {currentPart1.prompt}
              </Text>
              <div className="options-grid-2">
                {currentPart1.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setPart1Answers((prev) => ({ ...prev, [currentPart1.field]: opt.value }))
                    }
                    className={`sp-option-btn ${
                      part1Answers[currentPart1.field] === opt.value ? 'sp-option-btn--selected' : ''
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                {currentPart1.allow_other && (
                  <button
                    type="button"
                    onClick={() =>
                      setPart1Answers((prev) => ({ ...prev, [currentPart1.field]: 'lainnya' }))
                    }
                    className={`sp-option-btn ${
                      part1Answers[currentPart1.field] === 'lainnya' ? 'sp-option-btn--selected' : ''
                    }`}
                  >
                    Lainnya (tuliskan manual)
                  </button>
                )}
              </div>

              {currentPart1.sub_question &&
                part1Answers[currentPart1.field] === currentPart1.sub_question.show_when && (
                  <TextInput
                    label={currentPart1.sub_question.label}
                    value={subdistrictName}
                    onChange={(val) => setSubdistrictName(val)}
                    placeholder={currentPart1.sub_question.placeholder}
                  />
                )}

              {currentPart1.allow_other && part1Answers[currentPart1.field] === 'lainnya' && (
                <TextInput
                  label={currentPart1.other_label ?? 'Tuliskan jawaban lainnya'}
                  value={part1Other[currentPart1.field] ?? ''}
                  onChange={(val) =>
                    setPart1Other((prev) => ({ ...prev, [currentPart1.field]: val }))
                  }
                  placeholder={currentPart1.other_placeholder ?? 'Tuliskan di sini...'}
                  isRequired
                />
              )}
            </Stack>
          )}

          {currentPart2 && (
            <Stack gap={4}>
              <div className="vignette-card">
                <div className="vignette-header">BAYANGKAN SITUASI INI</div>
                <p className="vignette-body">{currentPart2.vignette}</p>
              </div>

              <Text as="h2" size="lg" weight="semibold">
                {currentPart2.prompt}
              </Text>

              {currentPart2.has_stance && (
                <div className="options-grid-3">
                  {[
                    ['ya_worth_it', 'Ya, Worth It'],
                    ['netral', 'Netral / Tergantung'],
                    ['gak_sih', 'Gak sih'],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setStances((prev) => ({ ...prev, [currentPart2.code]: val as Stance }))
                      }
                      className={`sp-option-btn ${
                        stances[currentPart2.code] === val ? 'sp-option-btn--selected' : ''
                      }`}
                      style={{ justifyContent: 'center' }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              <div className="sp-textarea-wrap">
                <label className="sp-textarea-label" htmlFor={`reason-${currentPart2.code}`}>
                  {currentPart2.reason_label}
                </label>
                <textarea
                  id={`reason-${currentPart2.code}`}
                  className="sp-textarea"
                  value={reasons[currentPart2.code] ?? ''}
                  onChange={(e) =>
                    setReasons((prev) => ({ ...prev, [currentPart2.code]: e.target.value }))
                  }
                  placeholder={currentPart2.placeholder}
                  rows={4}
                  maxLength={currentMaxChars}
                />
                <div className="sp-textarea-meta">
                  <span style={{ color: currentReasonLen >= currentMinChars ? '#047857' : '#71717a' }}>
                    {currentReasonLen >= currentMinChars
                      ? 'Memenuhi syarat'
                      : `Tulis 1–3 kalimat singkat (min. ${currentMinChars} karakter)`}
                  </span>
                  <span style={{ color: currentReasonLen >= currentMinChars ? '#047857' : '#71717a' }}>
                    {currentReasonLen} / {currentMaxChars}
                  </span>
                </div>
              </div>
            </Stack>
          )}

          {step === thankYouStep && (
            <Stack gap={4}>
              <div>
                <span className="sp-badge-accent">Selesai</span>
              </div>
              <Text as="h2" size="xl" weight="bold">
                {cfg.thank_you.title}
              </Text>
              <Text color="secondary">{cfg.thank_you.message}</Text>
              <Card variant="muted" padding={3}>
                <Stack gap={1}>
                  <Text size="sm">Kode Partisipasi: {submittedCode}</Text>
                  <Text size="sm">
                    Waktu Pengisian: {Math.floor(submittedDurationSec / 60)} menit {submittedDurationSec % 60} detik
                  </Text>
                </Stack>
              </Card>
              <Text size="sm" color="secondary">
                {cfg.thank_you.footer_note}
              </Text>
            </Stack>
          )}

          {validationError && (
            <div style={{ marginTop: 16 }}>
              <Banner status="error" title="Periksa Isian" description={validationError} />
            </div>
          )}
        </div>
      </div>

      {step <= totalSteps && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8 }}>
          <div>
            {step > 0 && (
              <button
                type="button"
                className="nav-arrow-btn"
                onClick={handleBack}
                aria-label="Kembali"
                title="Kembali"
              >
                <ArrowLeft size={20} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="nav-arrow-btn nav-arrow-btn--primary"
            onClick={handleNext}
            disabled={isSubmitting}
            aria-label={step === totalSteps ? 'Kirim' : 'Lanjut'}
            title={step === totalSteps ? 'Kirim' : 'Lanjut'}
          >
            {step === totalSteps ? <Check size={20} /> : <ArrowRight size={20} />}
          </button>
        </div>
      )}
    </div>
  );
}
