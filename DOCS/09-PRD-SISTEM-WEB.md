# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# SISTEM WEB TERPADU PENJARINGAN SUARA PASAR, PENERJEMAHAN PERSEPSI "WORTH IT", DAN PANEL STRATEGIS DUAL-MODE

---

## 1. Identitas Dokumen & Metadata Proyek

| Parameter | Spesifikasi |
|---|---|
| **Judul Dokumen** | Product Requirements Document (PRD) Sistem Web Terpadu Tesis Magister Manajemen |
| **Kode Artefak** | `09-PRD-SISTEM-WEB.md` (Rancangan Operasional & Gerbang Spesifikasi) |
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara) |
| **Versi Dokumen** | 1.0 (Baseline Spesifikasi MVP Terkunci) |
| **Tanggal Penyusunan** | 6 Desember 2026 |
| **Objek Mitra Adopsi** | Universitas Bhinneka Nusantara (UBHINUS) — Fokus Studi Kasus Fase 3 |
| **Wilayah Uji Lapangan** | 2 Daerah Kontras di Jawa Timur: **Kota Batu** dan **Kota/Kabupaten Blitar** |
| **Target Sampel Survei** | Minimal **100–150 responden valid per daerah** (total 200–300 responden valid) |
| **Tech Stack Terkunci** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack), PostgreSQL/Supabase, Python FastAPI / CLI Worker, AI Gateway Dinamis (OpenAI, Anthropic, OpenRouter, 9Router) |
| **Horizon Pelaksanaan** | 6 Bulan (Bulan 1–6 sesuai Rencana Eksekusi Baseline v4.0) |
| **Rujukan Kanonikal** | `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md` (v4.0) dan `PEMETAAN-JURNAL-FINAL.md` (50 Literatur Inti) |

---

## 2. Visi Produk, Tujuan Bisnis-Riset, & Konteks Akademik

### 2.1 Pernyataan Visi Produk

Membangun platform sistem informasi strategis berbasis web yang menjembatani suara murni pasar daerah yang tidak terstruktur dengan perumusan strategi penetrasi pasar Perguruan Tinggi Swasta (PTS) secara terukur, deterministik, dan dapat diaudit. Sistem ini mengintegrasikan **penjaringan persepsi nilai (*perceived value* / "worth it") bebas bias merek** pada antarmuka survei *mobile-first*, **penerjemahan tematik hibrida berbantuan LLM dengan kontrol *Human-in-the-Loop* (HITL)**, serta **Panel Strategis *Dual-Mode*** yang mempertemukan evaluasi manusia berbasis QSPM dengan evaluasi berbantuan AI pada basis data input yang 100% identik.

### 2.2 Akar Masalah & Celah Metodologis yang Diselesaikan Sistem

Sistem web ini dirancang bukan sekadar sebagai alat bantu administrasi, melainkan sebagai artefak rekayasa (*design science artifact*) untuk menutup tiga celah metodologis utama dalam penelitian:

1. **Celah Penjaringan Data (Fase 1):** Kuesioner skala Likert tertutup gagal mengungkap alasan tersembunyi di balik penilaian konsumen (Clemons & Jance, 2024; Paleardi & Novello, 2025). Sistem menyediakan antarmuka web *mobile-first* satu pertanyaan per layar berformat `[Ya, Worth It / Gak sih / Netral / Tergantung] - [Alasan Utama yang Diketik Manual]` dengan konteks **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"** (bebas penyebutan nama UBHINUS) dan penyaringan kebersihan data otomatis (*data hygiene screening*) mengacu pada prinsip *Tailored Design Method* (Dillman et al., 2014) dan kontrol kualitas survei daring (Gottfried, 2024).
2. **Celah Penerjemahan Teks Pasar (Fase 2):** Analisis manual ratusan jawaban terbuka lambat dan subjektif, sedangkan penggunaan LLM secara mentah rentan terhadap *neutrality bias*, dilusi konteks pemrosesan *batch*, dan halusinasi kutipan (Voutsa et al., 2025; Mehta et al., 2025; Hill et al., 2026). Sistem mengimplementasikan *pipeline* analisis tematik hibrida deduktif-induktif (Braun & Clarke, 2022) berbasis *codebook* dengan pemrosesan *per-response* / *chunk* kecil pada `temperature = 0`, penalaran *Chain-of-Thought* (`rationale`), wajib kutipan verbatim beserta `respondent_id` (Dunivin, 2025), serta modul audit *blind coding* HITL (20%–30% sampel terstratifikasi) dengan kalkulasi reliabilitas antar-pengode (Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha) dan verifikasi kutipan otomatis (*0% strict hallucination*).
3. **Celah Penyelarasan Strategis Manusia vs. AI (Fase 3):** Matriks QSPM konvensional (David et al., 2023; Setiyawan et al., 2025) sering terputus dari data suara pasar empiris, sementara delegasi penuh keputusan strategis kepada AI memicu *automation bias* dan mengabaikan konteks sosiopolitik lokal (Csaszar et al., 2024; Liu & Chen, 2026; Kögel et al., 2026). Sistem menyediakan **Shared Input Baseline** di basis data tunggal yang memicu dua mode evaluasi paralel—**Mode Primary (QSPM Multi-Evaluator Dinamis)** dan **Mode Secondary (AI-Assisted ala JEV AI dengan pemisahan penalaran JSON dan kalkulasi numerik deterministik serta 4 gerbang admisi Saup et al., 2026)**—serta dasbor komparasi *head-to-head* (Spearman $\rho$, *Top-Choice Match*, dan pemetaan *AI-Induced Deviation*).

### 2.3 Alur Kerja End-to-End Sistem (3 Fase)

```mermaid
flowchart TD
    subgraph M1 ["MODUL 1: SURVEI DAERAH FASE 1 (TALL Stack)"]
        F1A["Responden Kota Batu & Blitar Akses Web Mobile-First"] --> F1B["Blok A: Profil, Skema Pembiayaan, Jarak, Attention Check"]
        F1B --> F1C["Blok B: D1-D8 Format Sikap Kasual + Ketik Manual Alasan"]
        F1C --> F1D["Data Hygiene Screening Otomatis & Manual"]
    end

    subgraph M2 ["MODUL 2: PIPELINE AI & AUDIT HITL FASE 2 (Python Worker + Laravel)"]
        F1D --> F2A["Korpus Teks Bersih per Daerah di PostgreSQL"]
        F2A --> F2B["Ekstraksi LLM via AI Gateway (temperature=0, JSON Schema Strict)"]
        F2B --> F2C["Provenance Check Otomatis: Exact/Fuzzy Substring Match (0% Halusinasi)"]
        F2C --> F2D["Audit Blind Coding HITL 20-30% Sampel Terstratifikasi"]
        F2D -->|"Kappa >= 0.75 / AC1 >= 0.80 / Alpha >= 0.80"| F2E["Regional Market Insight Profile Terkunci"]
        F2D -->|"Di Bawah Ambang"| F2F["Revisi Codebook & Prompt Iteratif"]
        F2F --> F2B
    end

    subgraph M3 ["MODUL 3: PANEL STRATEGIS DUAL-MODE FASE 3 (TALL Stack + Python Worker)"]
        F2E --> F3A["Shared Input Baseline: 6-8 Faktor Eksternal O/T + 8 Domain Internal UBHINUS"]
        F3A --> F3B["Penguncian 6-8 Faktor S/W & 4-5 Alternatif Strategi Tersegmentasi"]
        F3B --> F3C["Mode Primary: Multi-Evaluator QSPM (3-4 Tim Strategis UBHINUS)"]
        F3B --> F3D["Mode Secondary: AI-Assisted ala JEV AI (JSON Skor + Kalkulasi Deterministik)"]
        F3C --> F3E["Komparasi Head-to-Head Output Seragam 8 Komponen"]
        F3D --> F3E
        F3E --> F3F["Management Review & Uji Penerimaan Sistem (Skala 1-5)"]
    end

    M4["MODUL 4: KONFIGURASI AI GATEWAY (9Router / OpenAI / Anthropic / OpenRouter)"] -.-> F2B
    M4 -.-> F3D
```

