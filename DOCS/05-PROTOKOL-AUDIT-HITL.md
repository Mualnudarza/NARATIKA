# PROTOKOL AUDIT HUMAN-IN-THE-LOOP (HITL), RELIABILITAS ANTAR-PENGODE, DAN VERIFIKASI KUTIPAN (FASE 2)

| Parameter Dokumen | Spesifikasi |
|---|---|
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS) |
| **Kode Dokumen** | `RO-TESIS-02` (Rancangan Operasional Fase 2: Audit HITL) |
| **Versi & Tanggal** | Versi 1.0 — 6 Desember 2026 |
| **Peneliti** | Darwanza (Program Studi Magister Manajemen) |
| **Cakupan Fase** | Fase 2: Validasi Ilmiah Keluaran *Large Language Model* (LLM) sebelum Masuk ke Fase 3 (*Shared Input Baseline*) |
| **Rujukan Fondasional** | `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md` (Versi 4.0) & `PEMETAAN-JURNAL-FINAL.md` |
| **Target Reliabilitas** | Cohen's Kappa ($\kappa \ge 0,75$), Gwet's AC1 ($\text{AC1} \ge 0,80$), Krippendorff's Alpha ($\alpha \ge 0,80$), *Strict Hallucination Rate* $= 0\%$ |
| **Tech Stack Terkait** | Python FastAPI/CLI Worker (Ekstraksi & Kalkulasi Metrik), PostgreSQL/Supabase (Penyimpanan Audit), Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (Antarmuka *Blind Coding* & Dasbor Audit) |

---

## 1. Rasional Metodologis dan Posisi Audit HITL dalam Arsitektur Tesis

Pemanfaatan *Large Language Model* (LLM) dalam analisis tematik hibrida (deduktif-induktif) berbasis kerangka Braun dan Clarke (2022) mampu mempercepat penerjemahan ratusan hingga ribuan respons teks terbuka (*Voice of Customer*) menjadi peta *Regional Market Insight*. Meskipun demikian, literatur empiris terbaru menunjukkan bahwa LLM memiliki tiga kerentanan sistematis apabila dioperasikan secara otonom tanpa pengawasan manusia:

1. **Bias Netralitas (*Neutrality Bias*) dan Dilusi Konteks:** Voutsa et al. (2025) membuktikan bahwa LLM cenderung memilih label netral secara konservatif pada kalimat yang bernada evaluatif implisit, serta mengalami penurunan kesepakatan dengan pakar manusia apabila memproses terlalu banyak data dalam satu *batch* sekaligus (*context dilution*).
2. **Halusinasi dan Distorsi Kutipan (*Quote Fabrication & Alteration*):** Mehta et al. (2025) serta Hill et al. (2026) menemukan bahwa meskipun LLM mampu mengidentifikasi tema makro secara stabil, model tetap berisiko memodifikasi kata, menggabungkan dua segmen kalimat berbeda, atau mengutip teks yang tidak ada dalam data sumber (*strict* dan *expanded hallucination*).
3. **Keterbatasan Pemaknaan Laten & Konteks Lokal:** Wen et al. (2026) dan Burgess et al. (2026) menegaskan bahwa LLM unggul sebagai anotator awal dan validator pada *codebook* yang terdefinisi jelas, tetapi tidak dapat menggantikan pakar domain pada teks pendek yang ambigu, dialek daerah, atau makna emosional/implisit.

Oleh karena itu, **Protokol Audit Human-in-the-Loop (HITL)** ini berfungsi sebagai **gerbang mutu wajib** antara keluaran pipeline LLM Fase 2 dan pembentukan *Regional Market Insight Profile* yang menjadi *Shared Input Baseline* pada Panel Strategis Dual-Mode Fase 3. Tidak ada satu pun peta *Market Insight* dari **Kota Batu** maupun **Kota/Kabupaten Blitar** yang boleh dipromosikan ke Fase 3 sebelum lulus seluruh ambang batas reliabilitas dan verifikasi kutipan pada protokol ini.

```mermaid
flowchart TD
    A["Korpus Bersih Fase 1 (Kota Batu & Blitar, N = 200-300 Responden)"] --> B["Pipeline LLM Fase 2 (AI Gateway, Temp = 0, JSON Schema Strict)"]
    B --> C["Keluaran Mentah LLM: Kode Tema, Sentimen, Rationale CoT, Kutipan Verbatim + respondent_id"]
    C --> D["Tahap 1: Penarikan Sampel Acak Terstratifikasi 20%-30% (Seed Deterministik)"]
    C --> E["Tahap 2: Verifikasi Kutipan Otomatis (Provenance Check Exact & Fuzzy)"]
    D --> F["Tahap 3: Blind Coding Manual Auditor di Web Panel (Label LLM Tersembunyi)"]
    F --> G["Tahap 4: Unlock & Kalkulasi Reliabilitas (Kappa, Gwet's AC1, Krippendorff's Alpha)"]
    E --> H{"Strict Hallucination Rate = 0%?"}
    G --> I{"Kappa >= 0,75 AND AC1 >= 0,80 AND Alpha >= 0,80?"}
    H -->|Tidak| J["SOP Iterasi: Perketat Guardrail Prompt & JSON Schema"]
    I -->|Tidak| K["SOP Iterasi: Error Analysis & Revisi Codebook / Prompt (Dunivin, 2025)"]
    J --> B
    K --> B
    H -->|Ya| L["Lulus Gerbang Provenance"]
    I -->|Ya| M["Lulus Gerbang Reliabilitas"]
    L --> N["Finalisasi Regional Market Insight Profile"]
    M --> N
    N --> O["Promosi ke Shared Input Baseline Fase 3"]
```

