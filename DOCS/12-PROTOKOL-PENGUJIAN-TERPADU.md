# PROTOKOL PENGUJIAN TERPADU (END-TO-END TESTING & VALIDATION PROTOCOL)

## Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS)

| Parameter Dokumen | Spesifikasi |
|---|---|
| **Kode Dokumen** | `RANCANGAN-OPERASIONAL/12-PROTOKOL-PENGUJIAN-TERPADU.md` |
| **Versi & Tanggal** | Versi 1.0 (6 Desember 2026) |
| **Rujukan Baseline** | `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md` (Versi 4.0, Bab 7 & Bab 8) |
| **Korpus Literatur** | `PEMETAAN-JURNAL-FINAL.md` (50 Literatur Inti Terkurasi) |
| **Wilayah Uji (Fase 1-2)** | Kota Batu dan Kota/Kabupaten Blitar, Jawa Timur (100-150 responden valid/daerah; total 200-300) |
| **Arsitektur Sistem** | TALL Stack (Laravel 11/12, Livewire v3, Tailwind CSS, Alpine.js) + PostgreSQL/Supabase + Python FastAPI/CLI Worker |
| **AI Gateway** | Konfigurasi dinamis `ai_gateways` (OpenAI, Anthropic, OpenRouter, 9Router lokal via `/chat/completions`) |
| **Horizon Pelaksanaan** | 6 Bulan |

---

## 1. Arsitektur Pengujian Terpadu Hulu ke Hilir

Dokumen ini menetapkan prosedur pengujian, verifikasi teknis, audit reliabilitas ilmiah, dan validasi kelayakan manajerial untuk seluruh rangkaian model tiga fase. Pengujian dirancang mengikuti prinsip *Goal-Driven Execution* dan pemisahan tugas yang ketat: setiap keluaran fase wajib melewati gerbang mutu (*quality gate*) terukur sebelum data diizinkan mengalir ke fase berikutnya.

```mermaid
flowchart TD
    G0["Persiapan & Pembekuan Instrumen"] --> G1["Lapisan Uji 1: Pilot Test & Data Hygiene (Fase 1)"]
    G1 -->|"Valid >= 100-150/daerah & Sampah < 10%"| G2["Lapisan Uji 2: Reliabilitas LLM, Gateway & Anti-Halusinasi (Fase 2)"]
    G2 -->|"Kappa >= 0.75, AC1 >= 0.80, Halusinasi Kutipan = 0%"| DB["Shared Input Baseline Terkunci di PostgreSQL"]
    DB --> G3A["Lapisan Uji 3A: Verifikasi Deterministik QSPM (Mode Primary)"]
    DB --> G3B["Lapisan Uji 3B: Pemisahan Penalaran & Hitung Deterministik (Mode Secondary)"]
    G3B --> G4["Lapisan Uji 4: Audit 4 Gerbang Admisi Saup et al. (2026)"]
    G3A --> G5["Lapisan Uji 5: Komparasi Head-to-Head & Algorithmic Trust (Pimpinan UBHINUS)"]
    G4 --> G5
    G5 -->|"Skor Trust & Kegunaan >= 4.00/5.00"| REL["Rilis Rekomendasi Strategi & Artefak Tesis"]
```

### 1.1 Matriks Ringkasan 5 Lapisan Pengujian

| Lapisan Uji | Fase / Modul | Fokus Evaluasi | Metrik & Metode Utama | Ambang Batas Lulus (*Pass Criteria*) | Rujukan Inti |
|---|---|---|---|---|---|
| **Lapisan 1** | Fase 1 (Web Survei *Mobile-First*) | Keterbacaan, waktu isi, *attention check*, kebersihan teks | Pilot test ($n=15\text{--}20$), *cognitive interview*, skrip *data hygiene* otomatis | Sampel valid $\ge 100\text{--}150$/daerah; tingkat respons kosong/tak bermakna $< 10\%$; 0 penyebutan UBHINUS | Dillman et al. (2014); Gottfried (2024); Paleardi & Novello (2025) |
| **Lapisan 2** | Fase 2 (*Python AI Worker & Gateway*) | Stabilitas `temperature=0`, JSON strict, reliabilitas koding, anti-halusinasi | *Blind coding* HITL 20%–30% terstratifikasi, Kappa, Gwet's AC1, *substring match* | $\kappa \ge 0,75$; AC1 $\ge 0,80$; Krippendorff $\alpha \ge 0,80$; *strict hallucination rate* $= 0\%$ | Braun & Clarke (2022); Dunivin (2025); Mehta et al. (2025); Hill et al. (2026); Burgess et al. (2026) |
| **Lapisan 3** | Fase 3A & 3B (Panel Strategis) | Presisi matematis QSPM & determinisme kalkulasi Mode *Secondary* | *Unit test* bobot ($\sum W=1,00$), selisih hitung manual vs sistem | Selisih kalkulasi sistem vs hitung manual $= 0,0000$; 100% aritmatika dieksekusi kode (bukan LLM) | David et al. (2023); Setiyawan et al. (2025) |
| **Lapisan 4** | Fase 3B (Tata Kelola AI) | Kepatuhan 4 Gerbang Admisi & komparasi *Primary vs Secondary* | Audit *Quality, Provenance, Explainability, Accountability*; Spearman $\rho$, *Top-Choice Match* | 100% skor & alasan tertaut ke ID bukti Fase 2 & internal; status awal wajib `PENDING_MANAGEMENT_REVIEW` | Saup et al. (2026); Schulte & Kanbach (2026); Doshi et al. (2025); Kögel et al. (2026) |
| **Lapisan 5** | Fase 3C (Evaluasi Pimpinan UBHINUS) | Kegunaan manajerial, *Algorithmic Trust*, keselarasan nilai | Kuesioner skala Likert 1–5 (3–4 pimpinan UBHINUS) + umpan balik terbuka | Skor rata-rata tiap dimensi & keseluruhan $\ge 4,00$ dari 5,00 | Heavin et al. (2026); Liu & Chen (2026) |

---

## 2. Protokol Pengujian Fase 1: Pilot Test Kuesioner & Data Hygiene

Tujuan pengujian Fase 1 adalah memastikan instrumen web survei *mobile-first* (1 pertanyaan per layar dengan *progress bar*) mampu menjaring suara murni pasar secara nyaman, bebas bias merek, dan menghasilkan korpus teks bersih di Kota Batu dan Kota/Kabupaten Blitar.

### 2.1 Protokol Pilot Test ($n = 15\text{--}20$ Responden)

Sebelum survei disebarkan secara massal pada Bulan ke-2, dilakukan uji coba terbatas (*pilot test*) pada Bulan ke-1 terhadap **15 hingga 20 responden** yang merepresentasikan profil sasaran di Kota Batu dan Blitar (siswa SMA/SMK tingkat akhir atau *gap year*, mahasiswa aktif, orang tua/wali, dan pekerja/masyarakat umum termasuk segmen yang tidak berencana kuliah).

