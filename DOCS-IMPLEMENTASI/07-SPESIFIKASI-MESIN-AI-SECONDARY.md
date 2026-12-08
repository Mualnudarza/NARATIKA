# SPESIFIKASI MESIN AI SECONDARY: AI-ASSISTED STRATEGIC ASSESSMENT (MODE SECONDARY FASE 3)

| Parameter Dokumen | Keterangan |
|---|---|
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS) |
| **Kode Artefak** | `07-SPESIFIKASI-MESIN-AI-SECONDARY.md` |
| **Cakupan Fase** | Fase 3 Mode Secondary (AI-Assisted Strategic Assessment ala JEV AI) dan Komparasi Head-to-Head terhadap Mode Primary (QSPM) |
| **Wilayah Uji (Fase 1-2)** | Kota Batu dan Kota/Kabupaten Blitar, Jawa Timur (target 100-150 responden valid per daerah; total 200-300 responden valid) |
| **Tech Stack Terkunci** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack), PostgreSQL/Supabase, Python FastAPI/CLI Worker, dan AI Gateway (OpenAI / Anthropic / OpenRouter / 9Router) |
| **Horizon Pelaksanaan** | 6 Bulan |
| **Tanggal Penyusunan** | 6 Desember 2026 |

---

## 1. Landasan Konseptual dan Posisi Mode Secondary dalam Arsitektur Tesis

### 1.1 Peran Epistemologis Mode Secondary (*AI-Assisted Strategic Assessment*)