---

## 2. Prosedur Penarikan Sampel Acak Terstratifikasi (20%–30%)

### 2.1 Unit Analisis dan Populasi Sasaran Audit

Pada Fase 1, setiap responden valid di **Kota Batu** (target $n = 100\text{--}150$) dan **Kota/Kabupaten Blitar** (target $n = 100\text{--}150$) mengisi Blok A (profil & segmentasi) dan 8 butir pertanyaan terbuka berformat `[Ya / Gak sih / Netral] - [Alasan Utama yang Diketik Manual]` pada Blok B (D1 hingga D8). Dengan demikian:

- **Total populasi responden valid ($N_{\text{resp}}$):** $200\text{--}300$ responden.
- **Total populasi unit respons teks ($N_{\text{item}}$):** $N_{\text{resp}} \times 8\text{ butir (D1--D8)} = 1.600\text{--}2.400$ unit respons teks.

Agar audit mencakup keragaman dimensi D1–D8 secara proporsional tanpa membebani auditor secara berlebihan, unit sampling dapat ditetapkan pada **tingkat unit respons butir ($N_{\text{item}}$)** atau **tingkat responden penuh** (di mana seluruh 8 butir milik responden terpilih ikut diaudit). Protokol ini menetapkan **sampling pada tingkat unit respons butir ($N_{\text{item}}$)** dengan proporsi **25% (rentang operasional 20%–30%)**, karena satu responden dapat memiliki polaritas sikap berbeda pada D1 (Biaya) dibandingkan D4 (Komunitas) atau D6 (Prospek Karier).

### 2.2 Dimensi Stratifikasi (*Stratified Random Sampling*)

Mengacu pada prinsip representasi lintas konteks (Hill et al., 2026; Dunivin, 2025), penarikan sampel acak terstratifikasi wajib membagi populasi $N_{\text{item}}$ ke dalam strata berdasarkan **3 variabel kunci** yang terekam pada basis data PostgreSQL:

1. **Strata Wilayah Sasaran ($R$):**
   - `BATU` (Kota Batu)
   - `BLITAR` (Kota/Kabupaten Blitar)
2. **Strata Segmen Responden ($S$ — dari Blok A):**
   - `CALON_MHS` (Siswa SMA/SMK/MA tingkat akhir / *gap year*)
   - `MHS_AKTIF` (Mahasiswa aktif PTS/PTN asal daerah)
   - `ALUMNI` (Alumni muda)
   - `ORANG_TUA` (Orang tua/wali)
   - `MASYARAKAT_NON_KULIAH` (Pekerja/masyarakat umum termasuk yang memilih *Tidak Berencana/Tidak Berminat Kuliah*)
3. **Strata Polaritas Sikap Awal ($P$ — dari tombol sikap Blok B):**
   - `POS` (`Ya, Worth It`)
   - `NEG` (`Gak sih`)
   - `NEU` (`Netral / Tergantung`)

### 2.3 Rumus Alokasi Proporsional dan Aturan Kuota Minimum

Ukuran sampel per stratum $h$ ($n_h$) dihitung menggunakan alokasi proporsional (*Proportionate Stratified Random Sampling*):

$$n_h = \max\left(1,\; \text{round}\left(n_{\text{total}} \times \frac{N_h}{N_{\text{item}}}\right)\right)$$

dengan ketentuan:
- $n_{\text{total}} = \lceil p \times N_{\text{item}} \rceil$, di mana $p \in [0,20;\; 0,30]$ (nilai baku sistem ditetapkan $p = 0,25$ atau $25\%$).
- $N_h$ adalah jumlah unit respons pada stratum kombinasi $(R, S, P)$.
- Apabila terdapat stratum kombinasi $(R, S, P)$ dengan $N_h \ge 1$ namun hasil pembulatan menghasilkan $n_h = 0$, sistem wajib menerapkan kuota minimum $1$ unit agar suara minoritas (seperti segmen *Tidak Berencana Kuliah* yang bersikap `POS` atau `NEU`) tetap terwakili dalam audit.
- Penarikan acak di dalam setiap stratum menggunakan **Pseudo-Random Number Generator (PRNG) deterministik** dengan `random_seed` tetap (misalnya `seed = 20261206` atau hash integer dari `batch_id`) pada modul Python `random.Random(seed)` atau `numpy.random.Generator(PCG64(seed))` agar daftar sampel audit dapat direproduksi 100% jika dilakukan inspeksi oleh penguji tesis.

### 2.4 Simulasi Perhitungan Alokasi Sampel Audit

Misalkan pada akhir Fase 2 terkumpul $N_{\text{resp}} = 240$ responden valid ($120$ Kota Batu dan $120$ Kota/Kabupaten Blitar), sehingga $N_{\text{item}} = 240 \times 8 = 1.920$ unit respons. Dengan proporsi audit $p = 25\%$, maka target sampel audit adalah $n_{\text{total}} = 0,25 \times 1.920 = 480$ unit respons ($240$ dari Kota Batu dan $240$ dari Blitar). Contoh distribusi strata untuk Kota Batu ($N_{\text{Batu}} = 960$ unit) disajikan pada tabel berikut:

| Wilayah ($R$) | Segmen Responden ($S$) | Polaritas Sikap ($P$) | Populasi Stratum ($N_h$) | Proporsi ($N_h / N_{\text{item}}$) | Sampel Audit ($n_h$, 25%) |
|---|---|---|---|---|---|
| Kota Batu | `CALON_MHS` | `POS` (`Ya, Worth It`) | 160 | 8,33% | 40 |
| Kota Batu | `CALON_MHS` | `NEG` (`Gak sih`) | 88 | 4,58% | 22 |
| Kota Batu | `CALON_MHS` | `NEU` (`Netral`) | 72 | 3,75% | 18 |
| Kota Batu | `MHS_AKTIF` | `POS` / `NEG` / `NEU` | 200 | 10,42% | 50 *(terbagi proporsional P)* |
| Kota Batu | `ALUMNI` | `POS` / `NEG` / `NEU` | 120 | 6,25% | 30 *(terbagi proporsional P)* |
| Kota Batu | `ORANG_TUA` | `POS` / `NEG` / `NEU` | 160 | 8,33% | 40 *(terbagi proporsional P)* |
| Kota Batu | `MASYARAKAT_NON_KULIAH` | `POS` / `NEG` / `NEU` | 160 | 8,33% | 40 *(terbagi proporsional P)* |
| **Subtotal Batu** | **Seluruh Segmen** | **Seluruh Polaritas** | **960** | **50,00%** | **240** |
| **Subtotal Blitar** | **Seluruh Segmen** | **Seluruh Polaritas** | **960** | **50,00%** | **240** |
| **Total Korpus** | **2 Wilayah** | **3 Polaritas** | **1.920** | **100,00%** | **480** |

---

## 3. Tata Cara *Blind Coding* Manual Tanpa Melihat Label LLM

Untuk mencegah *confirmation bias* dan *anchoring bias* pada peneliti/auditor manusia, seluruh proses koding manual wajib dilakukan secara **terbutakan (*blind coding*)** terhadap keluaran LLM (Hill et al., 2026; Bernhard-Harrer & Pfaff, 2025).

### 3.1 Aturan Isolasi Informasi (*Blinding Rules*)

Selama status sesi audit adalah `IN_PROGRESS` (sebelum auditor menekan tombol finalisasi batch), sistem Web Panel (Laravel + Livewire v3) dan kueri basis data **wajib menyembunyikan** seluruh kolom berikut dari payload API, HTML DOM, dan state Livewire:

| Field yang DILARANG Tampil saat *Blind Coding* | Field yang WAJIB Tampil sebagai Konteks Audit |
|---|---|
| `llm_primary_code` & `llm_secondary_codes` | `audit_token` (ID anonim acak, misal `AUD-BTU-0142`) |
| `llm_sentiment_label` & `llm_sentiment_score` | `dimension_code` & teks pertanyaan Blok B (D1–D8) |
| `llm_rationale` (*Chain-of-Thought* AI) | `region_name` (`Kota Batu` / `Blitar`) & `segment_label` |
| `llm_verbatim_quote` (kutipan pilihan AI) | `attitude_button` asli responden (`Ya, Worth It` / `Gak sih` / `Netral`) |
| `llm_confidence` atau indikator agregat apa pun | `raw_reason_text` (teks utuh hasil ketik manual responden) |

> **Catatan Teknis Livewire v3:** Properti publik komponen Livewire dikirim ke browser dalam payload JSON snapshot. Oleh karena itu, komponen `BlindAuditWorkspace.php` **dilarang** memuat relasi model `llmCoding` ke dalam properti komponen selama status batch masih `BLIND_CODING_OPEN`. Data hanya diambil dari tabel `hitl_audit_samples` yang di-join dengan `survey_responses` mentah.

### 3.2 Langkah Operasional Auditor Manusia

1. **Familiarisasi Codebook:** Sebelum memulai sesi *blind coding*, auditor membaca definisi operasional, aturan inklusi/eksklusi, serta contoh batas kasus pada `codebook_versions` aktif (versi yang sama persis dengan yang digunakan dalam *system prompt* LLM).
2. **Pengacakan Urutan Tampil:** Sistem menyajikan ke-480 item sampel dalam urutan teracak (*shuffled*) antar-wilayah dan antar-dimensi agar auditor tidak mengalami kejenuhan pola (*order effect*).
3. **Penetapan Kode oleh Auditor:** Untuk setiap `audit_token`, auditor membaca `raw_reason_text` dan menetapkan:
   - `human_primary_code`: Kode tema utama dari daftar *codebook* aktif (atau menandai `NEW_INDUCTIVE_CANDIDATE` disertai usulan nama tema jika menemukan makna baru yang belum tertampung di *codebook* deduktif).
   - `human_secondary_codes`: Kode tema tambahan (opsional, maksimal 2 kode apabila respons mengandung alasan majemuk, misal biaya sekaligus jarak).
   - `human_sentiment`: Klasifikasi sentimen kontekstual berdasarkan narasi teks (`POSITIVE`, `NEGATIVE`, `CONDITIONAL_NEUTRAL`).
   - `human_verbatim_span`: Penandaan frasa inti di dalam `raw_reason_text` yang menjadi dasar penetapan kode.
   - `human_notes`: Catatan singkat apabila terdapat dialek lokal, sarkasme, atau ambiguitas semantik.
4. **Mekanisme *Lock & Reveal*:** Setelah 100% sampel dalam batch terisi dan auditor mengklik *Kunci & Hitung Reliabilitas* (`LOCK_AND_REVEAL`), sistem mengubah status batch menjadi `LOCKED`, membekukan tabel `hitl_human_codings` (*immutable*, tidak dapat diedit ulang tanpa membuka batch revisi baru), dan memicu Python Worker untuk menghitung seluruh metrik reliabilitas.

