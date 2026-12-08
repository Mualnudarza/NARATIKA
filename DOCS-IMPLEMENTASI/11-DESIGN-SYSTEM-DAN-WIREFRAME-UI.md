# DESIGN SYSTEM DAN WIREFRAME ANTARMUKA PENGGUNA (UI/UX)

**Judul Tesis:** Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS)  
**Dokumen:** Rancangan Operasional Sistem — Design System, Alur Pengguna End-to-End, dan Wireframe 6 Layar Inti  
**Stack Teknologi Terkunci:** Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack), PostgreSQL/Supabase, dan Python FastAPI/CLI Worker (via AI Gateway)  
**Wilayah Uji Percontohan:** Kota Batu dan Kota/Kabupaten Blitar (Jawa Timur)  
**Horizon Pelaksanaan:** 6 Bulan  

---

## 1. Landasan Desain, Prinsip Art Direction, dan Kepatuhan Metodologis

Perancangan antarmuka pada sistem ini tidak semata-mata mengejar estetika visual, melainkan berfungsi sebagai **instrumen pengendali galat pengukuran (*measurement error*)** dan **penjamin tata kelola keputusan (*decision governance*)** di seluruh tiga fase penelitian:

1. **Pengendalian Beban Kognitif Survei Daring (Fase 1):** Mengacu pada *Tailored Design Method* (Dillman et al., 2014), penyajian antarmuka *mobile-first* dengan pola **1 pertanyaan per layar** dan indikator kemajuan (*progress bar*) menekan *survey fatigue* serta mencegah responden hanya mengeklik jawaban tanpa berpikir. Format tombol sikap kasual yang dipasangkan dengan kotak ketik manual wajib selaras dengan temuan kualitas semantik pertanyaan terbuka (Paleardi & Novello, 2025; Bernhard-Harrer & Pfaff, 2025) serta kriteria 4C *Voice of Customer* (*Clear, Contextual, Customer language, Concise*; Kabel et al., 2024).
2. **Transparansi Audit *Human-in-the-Loop* (Fase 2):** Antarmuka *workbench* dirancang untuk memisahkan secara tegas antara label yang dihasilkan LLM dan panel pengodean buta (*blind coding*) oleh peneliti, guna menjaga objektivitas pengukuran reliabilitas antar-pengode (Braun & Clarke, 2022; Hill et al., 2026; Burgess et al., 2026) dan verifikasi kutipan verbatim (*provenance check*; Mehta et al., 2025).
3. **Tata Kelola Sosio-Teknis Panel Strategis (Fase 3):** Antarmuka Panel Strategis *Dual-Mode* menegakkan kesetaraan input (*Shared Input Baseline*), pemisahan penalaran AI dari kalkulasi matematis deterministik QSPM/rubrik (David et al., 2023; Saup et al., 2026), serta komparasi berdampingan (*side-by-side comparison*) untuk memetakan keselarasan dan penyimpangan keputusan manusia versus AI (Doshi et al., 2025; Kögel et al., 2026; Liu & Chen, 2026).

### 1.1 Karakteristik Visual dan Aturan Anti-AI-Slop

Sistem ini mengadopsi karakter visual **Presisi, Tenang, Editorial-Analitis, Kontras Tinggi, dan Bebas Dekorasi Kosong**. Seluruh layar wajib mematuhi aturan baku berikut:

| Elemen yang Dihindari | Alasan Penolakan | Standar Pengganti pada Sistem Ini |
|---|---|---|
| Karakter emoji atau emoticon di tombol/label | Mengurangi wibawa ilmiah dan merusak konsistensi lintas OS | Gunakan ikon vektor *outline* terstandarisasi (Lucide Icons, *stroke* 1.5px) |
| Skala Likert generik atau deretan kartu seragam penuh warna | Memicu pola pikir asal klik dan kebisingan visual | Gunakan tombol sikap kasual terstruktur pada Fase 1 dan permukaan netral (*subtle surface tones*) pada dasbor Fase 2-3 |
| Gradien latar, *glassmorphism*, dan bayangan (*glow*) berlebihan | Menurunkan rasio kontras di layar ponsel luar ruangan | Gunakan warna solid datar (*flat solid color*) dengan batas garis tegas `1px solid` |
| Angka metrik dengan lebar huruf bervariasi (*proportional nums*) | Menyulitkan pemindaian vertikal tabel bobot QSPM dan skor $TAS$ | Gunakan kelas `tabular-nums` (atau font *monospace* khusus angka/ID) pada seluruh matriks skor dan statistik |
| *Badge* dekoratif berlebihan di atas judul (*eyebrow pill*) | Menambah beban visual tanpa informasi fungsional | Integrasikan konteks fase/daerah langsung ke dalam *breadcrumb* atau sub-judul struktural |

---

## 2. Design Tokens (Warna, Tipografi, Spasi, dan Aksesibilitas)

Seluruh komponen Tailwind CSS v3/v4 di dalam repositori web TALL Stack wajib merujuk pada token desain baku di bawah ini. Penggunaan nilai heksadesimal arbitrer di luar tabel token dilarang.

### 2.1 Palet Warna Semantik dan Verifikasi Kontras WCAG 2.1

Palet menggunakan aturan proporsi **60-30-10**: kanvas netral terang (`#F8FAFC`) untuk kenyamanan baca panjang pada survei maupun audit dokumen, tinta gelap kontras tinggi (`#0F172A`), serta aksen terarah untuk aksi utama dan status semantik.