---

## 3. Arsitektur Sistem Tingkat Tinggi & Topologi Integrasi

### 3.1 Pembagian Layer & Komponen

Sistem web dibangun di atas arsitektur terpisah namun terintegrasi pada satu basis data relasional terpusat (**PostgreSQL / Supabase**) agar *Single Source of Truth* terjaga dari Fase 1 hingga Fase 3:

1. **Web Application & UI Layer (Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js):**
   - Menangani antarmuka publik *mobile-first* survei Fase 1 (tanpa autentikasi responden, proteksi *rate-limiting* & token sesi).
   - Menangani dasbor admin/peneliti (manajemen *data hygiene*, antarmuka *blind coding* HITL, tampilan *Market Insight*, dan konfigurasi `ai_gateways`).
   - Menangani antarmuka Panel Strategis Fase 3 (autentikasi multi-peran untuk 3–4 anggota Tim Strategis UBHINUS dan Pimpinan/Reviewer, formulir 8 domain internal, kalkulator QSPM *real-time* multi-evaluator, serta dasbor komparasi *head-to-head*).
2. **Database Layer (PostgreSQL / Supabase):**
   - Menyimpan seluruh data mentah survei, log kebersihan data, hasil ekstraksi tematik LLM, hasil *blind coding* peneliti, profil kondisi internal UBHINUS, matriks QSPM per individu dan agregat, keluaran Mode *Secondary*, serta konfigurasi terenkripsi `ai_gateways`.
3. **AI & Analytical Worker Layer (Python FastAPI / CLI Worker):**
   - Mengeksekusi tugas pemrosesan LLM asinkron untuk Fase 2 (ekstraksi tematik *per-response* / *chunk* kecil, *provenance substring matching*, perhitungan Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha) dan Fase 3 Mode *Secondary* (penilaian rubrik 4 dimensi berbasis JSON Schema + kalkulasi agregasi deterministik + perhitungan Spearman $\rho$ untuk komparasi).
   - Berkomunikasi dengan penyedia LLM melalui protokol **AI Gateway Dinamis** yang mengadopsi pola `ai.rs` (`normalize_gateway_url`, `/chat/completions`, header `X-9Router-Token-Saver: off`, `temperature = 0`).

### 3.2 Diagram Topologi Sistem

```mermaid
flowchart LR
    User1["Responden Daerah (Mobile Browser)"] -->|"HTTPS"| Web["Laravel 11/12 + Livewire v3 (TALL Stack)"]
    User2["Peneliti / Admin"] -->|"HTTPS + Auth"| Web
    User3["Tim Strategis UBHINUS (3-4 Orang)"] -->|"HTTPS + Auth"| Web
    User4["Pimpinan / Reviewer"] -->|"HTTPS + Auth"| Web

    Web -->|"Eloquent / SQL"| DB[("PostgreSQL / Supabase (Single Source of Truth)")]
    Web -->|"HTTP Internal / Queue Trigger"| Worker["Python FastAPI / CLI Worker"]
    Worker -->|"Read & Write Batch/Metrics"| DB

    Worker -->|"normalize_gateway_url + /chat/completions + X-9Router-Token-Saver: off"| GW{"AI Gateway Router"}
    GW -->|"Lokal Docker / Host"| R9["9Router Local Gateway"]
    GW -->|"Cloud API"| Cloud["OpenAI / Anthropic / OpenRouter"]
```

---

## 4. Profil Pengguna & User Personas

### 4.1 Detail 4 User Personas

| Atribut | Persona 1: Responden Daerah | Persona 2: Peneliti / Admin Sistem | Persona 3: Tim Strategis UBHINUS (3–4 Orang) | Persona 4: Pimpinan / Management Reviewer |
|---|---|---|---|---|
| **Representasi Nyata** | Siswa SMA/SMK/MA kelas akhir, *gap year*, mahasiswa aktif PTS/PTN asal daerah, alumni muda, orang tua/wali, pekerja/masyarakat di **Kota Batu** dan **Kota/Kabupaten Blitar** (termasuk segmen tidak berminat kuliah). | Peneliti Tesis Magister Manajemen (Darwanza) sekaligus administrator teknis dan pengendali mutu ilmiah. | 3–4 pemangku kepentingan operasional UBHINUS: unsur Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB. | Pimpinan puncak / pengambil keputusan akhir UBHINUS (Rektor / Wakil Rektor / Ketua Yayasan / Penguji Eksekutif). |
| **Tujuan Utama di Sistem** | Mengisi survei persepsi kuliah di PTS secara cepat, jujur, dan nyaman lewat ponsel tanpa merasa sedang diuji atau dipromosikan kampus tertentu. | Menjaga kebersihan korpus data, mengelola *codebook* & AI Gateway, melakukan *blind coding* HITL 20%–30%, mengunci *Shared Input Baseline*, dan mengekspor data komparasi tesis. | Mengisi profil kondisi internal 8 domain UBHINUS secara objektif, menyepakati 4–5 alternatif strategi, dan mengisi bobot serta skor daya tarik (AS) pada Mode *Primary* QSPM. | Meninjau hasil komparasi *head-to-head* (Mode *Primary* vs. *Secondary*), mencatat persetujuan/revisi/penolakan strategi, serta menilai kegunaan dan kepercayaan sistem (skala 1–5). |
| **Hambatan / Pain Points** | Layar HP kecil, kuota/sinyal bervariasi, bosan dengan form panjang (*survey fatigue*), bingung jika pertanyaan terlalu akademis atau memihak satu PTS. | Risiko halusinasi kutipan LLM, *neutrality bias* pada pemrosesan *batch*, kesulitan menjaga konsistensi skor QSPM antar-evaluator, dan risiko *timeout* API LLM. | Keterbatasan waktu rapat bersama, potensi dominasi suara antar-pejabat dalam FGD tatap muka, serta kesulitan menghitung bobot dan TAS QSPM secara manual. | Sulit memercayai rekomendasi AI yang bersifat *black-box* tanpa bukti asal data dan tanpa kejelasan alasan mengapa AI berbeda pendapat dengan tim internal. |
| **Frekuensi & Perangkat** | 1 kali per responden; 90%+ menggunakan *smartphone* (Android/iOS) layar 360px–430px. | Harian selama 6 bulan; Desktop/Laptop. | 2–3 sesi terstruktur pada Bulan ke-4 dan ke-5; Laptop/Desktop atau Tablet. | 1–2 sesi tinjauan eksekutif pada Bulan ke-5; Laptop/Desktop. |