```mermaid
sequenceDiagram
    actor Auditor as Peneliti / Auditor Manusia
    participant UI as Web Panel (Livewire v3)
    participant DB as PostgreSQL (Supabase)
    participant Worker as Python Audit Worker

    Auditor->>UI: Buka Sesi Blind Audit (batch_id)
    UI->>DB: Query hitl_audit_samples + raw_reason_text (TANPA kolom llm_*)
    DB-->>UI: Kembalikan payload bersih (blinded)
    loop Untuk setiap item dalam 20%-30% sampel
        UI-->>Auditor: Tampilkan teks pertanyaan, tombol sikap, & raw_reason_text
        Auditor->>UI: Pilih human_primary_code, sentimen, & span bukti
        UI->>DB: Simpan ke hitl_human_codings (timestamp)
    end
    Auditor->>UI: Klik "Kunci & Hitung Reliabilitas"
    UI->>DB: Update batch status = LOCKED (immutable)
    UI->>Worker: Trigger POST /internal/audit/evaluate/{batch_id}
    Worker->>DB: Ambil pasangan (human_code, llm_code) & jalankan Provenance Check
    Worker->>DB: Simpan hasil Kappa, AC1, Alpha, & Hallucination Rate ke hitl_reliability_metrics
    Worker-->>UI: Kembalikan status LULUS / REVISI_DIPERLUKAN
    UI-->>Auditor: Tampilkan Matriks Konfusi, Disagreement Cases, & Skor Akhir
```

---

## 4. Rumus Matematis dan Interpretasi Reliabilitas Antar-Pengode

Evaluasi kesepakatan antara pengode manusia dan LLM dilakukan menggunakan **tiga metrik komplementer** guna menghindari bias statistik tunggal, terutama fenomena *Kappa Paradox* pada kategori tema yang jarang muncul (Hill et al., 2026; Burgess et al., 2026; Mehta et al., 2025).

### 4.1 Cohen's Kappa ($\kappa$) — Target Wajib: $\kappa \ge 0,75$

Cohen's Kappa mengukur tingkat kesepakatan antar dua penilai (Manusia vs. LLM) untuk data kategorikal setelah mengoreksi kesepakatan yang terjadi secara kebetulan (*chance agreement*).

Untuk matriks kontingensi berukuran $q \times q$ (dengan $q$ kategori kode dan total observasi $N$):

$$\kappa = \frac{p_o - p_e}{1 - p_e}$$

di mana:
- **Proporsi kesepakatan teramati ($p_o$):**
  $$p_o = \frac{1}{N} \sum_{k=1}^{q} n_{kk}$$
- **Proporsi kesepakatan kebetulan ($p_e$):**
  $$p_e = \sum_{k=1}^{q} \left(\frac{n_{k\cdot}}{N} \times \frac{n_{\cdot k}}{N}\right)$$
  dengan $n_{kk}$ adalah frekuensi di mana Manusia dan LLM sama-sama menetapkan kategori $k$, $n_{k\cdot}$ adalah total baris kategori $k$ (Manusia), dan $n_{\cdot k}$ adalah total kolom kategori $k$ (LLM).

**Catatan Keterbatasan (*Kappa Paradox*):** Apabila distribusi margin sangat timpang (misalnya satu tema hanya muncul pada $5\%$ korpus dan $95\%$ sisanya bernilai `0`), nilai $p_e$ akan melonjak sangat tinggi mendekati $p_o$, sehingga $\kappa$ turun drastis meskipun tingkat kesepakatan mentah ($p_o$) melampaui $90\%$ (Hill et al., 2026). Oleh karena itu, perhitungan $\kappa$ per kode biner **wajib** didampingi Gwet's AC1.

### 4.2 Gwet's AC1 — Target Wajib: $\text{AC1} \ge 0,80$

Gwet's AC1 (*Agreement Coefficient 1*) dirancang untuk mengatasi paradoks prevalensi dan bias marginal pada Cohen's Kappa dengan mendefinisikan probabilitas kesepakatan kebetulan secara simetris berdasarkan peluang ketidakpastian kategorisasi.

$$\text{AC1} = \frac{p_a - p_e^{\gamma}}{1 - p_e^{\gamma}}$$

di mana:
- $p_a = p_o = \frac{1}{N} \sum_{k=1}^{q} n_{kk}$ (kesepakatan teramati).
- **Rata-rata prevalensi marjinal kategori $k$ ($\pi_k$):**
  $$\pi_k = \frac{p_{k\cdot} + p_{\cdot k}}{2} = \frac{n_{k\cdot} + n_{\cdot k}}{2N}$$
- **Peluang kesepakatan kebetulan Gwet ($p_e^{\gamma}$):**
  $$p_e^{\gamma} = \frac{1}{q - 1} \sum_{k=1}^{q} \pi_k (1 - \pi_k)$$
  *(Untuk kasus biner $q = 2$, rumus menyederhana menjadi $p_e^{\gamma} = 2 \pi_1 (1 - \pi_1)$ karena $\pi_2 = 1 - \pi_1$).*

### 4.3 Krippendorff's Alpha ($\alpha$) — Target Wajib: $\alpha \ge 0,80$

Krippendorff's Alpha mengukur reliabilitas berbasis ketidaksepakatan (*disagreement*), mampu menangani data nominal multi-kelas, multi-penilai, maupun kasus dengan nilai hilang (*missing values*) sebagaimana direkomendasikan oleh Burgess et al. (2026):

$$\alpha = 1 - \frac{D_o}{D_e}$$

Untuk data nominal dengan 2 pengode (Manusia dan LLM) pada $N$ unit analisis lengkap (tanpa *missing value*, sehingga total pasangan nilai $2N$):
- **Ketidaksepakatan teramati ($D_o$):**
  $$D_o = \frac{1}{N} \sum_{u=1}^{N} \delta(c_{u,\text{manusia}}, c_{u,\text{llm}}) = 1 - p_o$$
  di mana fungsi jarak nominal $\delta(a, b) = 0$ jika $a = b$, dan $\delta(a, b) = 1$ jika $a \ne b$.
