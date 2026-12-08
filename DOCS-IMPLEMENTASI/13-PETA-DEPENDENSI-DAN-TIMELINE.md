# PETA DEPENDENSI DAN TIMELINE OPERASIONAL TESIS (HORIZON 6 BULAN)

**Judul Tesis:** Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS)  
**Peneliti:** Darwanza (Program Studi Magister Manajemen)  
**Dokumen Rujukan Utama:** `KONSEP-AWAL-TESIS-MAGISTER-MANAJEMEN.md`, `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md` (Versi 4.0), dan `PEMETAAN-JURNAL-FINAL.md` (50 Literatur Inti)  
**Horizon Pelaksanaan:** 6 Bulan (24 Minggu Operasional: Minggu 1 s.d. Minggu 24)  
**Target Lokasi & Objek Studi:** Kota Batu dan Kota/Kabupaten Blitar (Fase 1-2); Universitas Bhinneka Nusantara / UBHINUS (Fase 3)

---

## 1. Ringkasan Eksekutif Arsitektur Operasional

Dokumen ini menetapkan cetak biru operasional, prasyarat teknis, prasyarat administratif, peta ketergantungan antar-fase, jalur kritis (*Critical Path*), jadwal eksekusi mingguan selama 6 bulan (24 minggu), serta matriks manajemen risiko untuk mengimplementasikan penelitian tesis secara nyata. Seluruh rancangan pada dokumen ini mengikat keputusan desain terkunci pada tiga fase berurutan:

1. **Fase 1 (Penjaringan Suara Murni Pasar per Daerah):** Survei daring *mobile-first* (1 pertanyaan per layar dengan *progress bar*) pada dua wilayah kontras di Jawa Timur, yaitu **Kota Batu** dan **Kota/Kabupaten Blitar**, dengan target minimal **100-150 responden valid per daerah** (total 200-300 responden valid). Seluruh pertanyaan memakai konteks netral **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"** tanpa menyebut nama UBHINUS, memadukan Blok A (profil segmentasi daerah, skema pembiayaan termasuk opsi *Tidak Berencana/Tidak Berminat Kuliah*, preferensi jarak/mobilitas, dan 1 *attention check*) serta Blok B (D1-D8 berformat `[Ya / Gak sih / Netral] - [Alasan Utama yang Diketik Manual]` dengan tombol kasual `Ya, Worth It`, `Gak sih`, `Netral / Tergantung` dan isian wajib minimal 15-20 karakter / anjuran 1-3 kalimat).
2. **Fase 2 (Penerjemahan Makna "Worth It" Berbantuan AI):** Pemrosesan korpus teks bersih menggunakan *Python FastAPI/CLI Worker* melalui *AI Gateway* dinamis (pola `ai.rs` dan *9Router*) dengan pendekatan analisis tematik hibrida deduktif-induktif (Braun & Clarke, 2022), `temperature = 0`, pemrosesan *per-response* atau *chunk* kecil, penalaran *Chain-of-Thought* (`rationale`), serta kewajiban kutipan verbatim beserta `respondent_id`. Keluaran wajib lolos audit *Human-in-the-Loop* (HITL) melalui *blind coding* manual 20%-30% sampel terstratifikasi dengan ambang batas Cohen's Kappa $\ge 0,75$, Gwet's AC1 $\ge 0,80$, Krippendorff's Alpha $\ge 0,80$, dan *strict hallucination rate* kutipan $= 0\%$.
3. **Fase 3 (Panel Strategis Dual-Mode di UBHINUS):** Penguncian *Shared Input Baseline* pada basis data tunggal (6-8 faktor eksternal O/T otomatis dari Fase 2 + input kondisi internal 8 domain oleh 3-4 pimpinan UBHINUS menjadi 6-8 faktor internal S/W + 4-5 Alternatif Strategi Tersegmentasi), diikuti eksekusi paralel **Mode Primary** (QSPM multi-evaluator dinamis di web dengan rata-rata bobot $W$ dan $AS$ serta log skor individu) dan **Mode Secondary** (*AI-Assisted* ala JEV AI dengan pemisahan penalaran JSON LLM dan kalkulasi numerik deterministik di kode Python/Laravel serta 4 gerbang admisi Saup et al., 2026), lalu ditutup komparasi *head-to-head* (Spearman $\rho$, *Top-Choice Match*, dan analisis *AI-Induced Deviation*).

---

## 2. Inventaris Prasyarat Teknis & Kesiapan Infrastruktur

Implementasi sistem penelitian bertumpu pada arsitektur terpisah antara lapisan antarmuka web (**TALL Stack: Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js**), lapisan basis data relasional (**PostgreSQL / Supabase**), dan lapisan pemrosesan AI (**Python FastAPI/CLI Worker + AI Gateway Dinamis**).

### 2.1 Prasyarat Basis Data (PostgreSQL / Supabase)

Basis data terpusat berfungsi sebagai *single source of truth* lintas fase agar tidak terjadi pergeseran data antara Fase 1, Fase 2, dan kedua mode pada Fase 3.

| Komponen Tabel / Skema | Fungsi Operasional | Atribut Kunci & Aturan Integritas |
|---|---|---|
| `respondents` & `survey_responses` | Menyimpan data Blok A, jawaban sikap Blok B (D1-D8), teks alasan verbatim, *timestamp* mulai-selesai, *duration_seconds*, hasil *attention check*, dan status *hygiene*. | `respondent_id` (UUID/kode unik), `region` (`BATU` / `BLITAR`), `is_valid` (boolean), `hygiene_rejection_reason`. Wajib indeks pada `region` dan `is_valid`. |
| `ai_gateways` | Konfigurasi dinamis penyedia LLM (mengadopsi pola `RESMEET-STT/backend/src/ai.rs`). | `id`, `provider_name` (OpenAI, Anthropic, OpenRouter, 9Router), `base_url`, `api_key` (terenkripsi), `model_id`, `is_active`, `timeout_seconds`. |
| `codebook_versions` & `ai_coding_results` | Menyimpan versi *codebook* Fase 2, hasil koding LLM per `respondent_id` dan dimensi, `rationale` (CoT), serta kutipan verbatim. | Foreign key ke `respondent_id`, `codebook_version_id`, `raw_json_response`, `verbatim_quote`, `provenance_verified` (boolean). |
| `hitl_audit_samples` | Menyimpan sampel 20%-30% terstratifikasi untuk *blind coding* peneliti tanpa melihat label LLM terlebih dahulu. | `sample_id`, `respondent_id`, `human_code`, `llm_code`, `kappa_batch_id`, `adjudication_note`. |
| `regional_market_insights` | Ringkasan profil *Market Insight* Kota Batu dan Blitar (peringkat dimensi, polaritas sentimen, tema lokal, bank kutipan, dan 6-8 faktor O/T). | `region`, `factor_type` (`O` / `T`), `frequency_pct`, `supporting_quote_ids`. |
| `internal_profile_inputs` & `internal_factors` | Menyimpan isian 8 domain kondisi internal UBHINUS dari 3-4 pimpinan serta konsolidasi 6-8 faktor S/W terkunci. | `evaluator_id`, `domain_code` (`D1`-`D8`), `factor_type` (`S` / `W`), `is_locked` (boolean). |
| `strategic_alternatives` | Menyimpan 4-5 alternatif strategi tersegmentasi per daerah yang dikunci sebelum evaluasi Fase 3 dimulai. | `alt_id`, `region`, `title`, `description`, `target_segment`, `is_locked`. |
| `qspm_evaluations` | Menyimpan skor individu per evaluator (bobot $W_i$ dan $AS_{ij}$) beserta hasil agregasi *mean*, $TAS_{ij}$, dan $STAS_j$ Mode *Primary*. | `evaluator_id`, `factor_id`, `alt_id`, `weight_w`, `as_score`, `tas_score`. Constraint: $\sum W_{eksternal} = 1,00$ dan $\sum W_{internal} = 1,00$. |
| `ai_strategic_evaluations` | Menyimpan keluaran JSON Mode *Secondary* (skor 1-4 pada 4 dimensi rubrik + bukti) dan hasil hitung deterministik kode Python/Laravel. | `alt_id`, `rubric_dimension`, `ai_score`, `evidence_refs`, `deterministic_total_score`, `gate_status` (4 gerbang Saup et al., 2026). |