| Nama Token | Variabel CSS / Tailwind | Nilai Hex | Peruntukan Elemen Antarmuka | Rasio Kontras (vs `#FFFFFF` / `#F8FAFC`) |
|---|---|---|---|---|
| `color-bg-canvas` | `--bg-canvas` / `bg-slate-50` | `#F8FAFC` | Latar belakang kanvas halaman utama (Fase 1, 2, 3) | Basis Kanvas |
| `color-bg-surface` | `--bg-surface` / `bg-white` | `#FFFFFF` | Kartu konten, panel pertanyaan, tabel matriks, modal dialog | Basis Permukaan |
| `color-bg-subtle` | `--bg-subtle` / `bg-slate-100` | `#F1F5F9` | Latar baris tabel selang-seling, panel *read-only*, area kutipan verbatim | 1.09:1 (latar sekunder) |
| `color-text-primary` | `--text-primary` / `text-slate-900` | `#0F172A` | Teks utama, pertanyaan survei, nilai angka matriks, judul | 17.85:1 (AAA) |
| `color-text-secondary` | `--text-secondary` / `text-slate-600` | `#475569` | Teks deskripsi, sub-label, catatan rasionalitas | 7.56:1 (AAA) |
| `color-text-muted` | `--text-muted` / `text-slate-500` | `#64748B` | *Placeholder* input, label metadata sekunder, stempel waktu | 4.76:1 (AA) |
| `color-border-default` | `--border-default` / `border-slate-200` | `#E2E8F0` | Garis pembatas kontainer, sel tabel QSPM, *border* input | Garis Struktural |
| `color-border-strong` | `--border-strong` / `border-slate-300` | `#CBD5E1` | *Border* tombol sekunder, pembatas antar-blok aktif | Garis Fokus |
| `color-accent-primary` | `--accent-primary` / `bg-blue-700` | `#1D4ED8` | Tombol aksi utama (CTA "Lanjut", "Simpan", "Kunci Baseline"), tautan aktif | 6.70:1 (AA/AAA teks putih) |
| `color-accent-hover` | `--accent-hover` / `bg-blue-800` | `#1E40AF` | Kondisi *hover/active* pada tombol aksi utama | 8.72:1 (AAA teks putih) |
| `color-semantic-worth` | `--status-worth` / `emerald-700` | `#047857` | Polaritas positif `Ya, Worth It`, status lolos gerbang mutu / *Approved* | 5.48:1 (AA teks putih) |
| `color-semantic-worth-bg` | `--status-worth-bg` / `emerald-50` | `#ECFDF5` | Latar lembut tombol terpilih `Ya, Worth It` & sel persetujuan | 10.1:1 (vs `#047857`) |
| `color-semantic-neutral` | `--status-neutral` / `amber-700` | `#B45309` | Polaritas bersyarat `Netral / Tergantung`, status *Needs Revision* | 5.02:1 (AA teks putih) |
| `color-semantic-neutral-bg` | `--status-neutral-bg` / `amber-50` | `#FFFBEB` | Latar lembut tombol terpilih `Netral / Tergantung` & peringatan | 8.9:1 (vs `#B45309`) |
| `color-semantic-notworth` | `--status-notworth` / `rose-700` | `#BE123C` | Polaritas negatif `Gak sih`, gagal *data hygiene*, status *Rejected* | 6.13:1 (AA teks putih) |
| `color-semantic-notworth-bg` | `--status-notworth-bg` / `rose-50` | `#FFF1F2` | Latar lembut tombol terpilih `Gak sih` & penanda deviasi kritis | 9.4:1 (vs `#BE123C`) |
| `color-mode-primary` | `--mode-primary` / `indigo-700` | `#4338CA` | Penanda khusus Mode Primary (QSPM Manusia) pada layar komparasi | 8.05:1 (AAA teks putih) |
| `color-mode-secondary` | `--mode-secondary` / `teal-700` | `#0F766E` | Penanda khusus Mode Secondary (AI-Assisted) pada layar komparasi | 5.41:1 (AA teks putih) |

### 2.2 Sistem Tipografi

Sistem membatasi penggunaan hanya pada **2 keluarga huruf** yang dimuat secara lokal atau melalui aset terkontrol untuk performa cepat pada jaringan seluler di daerah:

- **Font Utama (UI & Bacaan):** `Inter`, `system-ui`, `-apple-system`, `sans-serif`.
- **Font Teknis & Tabular:** `JetBrains Mono`, `ui-monospace`, `monospace` (khusus untuk `respondent_id`, kode faktor `O1-O8`/`S1-S8`, nilai JSON Schema AI Gateway, dan penyelarasan angka `tabular-nums`).

| Tingkat Skala | Ukuran (Desktop / Mobile) | Berat (*Weight*) | *Line-Height* | *Letter-Spacing* | Peruntukan |
|---|---|---|---|---|---|
| `Display / H1` | `28px` / `24px` | `700` (Bold) | `1.20` | `-0.02em` | Judul halaman dasbor, layar sambutan survei |
| `Section / H2` | `22px` / `20px` | `600` (Semibold) | `1.25` | `-0.015em` | Pertanyaan utama Fase 1 (1 per layar), judul modul Fase 2-3 |
| `Sub-section / H3` | `18px` / `16px` | `600` (Semibold) | `1.35` | `-0.01em` | Judul kartu, nama alternatif strategi, judul panel |
| `Body Regular` | `16px` / `16px` | `400` (Regular) | `1.55` | `0em` | Teks pengantar, input teks ketik manual (wajib >= 16px di mobile agar iOS tidak *auto-zoom*), narasi *Strategic Rationale* |
| `Body Compact / Table` | `14px` / `14px` | `400` / `500` | `1.45` | `0em` | Isi sel tabel QSPM, daftar kutipan verbatim, label form |
| `Micro / Metadata` | `12px` / `12px` | `500` (Medium) | `1.35` | `+0.01em` | Penghitung karakter (`18 / 20 min`), `respondent_id`, stempel waktu audit |

### 2.3 Skala Spasi Modular 8px, Radius, dan Breakpoints

- **Skala Spasi (Kelipatan 8px):**
  - `4px` (`space-1`): Jarak mikro antara ikon Lucide dan label teks.
  - `8px` (`space-2`): Jarak antar-elemen kecil dalam satu grup (misal jarak ikon ke teks indikator).
  - `16px` (`space-4`): *Padding* internal tombol, kotak input teks, dan jarak antar-pilihan radio/sikap.
  - `24px` (`space-6`): *Padding* kartu standar dan jarak antar-blok informasi di mobile.
  - `32px` (`space-8`): Jarak antar-bagian vertikal di dalam panel kerja desktop.
  - `48px` (`space-12`): Pemisah seksi utama pada halaman komparasi dan laporan rekomendasi.
- **Border Radius:**
  - `6px` (`rounded-md`): Lencana status (*badge*), tag tema kode, indikator sel tabel.
  - `8px` (`rounded-lg`): Tombol aksi, kotak input teks, *dropdown* pilihan.
  - `12px` (`rounded-xl`): Kartu pertanyaan survei, panel *workbench*, kartu alternatif strategi.
- **Breakpoints Responsif (Mobile-First):**
  - **Mobile (`< 640px`):** Tata letak 1 kolom penuh, margin luar simetris `16px`, tombol navigasi menempel rapi di bawah (*sticky bottom action bar*) pada Layar 1.
  - **Tablet (`640px - 1024px`):** Tata letak 1-2 kolom adaptif; sidebar navigasi melipat menjadi *drawer* atas.
  - **Desktop (`> 1024px`):** Kontainer maksimal `1280px` (`max-w-7xl`) untuk dasbor Fase 2-3, dan kontainer terpusat maksimal `600px` (`max-w-xl`) khusus untuk Layar 1 agar fokus membaca tetap terjaga.

### 2.4 Prinsip Aksesibilitas (WCAG 2.1 Level AA)