- **Ketidaksepakatan yang diharapkan secara kebetulan ($D_e$):**
  $$D_e = \frac{1}{2N(2N - 1)} \sum_{k=1}^{q} m_k (2N - m_k)$$
  di mana $m_k = n_{k\cdot} + n_{\cdot k}$ adalah total frekuensi kemunculan kategori $k$ pada gabungan kedua pengode.

### 4.4 Tabel Ambang Batas Keputusan Audit Reliabilitas

| Metrik | Ambang Batas Lulus | Zona Kuning (Revisi Minor) | Zona Merah (Gagal / Iterasi Ulang) | Tindakan Sistem |
|---|---|---|---|---|
| **Cohen's Kappa ($\kappa$)** | $\kappa \ge 0,75$ | $0,60 \le \kappa < 0,75$ *(hanya diterima jika $\text{AC1} \ge 0,85$ akibat prevalensi rendah)* | $\kappa < 0,60$ (atau $0,60\text{--}0,74$ dengan $\text{AC1} < 0,85$) | Jika gagal: blokir promosi ke Fase 3, buka SOP Iterasi Revisi Codebook/Prompt |
| **Gwet's AC1** | $\text{AC1} \ge 0,80$ | $0,70 \le \text{AC1} < 0,80$ | $\text{AC1} < 0,70$ | Pengaman wajib untuk kategori berprevalensi timpang |
| **Krippendorff's Alpha ($\alpha$)** | $\alpha \ge 0,80$ | $0,67 \le \alpha < 0,80$ *(hanya untuk eksplorasi awal)* | $\alpha < 0,67$ | Untuk riset final tesis, wajib mencapai $\alpha \ge 0,80$ |

### 4.5 Simulasi Perhitungan Numerik Langkah-demi-Langkah

Sebagai ilustrasi operasional, misalkan dilakukan evaluasi pada $N = 100$ unit respons untuk kode tema biner `D1_BIAYA_TIDAK_SEPADAN` (`1 = Hadir`, `0 = Tidak Hadir`) dengan matriks kontingensi sebagai berikut:

| | LLM = 1 (Hadir) | LLM = 0 (Tidak Hadir) | Total Manusia ($n_{k\cdot}$) |
|---|---|---|---|
| **Manusia = 1 (Hadir)** | $n_{11} = 18$ | $n_{10} = 2$ | $n_{1\cdot} = 20$ |
| **Manusia = 0 (Tidak Hadir)** | $n_{01} = 3$ | $n_{00} = 77$ | $n_{0\cdot} = 80$ |
| **Total LLM ($n_{\cdot k}$)** | $n_{\cdot 1} = 21$ | $n_{\cdot 0} = 79$ | $N = 100$ |

1. **Hitung Cohen's Kappa ($\kappa$):**
   - $p_o = \frac{18 + 77}{100} = 0,95$
   - $p_e = \left(\frac{20}{100} \times \frac{21}{100}\right) + \left(\frac{80}{100} \times \frac{79}{100}\right) = (0,20 \times 0,21) + (0,80 \times 0,79) = 0,042 + 0,632 = 0,674$
   - $\kappa = \frac{0,95 - 0,674}{1 - 0,674} = \frac{0,276}{0,326} = \mathbf{0,8466}$ (Lulus $\ge 0,75$)

2. **Hitung Gwet's AC1 ($q = 2$):**
   - $p_a = 0,95$
   - $\pi_1 = \frac{20 + 21}{2 \times 100} = 0,205$; $\quad \pi_0 = 1 - 0,205 = 0,795$
   - $p_e^{\gamma} = 2 \times 0,205 \times 0,795 = 0,32595$
   - $\text{AC1} = \frac{0,95 - 0,32595}{1 - 0,32595} = \frac{0,62405}{0,67405} = \mathbf{0,9258}$ (Lulus $\ge 0,80$)

3. **Hitung Krippendorff's Alpha ($\alpha$):**
   - $D_o = 1 - p_o = 1 - 0,95 = 0,05$
   - $m_1 = 20 + 21 = 41$; $\quad m_0 = 80 + 79 = 159$; $\quad 2N = 200$
   - $D_e = \frac{41(200 - 41) + 159(200 - 159)}{200 \times 199} = \frac{41(159) + 159(41)}{39.800} = \frac{13.038}{39.800} = 0,32759$
   - $\alpha = 1 - \frac{0,05}{0,32759} = 1 - 0,15263 = \mathbf{0,8474}$ (Lulus $\ge 0,80$)

---

## 5. Mekanisme Verifikasi Kutipan Otomatis (*Provenance Check*)

Sesuai target pada matriks validasi tesis, tingkat fabrikasi kutipan oleh LLM (*strict hallucination rate*) **wajib berada pada angka 0%** pada seluruh korpus yang lolos ke Fase 3. Mekanisme verifikasi diimplementasikan secara deterministik pada Python Worker menggunakan taksonomi kesalahan kutipan adaptasi Hill et al. (2026) dan Mehta et al. (2025).

### 5.1 Taksonomi Kesalahan Kutipan