Dalam arsitektur 3 Fase penelitian ini, Fase 3 mempertemukan **Kebutuhan Pasar Daerah (hasil Fase 2)** dengan **Kondisi Internal Organisasi (Universitas Bhinneka Nusantara / UBHINUS)** di dalam aplikasi Web Panel Strategis *Dual-Mode*. Mode *Primary* menjalankan *Quantitative Strategic Planning Matrix* (QSPM) secara kolaboratif oleh 3-4 anggota tim strategis UBHINUS (David et al., 2023; Setiyawan et al., 2025; Miftahussa'adiah et al., 2025). Sementara itu, **Mode Secondary** mengimplementasikan mekanisme *AI-Assisted Strategic Assessment* (ala JEV AI) yang mengevaluasi basis data masukan yang 100% identik dengan Mode *Primary*.

Secara teoretis, Mode *Secondary* tidak dirancang untuk menggantikan otoritas eksekutif manusia, melainkan sebagai instrumen **augmentasi kognitif** dalam kerangka *Bounded Rationality* dan *Integrative Hybrid Decision* (Li & Tian, 2026; Schulte & Kanbach, 2026). Penelitian empiris menunjukkan bahwa *Large Language Models* (LLM) mampu melonggarkan keterbatasan kognitif manusia dalam pencarian alternatif, representasi masalah strategis, dan evaluasi multi-kriteria secara konsisten bebas dari hambatan sosial maupun politik internal (Csaszar et al., 2024; Doshi et al., 2025). Namun, pendelegasian penuh keputusan strategis berisiko tinggi kepada AI memicu *automation bias*, *cognitive offloading*, dan pengabaian konteks sosiopolitik lokal atau *AI-induced deviation* (Liu & Chen, 2026; Kögel et al., 2026; Srinivas & Chetan, 2026). Oleh karena itu, Mode *Secondary* dibangun dengan arsitektur **hybrid-sequential** (Liu & Chen, 2026) serta tunduk pada **4 Gerbang Admisi Tata Kelola AI** (*Quality, Provenance, Explainability, Accountability*) dari Saup et al. (2026).

### 1.2 Alur Posisi Mode Secondary pada Fase 3

```mermaid
flowchart TD
    F2["Fase 2: Regional Market Insight Profile (Kota Batu & Blitar)"] --> SIB
    INT["Modul Form Internal UBHINUS: 8 Domain oleh 3-4 Pemangku Kepentingan"] --> SIB

    subgraph SIB_BOX ["Single Source of Truth di PostgreSQL/Supabase"]
        SIB["Shared Input Baseline: 6-8 Faktor O/T + 6-8 Faktor S/W"]
        ALT["Penguncian 4-5 Alternatif Strategi Tersegmentasi"]
        SIB --> ALT
    end

    ALT --> MP["Mode Primary: QSPM Multi-Evaluator (3-4 Tim Strategis UBHINUS)"]
    ALT --> MS["Mode Secondary: Mesin AI-Assisted ala JEV AI"]

    subgraph MS_PIPE ["Arsitektur Internal Mode Secondary"]
        MS1["1. Penalaran Kualitatif & Ekstraksi Skor Rubrik 1-4 (LLM via AI Gateway)"]
        MS2["2. Mesin Kalkulasi Numerik Deterministik (Python/Laravel, Non-LLM)"]
        MS3["3. Generator Narasi Strategic Rationale A-B-C-D"]
        MS4["4. Verifikasi 4 Gerbang Admisi Saup et al. (2026)"]
        MS1 --> MS2 --> MS3 --> MS4
    end

    MS --> MS1
    MP --> COMP["Komparasi Head-to-Head (8 Komponen Output Seragam)"]
    MS4 --> COMP
    COMP --> REV["Management Review & Keputusan Final Pimpinan UBHINUS"]
```

---

## 2. Konsumsi Shared Input Baseline (*Single Source of Truth*)

Untuk menjamin validitas eksperimental pada perbandingan *head-to-head* antara Mode *Primary* dan Mode *Secondary*, kedua mode wajib membaca **rekaman data yang 100% identik** dari tabel basis data PostgreSQL/Supabase yang terkunci (*frozen baseline*) sebelum sesi penilaian dimulai. Mesin AI *Secondary* dilarang menarik fakta eksternal tambahan atau mengarang faktor baru di luar *Shared Input Baseline*.

### 2.1 Tiga Blok Data Masukan Identik

1. **Blok Eksternal (6-8 Faktor Peluang & Ancaman Daerah dari Fase 2):**
   - Diturunkan langsung dari *Regional Market Insight Profile* wilayah uji (Kota Batu atau Kota/Kabupaten Blitar).
   - Setiap faktor memiliki `factor_id` (misal `EXT-BATU-01`), klasifikasi (`OPPORTUNITY` atau `THREAT`), judul faktor, frekuensi kemunculan (%) pada korpus responden valid, proporsi polaritas sentimen (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung` dari D1-D8), serta daftar `verbatim_quote_id` terverifikasi (0% halusinasi dari Fase 2).

2. **Blok Internal UBHINUS (6-8 Faktor Kekuatan & Kelemahan dari 8 Domain):**
   - Diinput oleh 3-4 pemangku kepentingan kunci UBHINUS (Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB) melalui Modul Formulir Profil Kondisi Internal di Web Panel Strategis (TALL Stack).
   - Mencakup 8 domain terstruktur: (1) SDM & kualitas dosen, (2) kurikulum & akademik, (3) fasilitas & infrastruktur, (4) teknologi & sistem digital, (5) struktur keuangan & skema biaya/beasiswa, (6) program unggulan & ekosistem komunitas mahasiswa, (7) proses bisnis & layanan administrasi, serta (8) keterbatasan sumber daya saat ini.
   - Setiap faktor memiliki `factor_id` (misal `INT-UBH-01`), klasifikasi (`STRENGTH` atau `WEAKNESS`), nama domain, deskripsi kondisi aktual, serta identitas/peran penginput.

3. **Blok Alternatif Strategi Tersegmentasi (4-5 Alternatif Terkunci):**
   - Disusun dari hasil *Strategic Fit & Gap Analysis* antara Blok Eksternal dan Blok Internal, lalu dikunci di basis data (`strategic_alternatives`) sebelum penilaian Mode *Primary* maupun Mode *Secondary* dijalankan.
   - Setiap alternatif memiliki `alternative_id` (misal `ALT-01`), judul strategi, deskripsi operasional singkat (fokus penonjolan pemasaran dan/atau pembenahan internal kampus), target segmen daerah, serta estimasi cakupan aksi.

### 2.2 Contoh Struktur Payload `SharedInputBaseline` ke Worker Python

```json
{
  "session_id": "SESS-2026-BATU-01",
  "target_region": "Kota Batu",
  "institution": "Universitas Bhinneka Nusantara (UBHINUS)",
  "baseline_locked_at": "2026-12-20T09:00:00+07:00",
  "external_factors": [
    {
      "factor_id": "EXT-BATU-O1",
      "type": "OPPORTUNITY",
      "dimension_ref": "D4_EKOSISTEM_KOMUNITAS",
      "label": "Tingginya minat komunitas kreatif, pariwisata digital, dan IT/AI terapan di kalangan siswa SMA/SMK Kota Batu",
      "prevalence_pct": 38.4,
      "sentiment_split": {"worth_it": 62.0, "netral": 26.0, "gak_sih": 12.0},
      "verbatim_refs": [
        {"quote_id": "Q-BATU-014", "respondent_id": "RESP-BATU-021", "text": "Kalau ada komunitas IT atau konten kreatif yang aktif dan bisa langsung praktik, kuliah di swasta tetap worth it."},
        {"quote_id": "Q-BATU-089", "respondent_id": "RESP-BATU-107", "text": "Anak Batu banyak yang butuh wadah skill digital buat pariwisata lokal, bukan cuma teori."}
      ]
    },
    {
      "factor_id": "EXT-BATU-T1",
      "type": "THREAT",
      "dimension_ref": "D1_BIAYA_MONETER",
      "label": "Sensitivitas biaya awal (uang gedung) dan persepsi keraguan balik modal dibanding langsung bekerja di sektor jasa/wisata",
      "prevalence_pct": 41.2,
      "sentiment_split": {"worth_it": 28.0, "netral": 31.0, "gak_sih": 41.0},
      "verbatim_refs": [
        {"quote_id": "Q-BATU-033", "respondent_id": "RESP-BATU-045", "text": "Uang gedung di awal sering bikin mikir dua kali, mending kerja dulu kalau cicilannya berat."}
      ]
    }
  ],
  "internal_factors": [
    {
      "factor_id": "INT-UBH-S1",
      "type": "STRENGTH",
      "domain": "6_PROGRAM_UNGGULAN_KOMUNITAS",
      "label": "UBHINUS memiliki inkubator komunitas mahasiswa bidang IT/AI, kewirausahaan digital, dan seni/musik yang aktif"
    },
    {
      "factor_id": "INT-UBH-W1",
      "type": "WEAKNESS",
      "domain": "8_KETERBATASAN_SUMBER_DAYA",
      "label": "Anggaran promosi luring skala besar dan subsidi beasiswa penuh sangat terbatas pada tahun berjalan"
    }
  ],
  "strategic_alternatives": [
    {
      "alternative_id": "ALT-01",
      "title": "Penetrasi Berbasis Ekosistem Komunitas Terapan dan Skema Cicilan Bertahap Tanpa Uang Gedung di Awal",
      "description": "Menonjolkan komunitas IT/AI/kreatif UBHINUS melalui workshop kolaboratif di SMA/SMK Kota Batu disertai skema pembiayaan fleksibel bertahap."
    },
    {
      "alternative_id": "ALT-02",
      "title": "Kampanye Beasiswa Penuh Berbasis Prestasi Akademik dengan Promosi Media Massa Konvensional",
      "description": "Menawarkan kuota beasiswa penuh terbatas disertai pemasangan baliho dan iklan media konvensional di Kota Batu."
    }
  ]
}
```

---

## 3. Desain Rubrik Evaluasi 4 Dimensi Terukur dan Definisi Skor 1-4

Pada Mode *Primary*, tim manusia mengisi matriks QSPM (Bobot $W_i$ dan *Attractiveness Score* $AS_{ij}$). Pada Mode *Secondary*, LLM tidak diminta meniru pengisian puluhan sel $AS_{ij}$ secara langsung karena eksperimen Doshi et al. (2025) membuktikan bahwa LLM rentan terhadap ketidakstabilan numerik saat harus mengagregasi banyak perbandingan sekaligus. Sebagai gantinya, Mode *Secondary* menggunakan **Rubrik Evaluasi 4 Dimensi Terukur** yang dirancang agar setiap aspek kesesuaian pasar daerah dan kelayakan organisasi dinilai secara eksplisit, terpisah, dan dapat diaudit.

### 3.1 Bobot Dimensi Rubrik

| Kode Dimensi | Nama Dimensi Rubrik | Bobot Default ($w_d$) | Fokus Penilaian |
|---|---|---|---|
| **DIM-1** | Kesesuaian Pasar Daerah (*Regional Market Fit*) | **0,30** | Sejauh mana alternatif strategi menjawab pendorong *worth it* dan hambatan utama pasar daerah pada data Fase 2. |
| **DIM-2** | Kesiapan Kapabilitas Internal (*Internal Capability Readiness*) | **0,25** | Sejauh mana SDM dosen, kurikulum, layanan administrasi, dan program UBHINUS siap mengeksekusi strategi tanpa perombakan masif yang tidak realistis. |
| **DIM-3** | Kelayakan Sumber Daya & Biaya (*Resource & Financial Feasibility*) | **0,20** | Kesesuaian kebutuhan anggaran, beban operasional, dan batas sumber daya finansial UBHINUS saat ini (Domain 5 & Domain 8). |
| **DIM-4** | Dampak Daya Saing & Keunggulan Berkelanjutan (*Competitive Impact*) | **0,25** | Potensi strategi menciptakan diferensiasi nyata terhadap PTN/PTS pesaing dan mendorong konversi serta *word-of-mouth* positif di daerah sasaran. |
| **Total** | | **1,00** | |

*(Catatan Operasional: Bobot $w_d$ disimpan di tabel konfigurasi basis data agar dapat diuji sensitivitasnya pada analisis Bab IV tanpa mengubah kode sumber atau prompt AI).*

### 3.2 Definisi Operasional Skor 1-4 per Dimensi

Untuk mencegah *neutrality bias* (kecenderungan LLM memilih nilai tengah yang aman; Voutsa et al., 2025), skala penilaian menggunakan **skala genap 1 hingga 4** (tanpa titik tengah netral) dengan definisi perilaku terukur berikut:

| Dimensi | Skor 1 (Sangat Lemah / Tidak Layak) | Skor 2 (Lemah / Memerlukan Penyesuaian Berat) | Skor 3 (Kuat / Layak dengan Mitigasi Terukur) | Skor 4 (Sangat Kuat / Optimal & Siap Eksekusi) |
|---|---|---|---|---|
| **DIM-1: Kesesuaian Pasar Daerah** | Strategi bertentangan atau tidak menyentuh isu *worth it* dominan daerah; mengabaikan hambatan utama (misal mengabaikan sensitivitas biaya atau jarak yang dominan di Fase 2). | Strategi hanya menyentuh sebagian kecil kebutuhan sekunder pasar (< 20% prevalensi Fase 2) dan gagal merespons keluhan utama segmen skeptis/netral. | Strategi menjawab minimal satu faktor *worth it* utama atau hambatan kritis daerah secara jelas dan didukung oleh mayoritas sentimen positif/bersyarat Fase 2. | Strategi secara presisi menyasar pendorong *worth it* paling dominan sekaligus meredam hambatan utama daerah tersebut dengan dukungan bukti verbatim kuat lintas segmen. |
| **DIM-2: Kesiapan Kapabilitas Internal** | Eksekusi strategi menuntut kapabilitas, SDM, kurikulum, atau infrastruktur yang sama sekali belum dimiliki UBHINUS dan teridentifikasi sebagai kelemahan berat. | Eksekusi memerlukan perombakan proses bisnis, pelatihan SDM besar-besaran, atau pengadaan infrastruktur baru dengan waktu persiapan > 6 bulan. | Kapabilitas inti (SDM, program, atau layanan) sudah tersedia di UBHINUS namun memerlukan penyelarasan SOP atau penguatan koordinasi lintas unit dalam < 3 bulan. | Kapabilitas inti, SDM, dan ekosistem pendukung sudah berjalan aktif di UBHINUS (merupakan kekuatan terverifikasi) sehingga strategi dapat langsung dieksekusi segera. |
| **DIM-3: Kelayakan Sumber Daya & Biaya** | Membutuhkan belanja modal atau subsidi finansial besar yang melampaui batas anggaran dan berisiko mengganggu arus kas operasional UBHINUS. | Membutuhkan realokasi anggaran signifikan atau subsidi tinggi yang rentan tidak berkelanjutan jika target serapan mahasiswa baru meleset. | Kebutuhan biaya dan tenaga kerja moderat, dapat ditutup dengan realokasi anggaran rutin PMB/fakultas serta memiliki mekanisme pengendalian biaya yang jelas. | Sangat hemat biaya (*cost-efficient*), memanfaatkan aset/program eksisting UBHINUS dengan daya ungkit tinggi tanpa membebani likuiditas keuangan kampus. |
| **DIM-4: Dampak Daya Saing** | Mudah ditiru pesaing dalam hitungan minggu atau tidak memberikan pembeda jelas dibanding PTS lain maupun PTN di wilayah tersebut. | Memberikan diferensiasi jangka pendek yang sifatnya kosmetik (sekadar promosi iklan) tanpa mengubah proposisi nilai (*value creation*) bagi calon mahasiswa. | Membangun diferensiasi bermakna yang memisahkan UBHINUS dari PTS kompetitor di daerah sasaran dan berpotensi mendorong niat rekomendasi (*word-of-mouth*). | Menciptakan posisi nilai unik (*distinctive value proposition*) yang sulit ditiru pesaing dalam jangka pendek, memicu konversi segmen *undecided/netral*, dan memperkuat citra jangka panjang. |

### 3.3 Aturan Anti-Halusinasi dan Anti-Bias pada Pemberian Skor

1. **Citation-Grounded Scoring:** LLM dilarang memberikan skor 3 atau 4 apabila tidak mampu mencantumkan minimal **1 ID faktor eksternal/internal** yang relevan dari `SharedInputBaseline`.
2. **Evaluasi Terisolasi per Alternatif / Pengacakan Urutan (*Order-Randomization*):** Merujuk temuan Doshi et al. (2025) bahwa LLM memiliki *position bias* pada urutan opsi, worker Python mengirimkan evaluasi rubrik **secara terisolasi per alternatif** (1 panggilan terstruktur per alternatif dengan konteks *baseline* penuh, atau validasi silang dengan urutan terbalik) pada `temperature = 0` sebelum melakukan sintesis komparatif akhir.

---

## 4. Arsitektur Pemisahan Penalaran AI dan Kalkulasi Numerik Deterministik

Salah satu kelemahan paling fatal dalam sistem pendukung keputusan berbasis LLM adalah **halusinasi aritmetika**—di mana LLM dapat menulis kalimat rasional tetapi salah menjumlahkan atau mengalikan bobot skor. Untuk menjamin akurasi matematis 100%, Mode *Secondary* menerapkan prinsip arsitektural **Separation of Reasoning and Calculation**.

### 4.1 Diagram Sekuensial Alur Kerja Sistem (TALL Stack - FastAPI - AI Gateway - Deterministic Engine)

```mermaid
sequenceDiagram
    autonumber
    actor User as Tim Strategis / Peneliti
    participant Web as Web Panel (Laravel 11/12 + Livewire v3)
    participant DB as PostgreSQL / Supabase
    participant Worker as Python FastAPI Worker
    participant GW as AI Gateway (9Router / OpenAI / Anthropic / OpenRouter)
    participant Calc as Deterministic Scoring Engine (Python)
    participant Gate as Saup 4-Gate Validator

    User->>Web: Klik "Jalankan Evaluasi Mode Secondary"
    Web->>DB: Ambil SharedInputBaseline (terkunci) & Config ai_gateways aktif
    Web->>Worker: POST /api/v1/strategic-assessment/run (payload baseline + rubric_weights)
    
    loop Untuk setiap Alternatif Strategi (ALT-01 .. ALT-05)
        Worker->>GW: POST {normalized_url}/chat/completions (temperature=0, X-9Router-Token-Saver: off, JSON Schema Strict)
        GW-->>Worker: JSON Skor Mentah (1-4) + CoT Rationale + Evidence IDs
    end

    Worker->>Calc: Kirim seluruh skor mentah JSON + bobot rubrik DB
    Calc->>Calc: Hitung S_jd = w_d * R_jd, CSS_j = sum(S_jd), Rank, & Balance Index
    Calc-->>Worker: Matriks Skor Deterministik & Peringkat Terkunci

    Worker->>GW: Request Sintesis Narasi Strategic Rationale A-B-C-D (mengacu hasil Calc)
    GW-->>Worker: JSON Narasi 8 Komponen (Strategic Rationale A-B-C-D + Risiko)

    Worker->>Gate: Uji 4 Gerbang Admisi (Quality, Provenance, Explainability, Accountability)
    Gate-->>Worker: Status Lulus/Gagal per Gerbang + Log Audit
    Worker-->>Web: Return Paket Hasil Lengkap (JSON Tervalidasi)
    Web->>DB: Simpan ke ai_assessment_runs (status: PENDING_MANAGEMENT_REVIEW)
    Web-->>User: Tampilkan Dasbor Mode Secondary & Perbandingan Head-to-Head
```

### 4.2 Spesifikasi Teknis AI Gateway (Adopsi Pola `RESMEET-STT/backend/src/ai.rs`)

Lapisan integrasi AI pada Python Worker mengadopsi langsung pola arsitektural yang telah teruji pada `E:\WORKSPACE\PROJECT\RESMEET-STT\backend\src\ai.rs`, dengan penyesuaian deterministik untuk kebutuhan riset ilmiah:

1. **Konfigurasi Dinamis Basis Data (`ai_gateways`):**
   - Seluruh kredensial dan titik akhir tidak di-*hardcode* di dalam kode, melainkan disimpan dalam tabel `ai_gateways` di PostgreSQL/Supabase dengan kolom `provider_name`, `base_url`, `api_key` (terenkripsi), `model_id`, dan `is_active`.
   - Mendukung OpenAI, Anthropic (via adapter kompatibel OpenAI), OpenRouter, maupun gateway lokal **9Router** (`https://github.com/decolua/9router.git`) secara *plug-and-play*.

2. **Fungsi `normalize_gateway_url` dan Resolusi Kontainer:**
   - Apabila worker Python berjalan di dalam kontainer Docker (memeriksa keberadaan `host.docker.internal` pada `/etc/hosts`) dan `base_url` menunjuk ke `http://127.0.0.1` atau `http://localhost`, sistem otomatis menggantinya menjadi `http://host.docker.internal` agar dapat mengakses **9Router** yang berjalan di mesin *host*.
   - Sistem memastikan akhiran endpoint selalu mengarah ke `/chat/completions` tanpa duplikasi garis miring.

3. **Header Wajib dan Parameter Deterministik:**
   - **Header `X-9Router-Token-Saver: off`:** Wajib disematkan pada setiap permintaan HTTP ke gateway agar *9Router* tidak memangkas atau meringkas *system prompt* rubrik dan instruksi *strict schema* menggunakan persona penghemat token.
   - **`temperature: 0`:** Wajib dikunci pada nilai nol (berbeda dari `0.3` pada skrip transkrip rapat) untuk memaksimalkan konsistensi dan reprodusibilitas evaluasi riset (De Paoli, 2024; Dunivin, 2025; Doshi et al., 2025).
   - **Pengendalian Reasoning OpenRouter:** Jika `model_id` diawali `openrouter/` atau `base_url` mengandung `openrouter.ai`, payload menyertakan `"reasoning": {"enabled": false}` (atau mode terstruktur sesuai dukungan model) agar model tidak menghabiskan kuota token pada *reasoning trace* tersembunyi yang memotong JSON keluaran.
   - **Deteksi `finish_reason == "length"`:** Jika respons terpotong akibat batas panjang token, worker wajib melempar galat eksplisit dan tidak memproses JSON parsial.

### 4.3 Kontrak JSON Schema Strict untuk Keluaran LLM

LLM hanya diizinkan mengeluarkan objek JSON yang lolos validasi skema Pydantic/JSON Schema berikut pada tahap penilaian:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AlternativeRubricEvaluation",
  "type": "object",
  "required": ["alternative_id", "dimension_scores", "overall_fit_summary", "execution_risks"],
  "additionalProperties": false,
  "properties": {
    "alternative_id": { "type": "string" },
    "dimension_scores": {
      "type": "array",
      "minItems": 4,
      "maxItems": 4,
      "items": {
        "type": "object",
        "required": ["dimension_code", "raw_score", "chain_of_thought", "evidence_ids", "verbatim_quote_ids"],
        "additionalProperties": false,
        "properties": {
          "dimension_code": { "type": "string", "enum": ["DIM-1", "DIM-2", "DIM-3", "DIM-4"] },
          "raw_score": { "type": "integer", "minimum": 1, "maximum": 4 },
          "chain_of_thought": { "type": "string", "minLength": 40 },
          "evidence_ids": {
            "type": "array",
            "minItems": 1,
            "items": { "type": "string" }
          },
          "verbatim_quote_ids": {
            "type": "array",
            "items": { "type": "string" }
          }
        }
      }
    },
    "overall_fit_summary": { "type": "string", "minLength": 50 },
    "execution_risks": {
      "type": "array",
      "minItems": 1,
      "items": { "type": "string" }
    }
  }
}
```

### 4.4 Rumus Matematis Mesin Kalkulasi Deterministik (Kode Python/Laravel)

Setelah seluruh JSON skor mentah dari LLM diterima dan divalidasi skemanya, **Mesin Kalkulasi Deterministik** mengeksekusi perhitungan berikut secara eksak:

1. **Validasi Bobot Rubrik:**
   $$\sum_{d=1}^{4} w_d = 1,00 \quad (w_1=0,30; \; w_2=0,25; \; w_3=0,20; \; w_4=0,25)$$

2. **Skor Terbobot per Dimensi ($S_{jd}$):**
   $$S_{jd} = w_d \times R_{jd}$$
   di mana $R_{jd} \in \{1, 2, 3, 4\}$ adalah `raw_score` dari JSON LLM untuk alternatif strategi $j$ pada dimensi $d$.

3. **Skor Strategi Komposit (*Composite Strategic Score* — $CSS_j$):**
   $$CSS_j = \sum_{d=1}^{4} S_{jd} = \sum_{d=1}^{4} (w_d \times R_{jd})$$
   Rentang nilai $CSS_j$ berada pada $[1,00, \; 4,00]$.

4. **Indeks Persentase Kesesuaian (*Normalized Fit Index* — $NFI_j$):**
   $$NFI_j = \left( \frac{CSS_j - 1,00}{3,00} \right) \times 100\%$$

5. **Indeks Keseimbangan Dimensi (*Dimension Balance Index* — $\sigma_j$):**
   $$\sigma_j = \sqrt{\frac{1}{4} \sum_{d=1}^{4} (R_{jd} - \bar{R}_j)^2}$$
   Nilai $\sigma_j$ yang rendah menandakan strategi seimbang antara daya tarik pasar dan kesiapan internal; nilai $\sigma_j$ tinggi menjadi sinyal peringatan ketimpangan (misal skor pasar 4 tetapi kelayakan biaya 1).

6. **Aturan Pemeringkatan dan Penanganan Seri (*Deterministic Tie-Breaking*):**
   - Alternatif diurutkan menurun berdasarkan $CSS_j$.
   - Jika terjadi nilai $CSS_j$ identik, pemenang ditentukan berdasarkan skor **DIM-1 (Kesesuaian Pasar Daerah)** yang lebih tinggi; jika masih seri, berdasarkan nilai $\sigma_j$ yang lebih kecil (lebih seimbang); jika masih seri, berdasarkan **DIM-3 (Kelayakan Sumber Daya/Biaya)** yang lebih tinggi.

---

## 5. Struktur Narasi *Strategic Rationale* dan Penyelarasan 8 Komponen Output Seragam

Agar hasil Mode *Secondary* dapat dibandingkan secara sejajar (*apple-to-apple*) dengan Mode *Primary* (QSPM) pada antarmuka *side-by-side comparison*, kedua mode wajib memproduksi **8 komponen output yang seragam**:

| No | Komponen Output Seragam | Sumber Data pada Mode Secondary |
|---|---|---|
| **1** | *Market Insight* | Ringkasan otomatis terstruktur dari `SharedInputBaseline.external_factors` (peringkat dimensi *worth it*, polaritas D1-D8, dan tema kebutuhan daerah). |
| **2** | *Internal Condition* | Ringkasan terstruktur dari `SharedInputBaseline.internal_factors` yang mencakup 8 domain internal UBHINUS. |
| **3** | *Strategic Gap* | Pemetaan kesenjangan (*gap*) antara ekspektasi *worth it* daerah dan kondisi aktual UBHINUS yang dihasilkan AI pada tahap awal analisis. |
| **4** | *Strategic Alternatives* | Daftar 4-5 alternatif strategi tersegmentasi yang identik dengan Mode *Primary*. |
| **5** | *Strategic Evaluation* | Tabel matriks skor rubrik 4 dimensi ($R_{jd}$, $S_{jd}$, $CSS_j$, $NFI_j$, $\sigma_j$, dan Peringkat) hasil perhitungan **Mesin Kalkulasi Deterministik**. |
| **6** | *Recommended Strategy* | 1 Alternatif strategi dengan peringkat #1 berdasarkan nilai $CSS_j$ tertinggi. |
| **7** | *Strategic Rationale* | Narasi terstruktur **Struktur A-B-C-D** yang menyitir ID bukti Fase 2 dan faktor internal UBHINUS. |
| **8** | *Management Decision* | Status keputusan resmi dari pimpinan UBHINUS (`PENDING_MANAGEMENT_REVIEW` secara default, lalu diubah manusia menjadi `APPROVED`, `REVISED`, atau `REJECTED`). |

### 5.1 Spesifikasi *Strategic Rationale* Struktur A-B-C-D

Pada tahap akhir penyusunan narasi, Python Worker mengirimkan hasil matriks numerik yang sudah dihitung deterministik kepada LLM untuk menyusun **Strategic Rationale** dalam 4 sub-bagian baku:

- **A — Alignment dengan Suara Pasar Daerah (*Market Alignment*):** Menjelaskan secara lugas mengapa strategi peringkat #1 paling relevan dengan peta persepsi *worth it* di daerah sasaran (misal Kota Batu vs. Blitar), dengan menyertakan ID faktor eksternal (`EXT-*`) dan ID kutipan verbatim (`Q-*` / `RESP-*`).
- **B — Basis Kapabilitas Internal (*Internal Capability Basis*):** Menguraikan kekuatan internal UBHINUS (`INT-*-S*`) yang menjadi modal eksekusi sekaligus kelemahan (`INT-*-W*`) yang harus diantisipasi.
- **C — Comparative Advantage atas Alternatif Lain (*Comparative Trade-off*):** Membandingkan secara kuantitatif skor $CSS_j$ dan skor dimensi antara alternatif #1 dengan alternatif #2 hingga #5 (mengacu angka pasti dari Mesin Kalkulasi Deterministik, tanpa mengubah angka).
- **D — Mitigation & Execution Risk (*Risk & Guardrails*):** Memaparkan risiko operasional, asumsi kritis yang perlu divalidasi tim UBHINUS, serta langkah mitigasi awal sebelum peluncuran program di daerah.

### 5.2 Simulasi Ilustratif Output Mode Secondary (Konteks Kota Batu)

> **Catatan:** Data di bawah ini adalah **[SIMULASI ILUSTRATIF — BUKAN DATA EMPIRIS]** untuk memandu implementasi kode dan format penyajian Bab III/IV.

**Tabel Evaluasi Deterministik (Komponen 5 — *Strategic Evaluation*):**

| Alternatif Strategi | DIM-1 ($w=0,30$) | DIM-2 ($w=0,25$) | DIM-3 ($w=0,20$) | DIM-4 ($w=0,25$) | $CSS_j$ (1-4) | $NFI_j$ (%) | Balance ($\sigma_j$) | Peringkat |
|---|---|---|---|---|---|---|---|---|
| **ALT-01:** Ekosistem Komunitas Terapan + Cicilan Tanpa Uang Gedung | 4 (1,20) | 3 (0,75) | 3 (0,60) | 4 (1,00) | **3,55** | **85,0%** | 0,50 | **#1** |
| **ALT-02:** Beasiswa Penuh Terbatas + Media Konvensional | 2 (0,60) | 3 (0,75) | 1 (0,20) | 2 (0,50) | **2,05** | **35,0%** | 0,71 | **#2** |

**Contoh Narasi Strategic Rationale A-B-C-D (Komponen 7):**
- **A (Market Alignment):** `ALT-01` meraih skor maksimal pada DIM-1 (`4/4`) karena menjawab langsung dua isu dominan Kota Batu: tingginya minat komunitas praktik IT/AI/kreatif (`EXT-BATU-O1`, prevalensi 38,4%, `Q-BATU-014`) dan kecemasan terhadap uang gedung di awal (`EXT-BATU-T1`, prevalensi 41,2%, `Q-BATU-033`).
- **B (Internal Capability Basis):** Strategi ini bertumpu pada kekuatan inkubator komunitas mahasiswa yang sudah berjalan (`INT-UBH-S1`), sehingga tidak menuntut pembangunan fasilitas baru dari nol, sembari menghormati keterbatasan anggaran subsidi penuh (`INT-UBH-W1`).
- **C (Comparative Trade-off):** `ALT-01` ($CSS = 3,55$; $NFI = 85,0\%$) unggul `1,50` poin atas `ALT-02` ($CSS = 2,05$; $NFI = 35,0\%$). `ALT-02` tertahan pada DIM-3 (`1/4`) karena skema beasiswa penuh dan iklan konvensional bertentangan dengan batasan anggaran `INT-UBH-W1`.
- **D (Risk & Guardrails):** Risiko utama `ALT-01` adalah kesiapan jadwal dosen pembina komunitas saat melakukan *workshop* ke SMA/SMK Kota Batu serta kepastian arus kas jika cicilan bertahap menumpuk; manajemen perlu menetapkan batas rasio mahasiswa cicilan sebelum periode PMB dibuka.

---

## 6. Daftar Periksa Kepatuhan 4 Gerbang Admisi Saup et al. (2026)

Mengacu pada kerangka tata kelola *Socio-Technical Systems* (STS), *Human-in-the-Loop* (HITL), dan *Explainable AI* (XAI) oleh Saup et al. (2026), setiap hasil evaluasi Mode *Secondary* wajib melewati **4 Gerbang Admisi** sebelum sah ditampilkan pada sesi deliberasi Panel Strategis UBHINUS.

### 6.1 Matriks Operasional 4 Gerbang Admisi

| Gerbang Admisi | Definisi Operasional pada Sistem | Mekanisme Validasi Teknis (Otomatis di Kode / HITL) | Kriteria Lulus (*Pass Gate*) |
|---|---|---|---|
| **1. Quality Gate** | Menjamin kelengkapan struktur data, validitas rentang skor rubrik, dan kebenaran matematis 100%. | Validasi JSON Schema strict pada Python Worker + verifikasi ulang kalkulasi deterministik oleh Laravel sebelum penyimpanan DB. | Seluruh 4-5 alternatif memiliki tepat 4 skor integer `[1..4]`; tidak ada `null` atau respons terpotong; selisih hitung mesin = `0`. |
| **2. Provenance Gate** | Menjamin seluruh argumen dan skor AI berakar pada *Shared Input Baseline* tanpa halusinasi fakta atau kutipan fiktif. | Skrip validator Python mencocokkan setiap `evidence_ids` dan `verbatim_quote_ids` yang dihasilkan LLM terhadap daftar ID sah di `SharedInputBaseline`. | 100% ID referensi ditemukan eksak dalam `SharedInputBaseline` (**0% fabricated reference**); setiap skor wajib memiliki minimal 1 bukti sah. |
| **3. Explainability Gate** | Menjamin alasan di balik setiap skor dan rekomendasi dapat dipahami secara transparan oleh manajer non-teknis. | Pengecekan panjang minimum `chain_of_thought` (>= 40 karakter per dimensi), kelengkapan 4 sub-bagian *Strategic Rationale* A-B-C-D, serta peninjauan keterbacaan oleh peneliti. | Seluruh skor disertai penalaran spesifik berbasis bukti (bukan kalimat generik); narasi A-B-C-D lengkap dan bebas istilah *black-box*. |
| **4. Accountability Gate** | Menjamin AI hanya berstatus sistem pendukung keputusan dan tanggung jawab final tetap berada di tangan pimpinan manusia. | Penguncian status di basis data: output AI wajib berstatus `PENDING_MANAGEMENT_REVIEW`; hanya akun terautentikasi Tim Strategis/Pimpinan UBHINUS yang dapat mengubah Komponen 8 (*Management Decision*). | Tidak ada keputusan otomatis oleh AI; setiap rekomendasi tercatat dengan ID pengguna peninjau, keputusan (`APPROVED`/`REVISED`/`REJECTED`), dan catatan koreksi. |

### 6.2 Mitigasi 4 Mode Kegagalan Penskalaan AI (Saup et al., 2026)

Saup et al. (2026) mengidentifikasi empat mode kegagalan ketika sistem GenAI diintegrasikan ke dalam pengambilan keputusan strategis organisasi. Sistem ini memitigasinya secara struktural:

1. **Mitigasi *Gate Superficiality* (Gerbang hanya formalitas):** *Quality Gate* dan *Provenance Gate* diimplementasikan sebagai **hard gate** di kode Python/Laravel; jika ada satu saja ID referensi yang tidak cocok di database, hasil run AI ditolak otomatis (*rejected*) dan dicatat ke `ai_admission_gate_logs`.
2. **Mitigasi *Role Drift* pada HITL (Manusia sekadar menyetujui hasil AI):** Antarmuka Web Panel Strategis menerapkan prinsip *blind initial evaluation* pada Mode *Primary*—tim strategis UBHINUS menyelesaikan penilaian QSPM secara mandiri terlebih dahulu sebelum hasil Mode *Secondary* dibuka pada layar komparasi *side-by-side*.
3. **Mitigasi *Metric Myopia* (Terpaku angka skor tunggal):** Dasbor menampilkan $CSS_j$ berdampingan dengan *Dimension Balance Index* ($\sigma_j$), daftar *Execution Risks*, dan kutipan verbatim Fase 2 agar pimpinan tidak hanya melihat angka peringkat tertinggi.
4. **Mitigasi *Pilot Habituation* (Berhenti sebagai prototipe sekali pakai):** Arsitektur dibangun di atas aplikasi web produksi (TALL Stack + PostgreSQL/Supabase) dengan konfigurasi `ai_gateways` dan bobot rubrik dinamis di database, sehingga siap dipakai berulang untuk daerah sasaran berikutnya.

---

## 7. Protokol Komparasi *Head-to-Head* dan Uji Penerimaan Sistem

Setelah Mode *Primary* (QSPM oleh 3-4 tim strategis UBHINUS) dan Mode *Secondary* (AI-Assisted) sama-sama selesai memproses `SharedInputBaseline` untuk suatu daerah sasaran (misal Kota Batu dan Kota/Kabupaten Blitar), sistem dan peneliti menjalankan analisis komparatif tiga lapis:

1. **Keselarasan Peringkat (*Rank Agreement*):**
   - Menghitung koefisien korelasi peringkat **Spearman ($\rho$)** antara urutan peringkat $STAS_j$ (Mode *Primary*) dan urutan peringkat $CSS_j$ (Mode *Secondary*) untuk 4-5 alternatif strategi.
   - Mengukur **Top-Choice Match** (biner: `1` jika strategi peringkat #1 pada Mode *Primary* dan Mode *Secondary* identik, `0` jika berbeda; Doshi et al., 2025).

2. **Analisis Penyimpangan (*AI-Induced Deviation*):**
   - Mengacu pada temuan eksperimental Kögel et al. (2026) dan Srinivas & Chetan (2026), peneliti memetakan selisih skor dan alasan ketika keputusan tim manusia menyimpang dari rekomendasi AI (misalnya faktor kepekaan budaya lokal Kota Batu/Blitar, pertimbangan politik/organisasi internal UBHINUS, atau risiko reputasi yang tidak tertangkap dalam teks *baseline*).
   - Seluruh catatan koreksi manusia pada Komponen 8 (*Management Decision*) dicatat dalam `mode_comparison_logs` sebagai bahan analisis empiris Bab IV.

3. **Uji Penerimaan dan Kepercayaan Manajerial:**
   - Tim strategis UBHINUS (3-4 evaluator) mengisi kuesioner evaluasi pasca-sesi (skala Likert 1-5, target rata-rata $\ge 4,00$) yang mengukur *Perceived Usefulness*, *Algorithmic Trust*, dan *Value Alignment* (Heavin et al., 2026; Liu & Chen, 2026).

---

## 8. Skema Basis Data dan Kontrak Integrasi Layanan (Laravel + Python Worker)

### 8.1 Diagram Hubungan Entitas (*Entity-Relationship Diagram*)

```mermaid
erDiagram
    AI_GATEWAYS {
        uuid id PK
        string provider_name
        string base_url
        text encrypted_api_key
        string model_id
        boolean is_active
    }
    STRATEGIC_SESSIONS {
        uuid id PK
        string target_region
        string status
        timestamp baseline_locked_at
    }
    SHARED_INPUT_BASELINES {
        uuid id PK
        uuid session_id FK
        jsonb external_factors_json
        jsonb internal_factors_json
        string payload_sha256
    }
    STRATEGIC_ALTERNATIVES {
        uuid id PK
        uuid session_id FK
        string alternative_code
        string title
        text description
    }
    AI_ASSESSMENT_RUNS {
        uuid id PK
        uuid session_id FK
        uuid gateway_id FK
        string model_used
        decimal temperature
        string gate_status
        string management_decision
        text management_notes
        uuid reviewed_by_user_id
    }
    AI_DIMENSION_SCORES {
        uuid id PK
        uuid run_id FK
        uuid alternative_id FK
        string dimension_code
        int raw_score
        decimal dimension_weight
        decimal weighted_score
        text chain_of_thought
        jsonb evidence_ids
        jsonb verbatim_quote_ids
    }
    AI_ADMISSION_GATE_LOGS {
        uuid id PK
        uuid run_id FK
        string gate_name
        boolean passed
        jsonb diagnostic_details
    }
    MODE_COMPARISON_LOGS {
        uuid id PK
        uuid session_id FK
        decimal spearman_rho
        boolean top_choice_match
        text deviation_analysis
    }

    STRATEGIC_SESSIONS ||--|| SHARED_INPUT_BASELINES : "mengunci"
    STRATEGIC_SESSIONS ||--|{ STRATEGIC_ALTERNATIVES : "memiliki"
    STRATEGIC_SESSIONS ||--|{ AI_ASSESSMENT_RUNS : "dievaluasi_dalam"
    AI_GATEWAYS ||--|{ AI_ASSESSMENT_RUNS : "mengeksekusi"
    AI_ASSESSMENT_RUNS ||--|{ AI_DIMENSION_SCORES : "menghasilkan"
    STRATEGIC_ALTERNATIVES ||--|{ AI_DIMENSION_SCORES : "dinilai_pada"
    AI_ASSESSMENT_RUNS ||--|{ AI_ADMISSION_GATE_LOGS : "diverifikasi_oleh"
    STRATEGIC_SESSIONS ||--o| MODE_COMPARISON_LOGS : "dikomparasi_pada"
```

### 8.2 Kontrak Titik Akhir API (*Laravel TALL Stack <-> Python FastAPI Worker*)

| Endpoint Worker | Metode | Fungsi Operasional | Penanganan Galat & Guardrails |
|---|---|---|---|
| `/api/v1/gateways/test` | `POST` | Menguji konektivitas `ai_gateways` aktif (mengirim ping dengan `X-9Router-Token-Saver: off` dan `normalize_gateway_url`). | Mengembalikan status HTTP, latensi, dan pesan galat spesifik jika gateway lokal 9Router atau penyedia eksternal tidak merespons. |
| `/api/v1/strategic-assessment/run` | `POST` | Menjalankan alur lengkap Mode *Secondary*: evaluasi per-alternatif (`temperature=0`), kalkulasi deterministik ($CSS_j$, $NFI_j$, $\sigma_j$), sintesis narasi A-B-C-D, dan validasi 4 Gerbang Admisi Saup et al. (2026). | Menolak eksekusi jika `baseline_locked_at` bernilai `null`; melempar galat eksplisit jika JSON Schema gagal atau *Provenance Gate* mendeteksi ID referensi fiktif. |

---

## 9. Daftar Rujukan Inti (Terkurasi dari Korpus 50 Literatur)

1. Biloslavo, R., Edgar, D., Aydin, E., & Bulut, C. (2025). Artificial intelligence (AI) and strategic planning process within VUCA environments: A research agenda and guidelines. *Management Decision*, 63(10), 3599-3624.
2. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
3. Csaszar, F. A., Ketkar, H., & Kim, H. (2024). Artificial intelligence and strategic decision-making: Evidence from entrepreneurs and investors. *Strategy Science*, 9(4), 322-345.
4. David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
5. De Paoli, S. (2024). Performing an Inductive Thematic Analysis of Semi-Structured Interviews With a Large Language Model: An Exploration and Provocation on the Limits of the Approach. *Social Science Computer Review*, 42(4), 997-1019.
6. Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583-610.
7. Dunivin, Z. O. (2025). Scaling hermeneutics: A guide to qualitative coding with LLMs for reflexive content analysis. *EPJ Data Science*, 14, 28.
8. Heavin, C., Phillips-Wren, G., & Jefferson, T. (2026). An exploratory study of factors influencing the use of Generative AI for decision-making: A missing link. *Journal of Decision Systems*, 35(1), 2688525.
9. Kögel, D., Meile, S., & Canos-Daros, L. (2026). Who's Steering Whom and in What Direction? An Experiment on AI Versus Top Management Decision-Making in Projects. *Project Management Journal*, 57(2), 205-221.
10. Li, H., & Tian, F. (2026). Advancing decision-making through AI-human collaboration: A systematic review and conceptual framework. *Group Decision and Negotiation*, 35, Article 26.
11. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1-42.
12. Miftahussa'adiah, Adi, W. C., & Hadi, A. (2025). Analisis SWOT untuk Penerimaan Mahasiswa Baru (PMB) PTKIN 2024. *Research and Development Journal of Education*, 11(2), 863-875.
13. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
14. Schulte, N., & Kanbach, D. K. (2026). Rethinking organizational decision-making: The emerging roles and tasks of generative artificial intelligence. *Management Review Quarterly*.
15. Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224-227.
16. Srinivas, R., & Chetan, S. S. (2026). Integrating Artificial Intelligence in Strategic Decision-Making: Contexts for Delegation and Augmentation. *Group Decision and Negotiation*, 35, 59.
17. Voutsa, M. C., Tsapatsoulis, N., & Djouvas, C. (2025). Biased by design? Evaluating bias and behavioral diversity in LLM annotation of real-world and synthetic hotel reviews. *AI*, 6(8), 178.