### 2.2 Prasyarat Aplikasi Web (TALL Stack: Laravel 11/12 + Livewire v3)

1. **Runtime & Paket Inti:** PHP $\ge 8.2$, Composer, Node.js $\ge 20$ LTS & NPM (untuk kompilasi aset Tailwind CSS dan Alpine.js melalui Vite), serta ekstensi PHP `pdo_pgsql` untuk koneksi ke PostgreSQL/Supabase.
2. **Modul Web Form Fase 1 (*Mobile-First*):**
   - Antarmuka 1 pertanyaan per layar dengan *progress bar* persentase dinamis dan navigasi *Next/Previous* tanpa memuat ulang halaman (Livewire v3 + Alpine.js).
   - Validasi *client-side* dan *server-side*: tombol sikap wajib dipilih, isian teks alasan minimal 15-20 karakter (dengan teks panduan anjuran 1-3 kalimat), pencatatan waktu pengisian per layar dan total durasi (untuk mendeteksi *speeding* $< 60$ detik), serta pencegahan pengiriman ganda (*rate limiting* dan token sesi).
   - Pengawasan ketat bebas bias merek: teks UI, judul halaman, domain/URL, dan *footer* dilarang menampilkan nama atau logo UBHINUS.
3. **Modul Web Panel Strategis Fase 3:**
   - Sistem autentikasi multi-pengguna berbasis peran (*role-based access control*): akun Peneliti/Admin, dan 3-4 akun Tim Strategis UBHINUS (Wakil Rektor, Dekan/Wakil Dekan, Kaprodi, Pemasaran/PMB). Arsitektur mendukung penambahan atau pengurangan evaluator secara dinamis tanpa mengubah struktur tabel.
   - Antarmuka *Formulir Profil Kondisi Internal* (8 domain), antarmuka penguncian *Shared Input Baseline*, antarmuka kalkulator QSPM per evaluator dengan validasi otomatis jumlah bobot ($\sum W = 1,00$), antarmuka pemicu & penampil Mode *Secondary*, serta tampilan komparasi *side-by-side* 8 komponen seragam.

### 2.3 Prasyarat AI Gateway & Python Worker (Pola `ai.rs` dan 9Router)

Mengadopsi pola arsitektur dari `E:\WORKSPACE\PROJECT\RESMEET-STT\backend\src\ai.rs`, komunikasi dengan LLM tidak di-*hardcode* ke satu vendor, melainkan melalui lapisan *AI Gateway* dinamis:

1. **Lingkungan Python Worker:** Python $\ge 3.11$ dengan pustaka `fastapi`, `uvicorn`, `httpx` (async HTTP client), `pydantic` (validasi JSON Schema *strict*), `psycopg` / `sqlalchemy` (koneksi PostgreSQL), `scikit-learn` / `krippendorff` / `statsmodels` (perhitungan Cohen's Kappa, Gwet's AC1, Krippendorff's Alpha, dan korelasi Spearman $\rho$), serta `rapidfuzz` (audit *provenance* dan verifikasi kutipan verbatim).
2. **Dukungan Gateway Lokal (9Router) & Cloud API:**
   - Instalasi dan konfigurasi **9Router** (`https://github.com/decolua/9router.git`) secara lokal/kontainer untuk merutekan permintaan secara fleksibel ke penyedia model *frontier* (OpenAI, Anthropic, Google Gemini, maupun OpenRouter) tanpa mengubah kode worker.
   - Fungsi `normalize_gateway_url` pada worker Python wajib mendeteksi keberadaan konteks Docker (`/etc/hosts` mengandung `host.docker.internal`) sehingga URL lokal `http://127.0.0.1:<port>` atau `http://localhost:<port>` otomatis dinormalisasi menjadi `http://host.docker.internal:<port>`.
   - Seluruh pemanggilan mengarah ke endpoint standar `/chat/completions` dengan menyertakan header wajib `X-9Router-Token-Saver: off` (agar instruksi *codebook*, *rationale* Chain-of-Thought, dan aturan kutipan verbatim tidak dipotong oleh fitur penghemat token).
   - Parameter determinisme riset terkunci: `temperature = 0` pada seluruh pemanggilan Fase 2 dan Fase 3 (De Paoli, 2024; Dunivin, 2025; Doshi et al., 2025), disertai validasi *JSON Schema strict* dan penanganan batas panjang keluaran (`finish_reason == "length"` memicu *error/retry*, bukan memotong data secara diam-diam).

### 2.4 Prasyarat Hosting, Domain, & Keamanan Operasional

1. **Hosting Web Survei (Fase 1):** VPS atau PaaS dengan dukungan HTTPS/SSL valid dan domain/subdomain netral (misalnya `survei-pendidikan.id` atau domain riset akademik netral yang tidak mengandung kata "ubhinus" atau "bhinneka"). Sertifikat SSL wajib aktif agar responden mobile di Kota Batu dan Blitar tidak menemui peringatan keamanan browser.
2. **Lingkungan Eksekusi Worker AI (Fase 2-3):** Dapat berjalan di mesin lokal peneliti (terhubung ke 9Router lokal dan database Supabase/PostgreSQL via koneksi terenkripsi) atau di VPS yang sama via Docker Compose.
3. **Pencadangan (*Backup*):** *Automated daily snapshot* PostgreSQL/Supabase serta ekspor berkala korpus teks mentah ke repositori arsip terenkripsi.

### 2.5 Ceklis Kesiapan Teknis (*Pre-Flight Technical Readiness*)

| Kode | Prasyarat Teknis | Kriteria Lulus (*Acceptance Criteria*) | Target Selesai |
|---|---|---|---|
| `TECH-01` | Provisioning PostgreSQL / Supabase | Seluruh tabel Fase 1-3 termigrasi, *constraint* $\sum W$ & FK aktif, backup otomatis teruji. | Minggu 2 |
| `TECH-02` | Setup 9Router & `ai_gateways` | `test_ai_connection` mengembalikan respons `"OK"` pada `temperature=0`, `X-9Router-Token-Saver: off`, dan `normalize_gateway_url` teruji. | Minggu 2 |
| `TECH-03` | Web Form Fase 1 *Live* (HTTPS) | Domain netral aktif, 1 pertanyaan/layar mulus di layar HP (360px), validasi 15-20 karakter, *speeding timer*, dan *attention check* berfungsi. | Minggu 3 |
| `TECH-04` | Python Worker Fase 2 & Modul Audit HITL | Skrip pemrosesan *per-response*, validator JSON Schema, *exact/fuzzy verbatim matcher*, dan kalkulator Kappa/AC1/Alpha teruji pada data *dummy*. | Minggu 7 |
| `TECH-05` | Web Panel Strategis *Dual-Mode* Fase 3 | Login multi-evaluator (3-4 pimpinan), form 8 domain internal, kalkulator QSPM ($\sum W=1,00$), worker Mode *Secondary*, dan komparasi *side-by-side* lolos UAT. | Minggu 15 |

---

## 3. Inventaris Prasyarat Administratif, Etik, & Perizinan Lapangan

Keberhasilan riset bergantung pada kelancaran akses ke responden daerah (Fase 1) dan komitmen partisipasi aktif jajaran pimpinan UBHINUS (Fase 3).

### 3.1 Prasyarat Administratif & Kelembagaan UBHINUS

1. **Surat Pengantar Resmi Pascasarjana:** Pengajuan surat izin penelitian resmi dari Ketua Program Studi Magister Manajemen setelah seminar/persetujuan proposal (Bab I-III).
2. **Surat Izin & Kesepakatan Mitra UBHINUS:** Persetujuan tertulis dari Rektorat / Lembaga Penelitian dan Pengabdian kepada Masyarakat (LPPM) UBHINUS yang mencakup izin akses data profil internal institusi (8 domain kondisi internal) dan izin pelibatan pemangku kepentingan dalam Panel Strategis.
3. **Penunjukan & Komitmen Tim Strategis UBHINUS (3-4 Orang):** Konfirmasi jadwal dan kesiapan akun dari 4 unsur kunci:
   - Unsur Pimpinan Eksekutif: **Wakil Rektor** (bidang akademik/kemahasiswaan/pemasaran).
   - Unsur Pengelola Fakultas: **Dekan atau Wakil Dekan**.
   - Unsur Operasional Akademik: **Ketua Program Studi (Kaprodi)**.
   - Unsur Akuisisi Pasar: **Kepala/Staf Bagian Pemasaran & Penerimaan Mahasiswa Baru (PMB)**.
   *(Catatan: Diperlukan dua blok waktu utama bagi tim ini, yaitu sesi input kondisi internal & penguncian alternatif pada Bulan 4, serta sesi penilaian QSPM & evaluasi penerimaan pada Bulan 5).*

### 3.2 Prasyarat Perizinan & Akses Komunitas Daerah (Kota Batu & Blitar)

1. **Surat Keterangan Penelitian Daerah (Opsional/Kontekstual):** Penyiapan surat keterangan riset mahasiswa S2 apabila penyebaran survei menyasar lingkungan sekolah menengah (SMA/SMK/MA) atau lembaga resmi daerah melalui cabang dinas pendidikan atau kepala sekolah setempat.
2. **Pemetaan Jalur Distribusi Multi-Segmen per Daerah:** Agar sampel 100-150 responden valid per daerah tidak bias ke satu kelompok saja, peneliti menyiapkan jalur distribusi untuk 5 sub-segmen di Kota Batu dan Kota/Kabupaten Blitar:
   - Calon mahasiswa (siswa SMA/SMK/MA kelas XII dan *gap year*) melalui guru BK, OSIS, atau komunitas belajar/karang taruna lokal.
   - Mahasiswa aktif PTS/PTN asal Kota Batu atau Blitar melalui organisasi mahasiswa daerah (organda).
   - Alumni muda dan pekerja setempat (termasuk segmen yang memilih *Tidak Berencana/Tidak Berminat Kuliah*) melalui komunitas hobi, UMKM lokal, dan jejaring warga/RT/RW digital.
   - Orang tua/wali calon mahasiswa melalui grup paguyuban wali murid atau komunitas warga.
3. **Protokol Etik Digital (*Informed Consent*) & Anonimitas:** Layar pertama Web Form Fase 1 wajib memuat pernyataan persetujuan partisipasi sukarela, jaminan kerahasiaan identitas (tanpa meminta NIK/nama lengkap wajib; cukup inisial/kode responden), dan penjelasan tujuan akademik penelitian tanpa menyebut afiliasi merek PTS tertentu.
4. **Kebijakan Insentif Anti-Bias:** Jika menggunakan undian *e-wallet*/pulsa apresiasi partisipasi, mekanisme verifikasi kontak dipisahkan dari tabel jawaban utama agar anonimitas terjaga dan insentif hanya diberikan kepada respons yang lolos *Data Hygiene Screening* (Gottfried, 2024).

### 3.3 Matriks Prasyarat Administratif & Target Penyelesaian

| Kode | Dokumen / Izin / Koordinasi | Pihak Terkait | Target Selesai |
|---|---|---|---|
| `ADM-01` | Persetujuan Proposal Tesis (Bab I-III) | Dosen Pembimbing & Prodi MM | Minggu 2 |
| `ADM-02` | Surat Izin Penelitian Akademik ke UBHINUS | Prodi MM -> Rektorat/LPPM UBHINUS | Minggu 3 |
| `ADM-03` | Surat Komitmen Partisipasi 3-4 Tim Strategis UBHINUS | Wakil Rektor, Dekan/WD, Kaprodi, PMB | Minggu 4 |
| `ADM-04` | Pemetaan & Izin Akses Komunitas/Sekolah Kota Batu | Mitra lokal, Guru BK/Organda/Komunitas Batu | Minggu 4 |
| `ADM-05` | Pemetaan & Izin Akses Komunitas/Sekolah Blitar | Mitra lokal, Guru BK/Organda/Komunitas Blitar | Minggu 4 |

---

## 4. Peta Ketergantungan Antar-Fase & Jalur Kritis (*Critical Path*)

### 4.1 Diagram Alur Ketergantungan & Gerbang Mutu (*End-to-End Dependency Graph*)

Diagram berikut memetakan ketergantungan sekuensial (*hard dependency*), pekerjaan paralel (*soft dependency*), serta empat gerbang mutu (*quality gate*) yang tidak boleh dilangkahi.

```mermaid
flowchart TD
    subgraph P1 ["BULAN 1: PERSIAPAN & INISIALISASI"]
        W1["W1.1 Finalisasi Proposal & Codebook Awal"]
        W2["W1.2 Izin UBHINUS & Akses Komunitas Batu-Blitar"]
        W3["W1.3 Setup DB Supabase/PostgreSQL & 9Router"]
        W4["W1.4 Build & Pilot Test Web Form Fase 1"]
        W1 --> W2
        W1 --> W4
        W3 --> W4
    end

    subgraph P2 ["BULAN 2: FASE 1 LAPANGAN & PARALEL BUILD"]
        W5["W2.1 Pengumpulan Data Kota Batu (Min 100-150 Valid)"]
        W6["W2.2 Pengumpulan Data Blitar (Min 100-150 Valid)"]
        W7["W2.3 Build Python Worker Fase 2 & Audit Tools"]
        W8["W2.4 Build Web Panel Strategis Fase 3 (TALL Stack)"]
        G1{"GATE 1: Data Hygiene Screening (Lolos >= 100/daerah, < 10% Noise)"}
        W4 --> W5
        W4 --> W6
        W3 --> W7
        W3 --> W8
        W5 --> G1
        W6 --> G1
    end

    subgraph P3 ["BULAN 3: FASE 2 PENERJEMAHAN AI & AUDIT HITL"]
        W9["W3.1 Finalisasi Codebook Hibrida (Deduktif-Induktif)"]
        W10["W3.2 Eksekusi LLM Worker (Temp=0, CoT, JSON Strict)"]
        W11["W3.3 Blind Coding Manual 20-30% Sampel Terstratifikasi"]
        G2{"GATE 2: Kappa >= 0,75 / AC1 >= 0,80 / Alpha >= 0,80 & Hallucination = 0%"}
        W12["W3.4 Finalisasi Regional Market Insight Profile (Batu & Blitar)"]
        G1 --> W9
        W7 --> W10
        W9 --> W10
        W10 --> W11
        W11 --> G2
        G2 -->|"Gagal: Revisi Prompt/Codebook"| W9
        G2 -->|"Lolos"| W12
    end

    subgraph P4 ["BULAN 4: FASE 3 SHARED BASELINE & INTEGRASI PANEL"]
        W13["W4.1 Sesi Input 8 Domain Internal oleh 3-4 Pimpinan UBHINUS"]
        W14["W4.2 Strategic Fit & Perumusan 4-5 Alternatif Strategi"]
        G3{"GATE 3: Shared Input Baseline Lock (Faktor O/T & S/W + Alternatif Terkunci)"}
        W15["W4.3 UAT Modul Panel Strategis Dual-Mode"]
        W12 --> W14
        W8 --> W13
        W2 --> W13
        W13 --> W14
        W14 --> G3
        W8 --> W15
        G3 --> W15
    end

    subgraph P5 ["BULAN 5: EKSEKUSI PANEL DUAL-MODE, KOMPARASI & BAB IV-V"]
        W16["W5.1 Mode Primary: Penilaian QSPM Multi-Evaluator (3-4 Pimpinan)"]
        W17["W5.2 Mode Secondary: Eksekusi AI-Assisted (4 Gerbang Saup et al.)"]
        G4{"GATE 4: Selisih Hitung QSPM = 0 & Lolos 4 Gerbang Saup et al. (2026)"}
        W18["W5.3 Komparasi Head-to-Head (Spearman Rho, Top-Choice, AI-Deviation)"]
        W19["W5.4 Uji Penerimaan & Algorithmic Trust Pimpinan UBHINUS"]
        W20["W5.5 Penulisan Draf Lengkap Bab IV & Bab V"]
        W15 --> W16
        W15 --> W17
        W16 --> G4
        W17 --> G4
        G4 --> W18
        W18 --> W19
        W19 --> W20
    end

    subgraph P6 ["BULAN 6: FINALISASI & SIDANG TESIS"]
        W21["W6.1 Revisi Naskah Utuh & Verifikasi 50 Sitasi"]
        W22["W6.2 Rehearsal Demo Sistem & Sidang Tesis MM"]
        W23["W6.3 Serah Terima Rekomendasi Strategis ke UBHINUS"]
        W20 --> W21 --> W22 --> W23
    end
```

### 4.2 Analisis Jalur Kritis (*Critical Path Method* / CPM)

Berdasarkan struktur ketergantungan di atas, **Jalur Kritis** adalah rantai aktivitas berurutan dengan total waktu paling panjang yang memiliki *slack/float* $= 0$ hari. Setiap keterlambatan pada jalur ini akan langsung menggeser jadwal Sidang Tesis di Minggu 24:

`W1.1 (Proposal)` $\rightarrow$ `W1.4 (Build & Pilot Web Form Fase 1)` $\rightarrow$ `W2.1/W2.2 (Pengumpulan Data Batu & Blitar)` $\rightarrow$ `GATE 1 (Data Hygiene)` $\rightarrow$ `W3.1-W3.4 (Koding LLM, Audit HITL 20-30%, Market Insight)` $\rightarrow$ `W4.1-W4.2 (Input Internal UBHINUS & Strategic Fit)` $\rightarrow$ `GATE 3 (Lock Baseline)` $\rightarrow$ `W5.1-W5.2 (Eksekusi Panel Dual-Mode)` $\rightarrow$ `W5.3-W5.5 (Komparasi, Uji Trust, & Bab IV-V)` $\rightarrow$ `W6.1-W6.2 (Revisi & Sidang)`.

Sementara itu, aktivitas berikut memiliki **Float/Slack** karena dikerjakan paralel saat lapangan Fase 1 berjalan di Bulan 2:
- `W2.3 (Build Python Worker Fase 2)`: berjalan paralel di Minggu 5-7 (memiliki *slack* 1 minggu sebelum korpus Fase 1 ditutup di Minggu 8).
- `W2.4 (Build Web Panel Strategis Fase 3)`: berjalan paralel di Minggu 5-14 (dapat diselesaikan bertahap selama Bulan 2 dan Bulan 3 sebelum sesi input internal UBHINUS di Minggu 13-14).

### 4.3 Peta Durasi & *Slack* Paket Kerja Utama

```mermaid
flowchart LR
    CP1["M1-M3: Proposal & Web Form Fase 1 (Kritis, Slack=0)"] --> CP2["M5-M8: Survei Lapangan Batu & Blitar (Kritis, Slack=0)"]
    CP2 --> CP3["M9-M12: Pipeline LLM & Audit HITL Fase 2 (Kritis, Slack=0)"]
    CP3 --> CP4["M13-M16: Input Internal & Lock Baseline (Kritis, Slack=0)"]
    CP4 --> CP5["M17-M20: Panel Dual-Mode, Komparasi & Bab IV-V (Kritis, Slack=0)"]
    CP5 --> CP6["M21-M24: Revisi Akhir & Sidang Tesis (Kritis, Slack=0)"]

    NP1["M5-M7: Build Python Worker Fase 2 (Paralel, Slack=1 Mgg)"] -.-> CP3
    NP2["M5-M14: Build Web Panel Strategis Fase 3 (Paralel, Slack=2 Mgg)"] -.-> CP4
```

---

## 5. Peta Jadwal Eksekusi Rinci Mingguan (Bulan 1 s.d. Bulan 6)

Jadwal disusun dalam unit mingguan (`M1` hingga `M24`) yang memadukan pekerjaan akademik, rekayasa perangkat lunak, koordinasi kelembagaan, dan validasi metodologis.

### 5.1 Bulan 1 (Minggu 1 – Minggu 4): Persiapan, Perizinan, & Infrastruktur Survei

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M1** | `W1.1` | Finalisasi naskah Proposal Tesis (Bab I-III) selaras dengan Baseline v4.0; penyusunan draf final instrumen kuesioner Blok A & Blok B (D1-D8) dalam bahasa Indonesia kasual-netral; penyusunan kerangka awal *codebook* deduktif dari 8 dimensi *Perceived Value* (Zeithaml et al., 2006; Chong et al., 2024; Iskandar et al., 2024). | Draf final Bab I-III; draf instrumen Blok A & B; *Codebook* v0.1. |
| **M2** | `W1.2a` & `W1.3` | Pengajuan persetujuan proposal ke pembimbing; provisioning PostgreSQL/Supabase dan migrasi skema awal (`respondents`, `survey_responses`, `ai_gateways`); instalasi lokal **9Router** dan pengujian koneksi ke model *frontier* (`temperature=0`, `X-9Router-Token-Saver: off`, `normalize_gateway_url`). | Persetujuan proposal; DB aktif; Gateway AI teruji (`TECH-01`, `TECH-02`). |
| **M3** | `W1.2b` & `W1.4a` | Pengurusan surat izin riset resmi Prodi MM ke Rektorat/LPPM UBHINUS; pengembangan penuh Web Form Fase 1 berbasis TALL Stack (*mobile-first*, 1 pertanyaan/layar, *progress bar*, tombol sikap kasual, validasi minimal 15-20 karakter, *speeding timer*, dan 1 *attention check*) pada domain/URL netral ber-SSL. | Surat izin terbit (`ADM-02`); Web Form Fase 1 staging siap uji. |
| **M4** | `W1.2c` & `W1.4b` | Konfirmasi komitmen jadwal 3-4 pimpinan UBHINUS; pemetaan akses komunitas/sekolah/organda di **Kota Batu** dan **Kota/Kabupaten Blitar**; pelaksanaan *pilot test* Web Form Fase 1 kepada 10-15 penguji coba (cek UI HP, kejelasan bahasa, dan pencatatan waktu/durasi), lalu *freeze* instrumen. | Komitmen tim UBHINUS (`ADM-03`); jalur distribusi Batu-Blitar (`ADM-04`, `ADM-05`); Web Form Fase 1 *live* (`TECH-03`). |

### 5.2 Bulan 2 (Minggu 5 – Minggu 8): Eksekusi Lapangan Fase 1 & Pembangunan Paralel

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M5** | `W2.1a`, `W2.2a`, `W2.3a` | Peluncuran gelombang 1 survei Fase 1 di **Kota Batu** dan **Blitar** (target awal 35-40 responden/daerah); pemantauan harian rasio *completion* & deteksi awal *speeding*; **paralel:** mulai pengembangan *Python FastAPI/CLI Worker* untuk pipeline Fase 2. | ~80 respons awal masuk; kerangka repositori Python Worker Fase 2. |
| **M6** | `W2.1b`, `W2.2b`, `W2.3b` | Peluncuran gelombang 2 penyebaran survei dengan penyeimbangan kuota sub-segmen (memastikan segmen orang tua, pekerja/*non-consumer*, mahasiswa aktif, dan siswa SMA/SMK terwakili di Batu maupun Blitar); **paralel:** implementasi JSON Schema *strict*, *CoT rationale*, dan *exact/fuzzy verbatim matcher* di Python Worker. | ~150-180 respons kumulatif; Python Worker Fase 2 teruji dengan data *dummy* (`TECH-04`). |
| **M7** | `W2.1c`, `W2.2c`, `W2.4a` | Akselerasi penutupan celah kuota daerah yang masih tertinggal (aktivasi mitra komunitas/guru BK/organda); menjalankan *interim data hygiene check* agar tahu jumlah bersih aktual; **paralel:** mulai membangun *scaffolding* Web Panel Strategis Fase 3 (auth multi-evaluator & form 8 domain internal). | Minimum 90-100 respons valid tercapai per daerah; modul auth & form internal Fase 3 selesai. |
| **M8** | `W2.1d`, `W2.2d`, `G1` | Penutupan pengumpulan data Fase 1 setelah masing-masing daerah mencapai **100-150 responden valid** (total 200-300 valid); eksekusi penuh **Data Hygiene Screening** (eksklusi *incomplete*, *speeding* $< 60$ detik, *gibberish/copy-paste*, gagal *attention check*, dan luar wilayah sasaran); **paralel:** lanjut membangun kalkulator QSPM Web Panel Strategis. | **GATE 1 LULUS:** Korpus teks bersih terkunci per daerah (Batu & Blitar) siap masuk Fase 2. |

### 5.3 Bulan 3 (Minggu 9 – Minggu 12): Penerjemahan AI Fase 2 & Validasi HITL

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M9** | `W3.1` | Familiarisasi peneliti terhadap korpus bersih Kota Batu dan Blitar (fase 1 Braun & Clarke, 2022); penyempurnaan *codebook* hibrida deduktif-induktif (menambah definisi operasional tema lokal baru yang muncul di korpus); penarikan **sampel acak terstratifikasi 20%-30%** (berdasarkan daerah dan polaritas sikap) untuk audit HITL. | *Codebook* v1.0; daftar `respondent_id` sampel audit 20%-30% (terpisah dari prompt LLM). |
| **M10** | `W3.2` & `W3.3a` | Eksekusi *dry-run* dan *full-run* Python Worker Fase 2 pada korpus Batu dan Blitar (`temperature = 0`, pemrosesan *per-response* atau *chunk* kecil ber-ID eksplisit, `X-9Router-Token-Saver: off`); secara **terbutakan (*blind coding*)**, peneliti mengodekan manual sampel 20%-30% tanpa melihat output LLM (Hill et al., 2026; Dunivin, 2025). | Output JSON koding LLM seluruh korpus; hasil *blind coding* manual peneliti. |
| **M11** | `W3.3b` & `G2` | Perhitungan reliabilitas antar-pengode (**Cohen's Kappa**, **Gwet's AC1**, dan **Krippendorff's Alpha**) serta eksekusi *script provenance check* terhadap kutipan verbatim. Jika $\kappa < 0,75$ atau AC1 $< 0,80$ atau Alpha $< 0,80$ atau *hallucination rate* $> 0\%$, dilakukan adjudikasi, revisi definisi *codebook/prompt*, dan *re-run* worker hingga seluruh ambang batas terpenuhi. | **GATE 2 LULUS:** $\kappa \ge 0,75$, AC1 $\ge 0,80$, Alpha $\ge 0,80$, dan *strict hallucination rate* $= 0\%$. |
| **M12** | `W3.4` & `W2.4b` | Agregasi kuantitatif dan kualitatif menjadi **Regional Market Insight Profile** untuk Kota Batu dan Kota/Kabupaten Blitar (peringkat dimensi *worth it*, peta polaritas sentimen, tema kebutuhan spesifik daerah, bank bukti verbatim, serta 6-8 faktor eksternal O/T otomatis masuk ke tabel `regional_market_insights`); **paralel:** penyelesaian integrasi Mode *Secondary* pada Web Panel Strategis. | Profil *Market Insight* Batu & Blitar final; 6-8 faktor O/T per daerah siap di DB. |

### 5.4 Bulan 4 (Minggu 13 – Minggu 16): Penguncian *Shared Input Baseline* & UAT Panel Strategis

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M13** | `W4.1` | Pelaksanaan sesi penginputan **Profil Kondisi Internal UBHINUS (8 Domain)** oleh 3-4 pemangku kepentingan kunci UBHINUS (Wakil Rektor, Dekan/WD, Kaprodi, Pemasaran/PMB) langsung ke dalam Modul Formulir Web Panel Strategis (mandiri atau wawancara terbimbing sambil entri langsung ke sistem). | Data mentah 8 domain internal UBHINUS tersimpan rapi di basis data sistem. |
| **M14** | `W4.2a` | Konsolidasi dan sintesis data 8 domain internal menjadi **6-8 faktor kekuatan (Strengths) dan kelemahan (Weaknesses)** aktual UBHINUS; peninjauan silang (*member check*) bersama perwakilan tim UBHINUS agar 100% akurat mencerminkan kondisi riil kampus. | Daftar 6-8 faktor internal (S/W) terverifikasi. |
| **M15** | `W4.2b`, `G3`, `W4.3a` | Pelaksanaan *Strategic Fit Analysis* (mempertemukan O/T daerah dari Fase 2 dengan S/W UBHINUS) untuk merumuskan **4-5 Alternatif Strategi Tersegmentasi** per daerah; penguncian *Shared Input Baseline* di basis data; **UAT internal** seluruh alur Web Panel Strategis *Dual-Mode* (kalkulator QSPM multi-evaluator dan endpoint Mode *Secondary*). | **GATE 3 LULUS:** *Shared Input Baseline* terkunci (`is_locked = true`); Web Panel Strategis lolos UAT (`TECH-05`). |
| **M16** | `W4.3b` | *Final dry-run* dan simulasi perhitungan QSPM (memastikan selisih hitung sistem vs Excel manual $= 0$) serta pengujian 4 gerbang admisi Mode *Secondary* (Saup et al., 2026) menggunakan data simulasi sebelum sesi resmi bersama pimpinan UBHINUS; penjadwalan pasti sesi Panel Strategis Bulan 5. | Sistem Panel Strategis *Dual-Mode* *production-ready*; jadwal sesi pimpinan terkunci. |

### 5.5 Bulan 5 (Minggu 17 – Minggu 20): Eksekusi Panel *Dual-Mode*, Komparasi, & Penulisan Bab IV-V

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M17** | `W5.1` & `W5.2` | Eksekusi **Mode Primary (QSPM):** 3-4 tim strategis UBHINUS login dengan akun masing-masing ke Web Panel Strategis untuk menetapkan bobot $W_i$ ($\sum W_{eks}=1,00$; $\sum W_{int}=1,00$) dan skor daya tarik $AS_{ij}$ (1-4 atau `-`/0) secara independen; sistem menghitung rata-rata panel, $TAS$, dan $STAS$. Eksekusi **Mode Secondary (AI-Assisted):** worker Python mengevaluasi 4-5 alternatif yang sama pada 4 dimensi rubrik terukur (JSON skor 1-4 + bukti) diikuti kalkulasi deterministik oleh kode sistem. | Log skor individu QSPM + matriks konsensus Mode *Primary*; output JSON & skor deterministik Mode *Secondary* (**GATE 4 LULUS**). |
| **M18** | `W5.3` & `W5.4` | Penyusunan komparasi *head-to-head* 8 komponen seragam (*Primary* vs. *Secondary*) per daerah: uji korelasi peringkat **Spearman ($\rho$)**, **Top-Choice Match**, dan pemetaan titik **AI-Induced Deviation** (Kögel et al., 2026); pelaksanaan sesi *Management Review* & pengisian kuesioner/wawancara singkat **uji penerimaan, kegunaan, keselarasan nilai, dan algorithmic trust** (skala 1-5, target $\ge 4,00$; Heavin et al., 2026; Liu & Chen, 2026) oleh 3-4 pimpinan UBHINUS. | Hasil analisis komparatif Manusia vs. AI; data uji penerimaan & *trust* pimpinan UBHINUS. |
| **M19** | `W5.5a` | Penulisan intensif **Bab IV (Hasil Penelitian & Pembahasan)** bagian 1: profil demografi & *data hygiene* Fase 1 (Batu vs Blitar), temuan analisis tematik & audit HITL Fase 2 (nilai Kappa/AC1/Alpha, *hallucination rate* 0%, peta *worth it* kontras antar-daerah), serta *Shared Input Baseline* Fase 3. | Draf Bab IV Sub-bab Fase 1, Fase 2, dan Baseline Fase 3. |
| **M20** | `W5.5b` | Penulisan intensif **Bab IV** bagian 2 (hasil QSPM Mode *Primary*, hasil AI-Assisted Mode *Secondary*, analisis komparatif $\rho$ & *AI-Induced Deviation*, serta hasil uji penerimaan pimpinan) dan **Bab V (Kesimpulan, Implikasi Manajerial bagi UBHINUS, Keterbatasan, & Saran Replikasi)**. | Draf lengkap Bab IV & Bab V siap *review* pembimbing. |

### 5.6 Bulan 6 (Minggu 21 – Minggu 24): Finalisasi Naskah, Simulasi Demo, & Sidang Tesis

| Minggu | Kode | Aktivitas Operasional Rinci | Keluaran / Luaran Kunci |
|---|---|---|---|
| **M21** | `W6.1a` | Konsultasi intensif & revisi draf lengkap Bab I-V bersama dosen pembimbing; pemeriksaan konsistensi angka antara database aktual, tabel QSPM/AI, dan narasi teks Bab IV. | Naskah tesis revisi putaran 1; nol diskrepansi angka sistem vs naskah. |
| **M22** | `W6.1b` & `W6.2a` | Audit kepatuhan sitasi dan daftar pustaka terhadap **50 literatur inti** (`PEMETAAN-JURNAL-FINAL.md`); penyusunan ringkasan eksekutif *Laporan Rekomendasi Strategi Penetrasi Pasar Tersegmentasi UBHINUS* (Kota Batu & Blitar); penyiapan skenario & video cadangan demonstrasi langsung Web Survei + Web Panel Strategis *Dual-Mode*. | Naskah tesis final siap daftar sidang; materi presentasi & skenario demo siap. |
| **M23** | `W6.2b` | Pendaftaran administrasi Sidang Tesis Magister Manajemen; pelaksanaan *rehearsal* penuh presentasi sidang dan simulasi tanya-jawab (khususnya metodologi HITL, determinisme AI Gateway, dan validitas komparasi QSPM vs AI). | Siap Sidang Tesis (*rehearsal* tuntas). |
| **M24** | `W6.2c` & `W6.3` | Pelaksanaan **Sidang Tesis Magister Manajemen** beserta demonstrasi langsung artefak sistem; penyelesaian revisi pasca-sidang (jika ada); serah terima laporan rekomendasi strategis dan akses sistem kepada pimpinan Universitas Bhinneka Nusantara. | **Tesis Lulus & Artefak Diserahterimakan ke UBHINUS.** |

---

## 6. Manajemen Risiko Operasional, Teknis, & Metodologis

Tabel berikut merinci 10 skenario risiko utama yang berpotensi mengganggu jadwal 6 bulan atau validitas ilmiah penelitian, lengkap dengan indikator peringatan dini, langkah preventif, dan rencana kontingensi.

| ID | Kategori | Deskripsi Risiko | Prob. / Dampak | Indikator Peringatan Dini | Strategi Mitigasi Preventif | Rencana Kontingensi Korektif |
|---|---|---|---|---|---|---|
| `RSK-01` | Lapangan (Fase 1) | Kuota responden valid Kota Batu atau Blitar lambat terpenuhi ($< 100$ per daerah hingga akhir Minggu 7) atau timpang hanya pada satu segmen (misal mahasiswa saja). | Sedang / Tinggi | Jumlah respons valid $< 60$ per daerah pada akhir M6 atau satu segmen mendominasi $> 65\%$. | Mengaktifkan minimal 4 saluran distribusi paralel per daerah sejak M4 (guru BK SMA/SMK, organda mahasiswa, komunitas lokal/UMKM, dan paguyuban orang tua). | Perpanjangan *fieldwork* maksimal 4 hari di awal M9 (memanfaatkan *buffer* familiarisasi) disertai *targeted outreach* langsung ke komunitas segmen yang kurang. |
| `RSK-02` | Kualitas Data (Fase 1) | Tingginya proporsi *speeding*, jawaban *gibberish*, teks terlalu singkat ($< 15$ karakter), atau gagal *attention check* ($> 15\%$). | Sedang / Tinggi | Rasio penolakan *hygiene* harian melebihi $15\%$ pada pemantauan M5-M6. | Validasi UI wajib $\ge 15\text{-}20$ karakter, 1 pertanyaan/layar agar fokus, *prompt* bahasa kasual yang ramah, dan insentif hanya diberikan bagi pengisian valid. | Terapkan *strict exclusion* sesuai protokol Gottfried (2024) dan tambah target responden kotor menjadi 160-180 per daerah agar jumlah bersih tetap $\ge 100\text{-}150$. |
| `RSK-03` | Bias Riset (Fase 1) | Responden mengetahui atau menduga survei berafiliasi dengan UBHINUS sehingga memicu bias kesopanan atau prasangka merek. | Rendah / Tinggi | Munculnya penyebutan nama "UBHINUS" atau "Bhinneka" pada teks alasan D1-D8 di luar konteks wajar. | Gunakan domain netral tanpa kata UBHINUS, teks pengantar netral ("riset akademik persepsi PTS secara umum"), dan *briefing* ketat kepada mitra penyebar di Batu & Blitar. | Tandai dan evaluasi respons yang terindikasi terpapar identitas merek dalam audit *hygiene*; lakukan analisis sensitivitas dengan/tanpa respons tersebut. |
| `RSK-04` | Validitas AI (Fase 2) | Reliabilitas koding LLM vs *blind coding* manusia di bawah ambang ($\kappa < 0,75$, Gwet's AC1 $< 0,80$, atau Krippendorff's Alpha $< 0,80$). | Tinggi / Tinggi | Hasil uji sampel M10 menunjukkan ketidaksepakatan tinggi pada dimensi abstrak (misal *opportunity cost* atau nilai sosial). | Susun definisi operasional *codebook* yang eksplisit dengan contoh positif/negatif (*few-shot*), gunakan *per-response* bukan *batch* besar (Voutsa et al., 2025), dan aktifkan `rationale` CoT (Dunivin, 2025). | Lakukan sesi adjudikasi: identifikasi kode dengan kesepakatan terendah, perjelas batasan instruksi afirmatif di *codebook* & prompt, uji ulang pada 10% sampel hingga lolos ambang batas, baru jalankan ulang korpus penuh. |
| `RSK-05` | Halusinasi LLM (Fase 2) | LLM mengubah kata kutipan verbatim, menggabungkan dua jawaban berbeda, atau mengarang `respondent_id` (*strict hallucination rate* $> 0\%$). | Sedang / Tinggi | Skrip `provenance_verified` mengembalikan nilai `False` pada perbandingan *substring* terhadap tabel `survey_responses`. | Set `temperature = 0`, header `X-9Router-Token-Saver: off`, instruksi keras menyalin persis karakter asli, dan sertakan `respondent_id` unik pada setiap *payload*. | Tolak otomatis hasil JSON yang gagal *exact/fuzzy substring check* dan lakukan *auto-retry* dengan prompt korektif; jika tetap gagal pada baris tertentu, lakukan penautan kutipan manual oleh peneliti. |
| `RSK-06` | Infrastruktur AI (Fase 2-3) | Gangguan *rate limit*, *timeout* API eksternal, atau masalah koneksi container ke **9Router** lokal. | Sedang / Sedang | HTTP 429/504 berulang atau *connection refused* saat worker Python memanggil endpoint `/chat/completions`. | Terapkan arsitektur `ai_gateways` multi-provider (cadangan OpenRouter/OpenAI/Anthropic), fungsi `normalize_gateway_url`, *exponential backoff retry*, dan *checkpoint* per `respondent_id` di DB. | Alihkan `is_active` di tabel `ai_gateways` ke provider cadangan tanpa mengubah kode worker, lalu lanjutkan pemrosesan hanya dari baris yang belum berstatus `completed`. |
| `RSK-07` | Jadwal Mitra (Fase 3) | Jadwal 3-4 pimpinan UBHINUS (Wakil Rektor, Dekan, Kaprodi, PMB) padat sehingga sesi input internal (M13) atau penilaian QSPM (M17) tertunda. | Tinggi / Tinggi | Hingga M12 atau M16 belum ada konfirmasi slot waktu tatap muka dari minimal 3 pimpinan. | Amankan surat komitmen jadwal sejak M4 (`ADM-03`); desain sistem Web Panel Strategis agar mendukung pengisian **asinkron mandiri** per akun evaluator tanpa harus rapat fisik serentak. | Jika rapat serentak gagal, jalankan skema *hybrid*: wawancara singkat 20-30 menit per individu sambil peneliti membantu entri sistem (M13), dan pengisian QSPM mandiri via tautan akun masing-masing dengan batas waktu 4 hari (M17). |
| `RSK-08` | Kualitas QSPM (Fase 3A) | Kesalahan hitung total bobot ($\sum W \neq 1,00$), pengisian skor $AS$ yang tidak konsisten, atau dominasi satu pimpinan dalam konsensus. | Sedang / Sedang | Input bobot evaluator tidak berjumlah 1,00 atau terdapat selisih ekstrem antar-evaluator pada satu faktor. | Sistem web mengunci tombol *Submit* jika $\sum W_{eks} \neq 1,00$ atau $\sum W_{int} \neq 1,00$; setiap evaluator menilai independen di akun sendiri sebelum sistem menghitung rata-rata (*mean*). | Tampilkan indikator deviasi standar antar-evaluator pada dasbor moderator; jika terdapat perbedaan skor ekstrem ($> 2$ poin), lakukan klarifikasi singkat berbasis bukti Fase 2 tanpa memaksa penyeragaman. |
| `RSK-09` | Tata Kelola AI (Fase 3B) | *AI-Induced Deviation* ekstrem atau resistensi pimpinan (*algorithm aversion*) karena menganggap penilaian AI tidak memahami konteks lokal kampus. | Sedang / Sedang | Skor *trust* / kegunaan pada uji penerimaan M18 $< 4,00$ atau pimpinan menolak seluruh peringkat Mode *Secondary*. | Tegakkan 4 gerbang admisi Saup et al. (2026) (*Quality, Provenance, Explainability, Accountability*) dengan menampilkan bukti kutipan daerah dan faktor internal di tiap skor AI, serta tegaskan AI hanya sebagai pendukung keputusan. | Dokumentasikan titik deviasi secara objektif sebagai **temuan empiris inti Bab IV** mengenai batas rasionalitas AI vs konteks sosiopolitik manusia (Kögel et al., 2026; Srinivas & Chetan, 2026). |
| `RSK-10` | Rekayasa Sistem | Keterlambatan penyelesaian Modul Web Panel Strategis Fase 3 melebihi Minggu 15 sehingga mengganggu UAT dan sesi pimpinan. | Rendah / Tinggi | Progres fitur QSPM atau integrasi worker Mode *Secondary* belum mencapai 70% pada akhir M12. | Terapkan prinsip kesederhanaan fitur (fokus pada 8 komponen seragam, hindari fitur visualisasi kosmetik yang tidak diuji di Bab IV) dan mulai pembangunan sejak M7 secara paralel. | Bekukan fitur sekunder (misal ekspor PDF otomatis langsung dari web) dan prioritaskan fungsionalitas inti pencatatan skor di DB + tampilan komparasi tabel HTML, sementara laporan manajerial dirakit terpisah. |

---

## 7. Protokol Pemantauan, Pengendalian Perubahan, & Gerbang Pelepasan

Untuk menjaga disiplin ruang lingkup (*scope control*) sepanjang 6 bulan, diberlakukan aturan tata kelola eksekusi sebagai berikut:

1. **Ritme Pemantauan Mingguan:** Setiap akhir minggu (Minggu 1 s.d. Minggu 24), peneliti mengevaluasi progres terhadap tabel jadwal pada Bagian 5, memeriksa status *Early Warning Indicator* risiko pada Bagian 6, dan mencatat keputusan penyesuaian pada log proyek.
2. **Pembekuan Artefak Inti (*Artifact Freeze Policy*):**
   - **Instrumen Fase 1** dibekukan setelah *pilot test* di Minggu 4; dilarang mengubah redaksi pertanyaan Blok A/B selama pengumpulan data berlangsung agar komparabilitas korpus Batu dan Blitar terjaga.
   - **Codebook Fase 2** dibekukan setelah lolos **GATE 2** di Minggu 11 sebelum profil *Market Insight* digenerasi.
   - **Shared Input Baseline Fase 3** (faktor O/T, faktor S/W, dan 4-5 alternatif strategi) dibekukan melalui kolom `is_locked = true` di basis data pada **GATE 3** (Minggu 15) sebelum Mode *Primary* maupun Mode *Secondary* dijalankan.
3. **Otorisasi Perubahan Jalur Kritis:** Setiap perubahan teknis atau jadwal yang menyentuh aktivitas dengan *slack* $= 0$ wajib diimbangi dengan penyesuaian paralel pada aktivitas non-kritis agar batas akhir Sidang Tesis di Minggu 24 tidak bergeser.