| Kategori Status | Definisi Operasional | Dampak terhadap Gerbang Mutu |
|---|---|---|
| `EXACT_MATCH` | Kutipan `llm_verbatim_quote` ditemukan persis sebagai *substring* berurutan di dalam `raw_reason_text` milik `respondent_id` dan `dimension_code` yang sama (setelah normalisasi spasi dan karakter kutip). | **Lulus Otomatis** |
| `MINOR_FORMAT_DRIFT` | Skor kemiripan *fuzzy substring* $\ge 0,95$ (misal perbedaan 1 tanda baca, huruf kapital, atau *typo* ejaan ringan tanpa mengubah kata kunci). | **Ditandai untuk Cek Cepat Manusia** (tidak dihitung *strict hallucination*, namun wajib dikoreksi ke teks asli) |
| `EXPANDED_HALLUCINATION` | Skor kemiripan $0,70 \le s < 0,95$, atau LLM menggabungkan dua kalimat non-sekuensial dengan elipsis (`...`), atau memparafrasekan kata responden. | **Ditolak Otomatis**; memicu regenerasi item dengan *prompt* penegasan verbatim |
| `STRICT_HALLUCINATION` | Skor kemiripan $< 0,70$, atau kalimat tidak ditemukan di `raw_reason_text`, atau `respondent_id` tertukar dengan responden lain (*cross-attribution*). | **Ditolak Keras (Hard Fail)**; dicatat pada perhitungan *Strict Hallucination Rate* |

### 5.2 Algoritma Verifikasi Dua Lapis (*Python Provenance Engine*)

Setiap objek JSON keluaran LLM wajib menyertakan `respondent_id`, `dimension_code`, dan array `quotes`. Mesin Python mengeksekusi pemeriksaan berikut secara berurutan:

1. **Validasi Identitas Struktural:** Memastikan `(respondent_id, dimension_code)` benar-benar ada di tabel `survey_responses` dan tidak tertukar antar-baris.
2. **Normalisasi Deterministik Ringan:** Menghapus spasi berlebih (`re.sub(r'\s+', ' ', text).strip()`), menyamakan variasi tanda kutip (`“`/`”` ke `"`), tanpa mengubah huruf atau substansi kata.
3. **Lapis 1 — *Exact Substring Matching*:**
   - Memeriksa `normalized_quote in normalized_raw_text` (baik *case-sensitive* maupun *case-insensitive*). Jika cocok penuh, status ditetapkan `EXACT_MATCH` dengan skor `1.00`.
4. **Lapis 2 — *Fuzzy Substring Matching* (jika Lapis 1 gagal):**
   - Menggunakan algoritma *partial ratio alignment* (seperti `rapidfuzz.fuzz.partial_ratio` atau *sliding window Levenshtein similarity*) antara `normalized_quote` dan `normalized_raw_text`.
   - Menghasilkan `fuzzy_score` $\in [0, 1]$ serta mengekstrak `matched_source_span` terbaik untuk ditampilkan di antarmuka audit.
   - Klasifikasi:
     - $\text{fuzzy\_score} \ge 0,95 \rightarrow$ `MINOR_FORMAT_DRIFT`
     - $0,70 \le \text{fuzzy\_score} < 0,95 \rightarrow$ `EXPANDED_HALLUCINATION`
     - $\text{fuzzy\_score} < 0,70 \rightarrow$ `STRICT_HALLUCINATION`

### 5.3 Rumus *Strict Hallucination Rate*

$$\text{Strict Hallucination Rate} = \frac{\text{Jumlah kutipan berstatus } \texttt{STRICT\_HALLUCINATION}}{\text{Total seluruh kutipan yang dihasilkan LLM}} \times 100\%$$

$$\text{Comprehensive Quote Error Rate} = \frac{\text{Jumlah } \texttt{STRICT\_HALLUCINATION} + \texttt{EXPANDED\_HALLUCINATION}}{\text{Total seluruh kutipan yang dihasilkan LLM}} \times 100\%$$

- **Syarat Mutlak Kelulusan Fase 2:** $\text{Strict Hallucination Rate} = 0,00\%$ pada seluruh korpus (bukan hanya pada sampel 20%–30%, karena *Provenance Check* berjalan otomatis 100% secara programatik).
- **Syarat Kebersihan Tambahan:** $\text{Comprehensive Quote Error Rate} \le 2,00\%$, dan setiap `EXPANDED_HALLUCINATION` wajib diganti dengan *exact span* asli sebelum masuk ke *Bank Bukti Verbatim Terverifikasi* di Fase 3.

---

## 6. SOP Iterasi Revisi *Codebook* dan *Prompt*

Apabila hasil evaluasi batch audit menunjukkan salah satu metrik reliabilitas berada di bawah ambang batas ($\kappa < 0,75$, $\text{AC1} < 0,80$, atau $\alpha < 0,80$) atau ditemukan *Strict Hallucination Rate* $> 0\%$, peneliti **dilarang** langsung mengubah skor secara manual untuk mengejar angka lulus. Peneliti wajib menjalankan **SOP Iterasi Revisi Terstruktur** berikut (mengadaptasi Dunivin, 2025; Burgess et al., 2026; Wen et al., 2026):

### 6.1 Fase Diagnosis (*Disagreement & Error Analysis*)

1. **Ekstraksi Matriks Konfusi & Kasus Perselisihan:** Sistem menampilkan daftar seluruh `audit_token` di mana `human_primary_code != llm_primary_code` atau `human_sentiment != llm_sentiment`, diurutkan berdasarkan kode dengan selisih tertinggi.
2. **Klasifikasi Akar Masalah (4 Kategori):**
   - **Tipe A — Ambiguitas Definisi *Codebook*:** Dua kode saling tumpang tindih secara semantik (misalnya batas antara `D1_BIAYA_SPP` dan `D2_WORTH_IT_WAKTU_UANG`).
   - **Tipe B — *Neutrality Bias* LLM:** LLM memilih `CONDITIONAL_NEUTRAL` pada kalimat bersyarat yang secara implisit bernada penolakan atau penerimaan (Voutsa et al., 2025).
   - **Tipe C — Kegagalan Idiom / Dialek Lokal:** LLM salah menafsirkan bahasa gaul Jawa Timuran/Malangan/Blitaran (misal *"gak masuk blas"*, *"eman waktune"*, *"mending gawe usaha"*).
   - **Tipe D — *Prompt Drift* / Halusinasi Kutipan:** LLM mengabaikan aturan format JSON strict atau memotong kalimat secara tidak utuh.