### 4.2 Matriks Hak Akses (Role-Based Access Control / RBAC)

| Modul & Fitur | Responden Daerah (Publik) | Peneliti / Admin | Tim Strategis UBHINUS | Pimpinan / Reviewer |
|---|---|---|---|---|
| **Mengisi Web Survei Fase 1 (Blok A & B)** | Boleh (Publik via tautan unik/QR per daerah) | Lihat (Pratinjau) | Tidak Perlu | Tidak Perlu |
| **Data Hygiene Screening & Ekspor Korpus** | Tidak Ada Akses | Penuh (Baca, Tandai Valid/Eksklusi, Ekspor) | Tidak Ada Akses | Tidak Ada Akses |
| **Konfigurasi AI Gateway (`ai_gateways`)** | Tidak Ada Akses | Penuh (CRUD, Enkripsi Key, Test Connection) | Tidak Ada Akses | Tidak Ada Akses |
| **Eksekusi Pipeline LLM Fase 2 & Codebook** | Tidak Ada Akses | Penuh (Run Worker, Revisi Codebook/Prompt) | Tidak Ada Akses | Tidak Ada Akses |
| **Antarmuka Blind Coding HITL (20%–30%)** | Tidak Ada Akses | Penuh (Input Kode Manual, Lihat Kappa/AC1/Alpha) | Tidak Ada Akses | Tidak Ada Akses |
| **Regional Market Insight Profile (Output Fase 2)** | Tidak Ada Akses | Penuh | Baca (Referensi Fase 3) | Baca |
| **Input Profil Kondisi Internal (8 Domain)** | Tidak Ada Akses | Fasilitasi / Lock Baseline | Penuh (Input & Edit Sebelum Lock) | Baca |
| **Pengisian QSPM Mode Primary (W & AS Individu)** | Tidak Ada Akses | Lihat Agregat & Log Audit (Tidak Mengubah Skor Tim) | Penuh (Isi Skor Akun Sendiri, Lihat Mean Setelah Submit) | Baca (Ringkasan & Log) |
| **Eksekusi & Audit Mode Secondary (AI-Assisted)** | Tidak Ada Akses | Penuh (Trigger Run, Audit 4 Gerbang Saup et al.) | Baca (Setelah Sesi Primary Selesai untuk Cegah Bias) | Baca |
| **Komparasi Head-to-Head & Management Decision** | Tidak Ada Akses | Kelola & Ekspor Laporan Komparasi | Baca & Diskusi | Penuh (Setujui/Revisi/Tolak + Skor Penerimaan 1–5) |

---

## 5. Kebutuhan Fungsional (Functional Requirements) per Modul

### 5.1 Modul 1: Survei Daerah Mobile-First (Fase 1)