1. **Uji Keterbacaan & *Cognitive Interviewing* (Dillman et al., 2014):**
   - Sebanyak 5–6 responden pilot diamati langsung (atau via panggilan layar) saat mengisi di ponsel pintar (*mobile-first*) menggunakan teknik *think-aloud*.
   - Aspek yang diverifikasi: kejelasan istilah kasual pada tombol sikap (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung`), pemahaman terhadap dimensi D1–D8, serta kenyamanan mengetik alasan manual sepanjang 1–3 kalimat.
   - **Audit Bebas Bias Merek:** Peneliti memverifikasi 100% teks antarmuka, halaman pembuka, petunjuk, dan butir D1–D8 tidak mengandung kata "Universitas Bhinneka Nusantara", "UBHINUS", atau petunjuk implisit yang mengarah ke satu kampus tertentu. Konteks pertanyaan wajib seragam: *"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"*.

2. **Uji Alur Logika Segmen *Non-Consumer*:**
   - Pada Blok A (Skema Pembiayaan & Preferensi Mobilitas), responden yang memilih opsi **"Tidak Berencana / Tidak Berminat Kuliah"** wajib tetap diarahkan ke Blok B (D1–D8), bukan dikeluarkan (*screen-out*).
   - Pengujian memastikan skrip navigasi Livewire v3 tidak memblokir responden tersebut agar alasan penolakan/skeptisisme mereka terhadap kuliah PTS tetap terekam.

3. **Pengukuran Waktu Pengisian & *Survey Fatigue*:**
   - Sistem mencatat *timestamp* `started_at` (saat layar Blok A dimuat), `screen_timestamps` (waktu per layar D1–D8), dan `submitted_at`.
   - Target waktu pengisian wajar pada pilot test adalah **4 hingga 8 menit** untuk keseluruhan survei (Blok A + D1–D8 + 1 *attention check*). Jika median waktu pilot melebihi 12 menit atau tingkat *drop-off* pada D6–D8 melebihi 20%, redaksi pertanyaan disederhanakan sebelum *freeze* instrumen.

### 2.2 Spesifikasi Teknis *Attention Check* & *Data Hygiene Screening*

Mengacu pada Gottfried (2024) dan Paleardi & Novello (2025), setiap respons yang masuk ke PostgreSQL/Supabase melewati penyaringan kebersihan data dua lapis (otomatis oleh Laravel saat/pasca-submit dan verifikasi manual peneliti sebelum masuk ke Fase 2):

1. **Butir *Attention Check* Tunggal (Disisipkan di antara D4 dan D5):**
   - Format: Layar khusus bertajuk pengecekan fokus dengan instruksi eksplisit: *"Untuk memastikan Anda membaca dengan teliti, silakan pilih tombol `Netral / Tergantung` dan ketikkan kata `FOKUS BATU` (atau `FOKUS BLITAR`) pada kotak alasan di bawah ini."*
   - Aturan Penilaian: Respons ditandai `attention_passed = false` apabila tombol yang dipilih bukan `Netral / Tergantung` atau teks alasan tidak memuat kata kunci `FOKUS` (pencocokan *case-insensitive*).

2. **Empat Kriteria Eksklusi Otomatis (*Data Hygiene Flags*):**
   - `FLAG_INCOMPLETE`: Jumlah butir terjawab pada Blok B kurang dari 8 dari 8 butir inti (D1–D8).
   - `FLAG_SPEEDING`: Durasi total pengisian (`submitted_at - started_at`) kurang dari **60 detik** untuk keseluruhan blok inti, karena tidak memungkinkan secara kognitif membaca 8 pertanyaan dan mengetik minimal 15–20 karakter per alasan.
   - `FLAG_GIBBERISH_OR_DUPLICATE`:
     - Panjang teks alasan setelah `trim()` kurang dari **15 karakter** atau kurang dari **3 kata**; atau
     - Rasio karakter berulang identik (misal `aaaaaa` atau `asdfasdf`) atau simbol non-alfanumerik $> 40\%$; atau
     - Kesamaan teks identik (duplikasi *copy-paste* persis) pada $\ge 4$ dari 8 butir D1–D8 oleh responden yang sama.
   - `FLAG_ATTENTION_OR_DOMICILE`: Gagal *attention check* (`attention_passed = false`) atau domisili Blok A berada di luar Kota Batu dan Kota/Kabupaten Blitar.

### 2.3 Matriks Kasus Uji Fungsional & Data Hygiene Fase 1

| ID Uji | Skenario Pengujian | Input Simulasi | Keluaran Sistem yang Diharapkan | Status Target |
|---|---|---|---|---|
| `UJI-F1-01` | Navigasi *mobile-first* 1 pertanyaan/layar | Akses via viewport 360x800 px, isi Blok A hingga D8 | *Progress bar* bergerak proporsional (1/14 s.d. 14/14); tidak ada *horizontal overflow* | Lulus |
| `UJI-F1-02` | Alur responden *non-consumer* | Pilih "Tidak Berencana/Tidak Berminat Kuliah" di Blok A | Responden tetap masuk ke D1–D8; kolom `is_non_consumer = true` tersimpan | Lulus |
| `UJI-F1-03` | Validasi panjang minimum ketik manual | Ketik alasan 10 karakter (misal `"mahal sih"`) lalu klik Lanjut | Tombol Lanjut ditahan dengan pesan ramah: minimal 15 karakter (anjuran 1–3 kalimat) | Lulus |
| `UJI-F1-04` | Deteksi *speeding* | Submit form lengkap dengan durasi total 42 detik | Record tersimpan di tabel mentah dengan `hygiene_status = 'EXCLUDED_SPEEDING'` | Lulus |
| `UJI-F1-05` | Deteksi gagal *attention check* | Pilih `Ya, Worth It` pada layar *attention check* | Record ditandai `attention_passed = false` dan `hygiene_status = 'EXCLUDED_ATTENTION'` | Lulus |
| `UJI-F1-06` | Deteksi *copy-paste* identik | Tempel kalimat yang sama persis di D1, D2, D3, D4, D5 | Skrip *hygiene* menandai `hygiene_status = 'EXCLUDED_DUPLICATE_TEXT'` | Lulus |
| `UJI-F1-07` | Verifikasi kuota & rasio kebersihan korpus | Korpus uji 120 respons per daerah | Minimal 100–150 respons berstatus `VALID`; proporsi eksklusi/kosong $< 10\%$ | Lulus |

---

## 3. Protokol Pengujian Fase 2: Reliabilitas LLM, Stabilitas Gateway, & Anti-Halusinasi

Tujuan pengujian Fase 2 adalah membuktikan bahwa pipeline Python Worker yang berkomunikasi melalui *AI Gateway* menghasilkan koding tematik hibrida (deduktif-induktif, Braun & Clarke, 2022) yang stabil, konsisten dengan penilaian manusia, dan bebas 100% dari fabrikasi kutipan.

### 3.1 Uji Konektivitas & Kontrak *AI Gateway* (Adopsi Pola `RESMEET-STT/backend/src/ai.rs`)

Pipeline LLM pada Fase 2 dan Fase 3 Mode *Secondary* mengakses model melalui konfigurasi tabel `ai_gateways` (`id`, `provider_name`, `base_url`, `api_key`, `model_id`, `is_active`). Pengujian integrasi teknis wajib memverifikasi lima aturan kontrak berikut:

1. **Normalisasi URL Docker (`normalize_gateway_url`):**
   - Jika worker Python berjalan di dalam kontainer Docker (mendeteksi `host.docker.internal` pada `/etc/hosts`) dan `base_url` di database berisi `http://127.0.0.1:20128/v1` atau `http://localhost:20128/v1` (gateway lokal **9Router**), fungsi wajib mengonversi host menjadi `http://host.docker.internal:20128/v1` secara otomatis.
   - Endpoint akhir dibentuk menjadi `{normalized_base_url}/chat/completions` tanpa duplikasi garis miring.

2. **Kontrol Header & Parameter Deterministik:**
   - Setiap permintaan HTTP `POST` wajib menyertakan header `X-9Router-Token-Saver: off` agar *proxy* 9Router tidak memangkas instruksi *codebook* maupun mengubah persona sistem menjadi asisten pemrograman.
   - Jika `model_id` diawali `openrouter/` atau `base_url` memuat `openrouter.ai`, payload wajib menyertakan `"reasoning": {"enabled": false}` untuk mencegah pemborosan token penalaran internal yang tidak diperlukan pada ekstraksi JSON.
   - Parameter wajib: `"temperature": 0` dan `response_format` dengan **JSON Schema strict** (atau validasi Pydantic ketat di Python dengan mekanisme *retry* maksimal 2 kali jika struktur JSON meleset).

3. **Penjagaan Pemotongan Output (`finish_reason == "length"`):**
   - Jika respons JSON dari gateway mengembalikan `choices[0].finish_reason == "length"`, worker wajib menolak hasil parsial tersebut, melempar galat eksplisit (*truncated output*), dan tidak menyimpannya ke tabel hasil koding.

### 3.2 Uji Stabilitas `temperature = 0` & Pemrosesan *Per-Response*

Mengacu pada temuan Voutsa et al. (2025) mengenai *batch context dilution* dan *neutrality bias*, serta De Paoli (2024) mengenai reprodusibilitas `temperature = 0`:

- **Ukuran Unit Pemrosesan:** Teks diproses **per-respons** (atau *chunk* kecil maksimal 5 respons dengan `respondent_id` eksplisit), dilarang mengirim 50–100 respons sekaligus dalam satu *prompt*.
- **Protokol Uji Stabilitas (3-Run Repeatability Test):**
  - Ambil 30 respons acak (15 Kota Batu, 15 Blitar).
  - Jalankan pipeline Fase 2 sebanyak **3 kali berturut-turut** ($R_1, R_2, R_3$) dengan `temperature = 0` dan *prompt* identik.
  - **Kriteria Lulus:**
    - *JSON Schema Conformance Rate* $= 100\%$ (seluruh 90 keluaran valid sesuai skema Pydantic).
    - *Exact Code Agreement* antar-run $\ge 95\%$ (memperhitungkan variasi minor *floating-point* GPU pada API komersial).

### 3.3 Protokol Audit *Human-in-the-Loop* (HITL) — *Blind Coding* 20%–30%

Sesuai Dunivin (2025), Mehta et al. (2025), Hill et al. (2026), dan Burgess et al. (2026), validasi ilmiah Fase 2 dijalankan melalui audit manual *blind coding*:

1. **Penarikan Sampel Terstratifikasi (20%–30% Korpus Bersih):**
   - Jika korpus bersih berjumlah 200–300 responden, ditarik sampel acak terstratifikasi sebanyak **20%–30%** (yakni **40 hingga 90 responden**, atau setara **320 hingga 720 pasang teks D1–D8**).
   - Strata wajib seimbang berdasarkan: (a) Daerah (Kota Batu 50% vs Blitar 50%) dan (b) Polaritas tombol sikap Blok B (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung`).

2. **Prosedur *Blind Coding* Independen:**
   - Peneliti (pengode manusia) mengodekan seluruh sampel audit menggunakan *codebook* deduktif-induktif yang sama **tanpa melihat** label, `rationale` (*Chain-of-Thought*), maupun kutipan yang dihasilkan LLM.
   - Hasil koding manusia disimpan dalam berkas/tabel terpisah sebelum digabungkan dengan tabel keluaran LLM untuk perhitungan statistik reliabilitas.

3. **Perhitungan Reliabilitas Antar-Pengode (*Inter-Coder Reliability* / ICR):**
   - Dihitung menggunakan skrip Python (`scikit-learn` / `irrCAC` / `krippendorff`) pada tiga metrik:
     - **Cohen's Kappa ($\kappa$):** Target kelulusan **$\kappa \ge 0,75$** (kategori *substantial to almost perfect agreement*).
     - **Gwet's AC1:** Target kelulusan **$AC1 \ge 0,80$**. Metrik ini wajib dihitung sebagai pengaman metodologis terhadap *Kappa Paradox* apabila prevalensi satu kode sangat dominan atau sangat jarang (Hill et al., 2026).
     - **Krippendorff's Alpha ($\alpha$):** Target kelulusan **$\alpha \ge 0,80$** (Burgess et al., 2026) untuk mengakomodasi koding multi-label dan data nominal/ordinal.

4. **Protokol Iterasi Perbaikan (Jika Skor Di Bawah Ambang):**
   - Jika $\kappa < 0,75$ atau $AC1 < 0,80$, seluruh proses koding korpus penuh **ditahan**.
   - Peneliti memeriksa matriks konfusi (*confusion matrix*) dan kolom `rationale` (CoT) LLM untuk mengidentifikasi definisi kode yang ambigu (Dunivin, 2025).
   - Definisi *codebook* dan *system prompt* direvisi dengan aturan afirmatif yang eksplisit, lalu diuji ulang pada subsampel baru 20% hingga seluruh metrik ICR melampaui ambang batas.

### 3.4 Uji Anti-Halusinasi Kutipan (*Provenance Verification*)

Mengacu pada klasifikasi kesalahan kutipan oleh Hill et al. (2026) dan temuan modifikasi kutipan oleh Mehta et al. (2025), setiap kutipan verbatim yang dikeluarkan LLM wajib melewati verifikasi otomatis terhadap basis data mentah Fase 1:

1. **Algoritma Pencocokan Otomatis (Python Worker):**
   - Setiap objek keluaran LLM wajib memuat `respondent_id`, `dimension_code` (D1–D8), `theme_code`, `rationale`, dan `verbatim_quote`.
   - Skrip melakukan normalisasi spasi dan tanda baca ringan, lalu memeriksa apakah `verbatim_quote` merupakan **exact substring** dari kolom `raw_reason_text` milik `respondent_id` dan `dimension_code` tersebut di PostgreSQL.
   - Apabila gagal *exact match*, dilakukan *fuzzy matching* (Levenshtein ratio) hanya untuk mendiagnosis jenis kesalahan (salah ketik spasi vs perubahan kata), namun status tetap dicatat sebagai kegagalan *strict provenance*.

2. **Definisi & Ambang Batas Halusinasi:**
   - **Strict Hallucination Rate:** Persentase kutipan yang tidak ditemukan secara persis (*exact substring*) pada teks asli `respondent_id` terkait (termasuk kutipan rekaan, penggabungan dua kalimat berbeda yang mengubah makna, atau salah atribusi `respondent_id`). **Ambang batas kelulusan mutlak: $0\%$**.
   - **Tindakan Korektif:** Apabila ditemukan $\ge 1$ kutipan yang gagal *exact substring match*, pipeline otomatis menolak record tersebut dan memicu *retry* dengan instruksi penyalinan verbatim atau menandainya untuk inspeksi manual sebelum *Regional Market Insight Profile* diterbitkan.

### 3.5 Matriks Kasus Uji Pipeline Fase 2

| ID Uji | Skenario Pengujian | Kondisi / Input Uji | Kriteria Lulus |
|---|---|---|---|
| `UJI-F2-01` | Normalisasi URL 9Router di Docker | `base_url = "http://localhost:20128/v1"` di dalam container | Permintaan terkirim ke `http://host.docker.internal:20128/v1/chat/completions` |
| `UJI-F2-02` | Verifikasi header 9Router & OpenRouter | Inspeksi payload HTTP keluar | Header `X-9Router-Token-Saver: off` ada; `temperature: 0`; `reasoning.enabled: false` (jika OpenRouter) |
| `UJI-F2-03` | Penanganan respons terpotong | Simulasi `finish_reason: "length"` dari mock gateway | Worker melempar exception, tidak menyimpan JSON parsial ke DB |
| `UJI-F2-04` | Uji stabilitas 3-run `temperature=0` | 30 respons diproses 3 kali identik | 100% JSON valid; konsistensi label antar-run $\ge 95\%$ |
| `UJI-F2-05` | Uji reliabilitas HITL *blind coding* | 25% sampel terstratifikasi (Kota Batu & Blitar) | $\kappa \ge 0,75$, Gwet's $AC1 \ge 0,80$, Krippendorff's $\alpha \ge 0,80$ |
| `UJI-F2-06` | Uji anti-halusinasi kutipan | Seluruh kutipan keluaran LLM pada korpus penuh | *Strict Hallucination Rate* $= 0\%$ (100% *exact substring match* ke `respondent_id` asli) |
| `UJI-F2-07` | Deteksi *neutrality bias* LLM | Uji pada 20 respons bernada kritis implisit (`Gak sih`) | Akurasi klasifikasi polaritas sentimen LLM vs label tombol/manusia $\ge 85\%$ |

---

## 4. Protokol Pengujian Fase 3A & 3B: Verifikasi Deterministik QSPM & Mode Secondary

Tujuan pengujian pada tahap ini adalah memastikan integritas *Shared Input Baseline* serta menjamin akurasi matematis absolut (kesalahan hitung $= 0$) baik pada **Mode Primary (QSPM Multi-Evaluator)** maupun **Mode Secondary (AI-Assisted ala JEV AI)**.

### 4.1 Uji Integritas *Shared Input Baseline*

Sebelum Mode *Primary* dan Mode *Secondary* dieksekusi, sistem wajib mengunci satu *snapshot* basis data untuk masing-masing daerah (Kota Batu dan Blitar) yang berisi:
1. **Faktor Eksternal (6–8 Faktor O/T):** Ditarik langsung dari *Regional Market Insight Profile* Fase 2.
2. **Faktor Internal UBHINUS (6–8 Faktor S/W):** Hasil agregasi 8 domain internal yang diinputkan oleh 3–4 pemangku kepentingan (Wakil Rektor, Dekan/WD, Kaprodi, Pemasaran/PMB).
3. **Alternatif Strategi Tersegmentasi (4–5 Alternatif):** Terkunci dengan status `LOCKED_FOR_EVALUATION` sebelum panel menilai.

Pengujian memverifikasi bahwa *checksum* / `baseline_snapshot_id` yang dibaca oleh modul QSPM (*Primary*) dan modul Python AI Worker (*Secondary*) adalah **100% identik**. Perubahan pada faktor atau alternatif setelah evaluasi dimulai diblokir oleh sistem kecuali dilakukan *reset* sesi evaluasi secara eksplisit.

### 4.2 Verifikasi Unit Matematis Deterministik QSPM (Mode Primary)

Sistem web Panel Strategis mendukung **multi-evaluator dinamis**: setiap anggota tim strategis UBHINUS (pilot tesis: 3–4 orang, fleksibel jika bertambah/berkurang) masuk menggunakan akun masing-masing dan menginput bobot $W$ serta skor daya tarik $AS$ secara independen.

#### A. Aturan Matematis yang Diuji
Misalkan terdapat $K$ evaluator aktif ($k = 1, \dots, K$), $M_{ext}$ faktor eksternal, $M_{int}$ faktor internal, dan $J$ alternatif strategi ($j = 1, \dots, J$):

1. **Validasi Bobot per Evaluator ($W_{i,k}$):**
   - Setiap evaluator wajib memastikan $\sum_{i \in \text{Eksternal}} W_{i,k} = 1,00$ dan $\sum_{i \in \text{Internal}} W_{i,k} = 1,00$ (toleransi pembulatan sistem $\le 0,0001$). Tombol "Simpan & Kunci Penilaian" nonaktif jika jumlah bobot tidak sama dengan $1,00$.
2. **Agregasi Rata-Rata Panel (Mean):**
   - Bobot konsensus panel per faktor: $\bar{W}_i = \frac{1}{K} \sum_{k=1}^{K} W_{i,k}$. Secara matematis, karena setiap evaluator memiliki jumlah bobot $1,00$, maka $\sum \bar{W}_{ext} = 1,00$ dan $\sum \bar{W}_{int} = 1,00$ tetap terpenuhi secara eksak.
   - Skor Daya Tarik konsensus per faktor $i$ dan strategi $j$: $\overline{AS}_{ij} = \frac{1}{K} \sum_{k=1}^{K} AS_{ij,k}$, di mana $AS_{ij,k} \in \{0, 1, 2, 3, 4\}$ (nilai $0$ merepresentasikan tanda strip `-` / tidak relevan).
3. **Kalkulasi $TAS$ dan $STAS$:**
   - $TAS_{ij} = \bar{W}_i \times \overline{AS}_{ij}$
   - $STAS_j = \sum_{i=1}^{M_{ext} + M_{int}} TAS_{ij}$
4. **Audit Log Individual:** Sistem wajib menyimpan seluruh baris $(k, i, j, W_{i,k}, AS_{ij,k})$ pada tabel `qspm_individual_scores` agar kontribusi tiap evaluator dapat diaudit.

#### B. Simulasi Uji Hitung Manual vs. Sistem (Kasus Uji Konkret Kota Batu)

Berikut adalah dataset uji unit deterministik (disederhanakan 4 faktor: 2 Eksternal, 2 Internal; 3 Evaluator $E_1, E_2, E_3$; 2 Alternatif Strategi $S_1, S_2$) untuk memverifikasi selisih hitung manual = 0:

| Kode Faktor | Faktor Kunci | $W_{E1}$ | $W_{E2}$ | $W_{E3}$ | $\bar{W}_i$ | $AS_{S1}$ ($E_1,E_2,E_3$) | $\overline{AS}_{S1}$ | $TAS_{S1}$ | $AS_{S2}$ ($E_1,E_2,E_3$) | $\overline{AS}_{S2}$ | $TAS_{S2}$ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `O1` | Tuntutan komunitas IT & kreatif lokal (Batu) | 0,60 | 0,50 | 0,70 | **0,6000** | 4, 4, 4 | **4,0000** | **2,4000** | 2, 3, 1 | **2,0000** | **1,2000** |
| `T1` | Persaingan PTS Malang Raya yang dekat | 0,40 | 0,50 | 0,30 | **0,4000** | 3, 3, 3 | **3,0000** | **1,2000** | 2, 2, 2 | **2,0000** | **0,8000** |
| *Subtotal Eksternal* | | *1,00* | *1,00* | *1,00* | ***1,0000*** | | | ***3,6000*** | | | ***2,0000*** |
| `S1` | Ekosistem lab & komunitas AI/ML aktif | 0,55 | 0,65 | 0,60 | **0,6000** | 4, 3, 4 | **3,6667** | **2,2000** | 1, 2, 1 | **1,3333** | **0,8000** |
| `W1` | Anggaran promosi luring terbatas | 0,45 | 0,35 | 0,40 | **0,4000** | 2, 2, 2 | **2,0000** | **0,8000** | 0, 0, 0 | **0,0000** | **0,0000** |
| *Subtotal Internal* | | *1,00* | *1,00* | *1,00* | ***1,0000*** | | | ***3,0000*** | | | ***0,8000*** |
| **TOTAL ($STAS_j$)** | | | | | | | | **6,6000** | | | **2,8000** |

*Catatan Verifikasi Presisi:* Pada faktor `S1`, $\overline{AS}_{S1} = (4+3+4)/3 = 11/3 = 3,666666...$, sehingga dalam aritmatika eksak $TAS_{S1} = 0,60 \times (11/3) = 2,2000$. Sistem wajib menghitung menggunakan presisi penuh (`DECIMAL(10,6)` atau `float64` sebelum pembulatan tampilan 4 desimal) agar tidak terjadi galat pembulatan prematur ($0,60 \times 3,67 = 2,202$). **Kriteria Lulus:** $|STAS_{\text{sistem}} - STAS_{\text{manual\_eksak}}| = 0,0000$.

### 4.3 Verifikasi Pemisahan Penalaran & Kalkulasi Deterministik (Mode Secondary)

Pada Mode *Secondary* (ala JEV AI), risiko utama LLM adalah halusinasi aritmatika saat menjumlahkan atau membobotkan skor (Schulte & Kanbach, 2026). Oleh karena itu, pengujian unit memverifikasi pemisahan tegas berikut:

1. **Tugas Eksklusif LLM (Penalaran & Ekstraksi Skor Rubrik):**
   - LLM hanya mengevaluasi 4–5 alternatif strategi terhadap **4 dimensi rubrik terukur** (*Kesesuaian Pasar Daerah*, *Kesiapan Kapabilitas Internal*, *Kelayakan Sumber Daya/Biaya*, *Dampak Daya Saing*).
   - LLM wajib mengeluarkan JSON berisi skor integer $\in \{1, 2, 3, 4\}$ dan daftar `evidence_refs` (ID bukti Fase 2 & ID domain internal) beserta alasan naratif per dimensi. **LLM dilarang keras menghitung total skor, rata-rata, atau peringkat.**
2. **Tugas Eksklusif Mesin Kode (Python/Laravel):**
   - Skrip deterministik membaca JSON skor rubrik dari LLM, menerapkan bobot rubrik yang telah ditetapkan, menghitung skor total komposit, mengurutkan peringkat alternatif 1 hingga $J$, dan memverifikasi bahwa pemenang peringkat 1 konsisten dengan skor komposit tertinggi.

### 4.4 Matriks Kasus Uji Matematis Fase 3

| ID Uji | Skenario Pengujian | Input / Kondisi Uji | Kriteria Lulus |
|---|---|---|---|
| `UJI-F3M-01` | Validasi penolakan bobot QSPM $\ne 1,00$ | Evaluator menginput $\sum W_{ext} = 0,95$ | Form Livewire menolak submit dan menampilkan selisih $-0,05$ |
| `UJI-F3M-02` | Dinamika jumlah evaluator (3 vs 4 orang) | Tambah evaluator ke-4 setelah 3 evaluator selesai | Rata-rata $\bar{W}_i$ dan $\overline{AS}_{ij}$ terhitung ulang otomatis untuk $K=4$; log 3 evaluator lama tetap utuh |
| `UJI-F3M-03` | Penanganan nilai tidak relevan (`-` / 0) | Evaluator memilih `-` pada faktor `W1` untuk $S_2$ | Sistem mengonversi ke `0`, menghitung $TAS = 0,0000$, dan tidak menolaknya sebagai *null error* |
| `UJI-F3M-04` | Uji selisih hitung manual vs sistem QSPM | Dataset simulasi Tabel 4.2 ($S_1$ dan $S_2$) | $STAS_{S1} = 6,6000$, $STAS_{S2} = 2,8000$; selisih sistem vs manual $= 0,0000$ |
| `UJI-F3M-05` | Pemisahan aritmatika Mode *Secondary* | JSON skor rubrik 4 dimensi untuk 5 strategi | LLM tidak menghasilkan angka total; mesin kode menghitung skor komposit & peringkat dengan selisih $= 0$ |
| `UJI-F3M-06` | Isolasi *Shared Input Baseline* | Cek `baseline_snapshot_id` pada Mode *Primary* & *Secondary* | Kedua mode membaca ID *snapshot*, daftar faktor O/T/S/W, dan 4–5 strategi yang 100% identik |

---

## 5. Protokol Pengujian Integrasi 4 Gerbang Admisi Saup et al. (2026) & Komparasi Head-to-Head

Berdasarkan Saup et al. (2026), transisi AI generatif dari sekadar uji coba (*pilot*) menjadi sistem pendukung keputusan formal rentan mengalami empat mode kegagalan: *gate superficiality*, *role drift pada HITL*, *metric myopia*, dan *pilot habituation*. Untuk mencegahnya, setiap keluaran Mode *Secondary* wajib lulus uji integrasi **4 Gerbang Admisi** sebelum diizinkan tampil pada dasbor komparasi pimpinan UBHINUS.

```mermaid
sequenceDiagram
    participant DB as Shared Input Baseline
    participant AI as Python AI Worker (Secondary)
    participant GATE as Validator 4 Gerbang Admisi
    participant UI as Web Panel Strategis (Laravel)
    participant MGT as Pimpinan UBHINUS

    DB->>AI: Kirim Snapshot Identik (Fase 2 + Internal + Strategi)
    AI->>GATE: Output JSON (Skor Rubrik 1-4 + Bukti + Rationale)
    GATE->>GATE: Gerbang 1 (Quality): Cek kelengkapan & range 1-4
    GATE->>GATE: Gerbang 2 (Provenance): Cek validitas ID Fase 2 & Internal di DB
    GATE->>GATE: Gerbang 3 (Explainability): Cek 8 komponen & Rationale A-B-C-D
    GATE->>UI: Gerbang 4 (Accountability): Simpan status PENDING_MANAGEMENT_REVIEW
    UI->>MGT: Tampilkan Side-by-Side (Primary QSPM vs Secondary AI)
    MGT->>UI: Eksekusi Management Decision (Approve / Revise / Reject + Alasan)
```

### 5.1 Spesifikasi Uji 4 Gerbang Admisi (Saup et al., 2026)

1. **Gerbang 1 — *Quality Gate* (Kelengkapan & Validitas Struktural):**
   - Memastikan 100% sel matriks evaluasi pada 4–5 alternatif strategi $\times$ 4 dimensi rubrik terisi nilai integer valid $\{1, 2, 3, 4\}$ tanpa nilai `null`, `NaN`, atau teks di luar skema.
   - Memastikan seluruh **8 komponen output seragam** (*Market Insight*, *Internal Condition*, *Strategic Gap*, *Strategic Alternatives*, *Strategic Evaluation*, *Recommended Strategy*, *Strategic Rationale*, dan *Management Decision*) terisi lengkap.

2. **Gerbang 2 — *Provenance Gate* (Keterlusuran Bukti ke Basis Data):**
   - Setiap skor rubrik yang dihasilkan AI wajib menyertakan minimal 1 `evidence_ref` valid.
   - Validator Laravel/Python melakukan kueri verifikasi (*referential integrity check*) terhadap tabel `phase2_market_insights` / `phase1_responses` (untuk bukti eksternal) dan `phase3_internal_profiles` (untuk bukti internal UBHINUS).
   - **Kriteria Lulus:** $100\%$ `evidence_ref` berstatus *resolved* (ada di database dan berasal dari daerah sasaran yang sesuai). Jika ada referensi fiktif atau lintas daerah (misal mengutip data Blitar untuk rekomendasi Kota Batu), gerbang langsung memblokir keluaran (`GATE_PROVENANCE_FAILED`).

3. **Gerbang 3 — *Explainability Gate* (Keterbacaan & Rasionalitas A-B-C-D):**
   - Memastikan setiap skor memiliki narasi alasan yang spesifik dan *Strategic Rationale* mengikuti struktur A-B-C-D yang mudah dipindai pimpinan: (A) Kesesuaian dengan profil *worth it* daerah, (B) Kesiapan kapabilitas internal UBHINUS, (C) Analisis risiko & biaya eksekusi, serta (D) Alasan keunggulan dibanding alternatif lain.
   - Diuji melalui inspeksi antarmuka: ketika pimpinan mengklik sel skor pada tabel Mode *Secondary*, panel samping (*drawer/modal*) menampilkan alasan beserta kutipan verbatim terverifikasi Fase 2.

4. **Gerbang 4 — *Accountability Gate* (Otoritas Final Manajemen):**
   - Sistem menerapkan kontrol akses berbasis peran (*Role-Based Access Control*): akun AI Worker hanya memiliki izin `INSERT` dengan status terkunci `PENDING_MANAGEMENT_REVIEW`.
   - Status keputusan hanya dapat diubah menjadi `APPROVED`, `REVISED`, atau `REJECTED` oleh akun terautentikasi milik pimpinan UBHINUS, disertai kolom wajib catatan rasionalitas keputusan (*Management Decision Log*).

### 5.2 Protokol Pengujian Modul Komparasi *Head-to-Head* (*Primary* vs. *Secondary*)

Modul komparasi dijalankan terpisah untuk **Kota Batu** dan **Kota/Kabupaten Blitar**, memverifikasi tiga metrik analitik Bab IV:
1. **Korelasi Peringkat Spearman ($\rho$):** Sistem menghitung $\rho = 1 - \frac{6 \sum d_j^2}{J(J^2 - 1)}$ antara peringkat strategi Mode *Primary* (QSPM) dan Mode *Secondary* (AI-Assisted). Pengujian memverifikasi rumus Spearman pada $J=4$ dan $J=5$ alternatif terhadap hasil perhitungan `scipy.stats.spearmanr` (selisih $= 0,0000$).
2. ***Top-Choice Match* (Doshi et al., 2025):** Indikator biner (`MATCH` / `DIVERGENT`) apakah strategi peringkat 1 pada QSPM identik dengan strategi peringkat 1 pada Mode *Secondary*.
3. **Log *AI-Induced Deviation* (Kögel et al., 2026; Srinivas & Chetan, 2026):** Apabila terjadi perbedaan peringkat atau koreksi manajemen terhadap rekomendasi AI, form sistem mewajibkan pencatatan kategori penyimpangan (misal: *Kepekaan Sosiopolitik Lokal*, *Keterbatasan Kapasitas SDM Aktual*, *Pertimbangan Budaya Organisasi*, atau *Koreksi Bias Analitis Manusia*).

### 5.3 Matriks Kasus Uji Integrasi 4 Gerbang & Komparasi

| ID Uji | Gerbang / Modul | Skenario Pengujian | Kriteria Lulus |
|---|---|---|---|
| `UJI-G4-01` | *Quality Gate* | Injeksi JSON Mode *Secondary* dengan 1 skor bernilai `5` (di luar 1–4) | Validator menolak keluaran dengan kode `ERR_QUALITY_OUT_OF_RANGE` |
| `UJI-G4-02` | *Provenance Gate* | Injeksi `evidence_ref` palsu (`RESP-9999`) atau milik daerah lain | Validator memblokir rilis dengan kode `ERR_PROVENANCE_UNRESOLVED` |
| `UJI-G4-03` | *Explainability Gate* | Klik sel skor strategi pada dasbor Web Panel Strategis | Modal menampilkan alasan spesifik + kutipan verbatim Fase 2 yang terhubung |
| `UJI-G4-04` | *Accountability Gate* | Percobaan API `PATCH` status ke `APPROVED` menggunakan token AI Worker | Ditolak HTTP `403 Forbidden`; hanya akun pimpinan UBHINUS yang diizinkan |
| `UJI-G4-05` | Komparasi Spearman & *Top-Choice* | Peringkat Primary `[1,2,3,4]` vs Secondary `[1,3,2,4]` | Sistem menampilkan $\rho = 0,8000$ dan `Top-Choice Match = MATCH` |
| `UJI-G4-06` | Pencatatan *AI-Induced Deviation* | Pimpinan memilih `REVISED` karena faktor sosiopolitik lokal | Sistem mewajibkan pengisian kategori deviasi dan alasan sebelum simpan berhasil |

---

## 6. Protokol Uji Kelayakan Manajerial & *Algorithmic Trust* (Pimpinan UBHINUS)

Tahap pengujian terakhir (Bulan ke-5) mengevaluasi keberterimaan sistem secara nyata oleh pengambil keputusan di Universitas Bhinneka Nusantara.

### 6.1 Subjek & Prosedur Pelaksanaan

- **Subjek Uji:** 3 hingga 4 pemangku kepentingan kunci UBHINUS yang terlibat dalam Panel Strategis (unsur Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB).
- **Prosedur:** Kuesioner evaluasi diisi **setelah** seluruh pimpinan menyelesaikan sesi simulasi langsung (*hands-on*) untuk kedua daerah sasaran (Kota Batu dan Blitar), meliputi: (1) meninjau *Market Insight* Fase 2, (2) menginput/memverifikasi Kondisi Internal, (3) melakukan penilaian QSPM Mode *Primary*, (4) meninjau keluaran Mode *Secondary* dan bukti *provenance*-nya, serta (5) menetapkan keputusan akhir pada dasbor komparasi *head-to-head*.

### 6.2 Instrumen Kuesioner Evaluasi Manajerial (Skala Likert 1–5)

Seluruh butir menggunakan skala Likert 5 poin (`1 = Sangat Tidak Setuju`, `2 = Tidak Setuju`, `3 = Netral`, `4 = Setuju`, `5 = Sangat Setuju`), diadaptasi dari konstruk *Perceived Usefulness*, *Trust*, dan *Personal/Organizational Values* (Heavin et al., 2026) serta *Algorithmic Trust* dalam *hybrid-sequential decision making* (Liu & Chen, 2026):

| Kode | Dimensi Evaluasi | Butir Pernyataan Kuesioner | Rujukan Konstruk |
|---|---|---|---|
| `PU-1` | *Perceived Usefulness* | Model tiga fase ini membantu pimpinan memahami perbedaan kebutuhan pasar antar-daerah (Kota Batu vs Blitar) secara lebih tajam dibanding intuisi semata. | Heavin et al. (2026) |
| `PU-2` | *Perceived Usefulness* | Ringkasan *Market Insight* Fase 2 mempercepat penyusunan dan evaluasi alternatif strategi penetrasi pasar UBHINUS. | Heavin et al. (2026) |
| `PU-3` | *Perceived Usefulness* | Tampilan komparasi berdampingan (*Primary* QSPM vs *Secondary* AI) memberikan sudut pandang tambahan yang bermanfaat sebelum keputusan dikunci. | Liu & Chen (2026) |
| `PU-4` | *Perceived Usefulness* | Secara keseluruhan, sistem Panel Strategis *Dual-Mode* ini layak digunakan sebagai alat bantu perumusan strategi PMB UBHINUS. | Heavin et al. (2026) |
| `AT-1` | *Algorithmic Trust* | Saya dapat menelusuri dasar bukti (*provenance*) dari setiap skor dan rekomendasi yang ditampilkan oleh Mode *Secondary* AI. | Liu & Chen (2026); Saup et al. (2026) |
| `AT-2` | *Algorithmic Trust* | Pemisahan antara penalaran AI dan perhitungan skor deterministik membuat saya yakin hasil evaluasi AI bebas dari kesalahan hitung. | Saup et al. (2026) |
| `AT-3` | *Algorithmic Trust* | Penjelasan rasionalitas (*explainability*) Mode *Secondary* cukup transparan sehingga pimpinan tidak merasa berhadapan dengan "kotak hitam". | Liu & Chen (2026) |
| `AT-4` | *Algorithmic Trust* | Saya memercayai rekomendasi Mode *Secondary* sebagai bahan pertimbangan (asistensi) sepanjang keputusan akhir tetap di tangan pimpinan. | Liu & Chen (2026) |
| `VA-1` | *Value Alignment* | Rekomendasi strategi yang dihasilkan sistem selaras dengan misi, kapasitas riil, dan nilai-nilai akademik UBHINUS. | Heavin et al. (2026) |
| `VA-2` | *Value Alignment* | Fitur koreksi dan catatan *Management Decision* menjaga agar pertimbangan etika, budaya lokal, dan kebijakan kampus tetap terlindungi. | Heavin et al. (2026); Kögel et al. (2026) |
| `VA-3` | *Value Alignment* | Penggunaan AI dalam panel strategis ini tidak mengambil alih akuntabilitas pimpinan, melainkan memperkuat tata kelola keputusan. | Saup et al. (2026) |
| `US-1` | *Usability & Adoption* | Antarmuka Web Panel Strategis mudah dipahami dan dioperasikan oleh pimpinan tanpa memerlukan keahlian teknis pemrograman. | Dillman et al. (2014) |
| `US-2` | *Usability & Adoption* | Format 8 komponen output yang seragam memudahkan dokumentasi rapat pimpinan dan pelaporan tindak lanjut ke unit kerja. | Baseline Bab 5.4 |

**Pertanyaan Terbuka Pendamping (2 Butir):**
1. *Pada titik mana penilaian AI (Mode Secondary) paling berbeda atau perlu dikoreksi oleh pertimbangan pimpinan UBHINUS, dan mengapa?*
2. *Perbaikan apa yang paling diperlukan agar sistem Panel Strategis ini dapat diadopsi secara rutin pada siklus PMB tahunan UBHINUS?*

### 6.3 Kriteria Kelulusan Evaluasi Pimpinan

- **Target Kuantitatif:** Nilai rata-rata (*mean*) per dimensi (`Perceived Usefulness`, `Algorithmic Trust`, `Value Alignment`, `Usability`) dan skor rata-rata keseluruhan wajib mencapai **$\ge 4,00$** pada skala 1–5.
- **Tindak Lanjut Jika Skor $< 4,00$:** Apabila terdapat dimensi dengan rata-rata $< 4,00$ (misalnya `AT-3` pada keterjelasan antarmuka), peneliti wajib mencatatnya sebagai temuan empiris keterbatasan pada Bab IV/V serta melakukan perbaikan UI/UX minor sebelum demonstrasi sidang tesis di Bulan ke-6.

---

## 7. Jadwal Eksekusi Pengujian & Manajemen Cacat (*Defect Management*)

### 7.1 Pemetaan Jadwal Pengujian dalam Horizon 6 Bulan

| Bulan | Aktivitas Pengujian Terjadwal | Lapisan Uji | Bukti Artefak Keluaran |
|---|---|---|---|
| **Bulan 1** | *Cognitive interviewing* & *Pilot test* Web Form Fase 1 ($n=15\text{--}20$) di Kota Batu & Blitar; *freeze* instrumen bebas bias UBHINUS. | Lapisan 1 | Log hasil pilot test & persetujuan instrumen final |
| **Bulan 2** | Pemantauan *real-time* kuota (100–150/daerah) & eksekusi skrip *data hygiene screening* (otomatis + manual). | Lapisan 1 | Laporan kebersihan korpus Fase 1 (tingkat sampah $< 10\%$) |
| **Bulan 3** | Uji konektivitas `ai_gateways`/9Router, uji stabilitas 3-run `temperature=0`, audit *blind coding* HITL 20%–30%, dan uji *strict hallucination rate*. | Lapisan 2 | Tabel skor $\kappa, AC1, \alpha$ dan log verifikasi kutipan ($0\%$ halusinasi) |
| **Bulan 4** | Pengujian integritas *Shared Input Baseline*, *unit test* deterministik kalkulator QSPM (Mode *Primary*), dan *unit test* pemisahan hitung Mode *Secondary*. | Lapisan 3 | Laporan *unit test* PHPUnit/Pytest (selisih hitung manual $= 0$) |
| **Bulan 5** | Uji integrasi 4 Gerbang Admisi Saup et al. (2026), eksekusi komparasi *head-to-head*, dan survei *Algorithmic Trust* pimpinan UBHINUS. | Lapisan 4 & 5 | Log audit 4 gerbang, tabel Spearman $\rho$, & rekap skor pimpinan ($\ge 4,00$) |
| **Bulan 6** | *Regression test* akhir sebelum demonstrasi sistem pada Sidang Tesis Magister Manajemen. | Lapisan 1–5 | Berita acara kesiapan sistem (*System Readiness Checklist*) |

### 7.2 Protokol Penanganan Cacat (*Defect Severity & SLA*)

| Tingkat Keparahan | Definisi Operasional | Contoh Kasus | Aturan Eskalasi & Perbaikan |
|---|---|---|---|
| **Critical (Blocker)** | Kesalahan yang merusak validitas ilmiah, membocorkan identitas kampus di Fase 1, menghasilkan halusinasi kutipan $>0\%$, atau menyebabkan selisih hitung QSPM/Rubrik $\ne 0$. | Nama UBHINUS muncul di survei Fase 1; `strict_hallucination_rate > 0%`; `finish_reason="length"` lolos tersimpan; gerbang *Provenance* ditembus ID fiktif. | **Hentikan fase berjalan.** Wajib diperbaiki segera (*hotfix*) dan diuji ulang penuh sebelum data dilanjutkan ke fase berikutnya. |
| **Major** | Deviasi reliabilitas di bawah ambang atau kegagalan alur fungsional non-destruktif. | $\kappa < 0,75$ pada audit HITL; tingkat respons sampah $> 10\%$; *timeout* gateway 9Router saat pemrosesan. | Revisi *codebook*/*prompt* atau konfigurasi gateway dalam 2x24 jam; ulangi pengujian pada subsampel terdampak. |
| **Minor** | Ketidaksesuaian kosmetik atau kenyamanan tampilan yang tidak memengaruhi integritas data maupun perhitungan. | *Spacing* tombol di layar ponsel tertentu kurang simetris; label grafik perlu diperjelas. | Dicatat dalam daftar perbaikan UI/UX dan diselesaikan sebelum sesi demonstrasi pimpinan atau sidang tesis. |

---

## 8. Daftar Pustaka Rujukan Protokol

Seluruh landasan metrik, desain instrumen, dan tata kelola pengujian pada dokumen ini merujuk secara eksklusif pada literatur terkurasi dalam `PEMETAAN-JURNAL-FINAL.md`:

1. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
2. Burgess, R., Waters, K., Spray, E., & Prieto-Rodriguez, E. (2026). Using large language models to complement humans for the coding of social media interactions between science teachers. *Discover Education*, 5, Article 81.
3. David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
4. De Paoli, S. (2024). Performing an Inductive Thematic Analysis of Semi-Structured Interviews With a Large Language Model: An Exploration and Provocation on the Limits of the Approach. *Social Science Computer Review*, 42(4), 997–1019.
5. Dillman, D. A., Smyth, J. D., & Christian, L. M. (2014). *Internet, phone, mail, and mixed-mode surveys: The tailored design method* (4th ed.). John Wiley & Sons.
6. Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583–610.
7. Dunivin, Z. O. (2025). Scaling hermeneutics: A guide to qualitative coding with LLMs for reflexive content analysis. *EPJ Data Science*, 14, 28.
8. Gottfried, J. (2024). Practices in data-quality evaluation: A large-scale review of online survey studies published in 2022. *Advances in Methods and Practices in Psychological Science*, 7(2), 1–7.
9. Heavin, C., Phillips-Wren, G., & Jefferson, T. (2026). An exploratory study of factors influencing the use of Generative AI for decision-making: a missing link. *Journal of Decision Systems*, 35(1), 2688525.
10. Hill, C., Dahil, A., Simpson, G., Hardisty, D., Keast, J., Pinn, C. K., & Dambha-Miller, H. (2026). Large language models for thematic analysis in healthcare research: A blinded mixed-methods comparison with human analysts. *PLOS Digital Health*, 5(4), e0001189.
11. Kögel, D., Meile, S., & Canos-Daros, L. (2026). Who’s Steering Whom and in What Direction? An Experiment on AI Versus Top Management Decision-Making in Projects. *Project Management Journal*, 57(2), 205–221.
12. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1–42.
13. Mehta, S. D., Paul, S., Awiti, E., Young, S., Zulaika, G., Otieno, F. O., Phillips-Howard, P. A., Mason, L., & Bhaumik, R. (2025). Evaluation of large language models within GenAI in qualitative research. *Scientific Reports*, 15, 34993.
14. Paleardi, F., & Novello, M. (2025). From words to categories: Data quality and the methodological value of open-ended questions in classifying economic activities. *Quality & Quantity*.
15. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
16. Schulte, N., & Kanbach, D. K. (2026). Rethinking organizational decision-making: The emerging roles and tasks of generative artificial intelligence. *Management Review Quarterly*.
17. Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224–227.
18. Srinivas, R., & Chetan, S. S. (2026). Integrating Artificial Intelligence in Strategic Decision-Making: Contexts for Delegation and Augmentation. *Group Decision and Negotiation*, 35, 59.
19. Voutsa, M. C., Tsapatsoulis, N., & Djouvas, C. (2025). Biased by design? Evaluating bias and behavioral diversity in LLM annotation of real-world and synthetic hotel reviews. *AI*, 6(8), 178.