### 6.2 Aturan Revisi *Codebook* dan *Prompt* (Adaptasi Dunivin, 2025)

1. **Penamaan Kode yang Literal dan Tidak Metaforis:** Ganti istilah abstrak menjadi frasa deskriptif langsung yang mencerminkan bahasa pasar.
2. **Aturan *Front-Loading*:** Tempatkan syarat penentu utama (kriteria inklusi inti) di kalimat pertama definisi kode.
3. **Instruksi Afirmatif (*"Do"*) dibanding Larangan (*"Do Not"*):** Gunakan kalimat positif mengenai kondisi apa yang harus dikodekan, karena LLM lebih patuh pada instruksi afirmatif.
4. **Penambahan *Few-Shot Boundary Anchors*:** Ambil 2–3 contoh nyata dari kasus perselisihan (*edge cases*) pada iterasi sebelumnya, sertakan dalam *prompt* sebagai contoh batas keputusan, dan **keluarkan contoh tersebut dari set uji audit berikutnya** untuk mencegah kebocoran data (*data leakage*).
5. **Pecah Prompt jika Terjadi Dilusi (*Per-Code Prompting*):** Jika pada *Full-Codebook Prompt* nilai $\kappa$ tetap di bawah $0,75$ pada 1–2 kode tertentu, pisahkan eksekusi kode bermasalah tersebut menggunakan skema *Per-Code + Chain-of-Thought* sebagaimana direkomendasikan oleh Dunivin (2025).

### 6.3 Siklus Pengujian Ulang (*Versioning & Re-Audit*)

| Iterasi | Tindakan Korektif | Pengujian Sampel | Syarat Berhenti / Lanjut |
|---|---|---|---|
| **Iterasi 1 (Baseline)** | Eksekusi *codebook* deduktif awal (v1.0) pada sampel 25%. | $n = 480$ unit (Batu & Blitar). | Jika $\kappa \ge 0,75$, $\text{AC1} \ge 0,80$, $\alpha \ge 0,80$, dan Hallucination $= 0\%$ $\rightarrow$ **LULUS**. Jika tidak $\rightarrow$ Iterasi 2. |
| **Iterasi 2 (Refinement)** | Revisi definisi *codebook* (v1.1), tambah *few-shot anchors* idiom lokal, perketat instruksi verbatim. | Uji ulang pada subsampel baru atau batch kalibrasi independen ($n \ge 150\text{--}200$ unit). | Jika lulus seluruh ambang batas $\rightarrow$ Jalankan ulang seluruh korpus dengan v1.1 dan verifikasi *Provenance* 100%. Jika masih gagal $\rightarrow$ Iterasi 3. |
| **Iterasi 3 (Structural Split)** | Terapkan *Per-Code Prompting* pada kode dengan $\kappa$ terendah atau gabungkan dua sub-kode yang tumpang tindih (seperti penyederhanaan 22 menjadi 14 kode pada Burgess et al., 2026). | Uji ulang penuh 20%–30% sampel terstratifikasi dengan `seed` baru. | Wajib lulus seluruh metrik. Seluruh log v1.0 $\rightarrow$ v1.1 $\rightarrow$ v1.2 wajib didokumentasikan di Lampiran Tesis. |

---

## 7. Spesifikasi Skema Basis Data Audit HITL (PostgreSQL)

Untuk menjamin keterlusuran (*audit trail*) antara Web Panel Laravel/Livewire v3 dan Python Worker, tabel-tabel berikut ditambahkan pada skema PostgreSQL/Supabase:

```mermaid
erDiagram
    CODEBOOK_VERSIONS ||--o{ HITL_AUDIT_BATCHES : "digunakan pada"
    HITL_AUDIT_BATCHES ||--|{ HITL_AUDIT_SAMPLES : "berisi"
    HITL_AUDIT_SAMPLES ||--o| HITL_HUMAN_CODINGS : "dikodekan manual"
    HITL_AUDIT_BATCHES ||--o{ HITL_RELIABILITY_METRICS : "menghasilkan"
    LLM_CODING_OUTPUTS ||--o{ PROVENANCE_CHECKS : "diverifikasi oleh"

    CODEBOOK_VERSIONS {
        uuid id PK
        varchar version_tag
        jsonb codebook_schema
        text system_prompt_hash
        varchar gateway_model_id
        timestamp created_at
    }

    HITL_AUDIT_BATCHES {
        uuid id PK
        uuid codebook_version_id FK
        varchar region_scope
        numeric sample_ratio
        bigint random_seed
        varchar status
        timestamp locked_at
        timestamp created_at
    }

    HITL_AUDIT_SAMPLES {
        uuid id PK
        uuid batch_id FK
        uuid survey_response_item_id FK
        varchar audit_token
        varchar stratum_key
        int display_order
    }

    HITL_HUMAN_CODINGS {
        uuid id PK
        uuid sample_id FK
        uuid auditor_user_id FK
        varchar human_primary_code
        jsonb human_secondary_codes
        varchar human_sentiment
        text human_verbatim_span
        text human_notes
        timestamp submitted_at
    }

    HITL_RELIABILITY_METRICS {
        uuid id PK
        uuid batch_id FK
        varchar code_scope
        numeric cohens_kappa
        numeric gwets_ac1
        numeric krippendorffs_alpha
        numeric observed_agreement
        boolean is_passed
        timestamp calculated_at
    }

    PROVENANCE_CHECKS {
        uuid id PK
        uuid llm_output_id FK
        text quoted_text
        varchar match_status
        numeric fuzzy_score
        text matched_source_span
        boolean cross_id_valid
        timestamp checked_at
    }
```