| ID | Nama Kebutuhan | Deskripsi Operasional & Aturan Bisnis | Acceptance Criteria (Terukur) |
|---|---|---|---|
| **FR-1.1** | **Antarmuka 1 Pertanyaan per Layar & Progress Bar** | Setiap butir pertanyaan Blok A dan Blok B (D1–D8) ditampilkan satu per satu pada satu layar penuh *mobile-first* dengan bilah kemajuan (*progress bar* persentase atau langkah `X dari N`) serta tombol navigasi *Lanjut* dan *Kembali*. | 100% butir tampil tanpa *horizontal scroll* pada viewport lebar 360px; *progress bar* akurat di setiap transisi langkah; waktu muat antar-layar di bawah 300ms (Livewire SPA/Alpine state). |
| **FR-1.2** | **Penegakan Konteks Bebas Bias Merek** | Seluruh teks pengantar, label pertanyaan, dan petunjuk isian pada Fase 1 wajib merujuk pada **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"**. Sistem memiliki validasi/larangan keras menyebut kata "Universitas Bhinneka Nusantara" atau "UBHINUS" pada antarmuka responden. | Audit teks antarmuka survei publik menghasilkan 0 kemunculan string "UBHINUS" atau "Bhinneka Nusantara". |
| **FR-1.0** | **Setup Kampanye 1 Daerah Sasaran (*Single-Region Setup*)** | Sebelum menyebarkan tautan survei, PTS/Admin wajib melakukan *setup* kampanye dengan memilih **tepat 1 daerah sasaran** (pada uji coba tesis: `Kota Batu` **atau** `Kota/Kabupaten Blitar`, secara generik **Kota/Daerah `N`**) untuk menghasilkan tautan unik kampanye daerah tersebut. | Sistem mengunci 1 `region_id` aktif per tautan kampanye; formulir publik menolak diakses jika *setup* daerah belum diaktifkan. |
| **FR-1.3** | **Blok A: Profil, Segmentasi Daerah (A1 Biner), & Rute Non-Consumer** | Menyajikan butir tertutup: (1) Domisili A1 yang **dibatasi ketat menjadi tepat 2 opsi dinamis** sesuai hasil *setup* (`FR-1.0`): **`[Nama Kota/Daerah N]`** dan **`Luar [Nama Kota/Daerah N]`** (dilarang menampilkan > 2 pilihan), diikuti A1b kondisional kecamatan daerah `N`; (2) Status responden (Siswa SMA/SMK/MA tingkat akhir, *Gap year*, Mahasiswa aktif PTS/PTN, Alumni muda, Orang tua/wali, Pekerja/masyarakat umum); (3) Skema pembiayaan (*Biaya Mandiri/Orang Tua*, *Beasiswa Penuh*, *Beasiswa Parsial/Kerja Sambil Kuliah*, *Tidak Berencana/Tidak Berminat Kuliah*); (4) Preferensi jarak/mobilitas (*Tetap di daerah asal*, *Komuter*, *Merantau ke kota sekitar*, *Tidak Berencana Kuliah*); serta (5) **1 butir *Attention Check*** eksplisit. | Layar A1 selalu merender tepat 2 opsi biner (`N` vs. `Luar N`); responden yang memilih *"Tidak Berencana/Tidak Berminat Kuliah"* **tidak dihentikan**, melainkan tetap diarahkan ke Blok B; seluruh field Blok A wajib terisi sebelum masuk Blok B. |
| **FR-1.4** | **Blok B: Format Baku Sikap Kasual + Ketik Manual (D1–D8)** | Menyajikan 8 dimensi *Perceived Value* (D1 Biaya Moneter, D2 Biaya Peluang Waktu, D3 Kualitas Proses Belajar & Dosen, D4 Ekosistem Komunitas & Sosial, D5 Fasilitas Fisik & Aksesibilitas Daerah, D6 Prospek Karier/*Employability*, D7 Citra/Akreditasi/Layanan, D8 Pertanyaan Pamungkas *Unprompted Worth It*). Setiap butir D1–D7 wajib memiliki 3 tombol sikap kasual: `Ya, Worth It`, `Gak sih`, dan `Netral / Tergantung`, diikuti kotak teks wajib ketik manual. Butir D8 berfokus pada satu hal paling menentukan secara terbuka. | Tombol *Lanjut* terkunci jika tombol sikap belum dipilih (untuk D1–D7) atau panjang teks alasan kurang dari batas minimal **15 karakter** (anjuran tampilan: "Tulis alasanmu minimal 15–20 karakter / 1–3 kalimat"). Sistem menampilkan penghitung karakter *real-time*. |
| **FR-1.5** | **Pelacakan Telemetri Waktu & Sesi** | Sistem mencatat `started_at`, `submitted_at`, `duration_seconds` total maupun per blok, serta `user_agent` dan hash anonim IP untuk deteksi pengisian berulang yang tidak wajar tanpa menyimpan data pribadi sensitif di luar izin riset. | Setiap entri `survey_responses` memiliki nilai `duration_seconds` integer akurat dan status kelengkapan (`completed` vs `in_progress`). |
| **FR-1.6** | **Data Hygiene Screening Otomatis & Manual** | Mengadopsi kriteria eksklusi Gottfried (2024), sistem menandai (*flagging*) otomatis respons yang memenuhi salah satu kriteria: (a) `incomplete submission`, (b) `speeding` (durasi total $< 60$ detik untuk keseluruhan blok inti), (c) gagal pada butir *attention check*, (d) domisili di luar Kota Batu dan Blitar, atau (e) indikasi *gibberish*/karakter berulang/salin-tempel kalimat identik di mayoritas butir D1–D8. Peneliti dapat meninjau *flag* tersebut dan menetapkan status final (`valid` atau `excluded` beserta kode alasan eksklusi). | Dasbor admin menampilkan tab terpisah *Valid*, *Flagged*, dan *Excluded*; penghitungan kuota per daerah (target 100–150 per daerah) hanya menghitung status `valid`. |
| **FR-1.7** | **Pemantauan Kuota Wilayah Real-Time** | Dasbor admin menampilkan progres jumlah responden `valid` untuk **Kota Batu** dan **Kota/Kabupaten Blitar** (serta rincian per status responden dan segmen *non-consumer*) secara *real-time*. | Angka progres kuota di dasbor cocok 100% dengan kueri `COUNT(*)` pada tabel `survey_responses WHERE hygiene_status = 'valid'`. |

---

### 5.2 Modul 2: Pipeline AI & Audit Human-in-the-Loop (Fase 2)

| ID | Nama Kebutuhan | Deskripsi Operasional & Aturan Bisnis | Acceptance Criteria (Terukur) |
|---|---|---|---|
| **FR-2.1** | **Manajemen Codebook Hibrida (Deduktif-Induktif)** | Peneliti dapat membuat, menyunting, dan membekukan versi `codebook` (Braun & Clarke, 2022) yang berisi daftar kode deduktif awal (berakar dari dimensi *Perceived Value* D1–D8) serta daftar kode induktif temuan baru khas daerah. Setiap kode memiliki `code_id`, `label`, `definition`, `inclusion_criteria`, dan `example_quote` untuk diinjeksikan ke *system prompt* (Dunivin, 2025). | Perubahan definisi kode membentuk versi `codebook_version` baru sehingga riwayat eksperimen AI sebelumnya tetap terlacak dan dapat dibandingkan. |
| **FR-2.2** | **Eksekusi Ekstraksi LLM Per-Response / Chunk Kecil** | Python Worker memproses jawaban teks bersih per daerah dari PostgreSQL secara terfokus (**1 responden per panggilan atau *chunk* kecil dengan `respondent_id` eksplisit**, bukan *batch* besar) untuk mencegah *context dilution* dan *neutrality bias* (Voutsa et al., 2025). Parameter wajib: `temperature = 0` dan `response_format` JSON Schema strict. | Worker memproses seluruh korpus valid per daerah dengan log progres persentase; jika ada kegagalan satu baris akibat jaringan, *retry* dilakukan per baris tanpa mengulang seluruh korpus dari nol. |
| **FR-2.3** | **Skema Keluaran JSON Strict (CoT + Verbatim + ID)** | Setiap panggilan LLM wajib mengembalikan objek JSON tervalidasi yang berisi: `respondent_id`, `dimension_code`, `assigned_codes` (array kode dari *codebook* + usulan `emergent_theme` jika induktif), `sentiment_polarity` (`positive`, `negative`, `conditional_neutral`), `rationale` (penalaran *Chain-of-Thought* singkat mengapa kode ditetapkan), dan `verbatim_quotes` (array kutipan persis dari teks responden terkait). | 100% respons LLM yang disimpan ke database lolos validasi Pydantic/JSON Schema; respons yang gagal skema ditolak dan dicatat ke `ai_execution_logs`. |
| **FR-2.4** | **Provenance Check Otomatis (0% Strict Hallucination)** | Sebelum hasil koding AI disahkan, skrip Python melakukan pencocokan string otomatis (*exact substring match* dan *normalized whitespace/punctuation fuzzy match*) antara setiap `verbatim_quotes` keluaran LLM dengan teks jawaban asli milik `respondent_id` yang bersangkutan di tabel Fase 1. | Sistem menandai setiap kutipan yang tidak ditemukan pada teks asli sebagai `hallucination_flag = true`; ambang kelulusan korpus mewajibkan *strict hallucination rate* $= 0\%$. |
| **FR-2.5** | **Sampling Terstratifikasi & Antarmuka Blind Coding HITL** | Sistem secara otomatis mengambil sampel acak terstratifikasi sebesar **20% hingga 30%** dari korpus valid (terstratifikasi berdasarkan daerah **Kota Batu / Blitar** dan polaritas sikap Blok B). Antarmuka web menyajikan teks jawaban responden kepada peneliti **tanpa menampilkan label/rationale AI terlebih dahulu** (*blind coding*) agar peneliti dapat menetapkan kode dan polaritas secara independen. | Peneliti tidak dapat melihat label AI pada item sampel audit sebelum menekan tombol *Simpan Kode Manual*; komposisi sampel sesuai proporsi strata daerah dan polaritas. |
| **FR-2.6** | **Kalkulator Reliabilitas Antar-Pengode (ICR)** | Setelah *blind coding* selesai, modul Python menghitung secara otomatis tingkat kesepakatan antara manusia dan LLM menggunakan **Cohen's Kappa ($\kappa$)**, **Gwet's AC1** (pengaman prevalensi kode tidak seimbang sesuai Hill et al., 2026), dan **Krippendorff's Alpha ($\alpha$)** (Burgess et al., 2026), beserta matriks konfusi (*confusion matrix*) dan daftar item yang tidak sepakat untuk bahan revisi *codebook*. | Nilai $\kappa$, $AC1$, dan $\alpha$ tampil pada dasbor Audit HITL; sistem memblokir promosi hasil ke *Regional Market Insight Profile* jika $\kappa < 0,75$ (dan $AC1 < 0,80$ / $\alpha < 0,80$). |
| **FR-2.7** | **Generator Regional Market Insight Profile** | Setelah lolos audit HITL dan verifikasi kutipan 0% halusinasi, sistem mengagregasi keluaran Fase 2 per daerah menjadi 4 komponen baku: (1) Peringkat Dimensi Penentu *Worth It* Daerah (frekuensi % dan bobot kepentingan), (2) Peta Polaritas Sentimen per Faktor (`Ya`, `Gak sih`, `Netral`), (3) Daftar Kebutuhan & Harapan Spesifik Daerah, serta (4) Bank Bukti Verbatim Terverifikasi. | Profil *Market Insight* untuk Kota Batu dan Blitar tersedia sebagai artefak terkunci di database dan dapat diekspor ke Markdown/CSV/JSON serta langsung dimuat otomatis oleh Modul 3. |

---

### 5.3 Modul 3: Shared Baseline, Panel Strategis Dual-Mode & Komparasi (Fase 3)

| ID | Nama Kebutuhan | Deskripsi Operasional & Aturan Bisnis | Acceptance Criteria (Terukur) |
|---|---|---|---|
| **FR-3.1** | **Inisiasi Faktor Eksternal Otomatis (O/T)** | Sistem memuat secara otomatis ringkasan *Regional Market Insight Profile* per daerah dari Fase 2 dan membantu peneliti menyusun **6–8 faktor kunci eksternal** (Peluang/*Opportunities* dan Ancaman/*Threats*) sesuai kaidah *Actionable, Quantitative, Comparative, Divisional* (AQCD; David et al., 2023), lengkap dengan tautan bukti frekuensi dan kutipan Fase 2. | Setiap faktor eksternal (O/T) yang dikunci memiliki kode faktor (`E1..E8`), jenis (`Opportunity`/`Threat`), dan rujukan ID tema Fase 2. |
| **FR-3.2** | **Formulir Profil Kondisi Internal UBHINUS (8 Domain)** | Menyediakan formulir terstruktur bagi **3–4 pemangku kepentingan UBHINUS** (Wakil Rektor, Dekan/WD, Kaprodi, Pemasaran/PMB) untuk menginputkan kondisi aktual kampus pada **8 domain wajib**: (1) SDM & kualitas dosen, (2) kurikulum & akademik, (3) fasilitas & infrastruktur, (4) teknologi & sistem digital, (5) struktur keuangan & skema biaya/beasiswa, (6) program unggulan & ekosistem komunitas mahasiswa, (7) proses bisnis & layanan administrasi, serta (8) keterbatasan sumber daya saat ini. | Seluruh 8 domain tersimpan terstruktur di database per pengisi/sesi; peneliti dapat menyintesis dan mengunci **6–8 faktor internal kunci** (Kekuatan/*Strengths* dan Kelemahan/*Weaknesses*, `I1..I8`) dari data 8 domain tersebut. |
| **FR-3.3** | **Penguncian Shared Input Baseline & 4–5 Alternatif Strategi** | Sistem menyediakan matriks pencocokan (*Strategic Fit & Gap Analysis*) yang menampilkan faktor eksternal daerah dan faktor internal UBHINUS berdampingan. Peneliti bersama tim menginput dan **mengunci 4 hingga 5 Alternatif Strategi Tersegmentasi** (`S1..S5`) beserta definisi operasionalnya sebelum sesi penilaian *Primary* dan *Secondary* dibuka. | Setelah tombol *Lock Shared Baseline* ditekan, faktor O/T, faktor S/W, dan daftar 4–5 Alternatif Strategi berstatus `locked = true` (read-only) sehingga Mode *Primary* dan *Secondary* dijamin membaca input yang **100% identik**. |
| **FR-3.4** | **Mode Primary: QSPM Multi-Evaluator Dinamis** | Setiap anggota Tim Strategis UBHINUS login menggunakan akun masing-masing (sistem mendukung jumlah evaluator dinamis; pilot tesis 3–4 orang). Pada antarmuka QSPM, tiap evaluator menginputkan: (a) **Bobot ($W_i$)** untuk faktor eksternal (validasi real-time $\sum W_{eksternal} = 1,00$) dan faktor internal (validasi real-time $\sum W_{internal} = 1,00$), serta (b) **Attractiveness Score ($AS_{ij}$)** bernilai `1`, `2`, `3`, `4`, atau `-` (`0` / tidak relevan) untuk setiap alternatif $j$ terhadap faktor $i$. | Sistem menolak penyimpanan final jika $\sum W_{eksternal} \neq 1,00$ atau $\sum W_{internal} \neq 1,00$ (toleransi pembulatan maksimal `0.001` dengan normalisasi/peringatan jelas); skor mentah tiap evaluator tersimpan pada tabel `qspm_individual_scores` untuk jejak audit. |
| **FR-3.5** | **Kalkulasi Agregat Mean QSPM Deterministik** | Sistem menghitung nilai agregat panel secara deterministik di sisi server (Laravel/PHP atau Python): rata-rata (*mean*) bobot $\bar{W}_i$ dan rata-rata $\overline{AS}_{ij}$ lintas seluruh evaluator yang telah melakukan *submit*, lalu menghitung $TAS_{ij} = \bar{W}_i \times \overline{AS}_{ij}$ dan $STAS_j = \sum_{i=1}^{n} TAS_{ij}$, serta mengurutkan peringkat alternatif dari $STAS$ tertinggi hingga terendah. | Selisih antara kalkulasi sistem dan verifikasi hitung manual Excel/matematis $= 0$; halaman hasil menampilkan baik matriks konsensus agregat maupun rincian deviasi/skor per evaluator. |
| **FR-3.6** | **Mode Secondary: AI-Assisted ala JEV AI (Pemisahan Penalaran & Hitung)** | Worker Python membaca *Shared Input Baseline* yang identik dengan Mode *Primary* dan memanggil LLM (`temperature = 0`, JSON Schema strict) untuk mengevaluasi 4–5 alternatif strategi yang sama pada **4 dimensi rubrik terukur**: (1) Kesesuaian Pasar Daerah, (2) Kesiapan Kapabilitas Internal, (3) Kelayakan Sumber Daya/Biaya, dan (4) Dampak Daya Saing. **LLM dilarang menghitung total akhir**; LLM hanya menghasilkan skor kriteria `1–4` beserta bukti rujukan spesifik (`evidence_refs`) dan alasan (`rationale`) per sel dalam JSON. Mesin kode Python/Laravel yang mengeksekusi penjumlahan/agregasi bobot rubrik secara deterministik. | 100% angka total skor Mode *Secondary* dihasilkan oleh kode deterministik server, bukan teks generasi LLM; setiap skor `1–4` memiliki tautan eksplisit ke ID faktor O/T atau S/W dari *Shared Baseline*. |
| **FR-3.7** | **Validasi 4 Gerbang Admisi Saup et al. (2026)** | Sebelum hasil Mode *Secondary* ditampilkan pada panel komparasi, sistem menjalankan validasi otomatis dan ceklis tata kelola 4 gerbang admisi: (1) **Quality** (100% sel rubrik terisi skor valid 1–4 tanpa nilai null), (2) **Provenance** (setiap alasan merujuk ID faktor Fase 2 / Internal yang valid di baseline), (3) **Explainability** (narasi *Strategic Rationale* terstruktur A-B-C-D tersedia per alternatif), dan (4) **Accountability** (penanda status eksplisit bahwa hasil AI bersifat *Decision Support* dan keputusan akhir dipegang manajemen). | Keluaran Mode *Secondary* tidak dapat dipromosikan ke status `ready_for_review` jika salah satu dari 4 gerbang gagal validasi. |
| **FR-3.8** | **Format Output Seragam 8 Komponen** | Baik Mode *Primary* maupun Mode *Secondary* wajib dirender ke dalam struktur 8 komponen yang seragam: (1) *Market Insight*, (2) *Internal Condition*, (3) *Strategic Gap*, (4) *Strategic Alternatives*, (5) *Strategic Evaluation*, (6) *Recommended Strategy*, (7) *Strategic Rationale*, dan (8) *Management Decision*. | Kedua mode menampilkan seluruh 8 bagian secara utuh pada antarmuka web dan dapat diekspor menjadi laporan komparasi terstruktur (PDF/Markdown/HTML). |
| **FR-3.9** | **Dasbor Komparasi Head-to-Head & Management Review** | Menampilkan perbandingan berdampingan (*side-by-side*) peringkat strategi Mode *Primary* vs. Mode *Secondary* per daerah. Sistem menghitung otomatis **Korelasi Peringkat Spearman ($\rho$)** dan **Top-Choice Match** (`Match` / `Mismatch`), menyediakan kolom pencatatan **AI-Induced Deviation** (analisis peneliti atas perbedaan rasionalitas data AI vs. konteks lokal/sosiopolitik pimpinan), serta formulir **Management Decision** (status: *Disetujui*, *Revisi*, *Ditolak* + catatan pimpinan + kuesioner evaluasi persepsi kegunaan, *algorithmic trust*, dan keselarasan nilai skala 1–5 mengacu Heavin et al., 2026 & Liu & Chen, 2026). | Nilai Spearman $\rho$ dan *Top-Choice Match* terhitung otomatis dan akurat; Pimpinan/Reviewer dapat menyimpan status keputusan final dan skor evaluasi sistem (target rata-rata $\ge 4,00$). |

---

### 5.4 Modul 4: Konfigurasi AI Gateway Dinamis ala 9Router

Mengadopsi pola arsitektur `ai.rs` dari proyek referensi `RESMEET-STT`:

| ID | Nama Kebutuhan | Deskripsi Operasional & Aturan Bisnis | Acceptance Criteria (Terukur) |
|---|---|---|---|
| **FR-4.1** | **Tabel & CRUD Konfigurasi Dinamis `ai_gateways`** | Admin dapat menambah, mengedit, mengaktifkan, dan memilih *gateway* aktif pada tabel `ai_gateways` dengan kolom minimal: `id`, `name`, `provider_type` (`openai`, `anthropic`, `openrouter`, `9router`, `custom_openai_compatible`), `base_url`, `api_key_encrypted`, `model_id`, `timeout_seconds`, dan `is_active`. | `api_key` tersimpan terenkripsi (Laravel Crypt / AES-256) di database dan tidak pernah dikirim utuh (*masked*) ke *frontend* setelah disimpan. |
| **FR-4.2** | **Normalisasi URL Gateway (`normalize_gateway_url`)** | Worker Python mengimplementasikan fungsi `normalize_gateway_url(url)` yang mendeteksi apakah worker berjalan di dalam kontainer Docker (memeriksa `/etc/hosts` atau environment untuk `host.docker.internal`). Jika ya dan `base_url` mengandung `://127.0.0.1` atau `://localhost`, sistem otomatis menggantinya menjadi `://host.docker.internal` agar koneksi ke **9Router** lokal di *host* berjalan mulus. | Pengujian unit membuktikan URL `http://127.0.0.1:20128/v1` di lingkungan kontainer otomatis dinormalisasi menjadi `http://host.docker.internal:20128/v1`, sedangkan URL publik (`https://openrouter.ai/api/v1`) tidak berubah. |
| **FR-4.3** | **Standar Endpoint, Header 9Router, & Determinisme Riset** | Seluruh pemanggilan LLM menargetkan endpoint `/chat/completions` (ditambahkan otomatis jika belum ada di akhir `base_url`), menyertakan header wajib `X-9Router-Token-Saver: off` (agar instruksi *codebook* dan aturan kutipan verbatim tidak dipangkas oleh fitur penghemat token gateway), menyertakan `reasoning: {"enabled": false}` bila menggunakan OpenRouter untuk menjaga fidelitas tugas ekstraksi terstruktur, serta mengunci **`temperature = 0`** untuk determinisme riset. | Inspeksi log *request payload* menunjukkan `temperature: 0`, header `X-9Router-Token-Saver: off`, dan format JSON Schema strict aktif pada setiap eksekusi Fase 2 dan Fase 3. |
| **FR-4.4** | **Tombol Uji Koneksi (Test AI Connection)** | Pada halaman konfigurasi `ai_gateways`, tersedia tombol *Test Connection* yang memanggil *endpoint* uji cepat (mengirim *prompt* minimal *"Ping! Balas hanya dengan kata: OK"* dengan *timeout* 60 detik) dan menampilkan status keberhasilan, latensi (ms), serta pesan galat yang informatif jika gagal. | Tombol *Test Connection* mengembalikan status `OK` beserta latensi dalam waktu $\le 60$ detik untuk *gateway* yang aktif, atau pesan error HTTP/timeout yang jelas tanpa membuat aplikasi *crash*. |
| **FR-4.5** | **Audit Log Eksekusi AI (`ai_execution_logs`)** | Setiap panggilan API LLM (baik Fase 2 maupun Fase 3) mencatat log terstruktur: `gateway_id`, `model_id`, `task_type`, `reference_id`, `prompt_tokens`, `completion_tokens`, `latency_ms`, `status` (`success`/`error`), dan `error_message`. | 100% panggilan LLM tercatat di `ai_execution_logs` sehingga biaya token, latensi, dan reliabilitas model lintas penyedia (misal 9Router vs. OpenAI langsung) dapat diaudit di Bab IV/Lampiran tesis. |

---

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | Kode | Spesifikasi Kebutuhan Non-Fungsional | Target Terukur |
|---|---|---|---|
| **Usabilitas & Mobile-First** | **NFR-1** | Antarmuka survei Fase 1 harus ringan, responsif pada layar ponsel kelas menengah-bawah di Kota Batu dan Blitar, menggunakan bahasa Indonesia kasual yang mudah dipahami siswa SMA hingga orang tua. | Skor Google Lighthouse Mobile Performance & Accessibility $\ge 90$; ukuran *payload* halaman awal survei $\le 500$ KB; 0 *horizontal overflow* pada lebar 360px. |
| **Performa & Konkurensi** | **NFR-2** | Web survei harus mampu melayani lonjakan pengisian bersamaan saat penyebaran tautan di sekolah/komunitas daerah, sedangkan *worker* AI berjalan asinkron di latar belakang tanpa memblokir antarmuka web. | Mendukung minimal 50 pengguna konkuren pada Fase 1 dengan waktu respons halaman $< 500$ ms (p95); tugas LLM Fase 2/3 berjalan via *background job/worker* dengan pembaruan progres *real-time*. |
| **Determinisme & Reprodusibilitas** | **NFR-3** | Seluruh proses analitik yang memengaruhi angka penelitian (kalkulasi $TAS$, $STAS$, rubrik AI, Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha, Spearman $\rho$) wajib bersifat deterministik dan dapat direproduksi ulang dari data mentah yang sama. | `temperature = 0` untuk seluruh tugas koding/evaluasi AI; 100% kalkulasi matematis dijalankan oleh kode Python/PHP (bukan LLM); versi `codebook` dan `model_id` terekam di setiap hasil. |
| **Keamanan & Privasi Data** | **NFR-4** | Kredensial API Key pada `ai_gateways` wajib terenkripsi saat disimpan (*encryption at rest*). Data responden Fase 1 tidak meminta NIK/nama lengkap wajib, dilindungi *CSRF protection*, *rate limiting* (anti-*spam/bot*), dan akses berbasis peran (RBAC) ketat untuk Modul 2–4. | 0 paparan `api_key` mentah di *client-side* maupun log; seluruh rute admin/panel dilindungi autentikasi sesi Laravel dan *middleware* peran. |
| **Ketahanan & Toleransi Kegagalan** | **NFR-5** | Pemrosesan LLM pada 200–300 responden ($\times 8$ butir = 1.600–2.400 teks jawaban) harus tahan terhadap gangguan jaringan sementara atau *rate limit* penyedia AI. | Mekanisme *exponential backoff retry* (maksimal 3 kali per item) dan kemampuan *resume* dari item terakhir yang belum berstatus `completed` tanpa duplikasi data. |
| **Auditabilitas & Ketertelusuran** | **NFR-6** | Setiap kesimpulan di Fase 3 harus dapat ditelusuri balik hingga ke kutipan verbatim responden di Fase 1 (*end-to-end traceability*), termasuk skor individu sebelum dirata-ratakan pada QSPM. | 100% skor agregat QSPM tertelusur ke `qspm_individual_scores`; 100% temuan Fase 2 tertelusur ke `respondent_id` dan teks asli Fase 1. |

---

## 7. Matriks Kriteria Penerimaan & Validasi Terpadu

Matriks berikut menyelaraskan kriteria penerimaan teknis sistem web dengan **Matriks Pengujian & Kriteria Keberhasilan** pada Bab 7 `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md`:

| Lapisan / Modul | Aspek yang Diuji | Metode Evaluasi di Sistem | Kriteria Lulus (Acceptance Threshold) | Rujukan Ilmiah |
|---|---|---|---|---|
| **Modul 1 (Fase 1: Input Pasar)** | Kualitas korpus & bebas bias merek | *Data hygiene screening* otomatis/manual + cek kuota wilayah + audit teks antarmuka | Minimal **100–150 respons valid per daerah** (Kota Batu & Blitar); tingkat jawaban kosong/tak bermakna $< 10\%$; 0 penyebutan UBHINUS. | Dillman et al. (2014); Gottfried (2024); Paleardi & Novello (2025) |
| **Modul 2 (Fase 2: AI & HITL)** | Reliabilitas koding LLM vs. manusia & keaslian kutipan | *Blind coding* 20%–30% sampel terstratifikasi + *substring provenance check* | **Cohen's Kappa $\kappa \ge 0,75$** (atau **Gwet's AC1 $\ge 0,80$** / **Krippendorff's Alpha $\alpha \ge 0,80$**); *strict hallucination rate* kutipan $= 0\%$. | Braun & Clarke (2022); Dunivin (2025); Mehta et al. (2025); Hill et al. (2026); Burgess et al. (2026) |
| **Modul 3A (Fase 3: Primary QSPM)** | Akurasi matematis & integritas multi-evaluator | Validasi $\sum W = 1,00$, uji selisih hitung sistem vs. manual, cek log individu | Selisih kalkulasi $TAS$ dan $STAS$ sistem vs. hitung manual $= 0$; seluruh 3–4 anggota Tim Strategis UBHINUS tercatat *submit* via akun masing-masing. | David et al. (2023); Setiyawan et al. (2025) |
| **Modul 3B (Fase 3: Secondary AI)** | Determinisme skor & kepatuhan tata kelola AI | Audit 4 gerbang admisi (*Quality, Provenance, Explainability, Accountability*) | 100% sel rubrik terisi skor 1–4 beserta ID bukti baseline; 0 kalkulasi numerik dilakukan oleh LLM; 4 gerbang admisi berstatus `PASS`. | Saup et al. (2026); Schulte & Kanbach (2026) |
| **Modul 3C (Komparasi & Review)** | Keselarasan *Primary* vs. *Secondary* & penerimaan pimpinan | Kalkulasi Spearman $\rho$, *Top-Choice Match*, & kuesioner evaluasi pimpinan | Korelasi $\rho$ dan *Top-Choice Match* terhitung otomatis; titik *AI-Induced Deviation* terdokumentasi; skor kegunaan & kepercayaan pimpinan $\ge 4,00$ (skala 1–5). | Doshi et al. (2025); Kögel et al. (2026); Heavin et al. (2026); Liu & Chen (2026) |
| **Modul 4 (AI Gateway)** | Konektivitas & determinisme lintas penyedia | Uji *Test Connection* ke 9Router lokal & API cloud + inspeksi *payload log* | `normalize_gateway_url` berfungsi di Docker & lokal; header `X-9Router-Token-Saver: off` dan `temperature = 0` terverifikasi di 100% log. | Pola referensi `RESMEET-STT` (`ai.rs`) |

---

## 8. Pasal Penguncian Ruang Lingkup: Out of Scope (MVP Tesis)

Untuk menjaga fokus penyelesaian tesis dalam horizon **6 bulan** dan mencegah pembengkakan fitur (*scope creep*), item berikut **DILARANG KERAS** diimplementasikan ke dalam kode MVP sistem web:

1. **Integrasi Langsung ke SIAKAD, CRM, atau ERP Eksisting UBHINUS:** Data internal UBHINUS diinput secara terstruktur melalui Formulir 8 Domain di Modul 3, bukan melalui penarikan API otomatis dari sistem internal kampus.
2. **Eksekusi Kampanye Pemasaran Otomatis / Chatbot Publik:** Sistem berhenti pada rekomendasi strategi tersegmentasi dan keputusan manajemen (*Management Decision*); sistem tidak mengirim pesan WhatsApp/email massal ke calon mahasiswa dan tidak berfungsi sebagai *chatbot* layanan PMB.
3. **Pelatihan Ulang Model (*Fine-Tuning* LLM) atau Pembuatan Model NLP Lokal Sendiri:** Fase 2 dan Fase 3 memanfaatkan model *frontier* melalui AI Gateway dinamis (`ai_gateways`) dengan *prompt engineering* dan *codebook* terstruktur, bukan melatih bobot model dari awal.
4. **Pengumpulan Data Otomatis dari Media Sosial (*Social Media Scraping / Netnography*):** Suara pasar Fase 1 murni berasal dari web form survei terkurasi pada wilayah Kota Batu dan Blitar agar kontrol *data hygiene* dan demografi responden terjaga secara ilmiah.
5. **Mode Kolaborasi Real-Time ala Google Docs atau Chat Internal di Dalam Sistem:** Diskusi penyelarasan antar-anggota Tim Strategis UBHINUS dilakukan secara luring/daring di luar sistem, sementara sistem mencatat input 8 domain, penguncian alternatif, serta skor QSPM masing-masing evaluator secara asinkron/terjadwal.
6. **Multi-Tenancy Komersial (SaaS untuk Banyak Kampus/UMKM):** Arsitektur konseptual model memang generik, namun implementasi perangkat lunak MVP tesis hanya dikonfigurasi untuk 1 studi kasus mitra (UBHINUS) dan 2 wilayah uji (Kota Batu dan Blitar).
7. **Aplikasi Native Mobile (Android APK / iOS IPA):** Survei Fase 1 berjalan sebagai web responsif *mobile-first* di peramban ponsel guna menghindari friksi instalasi aplikasi bagi responden daerah.

---

## 9. Peta Jalan Implementasi & Sinkronisasi Horizon 6 Bulan

| Bulan | Fase Penelitian (Baseline v4.0) | Milestone Implementasi Sistem Web |
|---|---|---|
| **Bulan 1** | Finalisasi Proposal (Bab I–III), izin riset UBHINUS, penetapan Kota Batu & Blitar, *pilot test* Fase 1. | Setup repositori TALL Stack + PostgreSQL/Supabase; implementasi penuh **Modul 1 (Web Survei Fase 1)** dan **Modul 4 (AI Gateway dasar)**; uji coba *pilot* 10–15 responden di perangkat seluler. |
| **Bulan 2** | Pengumpulan data lapangan di Kota Batu & Blitar hingga kuota minimal terpenuhi + *data hygiene screening*. | Operasionalisasi Web Survei Fase 1 di lapangan; penyempurnaan fitur **FR-1.6 (Data Hygiene Screening)** dan **FR-1.7 (Monitoring Kuota)** hingga tercapai 100–150 respons valid per daerah. |
| **Bulan 3** | Pembangunan *codebook*, eksekusi penerjemahan AI Fase 2, audit HITL 20%–30%, dan finalisasi *Market Insight*. | Implementasi penuh **Modul 2 (Python Worker Fase 2, Provenance Check, Blind Coding HITL, & Kalkulator Kappa/AC1/Alpha)**; eksekusi analisis korpus Kota Batu dan Blitar hingga $\kappa \ge 0,75$ dan 0% halusinasi kutipan. |
| **Bulan 4** | Penginputan Kondisi Internal oleh 3–4 tim strategis UBHINUS, penguncian 4–5 alternatif, pembangunan Panel Strategis. | Implementasi penuh **Modul 3 (Shared Input Baseline, Formulir 8 Domain, Mode Primary QSPM Multi-Evaluator, Mode Secondary AI-Assisted, & 4 Gerbang Saup et al.)**; penguncian *Shared Baseline* di sistem. |
| **Bulan 5** | Eksekusi sesi *Primary* & *Secondary*, komparasi *head-to-head*, uji penerimaan pimpinan, penulisan Bab IV–V. | Eksekusi penilaian QSPM oleh 3–4 tim strategis dan *run* Mode *Secondary*; pengoperasian **Dasbor Komparasi Head-to-Head (Spearman $\rho$, Top-Choice Match, AI-Induced Deviation)** dan pengisian **Management Decision & Uji Penerimaan (1–5)**. |
| **Bulan 6** | Penyempurnaan akhir naskah tesis, demonstrasi sistem Panel Strategis, dan Sidang Tesis. | Pembekuan versi rilis MVP sistem, pencadangan basis data & log audit penelitian, serta penyiapan skenario demonstrasi langsung sistem untuk sidang tesis. |

---

## 10. Daftar Pustaka Rujukan Inti

Seluruh landasan metodologis dan kriteria validasi dalam PRD ini merujuk secara ketat pada korpus terkurasi `PEMETAAN-JURNAL-FINAL.md`:

1. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
2. Burgess, R., Waters, K., Spray, E., & Prieto-Rodriguez, E. (2026). Using large language models to complement humans for the coding of social media interactions between science teachers. *Discover Education*, 5, Article 81.
3. Clemons, R., & Jance, M. (2024). Defining quality in higher education and identifying opportunities for improvement. *SAGE Open*, July-September 2024, 1–11.
4. Csaszar, F. A., Ketkar, H., & Kim, H. (2024). Artificial intelligence and strategic decision-making: Evidence from entrepreneurs and investors. *Strategy Science*, 9(4), 322–345.
5. David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
6. Dillman, D. A., Smyth, J. D., & Christian, L. M. (2014). *Internet, phone, mail, and mixed-mode surveys: The tailored design method* (4th ed.). John Wiley & Sons.
7. Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583–610.
8. Dunivin, Z. O. (2025). Scaling hermeneutics: A guide to qualitative coding with LLMs for reflexive content analysis. *EPJ Data Science*, 14, 28.
9. Gottfried, J. (2024). *Practices in online survey data quality screening* (sebagaimana terkurasi pada korpus literatur Fase 1).
10. Heavin, C., Phillips-Wren, G., & Jefferson, T. (2026). An exploratory study of factors influencing the use of Generative AI for decision-making: A missing link. *Journal of Decision Systems*, 35(1), 2688525.
11. Hill, C., Dahil, A., Simpson, G., Hardisty, D., Keast, J., Pinn, C. K., & Dambha-Miller, H. (2026). Large language models for thematic analysis in healthcare research: A blinded mixed-methods comparison with human analysts. *PLOS Digital Health*, 5(4), e0001189.
12. Kögel, D., Meile, S., & Canos-Daros, L. (2026). Who's Steering Whom and in What Direction? An Experiment on AI Versus Top Management Decision-Making in Projects. *Project Management Journal*, 57(2), 205–221.
13. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1–42.
14. Mehta, S. D., Paul, S., Awiti, E., Young, S., Zulaika, G., Otieno, F. O., Phillips-Howard, P. A., Mason, L., & Bhaumik, R. (2025). Evaluation of large language models within GenAI in qualitative research. *Scientific Reports*, 15, 34993.
15. Paleardi, F., & Novello, M. (2025). From words to categories: Data quality and the methodological value of open-ended questions in classifying economic activities. *Quality & Quantity*.
16. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
17. Schulte, N., & Kanbach, D. K. (2026). Rethinking organizational decision-making: The emerging roles and tasks of generative artificial intelligence. *Management Review Quarterly*.
18. Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224–227.
19. Voutsa, M. C., Tsapatsoulis, N., & Djouvas, C. (2025). Biased by design? Evaluating bias and behavioral diversity in LLM annotation of real-world and synthetic hotel reviews. *AI*, 6(8), 178.