1. **Ukuran Target Sentuh (*Touch Target*):** Seluruh tombol pilihan sikap (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung`), opsi Blok A, dan tombol navigasi pada layar mobile wajib memiliki tinggi minimal `48px` (`min-h-[48px]`) dengan jarak antar-tombol minimal `12px` untuk mencegah salah ketuk.
2. **Kontras dan Indikator Non-Warna:** Status polaritas dan validasi tidak pernah mengandalkan warna saja; setiap status selalu disertai teks eksplisit dan ikon Lucide yang berbeda (misal: ikon *check* untuk `Ya, Worth It`, ikon *minus* untuk `Netral`, ikon *x-circle* untuk `Gak sih`).
3. **Navigasi Papan Ketik & Fokus:** Seluruh elemen interaktif memiliki `focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2`. Pada layar matriks QSPM (Layar 4), evaluator dapat berpindah antar-sel skor $AS_{ij}$ menggunakan tombol `Tab` atau panah arah.
4. **Pengumuman Dinamis (`aria-live`):** Perubahan sisa karakter minimum pada kotak alasan ketik manual, status penyimpanan draf otomatis, serta kesalahan validasi bobot QSPM ($\sum W \neq 1,00$) diumumkan menggunakan atribut `aria-live="polite"`.

---

## 3. Arsitektur Alur Pengguna End-to-End (3 Fase Terintegrasi)

Alur sistem menghubungkan tiga kelompok pengguna yang berbeda hak aksesnya: **(1) Responden Masyarakat Daerah** pada Fase 1, **(2) Peneliti / Admin Riset** pada Fase 2 dan persiapan Fase 3, serta **(3) Tim Strategis UBHINUS** (3-4 pemangku kepentingan) pada Fase 3.

```mermaid
flowchart TD
    subgraph F1 [FASE 1: LAYAR 1 - WEB SURVEI MOBILE-FIRST]
        U1[Responden Kota Batu / Blitar] --> S1A[Layar Sambutan: Konteks PTS Umum tanpa UBHINUS]
        S1A --> S1B[Blok A: Domisili, Status, Pembiayaan, Jarak, Attention Check]
        S1B --> S1C[Blok B D1-D8: Sikap Terkunci + Ketik Manual Alasan Min 15-20 Karakter]
        S1C --> S1D[Simpan ke PostgreSQL + Screening Otomatis Data Hygiene]
    end

    subgraph F2 [FASE 2: LAYAR 2 - TRANSLATOR AI & WORKBENCH HITL]
        S1D --> S2A[Worker Python via AI Gateway: temperature 0 + JSON Schema]
        S2A --> S2B[Ekstraksi Tema, Polaritas, Rationale, Verbatim + respondent_id]
        S2B --> S2C[Layar 2B: Workbench Audit HITL Blind Coding 20-30% Sampel]
        S2C --> S2D{Kappa >= 0.75 / AC1 >= 0.80 & Halusinasi = 0%?}
        S2D -->|Tidak| S2E[Revisi Codebook & Prompt Ulang]
        S2E --> S2A
        S2D -->|Ya| S2F[Layar 2A: Peta Market Insight Daerah Terkunci]
    end

    subgraph F3 [FASE 3: LAYAR 3, 4, 5, 6 - PANEL STRATEGIS DUAL-MODE]
        S2F --> S3[Layar 3: Input 8 Domain Internal UBHINUS & Kunci 4-5 Alternatif]
        S3 --> S3Lock[Freeze Shared Input Baseline di PostgreSQL]
        S3Lock --> S4[Layar 4: Mode Primary - QSPM Multi-Evaluator Dinamis]
        S3Lock --> S5[Layar 5: Mode Secondary - AI-Assisted via AI Gateway + Mesin Hitung]
        S4 --> S6[Layar 6: Output 8 Komponen + Komparasi Head-to-Head & Management Decision]
        S5 --> S6
    end
```

### 3.1 Integrasi Arsitektur Teknis & AI Gateway

Mengadopsi pola arsitektur konfigurasi dinamis dari `RESMEET-STT/backend/src/ai.rs`, seluruh pemanggilan LLM pada Fase 2 dan Fase 3 (Mode Secondary) tidak mengikatkan aplikasi pada satu vendor tunggal, melainkan melalui tabel konfigurasi `ai_gateways` di PostgreSQL/Supabase:

- **Struktur Konfigurasi `ai_gateways`:** Menyimpan `provider_name` (OpenAI, Anthropic, OpenRouter, atau gateway lokal **9Router**), `base_url`, `api_key` (terenkripsi), `model_id`, `is_active`, dan `timeout_seconds`.
- **Normalisasi URL Gateway (`normalize_gateway_url`):** Apabila Worker Python berjalan di dalam kontainer Docker dan `base_url` menunjuk ke `http://127.0.0.1` atau `http://localhost` (misal port lokal **9Router**), sistem otomatis menerjemahkannya ke `http://host.docker.internal` sebelum menyusun endpoint `/chat/completions`.
- **Header & Parameter Riset Terkunci:** Setiap permintaan HTTP menyertakan header `X-9Router-Token-Saver: off` (agar instruksi *codebook* dan aturan verbatim tidak dipangkas oleh *proxy*), parameter `temperature = 0` untuk menjaga determinisme koding riset, serta pemaksaan keluaran **JSON Schema strict**.

---

## 4. Spesifikasi Wireframe & Komponen UI (6 Layar Inti)

Setiap layar di bawah ini dilengkapi tata letak *wireframe* terstruktur, alur interaksi Livewire/Alpine.js, serta aturan validasi data yang langsung mengacu pada rancangan metodologi tesis.

---

### 4.1 Layar 1: Web Form Survei Mobile-First 1-Pertanyaan-per-Layar (Fase 1)

**Aktor:** Responden masyarakat di Kota Batu dan Kota/Kabupaten Blitar (target minimal 100-150 responden valid per daerah).  
**Aturan Mutlak Konten:** Seluruh teks pengantar dan pertanyaan merujuk pada **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"**. Penyebutan nama Universitas Bhinneka Nusantara (UBHINUS) dilarang keras pada layar ini.  
**Komponen Livewire:** `App\Livewire\Survey\RegionalSurveyWizard` dengan penyimpanan state sementara di `localStorage` via Alpine.js (`x-persist` atau `session_token`) agar isian tidak hilang jika sinyal seluler terputus.

#### A. Wireframe Layar 1A (Blok A — Profil, Pembiayaan, & Attention Check)

```text
+------------------------------------------+
|  Survei Persepsi Kuliah di PTS           |
|  [======------------------------]  20%   |
|  Langkah 3 dari 14                       |
+------------------------------------------+
|                                          |
|  Bagaimana rencana atau skema pembiayaan |
|  kuliah yang paling sesuai dengan        |
|  kondisimu saat ini?                     |
|                                          |
|  Pilih satu jawaban yang paling tepat:   |
|                                          |
|  +------------------------------------+  |
|  | ( ) Biaya Mandiri / Orang Tua      |  |
|  +------------------------------------+  |
|                                          |
|  +------------------------------------+  |
|  | ( ) Beasiswa Penuh                 |  |
|  +------------------------------------+  |
|                                          |
|  +------------------------------------+  |
|  | (o) Beasiswa Parsial / Kerja       |  |  <- Terpilih: border #1D4ED8,
|  |     Sambil Kuliah                  |  |     bg #EFF6FF, tinggi >= 52px
|  +------------------------------------+  |
|                                          |
|  +------------------------------------+  |
|  | ( ) Tidak Berencana / Tidak        |  |  <- Opsi non-consumer: tetap
|  |     Berminat Kuliah                |  |     lanjut ke Blok B (D1-D8)
|  +------------------------------------+  |
|                                          |
+------------------------------------------+
|  [< Kembali]              [Lanjut >]     |
+------------------------------------------+
```

**Catatan Alur Blok A (5 Layar):**
1. **Layar A1 (Domisili Biner Sesuai Setup Daerah `N`):** Sebelum disebarkan, PTS/Admin melakukan *setup* memilih **1 daerah sasaran** (misalnya `Kota Batu` atau `Kota/Kabupaten Blitar`). Pada layar responden, A1 **dibatasi ketat hanya menampilkan 2 pilihan**: **`[Nama Kota/Daerah N]`** dan **`Luar [Nama Kota/Daerah N]`** (tidak pernah lebih dari 2 opsi). Jika memilih `Luar [Nama Kota/Daerah N]`, responden tetap dapat menyelesaikan atau ditandai `data_hygiene_status = 'out_of_region'`. Jika memilih opsi 1, muncul A1b kondisional kecamatan di daerah `N`.
2. **Layar A2 (Status Responden):** Calon mahasiswa (SMA/SMK/MA atau *gap year*), Mahasiswa aktif PTS/PTN, Alumni muda, Orang tua/wali, atau Pekerja/Masyarakat umum.
3. **Layar A3 (Skema Pembiayaan):** Seperti wireframe di atas. Responden yang memilih `Tidak Berencana / Tidak Berminat Kuliah` **tidak di-drop**, melainkan tetap masuk ke Blok B untuk menangkap persepsi hambatan nilai (*non-consumer insight*).
4. **Layar A4 (Preferensi Jarak/Mobilitas):** Tetap di daerah asal, komuter harian, merantau ke kota sekitar, atau tidak berencana kuliah.
5. **Layar A5 (Attention Check):** Satu butir pengecekan perhatian eksplisit (misal: *"Untuk memastikan ketelitian pengisian, silakan pilih opsi 'Netral' pada layar ini"*). Gagal pada butir ini menandai baris sebagai `failed_attention_check` (Gottfried, 2024).

#### B. Wireframe Layar 1B (Blok B D1-D8 — Format Sikap Terkunci + Ketik Manual Alasan)

```text
+------------------------------------------+
|  Survei Persepsi Kuliah Swasta          |
|  [================--------------]  57%   |
|  Dimensi 4 dari 8: Komunitas & Sosial    |
+------------------------------------------+
|                                          |
|  +------------------------------------+  |
|  | SKENARIO SINGKAT:                  |  |
|  | Bayangkan sebuah Perguruan Tinggi  |  |
|  | Swasta tidak hanya punya kelas,    |  |
|  | tetapi juga komunitas teknologi,   |  |
|  | bisnis/UMKM, musik, & pembimbing.  |  |
|  +------------------------------------+  |
|                                          |
|  Dibandingkan kampus datang-kuliah-      |
|  pulang, apakah komunitas seperti ini    |
|  membuat kuliah terasa lebih worth it?   |
|                                          |
|  1. Pilih sikapmu terlebih dahulu:       |
|  +------------------------------------+  |
|  | [check]  Ya, Worth It              |  |  <- Active: border #047857, bg #ECFDF5
|  +------------------------------------+  |
|  +------------------------------------+  |
|  | [minus]  Netral / Tergantung       |  |  <- Inactive: border #E2E8F0, bg #FFFFFF
|  +------------------------------------+  |
|  +------------------------------------+  |
|  | [x]      Gak sih                   |  |
|  +------------------------------------+  |
|                                          |
|  2. Tuliskan alasan utamamu (wajib):     |
|  +------------------------------------+  |
|  | Karena kalau cuma duduk dengar     |  |
|  | dosen tanpa ada komunitas praktik, |  |
|  | susah cari relasi dan portofolio   |  |
|  | buat kerja nanti.|                 |  |
|  +------------------------------------+  |
|  Anjuran: 1-3 kalimat   112 / min 20 kar |  <- Hijau (#047857) jika >= 20 kar
|                                          |
+------------------------------------------+
|  [< Kembali]              [Lanjut >]     |  <- Disabled jika sikap kosong atau
+------------------------------------------+     teks alasan < 15-20 karakter
```

**Spesifikasi Teknis & Validasi Layar 1B:**
- **Format Baku Tersimpan di DB:** Kolom `stance` (`ya_worth_it` | `netral` | `gak_sih`) dan `reason_text` (teks murni), serta `duration_seconds` per layar dan total untuk mendeteksi *speeding* (`total_duration < 60 detik`).
- **Validasi Real-Time (Alpine.js + Livewire):**
  - Tombol `[Lanjut >]` hanya aktif jika satu tombol sikap terpilih **dan** panjang karakter bersih (`reason_text.trim().length`) memenuhi batas minimal `20` karakter (toleransi konfigurasi `15-20` karakter).
  - Deteksi awal pengulangan karakter identik (misal `aaaaaaaaaaaaaaa`) atau salin-tempel jawaban yang sama persis dengan pertanyaan sebelumnya ditolak secara halus dengan pesan: *"Mohon tuliskan alasan spesifik sesuai pertanyaan pada layar ini."*
- **Butir D1-D8:** Mencakup D1 (Biaya Moneter & Kewajaran Harga), D2 (Biaya Peluang Waktu / *Opportunity Cost*), D3 (Kualitas Proses Belajar & Dosen), D4 (Ekosistem Komunitas & Pengalaman Sosial), D5 (Fasilitas Fisik & Aksesibilitas Daerah), D6 (Prospek Karier & Luaran Nyata / *Employability*), D7 (Citra, Akreditasi & Layanan Administrasi), dan D8 (*Unprompted Worth It* pamungkas).

---

### 4.2 Layar 2: Dasbor Peta Worth It Daerah & Workbench Audit HITL (Fase 2)

**Aktor:** Peneliti / Administrator Sistem.  
**Komponen Livewire:** `App\Livewire\Phase2\MarketInsightDashboard` dan `App\Livewire\Phase2\HitlAuditWorkbench`.  
**Tujuan:** Menampilkan hasil ekstraksi *Regional Market Insight Profile* per daerah (Kota Batu vs Kota/Kab. Blitar), mengelola koneksi AI Gateway, serta menjalankan protokol audit manual *blind coding* 20%-30% sampel terstratifikasi.

#### A. Wireframe Layar 2A (Dasbor Peta Worth It Daerah & Status Data Hygiene)

```text
+-----------------------------------------------------------------------------------+
| [Logo] PANEL PENELITIAN | Fase 1: Data | > Fase 2: Market Insight | Fase 3: Panel |
+-----------------------------------------------------------------------------------+
| Daerah: [Kota Batu v] [Kota/Kab. Blitar]      AI Gateway: [9Router: claude-3.5 v] |
+-----------------------------------------------------------------------------------+
| RINGKASAN DATA HYGIENE (KOTA BATU)                                                |
| +------------------+ +------------------+ +------------------+ +----------------+ |
| | Total Masuk      | | Lolos Screening  | | Ditolak Hygiene  | | Status HITL    | |
| | 164 Respon       | | 142 Valid (86.6%)| | 22 (Speeding/AC) | | Kappa: 0.81 OK | |
| +------------------+ +------------------+ +------------------+ +----------------+ |
+-----------------------------------------------------------------------------------+
| PERINGKAT DIMENSI & POLARITAS WORTH IT (N=142)   | BANK BUKTI VERBATIM TERVERIFIKASI|
|                                                  | Filter: [D6 Prospek Karier v]    |
| Dimensi        Freq   Ya     Netral  Gak sih     | +------------------------------+ |
| ------------------------------------------------ | | ID: BT-048 | Stance: Ya      | |
| D6 Karier      88.0%  [===== 62%][24%][14%]      | | "Kalau magangnya jelas ke    | |
| D1 Biaya       84.5%  [==== 48%][30%][22%]       | |  industri sekitar Batu-Malang| |
| D4 Komunitas   76.1%  [====== 71%][18%][11%]     | |  baru kerasa worth it..."    | |
| D5 Akses/Jarak 71.8%  [=== 39%][35%][26%]        | | Verifikasi: EXACT MATCH (0%) | |
| D3 Dosen       65.5%  [===== 58%][28%][14%]      | +------------------------------+ |
| ...                                              | | ID: BT-112 | Stance: Gak sih | |
|                                                  | | "Uang gedung mahal tapi gak  | |
| TEMA INDUKTIF KHAS DAERAH (BARU)                 | |  ada jaminan kerja..."       | |
| [Skema Cicilan Fleksibel: 38] [Kelas Sore: 29]   | | Verifikasi: EXACT MATCH (0%) | |
|                                                  | +------------------------------+ |
+-----------------------------------------------------------------------------------+
|                                        [Ekspor Market Insight ke Fase 3 Baseline] |
+-----------------------------------------------------------------------------------+
```

#### B. Wireframe Layar 2B (Workbench Audit HITL — Blind Coding 20%-30% Sampel)

```text
+-----------------------------------------------------------------------------------+
| WORKBENCH AUDIT HITL (SAMPEL TERSTRATIFIKASI 25% = 36 DARI 142 RESPONDEN)         |
| Progress Audit: [===============---------] 24 / 36 Selesai  |  Mode: BLIND CODING |
+-----------------------------------------------------------------------------------+
| DATA MENTAH RESPONDEN (KIRI)            | PENGODEAN MANUAL PENELITI (KANAN)       |
|                                         |                                         |
| ID Responden : BT-048                   | [!] Label LLM disembunyikan selama      |
| Daerah       : Kota Batu                |     sesi blind coding berlangsung.      |
| Status       : Calon Mahasiswa (SMA)    |                                         |
| Pembiayaan   : Beasiswa Parsial/Kerja   | Pilih Kode Tema Utama (Codebook):       |
| Dimensi      : D6 - Prospek Karier      | [x] T6.1 - Ketersediaan Magang Industri |
| Sikap Awal   : Ya, Worth It             | [ ] T6.2 - Sertifikasi Kompetensi       |
|                                         | [ ] T4.1 - Ekosistem Komunitas Praktik  |
| Teks Asli Responden:                    | [ ] + Tambah Tema Induktif Baru...      |
| +-------------------------------------+ |                                         |
| | "Kalau magangnya jelas ke industri  | | Polaritas Interpretasi Peneliti:        |
| |  sekitar Batu-Malang dan lulusnya   | | (o) Positif  ( ) Bersyarat  ( ) Negatif |
| |  gampang cari kerja, baru kerasa    | |                                         |
| |  worth it bayar kuliah swasta."     | | Catatan Refleksif Singkat (Opsional):   |
| +-------------------------------------+ | [Menekankan kedekatan lokasi magang   ] |
|                                         |                                         |
|                                         | [Simpan & Buka Perbandingan LLM >]      |
+-----------------------------------------------------------------------------------+
| METRIK RELIABILITAS & PROVENANCE REAL-TIME (BAWAH)                                |
| Cohen's Kappa: 0.81 (>=0.75 PASS) | Gwet's AC1: 0.84 (>=0.80 PASS)                |
| Krippendorff's Alpha: 0.82 (>=0.80 PASS) | Hallucination Rate Kutipan: 0.0% (PASS)|
+-----------------------------------------------------------------------------------+
```

**Spesifikasi Teknis Layar 2:**
- **Mekanisme *Blind Coding*:** Kolom `llm_codes` dan `llm_rationale` tidak dikirim ke DOM klien sebelum peneliti menekan `[Simpan & Buka Perbandingan LLM >]`. Setelah disimpan, panel kanan menampilkan perbandingan berdampingan antara kode peneliti vs kode LLM beserta *Chain-of-Thought* (`rationale`) dari LLM dan status pencocokan substring verbatim (*Provenance Check*).
- **Pengaturan AI Gateway Modal:** Dapat diakses dari tombol `AI Gateway` di kanan atas untuk menguji koneksi (`test_ai_connection`), memilih *provider* (OpenAI / Anthropic / OpenRouter / 9Router), melihat status `normalize_gateway_url` (`host.docker.internal`), dan memastikan `temperature = 0` terkunci.

---

### 4.3 Layar 3: Modul Formulir Profil Kondisi Internal 8 Domain (Fase 3 — Shared Baseline)

**Aktor:** 3-4 Pemangku Kepentingan UBHINUS (unsur Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB) bersama Peneliti.  
**Komponen Livewire:** `App\Livewire\Phase3\InternalProfileBaseline`.  
**Tujuan:** Mengumpulkan kondisi aktual UBHINUS pada 8 domain internal terstruktur, meringkasnya menjadi 6-8 faktor *Strengths/Weaknesses* (S/W), menyandingkannya dengan 6-8 faktor *Opportunities/Threats* (O/T) dari Fase 2, lalu mengunci 4-5 Alternatif Strategi Tersegmentasi sebagai **Shared Input Baseline** yang 100% identik bagi Mode Primary dan Mode Secondary.

#### Wireframe Layar 3 (Formulir 8 Domain Internal & Penguncian Shared Baseline)

```text
+-----------------------------------------------------------------------------------+
| FASE 3: SHARED INPUT BASELINE — DAERAH SASARAN: KOTA BATU                         |
| Status Baseline: [DRAFT - BELUM DIKUNCI]        Kontributor Aktif: 4 / 4 Login    |
+-----------------------------------------------------------------------------------+
| NAVIGASI 8 DOMAIN INTERNAL (KIRI)  | FORMULIR ISIAN DOMAIN AKTIF (KANAN)          |
|                                    |                                              |
| [v] 1. SDM & Kualitas Dosen        | Domain 5: Struktur Keuangan & Skema Biaya    |
| [v] 2. Kurikulum & Akademik        | Diisi oleh: Warek II & Bagian PMB            |
| [v] 3. Fasilitas & Infrastruktur   |                                              |
| [v] 4. Teknologi & Sistem Digital  | Kondisi Aktual UBHINUS saat ini:             |
| [>] 5. Keuangan & Skema Biaya      | +------------------------------------------+ |
| [ ] 6. Program & Ekosistem Komun.  | | UBHINUS memiliki skema cicilan SPP per   | |
| [ ] 7. Proses Bisnis & Layanan     | | bulan tanpa bunga dan kuota beasiswa     | |
| [ ] 8. Keterbatasan Sumber Daya    | | prestasi daerah hingga 50%, namun belum  | |
|                                    | | dikomunikasikan spesifik ke sekolah Batu.| |
| ---------------------------------- | +------------------------------------------+ |
| PROGRES KONTRIBUTOR                |                                              |
| - Wakil Rektor      [8/8 Selesai]  | Klasifikasi Awal (S/W):                      |
| - Dekan / WD        [6/8 Proses]   | (o) Kekuatan (Strength)  ( ) Kelemahan (W)   |
| - Kaprodi           [8/8 Selesai]  |                                              |
| - Pemasaran / PMB   [5/8 Proses]   | Bukti / Parameter Terukur (AQCD):            |
|                                    | [Peraturan Rektor No. 12/2025, 3 skema cicil]|
|                                    |                        [Simpan Domain 5]     |
+-----------------------------------------------------------------------------------+
| RINGKASAN SHARED BASELINE (OTOMATIS EKSTERNAL + KONSOLIDASI INTERNAL)             |
| Faktor Eksternal (Fase 2): O1..O4, T1..T3 (7 Faktor Terkunci)                     |
| Faktor Internal (UBHINUS): S1..S4, W1..W3 (7 Faktor Terkonsolidasi)               |
| Alternatif Strategi Tersegmentasi (4-5 Opsi Terkunci):                            |
|  [ALT-1] Paket Beasiswa Komunitas & Jalur Magang Industri Batu-Malang             |
|  [ALT-2] Kampanye Skema Cicilan Transparan + Kelas Hybrid Fleksibel               |
|  [ALT-3] ...                                                                      |
|                                       [Kunci & Bekukan Shared Input Baseline >]   |
+-----------------------------------------------------------------------------------+
```

**Spesifikasi Teknis Layar 3:**
- **Prinsip *Single Source of Truth*:** Begitu tombol `[Kunci & Bekukan Shared Input Baseline >]` ditekan, sistem menetapkan `baseline_status = 'frozen'` dan membangkitkan *hash* integritas (`baseline_hash`). Setelah dibekukan, faktor O/T, S/W, serta 4-5 Alternatif Strategi bersifat *read-only* agar Mode Primary dan Mode Secondary dijamin memproses input yang 100% identik.
- **Kriteria AQCD (David et al., 2023):** Setiap butir faktor internal dan eksternal yang dirangkum dilengkapi kolom parameter terukur (*Actionable, Quantitative, Comparative, Divisional*) sebelum masuk ke matriks QSPM.

---

### 4.4 Layar 4: Panel QSPM Mode Primary — Multi-Evaluator Dinamis (Fase 3A)

**Aktor:** Tim Strategis UBHINUS (3-4 orang untuk pilot tesis; arsitektur sistem mendukung $N$ evaluator dinamis melalui login akun individual).  
**Komponen Livewire:** `App\Livewire\Phase3\QspmPrimaryPanel`.  
**Tujuan:** Memfasilitasi pengisian Bobot ($W_i$) dan *Attractiveness Score* ($AS_{ij}$) secara mandiri oleh tiap evaluator, menghitung rata-rata (*mean*) panel, serta menjalankan kalkulasi deterministik $TAS_{ij} = W_i \times AS_{ij}$ dan $STAS_j = \sum TAS_{ij}$.

#### Wireframe Layar 4 (Matriks QSPM Multi-Evaluator Dinamis)

```text
+-----------------------------------------------------------------------------------+
| PANEL STRATEGIS: MODE PRIMARY (QSPM) — DAERAH: KOTA BATU                          |
| Evaluator Aktif: Dr. Ahmad (Dekan) | Tampilan: [Skor Saya] [Agregat Panel (4/4)]  |
+-----------------------------------------------------------------------------------+
| PANEL VALIDASI BOBOT REAL-TIME                                                    |
| Total Bobot Eksternal (O+T): 1.00 / 1.00 [VALID]                                  |
| Total Bobot Internal  (S+W): 1.00 / 1.00 [VALID]                                  |
+-----------------------------------------------------------------------------------+
| MATRIKS QSPM (REFERENSI DATA FASE 2 TERSEMAT)                                     |
| Faktor Kunci            | Bobot(W) | ALT-1: Magang+Kom | ALT-2: Cicilan+Hybrid   |
|                         |          | AS    | TAS       | AS    | TAS             |
| ------------------------+----------+-------+-----------+-------+-----------------+
| FAKTOR EKSTERNAL (O/T)  |          |       |           |       |                 |
| O1. Minat komunitas IT  | [0.18]   | [4 v] | 0.72      | [2 v] | 0.36            |
|     & magang (88% Fase2)|          |       |           |       |                 |
| T1. Persepsi kuliah     | [0.16]   | [3 v] | 0.48      | [4 v] | 0.64            |
|     mahal vs kerja      |          |       |           |       |                 |
| ... (O2..O4, T2..T3)    | ...      | ...   | ...       | ...   | ...             |
| ------------------------+----------+-------+-----------+-------+-----------------+
| FAKTOR INTERNAL (S/W)   |          |       |           |       |                 |
| S1. Skema cicilan 0%    | [0.15]   | [2 v] | 0.30      | [4 v] | 0.60            |
| W1. Belum ada jaringan  | [0.12]   | [4 v] | 0.48      | [1 v] | 0.12            |
|     mitra industri Batu |          |       |           |       |                 |
| ... (S2..S4, W2..W3)    | ...      | ...   | ...       | ...   | ...             |
| ========================+==========+=======+===========+=======+=================|
| SUM TOTAL ATTRACTIVENESS| 2.00     |       | 6.14      |       | 5.42            |
| SCORE (STAS)            |          |       | [RANK #1] |       | [RANK #2]       |
+-----------------------------------------------------------------------------------+
| CATATAN RASIONALITAS TIM STRATEGIS (WAJIB UNTUK KOMPONEN 7)                       |
| [ALT-1 unggul pada daya tarik pasar Batu, namun butuh penguatan mitra industri...] |
|                                                [Simpan Penilaian QSPM Evaluator]  |
+-----------------------------------------------------------------------------------+
```

**Spesifikasi Teknis & Matematis Layar 4:**
- **Dinamika Multi-Evaluator:** Setiap evaluator mengisi tabel `qspm_individual_scores` menggunakan akun loginnya masing-masing. Sistem menyimpan log skor individual untuk jejak audit (*audit trail*), lalu menghitung nilai konsensus panel dengan rata-rata aritmetika (*mean*) per faktor dan per alternatif:
  $$\bar{W}_i = \frac{1}{K}\sum_{k=1}^{K} W_{i,k}, \qquad \overline{AS}_{ij} = \frac{1}{K}\sum_{k=1}^{K} AS_{ij,k}$$
  di mana $K$ adalah jumlah evaluator aktif yang telah menyelesaikan pengisian (fleksibel untuk 3, 4, atau lebih evaluator).
- **Skala $AS_{ij}$ Terkunci:** Dropdown hanya mengizinkan nilai `1` (Tidak menarik), `2` (Agak menarik), `3` (Cukup menarik), `4` (Sangat menarik), atau `-` (`0` = Tidak relevan).
- **Penjaga Konsistensi Bobot:** Tombol finalisasi terkunci apabila $\sum W_{eksternal} \neq 1,00$ atau $\sum W_{internal} \neq 1,00$ (toleransi pembulatan `0.00`). Seluruh angka menggunakan `font-variant-numeric: tabular-nums`.

---

### 4.5 Layar 5: Panel AI-Assisted Mode Secondary ala JEV AI (Fase 3B)

**Aktor:** Peneliti / Tim Strategis UBHINUS (sebagai pengawas keputusan).  
**Komponen Livewire:** `App\Livewire\Phase3\AiAssistedSecondaryPanel`.  
**Tujuan:** Menjalankan evaluasi AI atas *Shared Input Baseline* yang 100% identik dengan Mode Primary, memisahkan penalaran kualitatif AI dari kalkulasi skor deterministik, serta memverifikasi 4 gerbang admisi Saup et al. (2026).

#### Wireframe Layar 5 (Evaluasi Rubrik AI & 4 Gerbang Admisi Saup et al.)

```text
+-----------------------------------------------------------------------------------+
| PANEL STRATEGIS: MODE SECONDARY (AI-ASSISTED ALA JEV AI) — DAERAH: KOTA BATU      |
| Baseline Hash: #8f3a19c (IDENTIK)  |  Gateway: 9Router/claude-3.5 (temp=0, JSON)  |
+-----------------------------------------------------------------------------------+
| STATUS EKSEKUSI & PEMISAHAN KALKULASI                                             |
| [1. Baca Baseline] -> [2. Skor & Bukti JSON (LLM)] -> [3. Agregasi Kode (Python)] |
+-----------------------------------------------------------------------------------+
| TABEL EVALUASI 4 DIMENSI RUBRIK TERUKUR (SKOR 1-4 DARI LLM, TOTAL DARI MESIN KODE)|
| Alternatif   | Kesesuaian | Kapabilitas | Kelayakan  | Dampak    | Skor Determin. |
| Strategi     | Pasar(30%) | Intern(25%) | Biaya(20%) | Saing(25%)| (Mesin Kode)   |
| -------------+------------+-------------+------------+-----------+----------------+
| ALT-1 Magang | 3.8 [Bukti]| 2.6 [Bukti] | 2.9 [Bukti]| 3.7 [Bukti]| 3.29 [RANK #1] |
| ALT-2 Cicil  | 3.2 [Bukti]| 3.6 [Bukti] | 3.5 [Bukti]| 2.9 [Bukti]| 3.30 -> 3.29?  |
| ...          | ...        | ...         | ...        | ...       | ...            |
+-----------------------------------------------------------------------------------+
| INSPEKSI BUKTI & PENALARAN (KLIK [Bukti] DI ATAS)                                 |
| Sel Terpilih: ALT-1 x Kapabilitas Internal (Skor LLM = 2.6 / 4.0)                 |
| Bukti Merujuk Data: [W1: Belum ada mitra industri Batu] & [S3: Lab TI memadai]    |
| Explainability AI : "Skor ditahan di 2.6 karena kesiapan mitra magang lokal di    |
|                      Kota Batu belum terbangun (W1), meski lab internal siap."    |
+-----------------------------------------------------------------------------------+
| CHECKLIST 4 GERBANG ADMISI (SAUP ET AL., 2026)                                    |
| [v] QUALITY        : Seluruh 4x4 sel rubrik terisi skor valid 1-4 tanpa null.     |
| [v] PROVENANCE     : 100% alasan merujuk ID faktor Fase 2 (O/T) & Internal (S/W). |
| [v] EXPLAINABILITY : Setiap skor disertai bukti spesifik & narasi kausalitas.     |
| [v] ACCOUNTABILITY : Keputusan final ditahan pada Status Pending Pimpinan UBHINUS.|
+-----------------------------------------------------------------------------------+
```

**Spesifikasi Teknis Layar 5:**
- **Anti-Halusinasi Matematika:** LLM hanya diizinkan mengeluarkan struktur JSON berisi skor integer/desimal rubrik (`1.0 - 4.0`), `referenced_factor_ids` (misal `["O1", "W1"]`), dan `rationale` per sel. Perhitungan bobot agregat (`0.30 * K1 + 0.25 * K2 + 0.20 * K3 + 0.25 * K4`) dieksekusi sepenuhnya oleh mesin kode Python/PHP secara deterministik.
- **Gerbang Admisi Otomatis:** Apabila ada satu skor yang tidak menyertakan `referenced_factor_ids` yang valid dari *Shared Input Baseline*, gerbang **Provenance** otomatis gagal (`FAIL`) dan sistem menolak menampilkan hasil ke Layar 6 sebelum dievaluasi ulang.

---

### 4.6 Layar 6: Halaman Rekomendasi 8 Komponen + Side-by-Side Comparison (Fase 3C)

**Aktor:** Pimpinan & Tim Strategis UBHINUS, serta Peneliti.  
**Komponen Livewire:** `App\Livewire\Phase3\DualModeComparisonView`.  
**Tujuan:** Menyajikan 8 komponen output yang seragam bagi kedua mode, membandingkan hasil Mode Primary (QSPM) vs Mode Secondary (AI-Assisted) secara berdampingan (*head-to-head*), memetakan *AI-Induced Deviation*, dan mencatat keputusan final manajemen (*Management Decision*) beserta evaluasi penerimaan sistem.

#### Wireframe Layar 6 (Komparasi Head-to-Head & Keputusan Manajemen)

```text
+-----------------------------------------------------------------------------------+
| REKOMENDASI 8 KOMPONEN & KOMPARASI HEAD-TO-HEAD — DAERAH: KOTA BATU               |
| Mode Tampilan: [Komparasi Berdampingan]  [Laporan 8 Komponen Cetak/PDF]           |
+-----------------------------------------------------------------------------------+
| METRIK KOMPARASI ILMIAH (BAB IV)                                                  |
| +-----------------------+ +-------------------------+ +-------------------------+ |
| | Spearman Rank (rho)   | | Top-Choice Match        | | AI-Induced Deviation    | |
| | rho = 0.90 (Selaras)  | | MATCH (ALT-1 = Rank #1) | | 2 Titik Koreksi Manusia | |
| +-----------------------+ +-------------------------+ +-------------------------+ |
+-----------------------------------------------------------------------------------+
| PERBANDINGAN BERDAMPINGAN (8 KOMPONEN OUTPUT SERAGAM)                             |
| Komponen 1-4 (Shared): Market Insight, Internal Condition, Strategic Gap, 4 Alts  |
| --------------------------------------------------------------------------------- |
| MODE PRIMARY (QSPM MANUSIA - #4338CA)   | MODE SECONDARY (AI-ASSISTED - #0F766E)  |
| ----------------------------------------+---------------------------------------- |
| 5. Strategic Evaluation (STAS):         | 5. Strategic Evaluation (Rubrik):       |
|    #1 ALT-1 (6.14) | #2 ALT-2 (5.42)    |    #1 ALT-1 (3.29) | #2 ALT-2 (3.24)    |
|                                         |                                         |
| 6. Recommended Strategy:                | 6. Recommended Strategy:                |
|    ALT-1: Paket Beasiswa Komunitas &    |    ALT-1: Paket Beasiswa Komunitas &    |
|    Jalur Magang Industri Batu-Malang    |    Jalur Magang Industri Batu-Malang    |
|                                         |                                         |
| 7. Strategic Rationale (A-B-C-D):       | 7. Strategic Rationale (A-B-C-D):       |
|    Tim menilai selisih ALT-1 cukup jauh |    AI menilai ALT-2 hampir menyamai     |
|    karena kepekaan sosiopolitik sekolah |    ALT-1 karena bobot kelayakan biaya   |
|    di Batu butuh jalur komunitas nyata. |    internal lebih siap di jangka pendek.|
+-----------------------------------------------------------------------------------+
| LOG PENYIMPANGAN (AI-INDUCED DEVIATION) & KEPUTUSAN MANAJEMEN (KOMPONEN 8)        |
| Catatan Koreksi Manusia vs AI: [Pimpinan mengoreksi skor kelayakan ALT-2 karena...] |
| Status Keputusan Pimpinan    : (o) Disetujui  ( ) Revisi  ( ) Ditolak             |
| Evaluasi Sistem (Skala 1-5)  : Kegunaan: [4/5] | Kepercayaan Algoritmik: [4/5]    |
|                                            [Sahkan Keputusan Strategis Daerah]    |
+-----------------------------------------------------------------------------------+
```

**Spesifikasi Teknis Layar 6:**
- **8 Komponen Output Seragam:** Komponen 1 (*Market Insight*), Komponen 2 (*Internal Condition*), Komponen 3 (*Strategic Gap*), dan Komponen 4 (*Strategic Alternatives*) ditarik dari *Shared Input Baseline* yang identik. Komponen 5 (*Strategic Evaluation*), Komponen 6 (*Recommended Strategy*), dan Komponen 7 (*Strategic Rationale*) ditampilkan berdampingan (*side-by-side*) antara Primary vs Secondary. Komponen 8 (*Management Decision*) mengunci otoritas akhir di tangan pimpinan UBHINUS.
- **Kalkulasi Statistik Komparasi:** Sistem menghitung korelasi peringkat **Spearman ($\rho$)** antara vektor peringkat STAS Mode Primary dan vektor peringkat rubrik Mode Secondary, memeriksa boolean **Top-Choice Match** (`primary_rank_1_id === secondary_rank_1_id`), dan menyediakan tabel isian terstruktur untuk mendokumentasikan **AI-Induced Deviation** (Kögel et al., 2026) serta skor evaluasi persepsi kegunaan dan *algorithmic trust* skala 1-5 (Heavin et al., 2026; Liu & Chen, 2026).

---

## 5. Arsitektur Komponen TALL Stack & Pemetaan Basis Data

Untuk memudahkan implementasi oleh **PEREKAYASA**, komponen antarmuka dipetakan langsung ke struktur direktori Laravel + Livewire v3 dan tabel PostgreSQL/Supabase:

| Layar Inti | Komponen Livewire v3 | Interaksi Alpine.js | Tabel PostgreSQL Utama |
|---|---|---|---|
| Layar 1 (Survei Mobile) | `Survey\RegionalSurveyWizard` | State langkah aktif, *live char counter*, `localStorage` draft guard, timer *speeding* | `survey_respondents`, `survey_responses`, `hygiene_logs` |
| Layar 2 (Insight & HITL) | `Phase2\MarketInsightDashboard`, `Phase2\HitlAuditWorkbench` | *Toggle* daerah Batu/Blitar, *blind reveal* panel audit, modal konfigurasi `ai_gateways` | `ai_gateways`, `llm_codings`, `hitl_audits`, `regional_insights` |
| Layar 3 (Profil Internal) | `Phase3\InternalProfileBaseline` | Navigasi tab 8 domain, indikator progres kontributor, konfirmasi *freeze baseline* | `internal_domains`, `swot_factors`, `strategic_alternatives`, `shared_baselines` |
| Layar 4 (QSPM Primary) | `Phase3\QspmPrimaryPanel` | Validasi real-time $\sum W = 1,00$, navigasi sel keyboard, *toggle* skor individu vs mean | `qspm_individual_scores`, `qspm_panel_aggregates` |
| Layar 5 (AI Secondary) | `Phase3\AiAssistedSecondaryPanel` | *Drawer* inspeksi bukti JSON per sel rubrik, *polling* status worker Python | `ai_evaluations`, `ai_admission_gates` |
| Layar 6 (Komparasi & Keputusan) | `Phase3\DualModeComparisonView` | *Switch* tampilan berdampingan vs cetak laporan, form *Management Decision* | `mode_comparisons`, `management_decisions`, `system_acceptance_logs` |

---

## 6. Rujukan Literatur Inti

Seluruh keputusan desain antarmuka, instrumen survei, protokol audit HITL, serta mekanisme komparasi Panel Strategis pada dokumen ini merujuk secara ketat pada daftar literatur inti dalam `PEMETAAN-JURNAL-FINAL.md`:

1. Bernhard-Harrer, J., & Pfaff, K. (2025). Question form matters: Examining trust in government through open and closed survey items. *Journal of Survey Statistics and Methodology*, 13(4), 370-392.
2. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
3. Burgess, T. J., et al. (2026). Inter-coder reliability in AI-assisted qualitative coding (rujukan *Krippendorff's Alpha* $\ge 0,80$ dalam `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md`).
4. David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
5. Dillman, D. A., Smyth, J. D., & Christian, L. M. (2014). *Internet, phone, mail, and mixed-mode surveys: The tailored design method* (4th ed.). John Wiley & Sons.
6. Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583-610.
7. Gottfried, J. (2024). Practices in data-quality evaluation: A large-scale review of online survey studies published in 2022. *Advances in Methods and Practices in Psychological Science*, 7(2), 1-7.
8. Heavin, C., Phillips-Wren, G., & Jefferson, T. (2026). An exploratory study of factors influencing the use of Generative AI for decision-making: a missing link. *Journal of Decision Systems*, 35(1), 2688525.
9. Hill, C., et al. (2026). Evaluasi *Cohen's Kappa* dan *Gwet's AC1* pada pengodean tematik berbantuan AI (rujukan dalam `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md`).
10. Kabel, D., Martin, J., Elg, M., & Witell, L. (2024). Capturing the voice of the customer: focus groups versus netnography? *Total Quality Management & Business Excellence*, 35(11-12), 1359-1377.
11. Kögel, D., Meile, S., & Canos-Daros, L. (2026). Who's Steering Whom and in What Direction? An Experiment on AI Versus Top Management Decision-Making in Projects. *Project Management Journal*, 57(2), 205-221.
12. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1-42.
13. Mehta, S., et al. (2025). Evaluasi halusinasi kutipan dan keterlacakan pada analisis kualitatif berbantuan LLM (rujukan dalam `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md`).
14. Paleardi, F., & Novello, M. (2025). From words to categories: Data quality and the methodological value of open-ended questions in classifying economic activities. *Quality & Quantity*.
15. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