### Aturan Integritas Basis Data Wajib

1. **Immutability Pasca-Kunci:** Trigger atau kebijakan aplikasi melarang operasi `UPDATE`/`DELETE` pada tabel `hitl_human_codings` apabila `hitl_audit_batches.status = 'LOCKED'`.
2. **Jejak Konfigurasi AI Gateway:** Setiap `codebook_versions` wajib mencatat `gateway_model_id` (misal model via OpenAI/Anthropic/OpenRouter/9Router), `temperature = 0`, dan `system_prompt_hash` (SHA-256) sehingga setiap angka reliabilitas di Bab IV Tesis tertelusur ke konfigurasi LLM yang persis.
3. **Pemisahan Eksekusi Numerik:** Seluruh perhitungan $\kappa$, $\text{AC1}$, $\alpha$, dan *fuzzy matching* dieksekusi oleh pustaka Python deterministik (`scikit-learn`, `krippendorff`, `rapidfuzz`, dan fungsi analitik custom teruji unit test), **bukan** oleh LLM.

---

## 8. Ceklis Kesiapan Pelepasan Korpus ke Fase 3

Sebelum peneliti menekan tombol *Approve & Promote to Phase 3 Shared Baseline*, seluruh butir ceklis berikut wajib berstatus **LULUS**:

| No | Kriteria Gerbang Mutu | Target Wajib | Bukti Terverifikasi di Sistem |
|---|---|---|---|
| 1 | Sampel terstratifikasi mencakup Kota Batu dan Blitar, seluruh segmen Blok A, serta seluruh polaritas Blok B | 20%–30% korpus ($n \ge 320\text{--}720$ unit respons) | Log `hitl_audit_batches` & tabel distribusi stratum |
| 2 | Prosedur *blind coding* selesai tanpa kebocoran label LLM ke antarmuka auditor | 100% sampel dikodekan saat status `BLIND_CODING_OPEN` | Audit log timestamp `submitted_at < locked_at` |
| 3 | Reliabilitas Cohen's Kappa keseluruhan & per kode utama | $\kappa \ge 0,75$ | Rekaman `hitl_reliability_metrics` |
| 4 | Reliabilitas Gwet's AC1 (pengaman prevalensi tidak seimbang) | $\text{AC1} \ge 0,80$ | Rekaman `hitl_reliability_metrics` |
| 5 | Reliabilitas Krippendorff's Alpha | $\alpha \ge 0,80$ | Rekaman `hitl_reliability_metrics` |
| 6 | *Strict Hallucination Rate* pada verifikasi kutipan otomatis (*Provenance Check*) | $= 0,00\%$ pada 100% korpus | Laporan `provenance_checks` |
| 7 | Dokumentasi seluruh iterasi revisi *codebook* dan *prompt* (jika terjadi iterasi $> 1$) | Lengkap dengan *version tag* & matriks konfusi | Arsip `codebook_versions` |

---

## Daftar Rujukan Inti Protokol Ini

1. Bernhard-Harrer, J., & Pfaff, K. (2025). Question form matters: Examining trust in government through open and closed survey items. *Journal of Survey Statistics and Methodology*, 13(4), 370–392.
2. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
3. Burgess, R., Waters, K., Spray, E., & Prieto-Rodriguez, E. (2026). Using large language models to complement humans for the coding of social media interactions between science teachers. *Discover Education*, 5, Article 81.
4. De Paoli, S. (2024). Performing an inductive thematic analysis of semi-structured interviews with a large language model: An exploration and provocation on the limits of the approach. *Social Science Computer Review*, 42(4), 997–1019.
5. Dunivin, Z. O. (2025). Scaling hermeneutics: A guide to qualitative coding with LLMs for reflexive content analysis. *EPJ Data Science*, 14, 28.
6. Gottfried, J. (2024). Practices in data-quality evaluation: A large-scale review of online survey studies published in 2022. *Advances in Methods and Practices in Psychological Science*, 7(2), 1–7.
7. Hill, C., Dahil, A., Simpson, G., Hardisty, D., Keast, J., Pinn, C. K., & Dambha-Miller, H. (2026). Large language models for thematic analysis in healthcare research: A blinded mixed-methods comparison with human analysts. *PLOS Digital Health*, 5(4), e0001189.
8. Mehta, S. D., Paul, S., Awiti, E., Young, S., Zulaika, G., Otieno, F. O., Phillips-Howard, P. A., Mason, L., & Bhaumik, R. (2025). Evaluation of large language models within GenAI in qualitative research. *Scientific Reports*, 15, 34993.
9. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
10. Shahin, M., Chen, F. F., & Hosseinzadeh, A. (2024). Harnessing customized AI to create voice of customer via GPT3.5. *Advanced Engineering Informatics*, 61, 102462.
11. Voutsa, M. C., Tsapatsoulis, N., & Djouvas, C. (2025). Biased by design? Evaluating bias and behavioral diversity in LLM annotation of real-world and synthetic hotel reviews. *AI*, 6(8), 178.
12. Wen, C., Clough, P., Paton, R., & Middleton, R. (2026). Leveraging large language models for thematic analysis: A case study in the charity sector. *AI & SOCIETY*, 41, 731–748.
