# ARSITEKTUR SISTEM DAN TECH STACK OPERASIONAL

**Judul Penelitian:** Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS)  
**Dokumen Rujukan:**  
- [KONSEP-AWAL-TESIS-MAGISTER-MANAJEMEN.md](file:///E:/WORKSPACE/MUALNURDARZA/DELIVERABLES/TESIS-S2-MANAJEMEN/KONSEP-AWAL-TESIS-MAGISTER-MANAJEMEN.md)  
- [BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md](file:///E:/WORKSPACE/MUALNURDARZA/DELIVERABLES/TESIS-S2-MANAJEMEN/BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md)  
- [PEMETAAN-JURNAL-FINAL.md](file:///E:/WORKSPACE/MUALNURDARZA/DELIVERABLES/TESIS-S2-MANAJEMEN/PEMETAAN-JURNAL-FINAL.md)  

**Horizon Eksekusi:** 6 Bulan  
**Status Spesifikasi:** Terkunci (*Frozen Architectural Blueprint*)

---

## 1. Ringkasan Eksekutif Arsitektur

Sistem perangkat lunak dalam penelitian ini bukan sekadar alat bantu administratif, melainkan instrumen eksperimental dan operasional yang menjembatani tiga fase penelitian secara sekuensial dan tertelusur:

1. **Fase 1 (Penjaringan Suara Murni Pasar per Daerah):** Antarmuka survei web *mobile-first* berbasis satu pertanyaan per layar (*one-question-per-screen*) untuk menjaring persepsi *worth it* di dua wilayah kontras di Jawa Timur (**Kota Batu** dan **Kota/Kabupaten Blitar**, target minimal 100-150 responden valid per daerah, total 200-300 responden valid) dalam konteks **kuliah di Perguruan Tinggi Swasta (PTS) secara umum** tanpa menyebut nama UBHINUS.
2. **Fase 2 (Penerjemahan Makna "Worth It" Berbantuan AI):** Pipeline analisis tematik hibrida deduktif-induktif (Braun & Clarke, 2022) yang dieksekusi oleh pekerja komputasi Python melalui **AI Gateway Dinamis** (pola OpenAI-compatible / 9Router), dilengkapi pencatatan *Chain-of-Thought* (`rationale`), ekstraksi kutipan verbatim terikat `respondent_id`, serta modul audit *Human-in-the-Loop* (HITL) *blind coding* pada 20%-30% sampel terstratifikasi.
3. **Fase 3 (Panel Strategis Dual-Mode):** Aplikasi web kolaboratif bagi 3-4 pemangku kepentingan UBHINUS (Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Pemasaran/PMB) yang mengunci **Shared Input Baseline** di basis data tunggal sebelum membandingkan secara *head-to-head* antara **Mode Primary** (QSPM multi-evaluator dinamis) dan **Mode Secondary** (*AI-Assisted Strategic Assessment* ala JEV AI dengan pemisahan penalaran JSON dan kalkulasi numerik deterministik).

Untuk menjamin keandalan antarmuka web, ketepatan kalkulasi matematis, reprodusibilitas eksperimen AI, dan auditabilitas ilmiah, arsitektur sistem dibangun menggunakan pendekatan **Modular Monolith + Dedicated AI Compute Worker** dengan *Single Source of Truth* pada basis data relasional PostgreSQL.

---

## 2. Penguncian & Justifikasi Tech Stack

Pemilihan tumpukan teknologi (*tech stack*) dikunci berdasarkan kecocokan fungsional tiap fase penelitian, efisiensi pengembangan dalam horizon 6 bulan, serta keharusan pemisahan tegas antara lapisan interaksi manusia, lapisan persistensi data, dan lapisan inferensi AI.

| Lapisan Sistem | Teknologi Terkunci | Peran Operasional dalam Penelitian | Justifikasi Ilmiah & Rekayasa |
| :--- | :--- | :--- | :--- |
| **Web Core & UI** | **Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack)** | Mengelola Web Survei Fase 1 (*mobile-first*, progress bar, timer *speeding* sisi klien/server, validasi panjang karakter) dan Web Panel Strategis Dual-Mode Fase 3 (autentikasi multi-evaluator dinamis, form 8 domain internal, matriks QSPM interaktif, dan dasbor komparasi 8 komponen output). | Livewire v3 memungkinkan reaktivitas layar tunggal (*one-question-per-screen* di Fase 1 dan pembaruan real-time bobot $\sum W = 1,00$ serta $TAS/STAS$ di Fase 3) tanpa kompleksitas SPA terpisah (React/Vue). Tailwind CSS memastikan desain *mobile-first* yang bersih untuk menekan *survey fatigue* (Dillman et al., 2014; Paleardi & Novello, 2025). |
| **Database & Persistence** | **PostgreSQL 16+ / Supabase** | Penyimpanan tunggal (*Single Source of Truth*) untuk korpus survei Fase 1, hasil koding & audit HITL Fase 2, *Shared Input Baseline* Fase 3, log skor QSPM individu vs konsensus, hasil evaluasi AI, dan keputusan manajemen. | Mendukung tipe data `NUMERIC(5,4)` untuk kalkulasi QSPM bebas galat *floating-point*, `JSONB` untuk menyimpan struktur fleksibel *rationale* dan rubrik AI, `CHECK` constraints untuk menegakkan aturan integritas riset di level mesin basis data, serta transaksi ACID agar Mode Primary dan Secondary membaca baseline 100% identik. |
| **AI & Analytics Worker** | **Python 3.11+ (FastAPI + Pydantic v2 + SciPy/Statsmodels/NumPy)** | Mengeksekusi pipeline LLM Fase 2 (per-response / chunk kecil), verifikasi kutipan verbatim (*substring provenance check*), perhitungan reliabilitas HITL (Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha), agregasi rubrik deterministik Fase 3 Mode Secondary, serta uji korelasi peringkat Spearman ($\rho$). | Ekosistem Python memiliki pustaka statistik terstandarisasi untuk menghitung metrik reliabilitas antar-pengode (Dunivin, 2025; Hill et al., 2026; Burgess et al., 2026) dan korelasi Spearman (Doshi et al., 2025), serta Pydantic v2 untuk memvalidasi *JSON Schema strict* dari LLM. |
| **AI Gateway Layer** | **OpenAI-Compatible Gateway / 9Router** (mengadopsi pola `RESMEET-STT/backend/src/ai.rs`) | Lapisan abstraksi model AI berbasis konfigurasi tabel `ai_gateways` (`base_url`, `api_key`, `model_id`) yang mendukung OpenAI, Anthropic, OpenRouter, dan gateway lokal **9Router**. | Memungkinkan pergantian model *frontier* atau gateway lokal tanpa mengubah kode aplikasi, menjaga determinisme riset (`temperature = 0`), dan mencegah modifikasi prompt diam-diam oleh proxy melalui header `X-9Router-Token-Saver: off`. |
| **Infrastruktur & Kontainerisasi** | **Docker & Docker Compose** | Mengisolasi layanan `laravel-app`, `python-worker`, dan `postgres` dalam jaringan internal privat, dengan akses terkontrol ke `9router` di mesin host melalui `host.docker.internal`. | Menjamin reprodusibilitas lingkungan eksekusi dari tahap pengembangan lokal hingga *deployment* produksi uji coba lapangan selama 6 bulan. |

---

## 3. Arsitektur Topologi Sistem & Alur Data End-to-End

### 3.1 Diagram Topologi Arsitektur Sistem

Seluruh komponen sistem terbagi ke dalam empat lapisan logis yang berkomunikasi melalui protokol terstandarisasi. PostgreSQL bertindak sebagai poros tunggal yang menjamin tidak adanya duplikasi atau penyimpangan data antar-fase.

```mermaid
flowchart TD
    subgraph L1 ["Lapisan Klien (Client & Actors)"]
        U1["Responden Daerah: Kota Batu & Blitar<br/>(Mobile Browser - Tanpa Login)"]
        U2["Peneliti & Auditor HITL<br/>(Desktop Browser - Admin Role)"]
        U3["Tim Strategis UBHINUS: 3-4 Evaluator<br/>(Warek, Dekan/WD, Kaprodi, PMB)"]
    end

    subgraph L2 ["Lapisan Aplikasi Web (TALL Stack - Laravel 11/12 + Livewire v3)"]
        W1["Modul Survei Fase 1<br/>One-Question-per-Screen + Hygiene Filter"]
        W2["Modul Konsol Audit HITL & Market Insight<br/>Blind Coding 20-30% & Verifikasi"]
        W3["Modul Panel Strategis Dual-Mode<br/>Form Internal 8 Domain, QSPM, & Komparasi"]
        W_AUTH["RBAC & Session Guard<br/>Multi-Evaluator & Baseline Locker"]
    end

    subgraph L3 ["Lapisan Persistensi (PostgreSQL / Supabase - Single Source of Truth)"]
        DB1[("Tabel Fase 1:<br/>regions, respondents, survey_responses")]
        DB2[("Tabel Fase 2 & Gateway:<br/>ai_gateways, llm_codings, hitl_audits")]
        DB3[("Tabel Fase 3:<br/>internal_profiles, strategic_factors,<br/>strategy_alternatives, qspm_evaluations,<br/>ai_evaluations, management_decisions")]
    end

    subgraph L4 ["Lapisan Komputasi AI & Analitik (Python FastAPI Worker)"]
        P1["Pipeline Thematic Coding<br/>Per-Response / Small Chunk + CoT"]
        P2["Engine Verifikasi & Statistik<br/>Substring Check, Kappa/AC1/Alpha, Spearman"]
        P3["Engine Evaluasi Mode Secondary<br/>Rubrik 4 Dimensi + Kalkulator Deterministik"]
        GW["Adapter AI Gateway Dinamis<br/>normalize_gateway_url + JSON Schema Strict"]
    end

    subgraph L5 ["Penyedia LLM Eksternal / Lokal"]
        LLM1["9Router Lokal<br/>(host.docker.internal)"]
        LLM2["Cloud Providers<br/>(OpenAI / Anthropic / OpenRouter)"]
    end

    U1 -->|"HTTPS (Mobile Form)"| W1
    U2 -->|"HTTPS (Auth)"| W2
    U3 -->|"HTTPS (Auth)"| W3

    W1 -->|"Validasi & Simpan"| DB1
    W2 <-->|"Sampel Blind Coding & Status"| DB2
    W3 -->|"Lock Baseline & Simpan Skor"| DB3
    W_AUTH --- W2
    W_AUTH --- W3

    W2 -->|"REST API Internal + HMAC/Bearer"| P1
    W2 -->|"REST API Internal"| P2
    W3 -->|"REST API Internal"| P3

    P1 <-->|"Read Clean Text / Write Codings"| DB1
    P1 -->|"Write Codings"| DB2
    P2 <-->|"Read Blind Audits / Write Metrics"| DB2
    P3 <-->|"Read Locked Baseline / Write AI Eval"| DB3

    P1 --> GW
    P3 --> GW
    GW -->|"POST /chat/completions<br/>temp=0, X-9Router-Token-Saver: off"| LLM1
    GW -->|"POST /chat/completions<br/>temp=0, JSON Schema"| LLM2
```

### 3.2 Diagram Alur Data Sekuensial End-to-End (Fase 1 hingga Fase 3)

Diagram berikut menggambarkan alur eksekusi kronologis dari pengumpulan suara pasar mentah hingga lahirnya keputusan manajemen yang teruji secara komparatif.

```mermaid
sequenceDiagram
    autonumber
    actor Resp as Responden (Batu / Blitar)
    participant Web as Laravel Web Core
    participant DB as PostgreSQL (SSOT)
    participant Py as Python FastAPI Worker
    participant GW as AI Gateway (9Router / Cloud)
    actor Peneliti as Peneliti (HITL Auditor)
    actor Panel as Tim Strategis UBHINUS (3-4 Orang)

    Note over Resp,DB: FASE 1: PENJARINGAN SUARA MURNI PASAR
    Resp->>Web: Akses Web Form Mobile-First (Konteks PTS Umum)
    Web->>Resp: Tampilkan Blok A (Profil, Pembiayaan, Jarak, Attention Check)
    Resp->>Web: Submit Blok A -> Lanjut Blok B (D1-D8)
    loop Per Dimensi D1 sampai D8
        Web->>Resp: Tampilkan 1 Pertanyaan/Layar + Progress Bar
        Resp->>Web: Pilih Sikap [Ya / Gak sih / Netral] + Ketik Alasan (>=15 char)
    end
    Web->>Web: Data Hygiene Screening (Completion, Speeding >=60s, Attention Check)
    Web->>DB: Simpan ke respondents & survey_responses (is_valid_hygiene)

    Note over DB,Peneliti: FASE 2: PENERJEMAHAN AI & AUDIT HITL
    Peneliti->>Web: Picu Ekstraksi Tematik Fase 2 per Daerah
    Web->>Py: POST /api/v1/fase2/coding/run
    Py->>DB: Ambil survey_responses valid & konfigurasi ai_gateways aktif
    loop Per Respons / Chunk Kecil
        Py->>GW: POST /chat/completions (temp=0, CoT rationale, JSON Schema)
        GW-->>Py: JSON (codes, sentiment, rationale, verbatim_quote, respondent_id)
        Py->>Py: Verifikasi Substring Verbatim (Target Hallucination = 0%)
        Py->>DB: Simpan ke llm_codings
    end
    Peneliti->>Web: Lakukan Blind Coding pada 20-30% Sampel Terstratifikasi
    Web->>DB: Simpan ke hitl_audits
    Web->>Py: POST /api/v1/fase2/hitl/metrics
    Py->>DB: Hitung Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha
    alt Kappa < 0.75 dan AC1 < 0.80
        Py-->>Web: Status: REJECTED (Revisi Codebook & Prompt)
    else Kappa >= 0.75 atau AC1 >= 0.80
        Py-->>Web: Status: APPROVED -> Bangun Regional Market Insight Profile
    end

    Note over DB,Panel: FASE 3: PANEL STRATEGIS DUAL-MODE
    Panel->>Web: Input 8 Domain Kondisi Internal UBHINUS
    Web->>DB: Simpan internal_profiles -> Turunkan Faktor O/T & S/W (strategic_factors)
    Panel->>Web: Rumuskan & Kunci 4-5 Alternatif Strategi (strategy_alternatives)
    Web->>DB: Set baseline_locked = TRUE (Shared Input Baseline Terkunci)

    par Mode Primary (Manusia / QSPM)
        Panel->>Web: Login masing-masing -> Beri Bobot W & Skor AS (1-4 / 0)
        Web->>DB: Simpan log individu & hitung Mean W, Mean AS, TAS, STAS
    and Mode Secondary (AI-Assisted ala JEV AI)
        Peneliti->>Web: Picu Evaluasi Mode Secondary
        Web->>Py: POST /api/v1/fase3/secondary/evaluate
        Py->>DB: Baca Shared Input Baseline yang 100% Identik
        Py->>GW: Evaluasi 4-5 Alternatif pada 4 Dimensi Rubrik (Output JSON Skor 1-4 + Bukti)
        Py->>Py: Kalkulasi Numerik Deterministik & Cek 4 Gerbang Saup et al. (2026)
        Py->>DB: Simpan ke ai_evaluations
    end

    Web->>Py: POST /api/v1/fase3/comparison/compute
    Py->>DB: Hitung Spearman rho, Top-Choice Match, AI-Induced Deviation
    Panel->>Web: Tinjau Side-by-Side Comparison & Tetapkan management_decisions
```

---

## 4. Arsitektur Integrasi AI Gateway Dinamis (Adopsi Pola RESMEET-STT)

Untuk mencegah ketergantungan pada satu vendor LLM (*vendor lock-in*) dan menjamin keutuhan instruksi riset saat melewati proxy lokal, sistem mengadopsi pola arsitektur AI Gateway dari `RESMEET-STT/backend/src/ai.rs` dan menerjemahkannya ke dalam layanan Python `app/services/ai_gateway.py`.

### 4.1 Manajemen Konfigurasi Dinamis (`ai_gateways`)

Alih-alih menanamkan kunci API atau alamat endpoint di berkas `.env` secara statis, konfigurasi disimpan pada tabel `ai_gateways` di PostgreSQL. Peneliti dapat mengaktifkan atau menguji koneksi penyedia yang berbeda (misalnya OpenAI `gpt-4o`, Anthropic `claude-3-5-sonnet`, OpenRouter, atau gateway lokal **9Router**) melalui antarmuka admin Laravel.

Aturan teknis yang diadopsi langsung dari `ai.rs`:

1. **`normalize_gateway_url(url: str) -> str`:**
   Ketika Python Worker berjalan di dalam container Docker, alamat `http://127.0.0.1:20128/v1` atau `http://localhost:20128/v1` (port bawaan 9Router di host) tidak akan mengarah ke mesin host. Worker memeriksa keberadaan `host.docker.internal` di `/etc/hosts` (atau variabel lingkungan `RUNNING_IN_DOCKER`). Jika terdeteksi berada di dalam Docker, URL otomatis ditulis ulang:
   - `://127.0.0.1` $\rightarrow$ `://host.docker.internal`
   - `://localhost` $\rightarrow$ `://host.docker.internal`
2. **Normalisasi Path Endpoint:**
   Jika `base_url` belum diakhiri dengan `/chat/completions`, sistem otomatis menambahkan akhiran `/chat/completions` (setelah memangkas garis miring penutup `/`).
3. **Header Wajib Anti-Intervensi Proxy:**
   Setiap permintaan HTTP POST wajib menyertakan header:
   - `Authorization: Bearer {decrypted_api_key}`
   - `Content-Type: application/json`
   - `X-9Router-Token-Saver: off` — Mencegah 9Router menerapkan kompresi token agresif atau persona *coding assistant* yang dapat merusak instruksi codebook kualitatif dan konteks bahasa daerah Jawa Timur.
4. **Penanganan Khusus OpenRouter & Determinisme Riset:**
   - Parameter `temperature` dikunci pada nilai **`0.0`** (berbeda dengan `0.3` pada `RESMEET-STT` yang ditujukan untuk parafrasa rapat) guna memaksimalkan reprodusibilitas koding tematik (De Paoli, 2024; Dunivin, 2025).
   - Jika `model_id` diawali `openrouter/` atau `base_url` mengandung `openrouter.ai`, payload dapat menyertakan pengendalian `reasoning` sesuai kebutuhan agar keluaran JSON tetap patuh pada skema tanpa terpotong oleh *reasoning trace* yang panjang.
   - Menggunakan mode sinkron non-streaming dengan `response_format: {"type": "json_schema", ...}` (atau validasi ketat Pydantic + retry jika penyedia hanya mendukung `json_object`), serta memeriksa `choices[0].finish_reason == "length"` untuk menolak respons yang terpotong (*truncated output*).
5. **Pengujian Koneksi (`test_ai_connection`):**
   Menyediakan mekanisme uji koneksi cepat dengan prompt minimal (`"Ping! Balas hanya dengan kata: OK"`) dan timeout 60 detik sebelum menjalankan batch pemrosesan korpus Fase 2 atau evaluasi Fase 3.

### 4.2 Contoh Payload Request Standar ke AI Gateway

```json
{
  "model": "gpt-4o-2024-08-06",
  "temperature": 0,
  "stream": false,
  "response_format": {
    "type": "json_schema",
    "json_schema": {
      "name": "thematic_coding_response",
      "strict": true,
      "schema": {
        "type": "object",
        "properties": {
          "respondent_id": { "type": "string" },
          "dimension_code": { "type": "string" },
          "rationale": { "type": "string" },
          "assigned_codes": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "code_id": { "type": "string" },
                "code_type": { "type": "string", "enum": ["deductive", "inductive"] },
                "sentiment_polarity": { "type": "string", "enum": ["positive", "negative", "conditional"] },
                "verbatim_quote": { "type": "string" }
              },
              "required": ["code_id", "code_type", "sentiment_polarity", "verbatim_quote"],
              "additionalProperties": false
            }
          }
        },
        "required": ["respondent_id", "dimension_code", "rationale", "assigned_codes"],
        "additionalProperties": false
      }
    }
  },
  "messages": [
    { "role": "system", "content": "..." },
    { "role": "user", "content": "..." }
  ]
}
```

---

## 5. API Contract Antara Laravel (Web Core) dan Python Worker

Komunikasi antara `laravel-app` dan `python-worker` berlangsung melalui jaringan internal Docker (`http://python-worker:8000`) menggunakan protokol REST JSON. Setiap permintaan wajib menyertakan header `X-Internal-Service-Token` yang diverifikasi secara konstan (*constant-time comparison*) oleh middleware FastAPI.

### 5.1 Ringkasan Endpoint Kontrak

| Method | Endpoint | Pemanggil | Sifat Eksekusi | Deskripsi Singkat |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/gateways/test` | Admin Panel Laravel | Sinkron | Menguji konektivitas `base_url`, `api_key`, dan `model_id` ala `test_ai_connection`. |
| `POST` | `/api/v1/fase2/coding/run` | Admin Panel Laravel | Asinkron (Job ID) | Menjalankan pipeline koding tematik LLM per-respons / chunk kecil untuk satu daerah. |
| `GET` | `/api/v1/jobs/{job_id}` | Laravel Polling / Livewire | Sinkron | Memantau progres pemrosesan batch Fase 2 atau evaluasi Fase 3. |
| `POST` | `/api/v1/fase2/hitl/metrics` | Konsol HITL Laravel | Sinkron | Menghitung Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha, dan *Hallucination Rate*. |
| `POST` | `/api/v1/fase2/insights/synthesize` | Admin Panel Laravel | Sinkron | Menghasilkan *Regional Market Insight Profile* dari korpus yang telah lolos audit HITL. |
| `POST` | `/api/v1/fase3/secondary/evaluate` | Panel Strategis Laravel | Asinkron (Job ID) | Mengevaluasi 4-5 alternatif strategi pada Mode Secondary (LLM JSON + Kalkulator Deterministik). |
| `POST` | `/api/v1/fase3/comparison/compute` | Panel Strategis Laravel | Sinkron | Menghitung komparasi *head-to-head* Primary vs Secondary ($\rho$ Spearman, Top-Choice Match). |

### 5.2 Spesifikasi Detail Kontrak Endpoint Utama

#### A. `POST /api/v1/fase2/coding/run` (Eksekusi Koding Tematik Fase 2)

Memproses seluruh `survey_responses` yang lolos *data hygiene* (`is_valid_hygiene = true`) untuk suatu `region_id`. Pemrosesan dilakukan per-respons atau dalam *chunk* sangat kecil (maksimal 3-5 respons per panggilan dengan ID eksplisit) untuk menghindari *context dilution* dan *neutrality bias* (Voutsa et al., 2025).

**Request Payload:**
```json
{
  "region_id": "uuid-kota-batu",
  "gateway_id": "uuid-gateway-aktif",
  "codebook_version": "v1.2-batu-blitar",
  "prompt_version": "fase2-cot-v1",
  "chunk_size": 1,
  "dimension_filter": ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"],
  "dry_run_limit": null
}
```

**Response Payload (`202 Accepted`):**
```json
{
  "job_id": "job_f2_20261215_001",
  "status": "queued",
  "total_responses_queued": 960,
  "estimated_gateway": "9router-local / gpt-4o"
}
```

#### B. `POST /api/v1/fase2/hitl/metrics` (Audit Reliabilitas HITL & Provenance Check)

Menghitung kesepakatan antara label manual *blind coding* peneliti (`hitl_audits`) dan label LLM (`llm_codings`), serta memverifikasi apakah 100% kutipan verbatim benar-benar ada di `survey_responses.reason_text`.

**Request Payload:**
```json
{
  "region_id": "uuid-kota-batu",
  "codebook_version": "v1.2-batu-blitar"
}
```

**Response Payload (`200 OK`):**
```json
{
  "region_id": "uuid-kota-batu",
  "sample_size_audited": 240,
  "sample_percentage": 25.0,
  "metrics": {
    "cohens_kappa": 0.8142,
    "gwets_ac1": 0.8510,
    "krippendorffs_alpha": 0.8205
  },
  "provenance_audit": {
    "total_quotes_checked": 312,
    "exact_or_fuzzy_matched": 312,
    "hallucinated_quotes": 0,
    "strict_hallucination_rate": 0.0
  },
  "gate_status": "PASSED",
  "threshold_rule": "Kappa >= 0.75 AND (AC1 >= 0.80 OR Alpha >= 0.80) AND Hallucination == 0%"
}
```

#### C. `POST /api/v1/fase3/secondary/evaluate` (Evaluasi AI-Assisted Mode Secondary)

Membaca *Shared Input Baseline* yang telah terkunci (`baseline_locked = true`). LLM **dilarang** melakukan penjumlahan atau perkalian bobot; LLM hanya menghasilkan skor rubrik 1-4 dan bukti tertelusur per dimensi, lalu Python menghitung skor komposit akhir secara deterministik dan memvalidasi 4 gerbang admisi Saup et al. (2026).

**Request Payload:**
```json
{
  "region_id": "uuid-kota-batu",
  "baseline_snapshot_id": "uuid-snapshot-batu-v1",
  "gateway_id": "uuid-gateway-aktif",
  "rubric_weights": {
    "market_fit": 0.30,
    "internal_readiness": 0.25,
    "resource_feasibility": 0.25,
    "competitive_impact": 0.20
  }
}
```

**Response Payload (`200 OK` setelah job selesai / polling):**
```json
{
  "evaluation_id": "uuid-ai-eval-01",
  "baseline_snapshot_id": "uuid-snapshot-batu-v1",
  "saup_gates": {
    "quality_passed": true,
    "provenance_passed": true,
    "explainability_passed": true,
    "accountability_notice": "Rekomendasi bersifat pendukung keputusan; keputusan final berada pada pimpinan UBHINUS."
  },
  "ranked_alternatives": [
    {
      "alternative_id": "uuid-alt-2",
      "rank": 1,
      "deterministic_composite_score": 3.4500,
      "dimension_scores": {
        "market_fit": { "score": 4, "evidence_refs": ["factor_O1", "quote_resp_104"], "rationale": "..." },
        "internal_readiness": { "score": 3, "evidence_refs": ["internal_S2"], "rationale": "..." },
        "resource_feasibility": { "score": 3, "evidence_refs": ["internal_W1"], "rationale": "..." },
        "competitive_impact": { "score": 4, "evidence_refs": ["factor_T2"], "rationale": "..." }
      }
    }
  ]
}
```

#### D. `POST /api/v1/fase3/comparison/compute` (Komparasi Head-to-Head Primary vs Secondary)

Membandingkan peringkat alternatif dari hasil rata-rata panel QSPM (`qspm_evaluations`) melawan peringkat deterministik AI (`ai_evaluations`) pada daerah dan *baseline* yang sama.

**Response Payload (`200 OK`):**
```json
{
  "region_id": "uuid-kota-batu",
  "spearman_rho": 0.9000,
  "p_value": 0.0374,
  "top_choice_match": true,
  "primary_top_alternative_id": "uuid-alt-2",
  "secondary_top_alternative_id": "uuid-alt-2",
  "rank_comparison_table": [
    { "alternative_code": "STR-02", "primary_stas": 6.4200, "primary_rank": 1, "secondary_score": 3.4500, "secondary_rank": 1, "rank_delta": 0 },
    { "alternative_code": "STR-01", "primary_stas": 5.8100, "primary_rank": 2, "secondary_score": 3.1500, "secondary_rank": 2, "rank_delta": 0 }
  ]
}
```

---

## 6. Skema Basis Data Lengkap (ERD & DDL PostgreSQL)

### 6.1 Diagram Entity-Relationship (ERD)

Skema basis data mencakup 12 tabel inti yang dipersyaratkan oleh alur kerja 3 Fase beserta tabel `users` sebagai referensi aktor evaluator dan auditor.

```mermaid
erDiagram
    regions ||--o{ respondents : "memiliki"
    respondents ||--o{ survey_responses : "mengisi D1-D8"
    survey_responses ||--o{ llm_codings : "dikodekan oleh"
    ai_gateways ||--o{ llm_codings : "mengeksekusi"
    llm_codings ||--o{ hitl_audits : "diaudit manual"
    
    regions ||--o{ internal_profiles : "konteks daerah"
    users ||--o{ internal_profiles : "menginput 8 domain"
    regions ||--o{ strategic_factors : "memetakan O/T & S/W"
    regions ||--o{ strategy_alternatives : "mengunci 4-5 opsi"
    
    users ||--o{ qspm_evaluations : "menilai (3-4 evaluator)"
    strategic_factors ||--o{ qspm_evaluations : "dinilai pada"
    strategy_alternatives ||--o{ qspm_evaluations : "dievaluasi dalam"
    
    ai_gateways ||--o{ ai_evaluations : "menilai"
    strategy_alternatives ||--o{ ai_evaluations : "dievaluasi dalam"
    
    regions ||--o{ management_decisions : "menghasilkan keputusan"
    strategy_alternatives ||--o{ management_decisions : "dipilih sebagai utama"
    users ||--o{ management_decisions : "mengesahkan"
```

### 6.2 Data Definition Language (DDL) PostgreSQL

Skrip DDL berikut dirancang siap migrasi untuk PostgreSQL 16+ / Supabase. Seluruh kolom numerik untuk bobot dan skor QSPM menggunakan tipe `NUMERIC` guna menghindari galat pembulatan biner.

```sql
-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabel Pendukung Aktor Sistem (Peneliti, Auditor, 3-4 Evaluator UBHINUS)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(40) NOT NULL CHECK (role IN ('researcher_admin', 'hitl_auditor', 'strategic_evaluator', 'executive_approver')),
    unit_jabatan VARCHAR(100), -- Misal: Wakil Rektor, Dekan, Kaprodi, Pemasaran/PMB
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- FASE 1: WILAYAH UJI & PENJARINGAN SUARA MURNI PASAR
-- =========================================================================

-- 1. Tabel regions (Hasil setup 1 daerah sasaran per kampanye survei PTS)
CREATE TABLE regions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE, -- Misal: 'BATU', 'BLITAR'
    name VARCHAR(100) NOT NULL,       -- 'Kota Batu', 'Kota/Kabupaten Blitar'
    campaign_slug VARCHAR(50) NOT NULL UNIQUE, -- Misal: 'batu', 'blitar' (1 setup = 1 daerah)
    province VARCHAR(80) NOT NULL DEFAULT 'Jawa Timur',
    target_min_valid INTEGER NOT NULL DEFAULT 100 CHECK (target_min_valid >= 100),
    target_max_valid INTEGER NOT NULL DEFAULT 150,
    is_survey_active BOOLEAN NOT NULL DEFAULT TRUE,
    baseline_locked BOOLEAN NOT NULL DEFAULT FALSE,
    baseline_locked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel respondents
CREATE TABLE respondents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE RESTRICT,
    respondent_code VARCHAR(32) NOT NULL UNIQUE, -- ID anonim misal: 'BATU-001'
    status_segment VARCHAR(50) NOT NULL CHECK (status_segment IN (
        'calon_mahasiswa', 'mahasiswa_aktif', 'alumni_muda', 'orang_tua_wali', 'pekerja_masyarakat'
    )),
    funding_scheme VARCHAR(60) NOT NULL CHECK (funding_scheme IN (
        'biaya_mandiri_ortu', 'beasiswa_penuh', 'beasiswa_parsial_kerja', 'tidak_berencana_kuliah'
    )),
    mobility_preference VARCHAR(60) NOT NULL CHECK (mobility_preference IN (
        'tetap_di_daerah', 'komuter', 'merantau_kota_sekitar', 'tidak_berencana_kuliah'
    )),
    domicile_verified BOOLEAN NOT NULL DEFAULT TRUE,
    attention_check_passed BOOLEAN NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    is_valid_hygiene BOOLEAN NOT NULL DEFAULT FALSE,
    hygiene_rejection_reason VARCHAR(120),
    device_meta JSONB DEFAULT '{}'::jsonb,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel survey_responses (Butir D1-D8 Blok B)
CREATE TABLE survey_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    respondent_id UUID NOT NULL REFERENCES respondents(id) ON DELETE CASCADE,
    dimension_code VARCHAR(10) NOT NULL CHECK (dimension_code IN ('D1','D2','D3','D4','D5','D6','D7','D8')),
    stance VARCHAR(20) NOT NULL CHECK (stance IN ('ya_worth_it', 'gak_sih', 'netral')),
    reason_text TEXT NOT NULL CHECK (char_length(trim(reason_text)) >= 15),
    char_count INTEGER GENERATED ALWAYS AS (char_length(trim(reason_text))) STORED,
    screen_duration_seconds INTEGER DEFAULT 0,
    is_gibberish_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (respondent_id, dimension_code)
);

-- =========================================================================
-- FASE 2: AI GATEWAY DINAMIS, LLM CODING, & AUDIT HITL
-- =========================================================================

-- 4. Tabel ai_gateways (Adopsi pola RESMEET-STT/backend/src/ai.rs)
CREATE TABLE ai_gateways (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(80) NOT NULL UNIQUE, -- Misal: '9Router-Local', 'OpenAI-Direct', 'OpenRouter'
    provider_type VARCHAR(30) NOT NULL CHECK (provider_type IN ('9router', 'openai', 'anthropic', 'openrouter', 'custom')),
    base_url TEXT NOT NULL,           -- Disimpan mentah; dinormalisasi ke host.docker.internal saat runtime
    api_key_encrypted TEXT NOT NULL,  -- Enkripsi AES-256-GCM oleh Laravel Crypt
    model_id VARCHAR(120) NOT NULL,   -- Misal: 'gpt-4o-2024-08-06', 'claude-3-5-sonnet-20241022'
    default_temperature NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (default_temperature = 0.00),
    token_saver_header VARCHAR(10) NOT NULL DEFAULT 'off' CHECK (token_saver_header = 'off'),
    timeout_seconds INTEGER NOT NULL DEFAULT 120,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    last_tested_at TIMESTAMPTZ,
    last_test_status VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel llm_codings
CREATE TABLE llm_codings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_response_id UUID NOT NULL REFERENCES survey_responses(id) ON DELETE CASCADE,
    gateway_id UUID NOT NULL REFERENCES ai_gateways(id) ON DELETE RESTRICT,
    codebook_version VARCHAR(40) NOT NULL,
    prompt_version VARCHAR(40) NOT NULL,
    primary_theme_code VARCHAR(60) NOT NULL,
    theme_origin VARCHAR(20) NOT NULL CHECK (theme_origin IN ('deductive', 'inductive')),
    secondary_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_sentiment_polarity VARCHAR(20) NOT NULL CHECK (ai_sentiment_polarity IN ('positive', 'negative', 'conditional')),
    cot_rationale TEXT NOT NULL,       -- Chain-of-Thought singkat
    verbatim_quote TEXT NOT NULL,      -- Kutipan verbatim wajib
    provenance_verified BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE jika exact/fuzzy match di survey_responses.reason_text
    raw_llm_payload JSONB NOT NULL,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (survey_response_id, codebook_version, prompt_version)
);

-- 6. Tabel hitl_audits (Blind Coding 20-30% Sampel Terstratifikasi)
CREATE TABLE hitl_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    llm_coding_id UUID NOT NULL REFERENCES llm_codings(id) ON DELETE CASCADE,
    auditor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    stratum_key VARCHAR(60) NOT NULL,  -- Kombinasi region + stance untuk sampling terstratifikasi
    human_theme_code VARCHAR(60) NOT NULL, -- Diisi secara blind sebelum melihat label LLM
    human_sentiment_polarity VARCHAR(20) NOT NULL CHECK (human_sentiment_polarity IN ('positive', 'negative', 'conditional')),
    quote_integrity_valid BOOLEAN NOT NULL, -- Verifikasi manual tidak ada halusinasi kutipan
    is_agreement BOOLEAN NOT NULL,
    auditor_notes TEXT,
    audited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (llm_coding_id, auditor_id)
);

-- =========================================================================
-- FASE 3: SHARED INPUT BASELINE, PANEL DUAL-MODE, & KEPUTUSAN MANAJEMEN
-- =========================================================================

-- 7. Tabel internal_profiles (8 Domain Kondisi Aktual UBHINUS)
CREATE TABLE internal_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    contributor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    domain_code VARCHAR(20) NOT NULL CHECK (domain_code IN (
        'D1_SDM_DOSEN', 'D2_KURIKULUM', 'D3_FASILITAS', 'D4_TEKNOLOGI',
        'D5_KEUANGAN_BIAYA', 'D6_KOMUNITAS_UNGGULAN', 'D7_LAYANAN_PROSES', 'D8_KETERBATASAN_SD'
    )),
    condition_summary TEXT NOT NULL,
    evidence_notes TEXT,
    readiness_rating SMALLINT CHECK (readiness_rating BETWEEN 1 AND 5),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (region_id, contributor_id, domain_code)
);

-- 8. Tabel strategic_factors (Faktor O/T dari Fase 2 & S/W dari Internal Profiles)
CREATE TABLE strategic_factors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    factor_code VARCHAR(15) NOT NULL, -- Misal: 'O1', 'T1', 'S1', 'W1'
    category VARCHAR(15) NOT NULL CHECK (category IN ('strength', 'weakness', 'opportunity', 'threat')),
    factor_group VARCHAR(10) GENERATED ALWAYS AS (
        CASE WHEN category IN ('strength', 'weakness') THEN 'internal' ELSE 'external' END
    ) STORED,
    description TEXT NOT NULL,
    source_reference JSONB NOT NULL, -- Merujuk frekuensi tema Fase 2 atau internal_profiles.id
    agreed_weight_w NUMERIC(5,4) CHECK (agreed_weight_w >= 0 AND agreed_weight_w <= 1),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (region_id, factor_code)
);

-- 9. Tabel strategy_alternatives (4-5 Alternatif Strategi Tersegmentasi Terkunci)
CREATE TABLE strategy_alternatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    alternative_code VARCHAR(15) NOT NULL, -- Misal: 'STR-01' s.d. 'STR-05'
    title VARCHAR(180) NOT NULL,
    marketing_emphasis TEXT NOT NULL,      -- Apa yang ditonjolkan dalam pemasaran daerah
    internal_enhancement TEXT NOT NULL,    -- Apa yang dibenahi/dikembangkan di internal UBHINUS
    target_segment_focus VARCHAR(120),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (region_id, alternative_code)
);

-- 10. Tabel qspm_evaluations (Mode Primary: Log Skor Individu 3-4 Tim Strategis)
CREATE TABLE qspm_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    evaluator_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    factor_id UUID NOT NULL REFERENCES strategic_factors(id) ON DELETE CASCADE,
    alternative_id UUID NOT NULL REFERENCES strategy_alternatives(id) ON DELETE CASCADE,
    weight_w_input NUMERIC(5,4) NOT NULL CHECK (weight_w_input >= 0 AND weight_w_input <= 1),
    attractiveness_score_as SMALLINT NOT NULL CHECK (attractiveness_score_as BETWEEN 0 AND 4), -- 0 merepresentasikan '-' (tidak relevan)
    tas_individual NUMERIC(7,4) GENERATED ALWAYS AS (weight_w_input * attractiveness_score_as) STORED,
    evaluator_rationale TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (evaluator_id, factor_id, alternative_id)
);

-- 11. Tabel ai_evaluations (Mode Secondary: AI-Assisted ala JEV AI + Kalkulasi Deterministik)
CREATE TABLE ai_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    gateway_id UUID NOT NULL REFERENCES ai_gateways(id) ON DELETE RESTRICT,
    alternative_id UUID NOT NULL REFERENCES strategy_alternatives(id) ON DELETE CASCADE,
    prompt_version VARCHAR(40) NOT NULL,
    -- Skor rubrik 1-4 diekstrak LLM dalam JSON
    score_market_fit SMALLINT NOT NULL CHECK (score_market_fit BETWEEN 1 AND 4),
    score_internal_readiness SMALLINT NOT NULL CHECK (score_internal_readiness BETWEEN 1 AND 4),
    score_resource_feasibility SMALLINT NOT NULL CHECK (score_resource_feasibility BETWEEN 1 AND 4),
    score_competitive_impact SMALLINT NOT NULL CHECK (score_competitive_impact BETWEEN 1 AND 4),
    -- Agregasi numerik dieksekusi oleh Python Worker (BUKAN LLM)
    deterministic_composite_score NUMERIC(6,4) NOT NULL,
    deterministic_rank SMALLINT NOT NULL,
    strategic_rationale_abcd JSONB NOT NULL, -- Struktur A-B-C-D & bukti referensi
    saup_gates_status JSONB NOT NULL,        -- Quality, Provenance, Explainability, Accountability
    raw_llm_payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (region_id, alternative_id, prompt_version)
);

-- 12. Tabel management_decisions (Komponen Output ke-8 & Rekam Komparasi Head-to-Head)
CREATE TABLE management_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    primary_top_alternative_id UUID NOT NULL REFERENCES strategy_alternatives(id),
    secondary_top_alternative_id UUID NOT NULL REFERENCES strategy_alternatives(id),
    final_chosen_alternative_id UUID NOT NULL REFERENCES strategy_alternatives(id),
    spearman_rho NUMERIC(5,4) NOT NULL,
    top_choice_match BOOLEAN NOT NULL,
    ai_induced_deviation_notes TEXT, -- Pemetaan titik koreksi manusia vs AI (Kogel et al., 2026)
    decision_status VARCHAR(30) NOT NULL CHECK (decision_status IN ('approved', 'revised', 'rejected')),
    executive_rationale TEXT NOT NULL,
    approved_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (region_id)
);

-- Indeks Performa Kueri Analitik
CREATE INDEX idx_respondents_region_valid ON respondents(region_id, is_valid_hygiene);
CREATE INDEX idx_survey_responses_dim ON survey_responses(dimension_code, stance);
CREATE INDEX idx_llm_codings_theme ON llm_codings(primary_theme_code, provenance_verified);
CREATE INDEX idx_qspm_region_alt ON qspm_evaluations(region_id, alternative_id);
```

---

## 7. Mekanisme Pengendalian Mutu & Determinisme Komputasi

Untuk memastikan arsitektur perangkat lunak menegakkan seluruh aturan metodologis tesis secara otomatis, diterapkan empat mekanisme pengaman pada tingkat sistem:

1. **Penguncian *Shared Input Baseline* (Fase 3):**
   Sebelum sesi penilaian Mode Primary maupun eksekusi Mode Secondary dimulai, admin peneliti menekan tombol *Lock Baseline* di Panel Strategis. Tindakan ini mengatur `baseline_locked = TRUE` pada tabel `regions` serta `is_locked = TRUE` pada `internal_profiles`, `strategic_factors`, dan `strategy_alternatives`. Laravel Policy menolak segala mutasi `UPDATE/DELETE` pada tabel-tabel tersebut selama status terkunci, menjamin bahwa evaluator manusia dan mesin AI memproses himpunan data yang 100% identik.
2. **Validasi Total Bobot QSPM ($\sum W = 1,00$) & Agregasi Multi-Evaluator Dinamis:**
   Pada Mode Primary, antarmuka Livewire menampilkan indikator *real-time* jumlah bobot internal ($\sum W_{internal}$) dan bobot eksternal ($\sum W_{eksternal}$) untuk setiap evaluator yang login. Tombol *Submit Evaluation* hanya aktif apabila kedua total bobot tepat bernilai `1.0000` (toleransi selisih `0`). Sistem tidak membatasi jumlah evaluator secara kaku (*hardcoded* 3 atau 4 orang); agregasi dilakukan melalui kueri rata-rata aritmetika (`AVG(weight_w_input)` dan `AVG(attractiveness_score_as)`) terhadap seluruh evaluator aktif yang telah menyelesaikan penilaian pada `region_id` tersebut, sambil tetap menyimpan baris skor per individu pada `qspm_evaluations` untuk keperluan audit reliabilitas antar-evaluator.
3. **Pemisahan Penalaran AI dan Kalkulasi Numerik (Mode Secondary):**
   Sesuai temuan risiko halusinasi matematis pada LLM, Python Worker hanya meminta AI mengembalikan empat bilangan bulat (`1-4`) untuk keempat dimensi rubrik beserta daftar ID bukti (`evidence_refs`). Perhitungan skor akhir dilakukan oleh fungsi Python murni menggunakan tipe `Decimal`:
   $$\text{Score}_{j} = 0.30 \cdot S_{\text{market}} + 0.25 \cdot S_{\text{internal}} + 0.25 \cdot S_{\text{resource}} + 0.20 \cdot S_{\text{competitive}}$$
   Dengan demikian, selisih perhitungan sistem terhadap verifikasi manual dijamin bernilai nol ($0$).
4. **Verifikasi Provenance Verbatim Otomatis (`strict_hallucination_rate = 0%`):**
   Setiap objek `verbatim_quote` yang dikembalikan oleh LLM pada Fase 2 langsung diuji oleh Python Worker menggunakan pencocokan substring ternormalisasi (mengabaikan perbedaan spasi ganda dan kapitalisasi) terhadap `survey_responses.reason_text` milik `respondent_id` terkait. Jika kutipan tidak ditemukan secara persis dalam teks sumber, baris tersebut ditandai `provenance_verified = FALSE` dan diblokir dari agregasi *Market Insight* hingga diperbaiki atau diaudit ulang.

---

## 8. Matriks Ketertelusuran Arsitektur terhadap Tujuan Tesis

| Komponen Arsitektur | Celah Metodologis yang Dipecahkan | Kriteria Keberhasilan Sistem | Rujukan Literatur Inti |
| :--- | :--- | :--- | :--- |
| **Web Survei TALL Stack 1-Layar-1-Pertanyaan + Hygiene Check** | Mencegah *survey fatigue*, mengontrol *speeding* / jawaban acak, dan menangkap *customer language* murni tanpa bias merek UBHINUS. | Minimal 100-150 respons valid per daerah (Kota Batu & Blitar); tingkat jawaban kosong/tak bermakna $< 10\%$. | Dillman et al. (2014); Gottfried (2024); Paleardi & Novello (2025); Kabel et al. (2024) |
| **Python Worker + AI Gateway (`temperature=0`, `X-9Router-Token-Saver: off`, Chunk Kecil)** | Mengatasi *neutrality bias*, dilusi konteks mode *batch*, serta menjaga reprodusibilitas koding tematik berbantuan LLM. | Seluruh korpus terproses dengan keluaran JSON Schema valid dan jejak `rationale` lengkap. | Braun & Clarke (2022); De Paoli (2024); Dunivin (2025); Voutsa et al. (2025) |
| **Konsol Audit HITL & Substring Provenance Verifier** | Mengeliminasi halusinasi kutipan dan memvalidasi kesepakatan antara manusia dan LLM secara terbutakan (*blind coding*). | $\kappa \ge 0,75$ (atau Gwet's AC1 $\ge 0,80$ / Krippendorff's Alpha $\ge 0,80$); *strict hallucination rate* $= 0\%$. | Mehta et al. (2025); Hill et al. (2026); Burgess et al. (2026) |
| **Shared Input Baseline & Multi-Evaluator QSPM Dinamis** | Menyatukan suara pasar daerah (Fase 2) dengan 8 domain internal UBHINUS secara kolaboratif serta menghitung $TAS/STAS$ tanpa salah hitung. | Selisih kalkulasi sistem vs hitung manual $= 0$; disepakati 3-4 tim strategis UBHINUS. | David et al. (2023); Setiyawan et al. (2025); Miftahussa'adiah et al. (2025); Daymond et al. (2024) |
| **Mode Secondary Deterministik + 4 Gerbang Saup et al. (2026) + Komparasi Spearman** | Menghindari *automation bias*, menjamin transparansi penalaran AI, dan memetakan *AI-induced deviation* terhadap keputusan manajemen puncak. | 100% pemenuhan gerbang Quality, Provenance, Explainability, Accountability; terpetakannya $\rho$ Spearman & *Top-Choice Match*. | Saup et al. (2026); Doshi et al. (2025); Csaszar et al. (2024); Kögel et al. (2026); Liu & Chen (2026) |
