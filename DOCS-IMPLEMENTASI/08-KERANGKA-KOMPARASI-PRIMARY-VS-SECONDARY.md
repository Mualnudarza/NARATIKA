# KERANGKA KOMPARASI HEAD-TO-HEAD: MODE PRIMARY (QSPM MANUSIA) VS. MODE SECONDARY (AI-ASSISTED)

## 1. Identitas Dokumen & Posisi dalam Arsitektur Tesis

Dokumen ini menetapkan kerangka operasional, metrik statistik, taksonomi analisis penyimpangan (*AI-Induced Deviation*), serta instrumen evaluasi penerimaan pimpinan untuk komparasi *head-to-head* pada **Fase 3 (Panel Strategis Dual-Mode)** dalam penelitian tesis Magister Manajemen:

> **Judul Tesis:** Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS).

| Parameter Operasional | Spesifikasi Terkunci |
| :--- | :--- |
| **Wilayah Uji (Fase 1-2)** | 2 daerah kontras di Jawa Timur: **Kota Batu** dan **Kota/Kabupaten Blitar** (minimal 100-150 responden valid per daerah; total 200-300 responden valid). |
| **Prinsip Uji Fase 3** | *Shared Input Baseline* 100% identik di basis data PostgreSQL/Supabase untuk kedua mode pada setiap daerah. |
| **Mode Primary** | *Strategic Team Assessment* menggunakan **Quantitative Strategic Planning Matrix (QSPM)** secara multi-evaluator dinamis di web (pilot tesis: 3-4 pimpinan/staf strategis UBHINUS: Wakil Rektor, Dekan/Wakil Dekan, Kaprodi, dan Pemasaran/PMB). |
| **Mode Secondary** | *AI-Assisted Strategic Assessment* (mekanisme terstruktur ala JEV AI) menggunakan AI Gateway (`temperature = 0`, JSON Schema strict), pemisahan penalaran AI dan kalkulasi numerik deterministik, serta 4 gerbang admisi Saup et al. (2026). |
| **Tech Stack Sistem** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack), PostgreSQL/Supabase, dan Python FastAPI/CLI Worker. |
| **Horizon Eksekusi** | Bulan ke-5 dari total 6 bulan pelaksanaan penelitian (setelah *Shared Input Baseline* terkunci di Bulan ke-4). |

---

## 2. Arsitektur Alur Komparasi Dual-Mode & Protokol Isolasi Eksperimen

### 2.1 Diagram Alur Komparasi End-to-End (Mermaid)

Komparasi *head-to-head* hanya sah secara ilmiah apabila Mode Primary dan Mode Secondary memproses basis data input yang sama persis dan dievaluasi secara independen sebelum dipertemukan pada antarmuka perbandingan berdampingan (*side-by-side comparison*).

```mermaid
flowchart TD
    subgraph SIB [SHARED INPUT BASELINE PER DAERAH DI POSTGRESQL]
        I1["Faktor Eksternal (6-8 O/T Otomatis dari Fase 2)"]
        I2["Faktor Internal UBHINUS (6-8 S/W dari 8 Domain oleh 3-4 Pimpinan)"]
        I3["4-5 Alternatif Strategi Tersegmentasi Terkunci"]
        I1 --> BASE["Baseline Terkunci (Single Source of Truth)"]
        I2 --> BASE
        I3 --> BASE
    end

    BASE -->|"Uji Independen 1 (Tanpa Melihat Output AI)"| MP["MODE PRIMARY: QSPM Multi-Evaluator"]
    BASE -->|"Uji Independen 2 (Otomatis via Python Worker)"| MS["MODE SECONDARY: AI-Assisted Assessment"]

    subgraph P_FLOW [PROSES MODE PRIMARY]
        MP --> P1["Tiap Evaluator Login & Isi Bobot W + Skor AS (1-4 / 0)"]
        P1 --> P2["Agregasi Mean Panel di Sistem & Simpan Log Individu"]
        P2 --> P3["Kalkulasi TAS = W x AS dan STAS = Sum(TAS)"]
        P3 --> P4["8 Komponen Output Seragam (Primary)"]
    end

    subgraph S_FLOW [PROSES MODE SECONDARY]
        MS --> S1["AI Gateway (temperature=0, JSON Schema Strict)"]
        S1 --> S2["Skor Rubrik 4 Dimensi (1-4) + Bukti Verbatim & Internal"]
        S2 --> S3["Mesin Deterministik Python/Laravel Hitung Skor & Peringkat"]
        S3 --> S4["Validasi 4 Gerbang Admisi (Saup et al., 2026)"]
        S4 --> S5["8 Komponen Output Seragam (Secondary)"]
    end

    P4 --> COMP["MODUL KOMPARASI HEAD-TO-HEAD"]
    S5 --> COMP

    subgraph K_FLOW [ANALISIS INTI BAB IV]
        COMP --> M1["Korelasi Spearman (rho), Top-Choice Match, & Delta Z-Score"]
        COMP --> M2["Identifikasi & Pengodean AI-Induced Deviation (DEV-01 s.d. DEV-05)"]
        M1 --> REV["Management Review & Penetapan Keputusan Final UBHINUS"]
        M2 --> REV
        REV --> SURV["Survei Penerimaan Pimpinan (PU, Algorithmic Trust, Value Alignment)"]
    end
```

### 2.2 Protokol Isolasi Eksperimen (*Experimental Isolation Protocol*)

Untuk mencegah kontaminasi kognitif (*anchoring bias* dan *automation bias*) selama pengambilan data Bab IV (Liu & Chen, 2026; Schulte & Kanbach, 2026), peneliti menerapkan urutan eksekusi ketat:

1. **Penguncian Baseline:** Sebelum penilaian dimulai untuk suatu daerah (Kota Batu maupun Blitar), seluruh faktor O/T (6-8 butir), faktor S/W (6-8 butir), dan 4-5 alternatif strategi berlabel `ALT-1` s.d. `ALT-5` dikunci statusnya menjadi `locked = true` di basis data.
2. **Eksekusi Mode Primary Terlebih Dahulu:** Ke-3 atau ke-4 anggota tim strategis UBHINUS masuk (*login*) ke akun masing-masing pada sistem Web Panel Strategis untuk mengisi bobot ($W$) dan *Attractiveness Score* ($AS$) secara mandiri. Pada tahap ini, hasil Mode Secondary disembunyikan (*blinded*).
3. **Eksekusi Mode Secondary Secara Paralel/Terisolasi:** Python Worker memanggil AI Gateway dengan muatan JSON identik dari `Baseline Terkunci` pada `temperature = 0` (Doshi et al., 2025; Dunivin, 2025).
4. **Pembukaan Panel Komparasi (*Unblinding*):** Setelah seluruh evaluator manusia menekan tombol finalisasi Mode Primary, sistem membuka tampilan *Side-by-Side Comparison* untuk Kota Batu dan Blitar, diikuti sesi *Management Review* dan pengisian kuesioner penerimaan pimpinan.

---

## 3. Spesifikasi Skoring & Normalisasi Lintas-Mode

### 3.1 Formulasi Matematis Mode Primary (QSPM Multi-Evaluator Dinamis)

Mengacu pada kerangka *Quantitative Strategic Planning Matrix* (David et al., 2023) dan penerapannya pada PTS di Indonesia (Miftahussa'adiah et al., 2025; Setiyawan et al., 2025), sistem mendukung jumlah evaluator dinamis ($K$ orang; pada pilot tesis $K = 3$ atau $4$):

1. **Agregasi Bobot Faktor ($W_i$):**
   Setiap evaluator $k \in \{1, \dots, K\}$ memberikan bobot awal pada faktor eksternal ($O/T$) dan faktor internal ($S/W$) sehingga $\sum W_{i,\text{eksternal}}^{(k)} = 1{,}00$ dan $\sum W_{i,\text{internal}}^{(k)} = 1{,}00$. Sistem menghitung bobot konsensus panel (*mean*):
   $$\bar{W}_i = \frac{1}{K} \sum_{k=1}^{K} W_i^{(k)}$$
   Sistem memvalidasi otomatis bahwa $\sum \bar{W}_{i,\text{eksternal}} = 1{,}00$ dan $\sum \bar{W}_{i,\text{internal}} = 1{,}00$ (selisih pembulatan $< 0{,}001$ dinormalisasi ke faktor berdesimal terbesar).

2. **Agregasi Attractiveness Score ($AS_{ij}$):**
   Setiap evaluator menilai daya tarik alternatif strategi $j$ terhadap faktor $i$ pada skala $AS_{ij}^{(k)} \in \{0, 1, 2, 3, 4\}$ (nilai $0$ atau tanda `-` berarti faktor $i$ tidak relevan memengaruhi pemilihan strategi $j$). Sistem menghitung rata-rata panel:
   $$\overline{AS}_{ij} = \frac{1}{K} \sum_{k=1}^{K} AS_{ij}^{(k)}$$
   Seluruh skor individu $W_i^{(k)}$ dan $AS_{ij}^{(k)}$ tetap disimpan di tabel audit untuk menghitung simpangan baku ($\sigma_{AS,ij}$) sebagai indikator derajat konsensus manusia.

3. **Kalkulasi Total Attractiveness Score ($TAS_{ij}$ dan $STAS_j$):**
   $$TAS_{ij} = \bar{W}_i \times \overline{AS}_{ij}$$
   $$STAS_j = \sum_{i=1}^{N_{\text{eks}} + N_{\text{int}}} TAS_{ij}$$
   Secara matematis, karena total bobot eksternal $= 1{,}00$ dan total bobot internal $= 1{,}00$, maka rentang teoretis nilai $STAS_j$ berada pada interval $[0{,}00, 8{,}00]$ (atau $[2{,}00, 8{,}00]$ jika semua faktor dianggap relevan).

### 3.2 Formulasi Matematis Mode Secondary (Rubrik 4 Dimensi Deterministik)

Untuk mencegah kesalahan hitung aritmetika oleh LLM (halusinasi matematika), Mode Secondary memisahkan secara tegas peran penalaran AI dan peran kalkulasi numerik (Csaszar et al., 2024; Saup et al., 2026):

1. **Ekstraksi Skor Rubrik oleh LLM:**
   Melalui AI Gateway (pola konfigurasi dinamis `ai_gateways`, `normalize_gateway_url`, header `X-9Router-Token-Saver: off`, `temperature = 0`, dan JSON Schema strict), LLM mengevaluasi setiap alternatif strategi $j$ pada **4 dimensi rubrik terukur** dengan skala $1$ hingga $4$:
   - $D_1$ — **Kesesuaian Pasar Daerah** (*Regional Market Fit*): Keselarasan alternatif strategi dengan profil *worth it* dan sentimen dominan daerah dari Fase 2 (bobot default: $v_1 = 0{,}30$).
   - $D_2$ — **Kesiapan Kapabilitas Internal** (*Internal Capability Readiness*): Kesiapan SDM, kurikulum, fasilitas, dan sistem digital UBHINUS berdasarkan 8 domain internal (bobot default: $v_2 = 0{,}25$).
   - $D_3$ — **Kelayakan Sumber Daya & Biaya** (*Resource & Financial Feasibility*): Keterjangkauan anggaran, waktu eksekusi, dan rasio pengorbanan sumber daya UBHINUS (bobot default: $v_3 = 0{,}25$).
   - $D_4$ — **Dampak Daya Saing** (*Competitive Impact*): Potensi diferensiasi terhadap PTN/PTS kompetitor di daerah sasaran (bobot default: $v_4 = 0{,}20$).

2. **Kalkulasi Numerik Deterministik di Mesin Kode (Python/Laravel):**
   LLM hanya mengeluarkan integer/desimal skor $R_{dj} \in \{1, 2, 3, 4\}$ beserta `evidence_refs` (ID faktor Fase 2 dan ID domain internal) dan `rationale` dalam JSON. Mesin kode Python/Laravel menghitung skor akhir Mode Secondary ($SAIS_j$ — *Strategic AI Score*):
   $$SAIS_j = \sum_{d=1}^{4} \left( v_d \times R_{dj} \right), \quad \text{dengan } \sum_{d=1}^{4} v_d = 1{,}00$$
   Rentang teoretis nilai $SAIS_j$ berada pada interval $[1{,}00, 4{,}00]$.

3. **Verifikasi 4 Gerbang Admisi (Saup et al., 2026):**
   Sebelum $SAIS_j$ dinyatakan sah untuk komparasi, sistem menjalankan validasi otomatis:
   - **Quality:** Keempat dimensi $D_1$–$D_4$ memiliki skor valid ($1-4$) dan tidak ada kolom JSON kosong.
   - **Provenance:** Setiap `evidence_refs` terverifikasi ada di `Shared Input Baseline` (0% fabrikasi ID atau kutipan).
   - **Explainability:** Tersedia narasi rasionalitas terstruktur per dimensi yang dapat ditelusuri langsung oleh pimpinan.
   - **Accountability:** Status akhir tercatat sebagai `pending_management_decision`, menegaskan AI hanya sebagai pendukung keputusan (*decision support*), bukan pengambil keputusan otonom (Kotler et al., 2026; Schulte & Kanbach, 2026).

### 3.3 Standardisasi Skor Lintas-Mode ($Z$-Score dan Normalisasi 0-100)

Karena Mode Primary menghasilkan $STAS_j \in [0, 8]$ sedangkan Mode Secondary menghasilkan $SAIS_j \in [1, 4]$, selisih skor mentah ($STAS_j - SAIS_j$) tidak bermakna secara statistik. Mengadaptasi pendekatan standardisasi $z$-score dalam evaluasi strategi LLM vs. pakar (Csaszar et al., 2024), sistem menghitung dua metrik selisih terstandarisasi untuk setiap alternatif $j$ di satu daerah:

1. **Standardisasi Z-Score ($Z_j$):**
   Mengukur posisi relatif alternatif $j$ terhadap rata-rata seluruh $M$ alternatif ($M = 4$ atau $5$) dalam mode yang sama:
   $$Z_j^{(P)} = \frac{STAS_j - \mu_{STAS}}{\sigma_{STAS}}, \qquad Z_j^{(S)} = \frac{SAIS_j - \mu_{SAIS}}{\sigma_{SAIS}}$$
   **Selisih Skor Terstandarisasi ($\Delta Z_j$):**
   $$\Delta Z_j = Z_j^{(S)} - Z_j^{(P)}$$
   - Jika $\Delta Z_j > 0$: AI menilai alternatif $j$ relatif lebih unggul dibandingkan penilaian relatif tim manusia.
   - Jika $\Delta Z_j < 0$: Tim manusia menilai alternatif $j$ relatif lebih unggul dibandingkan AI.
   - Ambang batas sinyal deviasi bermakna (*notable score divergence*): $|\Delta Z_j| \ge 0{,}50$ SD.

2. **Normalisasi Persentase Skala Teoretis ($S_{\text{norm},j} \in [0, 100]$):**
   Untuk memudahkan interpretasi manajerial pimpinan UBHINUS di dasbor web, sistem juga mengonversi kedua skor ke skala persentase $0-100$ terhadap rentang skala masing-masing:
   $$S_{\text{norm},j}^{(P)} = \frac{STAS_j}{8{,}00} \times 100, \qquad S_{\text{norm},j}^{(S)} = \frac{SAIS_j - 1{,}00}{3{,}00} \times 100$$
   **Selisih Persentase Terstandarisasi ($\Delta S_{\text{norm},j}$):**
   $$\Delta S_{\text{norm},j} = S_{\text{norm},j}^{(S)} - S_{\text{norm},j}^{(P)}$$

---

## 4. Indikator & Metrik Statistik Komparasi Head-to-Head (Inti Bab IV)

Seluruh komparasi dijalankan secara terpisah per daerah sasaran (**Kota Batu** dan **Kota/Kabupaten Blitar**), kemudian diagregasi untuk melihat konsistensi model lintas-daerah.

### 4.1 Korelasi Peringkat Spearman ($\rho$)

Mengacu pada Doshi et al. (2025) dalam mengevaluasi kesesuaian pemeringkatan strategi antara AI dan pakar manusia, digunakan koefisien korelasi peringkat Spearman ($\rho$) antara vektor peringkat Mode Primary ($r_j^{(P)}$) dan vektor peringkat Mode Secondary ($r_j^{(S)}$) atas $M$ alternatif strategi ($M = 4$ atau $5$).

1. **Rumus Tanpa Peringkat Kembar (*No Tied Ranks*):**
   $$\rho = 1 - \frac{6 \sum_{j=1}^{M} d_j^2}{M(M^2 - 1)}, \quad \text{di mana } d_j = r_j^{(P)} - r_j^{(S)}$$

2. **Rumus Koreksi Peringkat Kembar (*With Tied Ranks*):**
   Apabila terdapat dua atau lebih alternatif memiliki nilai $STAS$ atau $SAIS$ identik sehingga diberi peringkat rata-rata (*midrank*), sistem wajib menggunakan rumus koreksi:
   $$\rho = \frac{\sum_{j=1}^{M} (r_j^{(P)} - \bar{r}^{(P)})(r_j^{(S)} - \bar{r}^{(S)})}{\sqrt{\sum_{j=1}^{M} (r_j^{(P)} - \bar{r}^{(P)})^2 \sum_{j=1}^{M} (r_j^{(S)} - \bar{r}^{(S)})^2}}$$

3. **Tabel Interpretasi Kekuatan Keselarasan Peringkat ($\rho$):**

| Rentang Nilai $\rho$ | Kategori Keselarasan | Interpretasi Operasional untuk Bab IV Tesis |
| :--- | :--- | :--- |
| **$\rho \ge 0{,}80$** | Sangat Tinggi (*Strong Alignment*) | Struktur prioritas strategi manusia dan AI hampir identik; AI mereplikasi logika pembobotan strategis tim UBHINUS dengan akurat. |
| **$0{,}60 \le \rho < 0{,}80$** | Tinggi / Memadai (*Substantial Alignment*) | Selaras dengan *benchmark* empiris *Comprehensive AI Evaluator* terhadap juri pakar pada studi Doshi et al. (2025) ($\rho = 0{,}720$). Perbedaan minor terjadi pada peringkat menengah. |
| **$0{,}40 \le \rho < 0{,}60$** | Moderat (*Moderate Alignment*) | Terdapat pergeseran prioritas yang cukup nyata; wajib ditelaah pada taksonomi *AI-Induced Deviation* untuk melihat faktor apa yang memisahkan logika data AI dan intuisi lokal pimpinan. |
| **$0{,}00 \le \rho < 0{,}40$** | Rendah (*Weak Alignment*) | Terjadi divergensi cara pandang yang lebar antara rasionalitas formal AI dan konteks sosiopolitik/keterbatasan internal tim strategis UBHINUS. |
| **$\rho < 0{,}00$** | Berlawanan (*Divergent / Inverted*) | Peringkat AI bertolak belakang dengan pimpinan; mengindikasikan adanya faktor kontekstual kritis yang tidak terekam di input teks atau bias kognitif/politik internal yang kuat di panel manusia. |

*(Catatan Metodologis untuk Bab IV: Karena $M = 4$ atau $5$ per daerah memiliki derajat kebebasan kecil untuk uji signifikansi $p$-value tunggal, $\rho$ dianalisis secara deskriptif-komparatif bersama metrik Top-Choice Match, Bottom-Choice Match, dan $\Delta Z_j$ per alternatif, bukan semata-mata bergantung pada uji hipotesis $p < 0{,}05$.)*

### 4.2 Top-Choice Match ($TCM$) & Bottom-Choice Match ($BCM$)

Mengikuti desain metrik keputusan strategis diskrit Doshi et al. (2025), kesesuaian pilihan terbaik dan terburuk diukur secara biner per daerah ($c \in \{\text{Kota Batu}, \text{Blitar}\}$):

1. **Top-Choice Match ($TCM_c$):**
   $$TCM_c = \begin{cases} 1, & \text{jika } \arg\max_j (STAS_{j,c}) = \arg\max_j (SAIS_{j,c}) \\ 0, & \text{jika berbeda} \end{cases}$$
   *Makna Manajerial:* Mengukur apakah rekomendasi strategi utama (Peringkat 1) yang akan dieksekusi oleh UBHINUS di daerah tersebut sama persis antara QSPM manusia dan Mode Secondary AI.

2. **Bottom-Choice Match ($BCM_c$):**
   $$BCM_c = \begin{cases} 1, & \text{jika } \arg\min_j (STAS_{j,c}) = \arg\min_j (SAIS_{j,c}) \\ 0, & \text{jika berbeda} \end{cases}$$
   *Makna Manajerial:* Dalam studi Doshi et al. (2025), AI terbukti sering lebih tajam dalam menyepakati opsi terburuk (*Bottom-Choice Match* = 0,600) dibanding memilih pemenang tunggal (*Top-Choice Match* = 0,400). Jika $TCM_c = 0$ namun $BCM_c = 1$, hal tersebut membuktikan AI andal sebagai penyaring opsi tidak layak (*screening out*), sementara pemilihan pemenang tetap membutuhkan pertimbangan kontekstual pimpinan.

3. **Tingkat Kesesuaian Agregat Lintas-Daerah:**
   $$\overline{TCM} = \frac{1}{C} \sum_{c=1}^{C} TCM_c \times 100\%, \qquad \overline{BCM} = \frac{1}{C} \sum_{c=1}^{C} BCM_c \times 100\%$$
   (Untuk 2 daerah uji, nilai yang mungkin adalah $0\%$, $50\%$, atau $100\%$).

### 4.3 Metrik Dispersi Konsensus Manusia ($\sigma_{AS}$)

Untuk memperkaya analisis Bab IV, sistem menghitung simpangan baku skor $AS_{ij}^{(k)}$ antar-evaluator manusia di Mode Primary:
$$\sigma_{AS,ij} = \sqrt{\frac{1}{K-1} \sum_{k=1}^{K} \left(AS_{ij}^{(k)} - \overline{AS}_{ij}\right)^2}$$
Jika suatu alternatif memiliki $\sigma_{AS}$ tinggi (perbedaan pendapat tajam antar-unit di UBHINUS, misalnya antara Pemasaran dan Akademik/Keuangan) sekaligus memiliki $|\Delta Z_j| \ge 0{,}50$, maka titik tersebut menjadi fokus utama bedah *AI-Induced Deviation*.

### 4.4 Matriks Perbandingan Head-to-Head 8 Komponen Output

Tabel berikut menjadi templat baku penyajian perbandingan berdampingan di sistem web dan pada Bab IV naskah tesis untuk setiap daerah (Kota Batu dan Blitar):

| No | Komponen Output Seragam | Mode Primary (QSPM Manusia) | Mode Secondary (AI-Assisted) | Fokus Perbandingan & Audit Bab IV |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Market Insight** | Peta *worth it* daerah Fase 2 (dibaca manusia sebagai referensi pembobotan). | Peta *worth it* daerah Fase 2 (dibaca sebagai konteks JSON terstruktur). | Verifikasi kesamaan baseline 100% (*provenance*). |
| **2** | **Internal Condition** | 8 domain internal UBHINUS diringkas menjadi 6-8 faktor S/W. | 8 domain internal UBHINUS identik dari basis data. | Verifikasi tidak ada informasi internal tersembunyi yang hanya diketahui manusia namun belum dientri ke form. |
| **3** | **Strategic Gap** | Celah yang diidentifikasi tim strategis saat merumuskan alternatif. | Celah yang dipetakan AI berdasarkan bukti Fase 2 vs. S/W. | Identifikasi apakah AI menyoroti celah yang luput dari perhatian rutin manajemen. |
| **4** | **Strategic Alternatives** | 4-5 alternatif strategi tersegmentasi terkunci (`ALT-1` s.d. `ALT-5`). | 4-5 alternatif strategi yang sama persis (`ALT-1` s.d. `ALT-5`). | Penguncian ruang opsi (*controlled comparison*). |
| **5** | **Strategic Evaluation** | Tabel Matriks QSPM ($\bar{W}_i, \overline{AS}_{ij}, TAS_{ij}, STAS_j$, peringkat 1-$M$, $\sigma_{AS}$). | Tabel Rubrik 4 Dimensi ($R_{dj}, SAIS_j$, peringkat 1-$M$, `evidence_refs`). | Perhitungan $\rho$, $\Delta Z_j$, $\Delta S_{\text{norm},j}$, $TCM$, $BCM$. |
| **6** | **Recommended Strategy** | 1 strategi dengan $STAS_j$ tertinggi. | 1 strategi dengan $SAIS_j$ tertinggi. | Penentuan status *Match* atau *Deviated*. |
| **7** | **Strategic Rationale** | Catatan rasionalitas panel manusia per alternatif & faktor kunci. | Narasi *Strategic Rationale* terstruktur + `rationale` per dimensi. | Analisis kualitatif taksonomi *AI-Induced Deviation* (`DEV-01` s.d. `DEV-05`). |
| **8** | **Management Decision** | Status keputusan final pimpinan UBHINUS (`Approved` / `Revised` / `Rejected`) beserta alasan penetapan akhir setelah meninjau kedua mode. | | Pengukuran akuntabilitas final manusia dan dampak *cognitive liberation* / koreksi keputusan. |

---

## 5. Taksonomi Analisis Penyimpangan (*AI-Induced Deviation*)

### 5.1 Landasan Konseptual

Mengacu pada temuan eksperimental Kögel et al. (2026), terdapat perbedaan sistematis antara cara AI dan manajemen puncak mengambil keputusan strategis: AI unggul signifikan pada penalaran logis (*logical reasoning*), objektivitas bebas emosi, serta rendahnya bias kognitif dan kepentingan kekuasaan (*power and moral hazard*); sebaliknya, manajer puncak manusia unggul signifikan (sekitar 2 standar deviasi lebih tinggi) pada dimensi **konteks dan pengalaman (*context and experiences*)**, yaitu kemampuan *sensemaking* cepat terhadap dinamika sosiopolitik dan kepentingan pemangku kepentingan lokal.

Sejalan dengan Schulte & Kanbach (2026) serta Srinivas & Chetan (2026), AI unggul dalam **rasionalitas formal** (*formal rationality* berbasis struktur data), sedangkan pimpinan organisasi memegang **rasionalitas substantif** (*substantive rationality*) serta memikul *structural accountability threshold* atas konsekuensi keputusan yang bersifat ireversibel. Oleh karena itu, setiap perbedaan peringkat atau skor ($|\Delta Z_j| \ge 0{,}50$ atau $TCM = 0$) antara Mode Primary dan Mode Secondary diklasifikasikan menggunakan taksonomi 5 kategori di bawah ini.

### 5.2 Taksonomi 5 Kategori Penyimpangan (`DEV-01` s.d. `DEV-05`)

| Kode | Nama Kategori Penyimpangan | Arah Kecenderungan | Penjelasan Mekanisme & Indikator Bukti | Rujukan Literatur Inti |
| :--- | :--- | :--- | :--- | :--- |
| **DEV-01** | **Rasionalitas Data vs. Kepekaan Sosiopolitik & Budaya Lokal** | AI ($\uparrow$) vs. Manusia (Kontekstual) | AI memberi skor tinggi pada strategi yang secara statistik dominan di korpus teks Fase 2 (misal: kampanye digital agresif atau narasi biaya murah), sedangkan pimpinan UBHINUS menurunkannya karena memahami sensitivitas budaya lokal (misal: peran tokoh masyarakat/guru BK di Blitar atau persepsi prestise di Kota Batu) yang tidak terekspresikan eksplisit di kuesioner. | Kögel et al. (2026); Björkum & Basic (2024) |
| **DEV-02** | **Titik Buta Kelayakan Operasional & Friksi Internal** (*Operational Feasibility Blindspot*) | AI ($\uparrow$) vs. Manusia ($\downarrow$) | AI mengasumsikan sumber daya organisasi dapat direalokasi secara mulus sesuai teks profil internal, sedangkan pimpinan mengetahui adanya hambatan birokrasi tersembunyi, beban kerja dosen aktual, keterbatasan arus kas jangka pendek, atau resistensi unit kerja. | Srinivas & Chetan (2026); Biloslavo et al. (2025) |
| **DEV-03** | **Mitigasi Bias Kognitif & Politik Internal oleh AI** (*Cognitive Bias & Moral Hazard Mitigation*) | AI (Objektif) vs. Manusia (Bias) | Panel manusia cenderung memberi skor lebih tinggi pada strategi yang dekat dengan kepentingan unit masing-masing (*status quo bias*, *sunk cost fallacy* program lama, atau *confirmation bias*), sedangkan AI menilainya rendah secara objektif karena lemahnya dukungan bukti kebutuhan pasar Fase 2. | Kögel et al. (2026); Liu & Chen (2026) |
| **DEV-04** | **Penyelarasan Nilai Substantif & Identitas Institusi** (*Substantive Value & Identity Alignment*) | Manusia ($\uparrow$) vs. AI ($\downarrow$) | Pimpinan mempertahankan atau memilih strategi tertentu karena selaras dengan visi/misi jangka panjang yayasan, jati diri UBHINUS, dan tanggung jawab etis pendidikan tinggi (*substantive rationality*), meskipun secara metrik jangka pendek kalah dari opsi yang lebih komersial. | Schulte & Kanbach (2026); Heavin et al. (2026) |
| **DEV-05** | **Miopia Algoritmik & Bias Homogenisasi** (*Algorithmic Myopia / Homogenization*) | AI (Terjebak Frekuensi) vs. Manusia (*Weak Signals*) | AI terlalu terpaku pada kata kunci dengan frekuensi tertinggi di Fase 2 atau menghasilkan justifikasi generik (*exploitation bias*), sementara pimpinan menangkap sinyal lemah (*weak signals*) bernilai strategis tinggi dari segmen minoritas atau tren regulasi pendidikan tinggi terbaru. | Schulte & Kanbach (2026); Li & Tian (2026) |

### 5.3 Contoh Simulasi Matriks Komparasi & Audit Penyimpangan (Ilustrasi Bab IV)

Berikut adalah ilustrasi konkret bagaimana data hasil pengujian **Kota Batu** dan **Kota/Kabupaten Blitar** disajikan dan dianalisis dalam Bab IV (angka di bawah adalah simulasi operasional untuk memvalidasi rumus sebelum data lapangan terkumpul):

#### A. Simulasi Kuantitatif Daerah Contoh: Kota Batu ($M = 4$ Alternatif)

Misalkan 4 alternatif terkunci untuk Kota Batu adalah:
- `ALT-1`: Penetrasi Berbasis Ekosistem Komunitas Minat & Karier (IT/AI/Kewirausahaan) + Beasiswa Parsial.
- `ALT-2`: Paket Kuliah *Hybrid* Fleksibel untuk Pekerja Muda Pariwisata/Jasa Kota Batu.
- `ALT-3`: Kampanye Diskon Uang Gedung & Cicilan Ringan Terbuka.
- `ALT-4`: *Roadshow* Sekolah & Kemitraan Guru BK Konvensional.

| Alternatif | $STAS_j$ (Primary, 0-8) | $S_{\text{norm}}^{(P)}$ (%) | $Z_j^{(P)}$ | Peringkat Primary | $SAIS_j$ (Secondary, 1-4) | $S_{\text{norm}}^{(S)}$ (%) | $Z_j^{(S)}$ | Peringkat Secondary | $\Delta Z_j$ | Status Deviasi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`ALT-1`** | 5,84 | 73,0% | +0,92 | **1** | 3,55 | 85,0% | +1,18 | **1** | +0,26 | Selaras (*Top-Choice Match*) |
| **`ALT-2`** | 4,72 | 59,0% | -0,31 | **3** | 3,20 | 73,3% | +0,40 | **2** | **+0,71** | **Terdeviasi** (`DEV-02`: AI tidak melihat kendala izin/regulasi jadwal *hybrid* di prodi tertentu) |
| **`ALT-3`** | 5,18 | 64,8% | +0,19 | **2** | 2,70 | 56,7% | -0,71 | **3** | **-0,90** | **Terdeviasi** (`DEV-03`: Tim manusia terbiasa mengandalkan diskon SPP, padahal korpus Batu lebih menekankan kualitas ekosistem) |
| **`ALT-4`** | 3,90 | 48,8% | -1,20 | **4** | 2,40 | 46,7% | -1,38 | **4** | -0,18 | Selaras (*Bottom-Choice Match*) |

- **Ringkasan Metrik Kota Batu (Simulasi):**
  - $\sum d_j^2 = (1-1)^2 + (3-2)^2 + (2-3)^2 + (4-4)^2 = 0 + 1 + 1 + 0 = 2$.
  - Korelasi Spearman: $\rho = 1 - \frac{6(2)}{4(16 - 1)} = 1 - \frac{12}{60} = \mathbf{0{,}800}$ (Kategori: *Sangat Tinggi*).
  - *Top-Choice Match* ($TCM_{\text{Batu}}$) = **1** (`ALT-1` sama-sama peringkat 1).
  - *Bottom-Choice Match* ($BCM_{\text{Batu}}$) = **1** (`ALT-4` sama-sama peringkat 4).
  - Temuan Kualitatif Kunci: Meskipun pemenang utama (`ALT-1`) dan opsi terburuk (`ALT-4`) cocok 100%, terdapat pertukaran posisi di peringkat 2 dan 3 dengan $|\Delta Z| > 0{,}50$ yang mengungkap dua pelajaran strategis: AI mengingatkan potensi bias kebiasaan diskon di tim internal (`DEV-03`), sementara tim manusia mengoreksi optimisme AI terhadap kesiapan teknis kelas *hybrid* (`DEV-02`).

---

## 6. Instrumen Evaluasi Penerimaan & Kepercayaan Pimpinan UBHINUS

Setelah menyelesaikan sesi komparasi untuk Kota Batu dan Blitar, ke-3 hingga ke-4 pimpinan/tim strategis UBHINUS mengisi instrumen evaluasi persepsi. Instrumen ini diadaptasi langsung dari model determinan penggunaan GenAI dalam pengambilan keputusan oleh **Heavin et al. (2026)** (*Perceived Usefulness, Trust, dan Personal/Organizational Values*) serta konstruk **Algorithmic Trust** dari **Liu & Chen (2026)**.

### 6.1 Butir Kuesioner Kuantitatif (Skala Likert 1–5)

Skala jawaban: `1 = Sangat Tidak Setuju`, `2 = Tidak Setuju`, `3 = Netral`, `4 = Setuju`, `5 = Sangat Setuju`.

| Kode Butir | Konstruk | Pernyataan Operasional (Konteks Panel Strategis UBHINUS) | Rujukan Adaptasi |
| :--- | :--- | :--- | :--- |
| **PU-1** | *Perceived Usefulness* | Modul komparasi Panel Strategis berbantuan AI membantu saya memahami keterkaitan antara suara pasar daerah dan kondisi internal UBHINUS secara lebih cepat. | Heavin et al. (2026); Davis (1989) |
| **PU-2** | *Perceived Usefulness* | Perbandingan *head-to-head* antara hasil QSPM manusia dan analisis AI meningkatkan kualitas pertimbangan saya dalam memilih strategi penetrasi pasar daerah. | Heavin et al. (2026); Liu & Chen (2026) |
| **PU-3** | *Perceived Usefulness* | Sistem ini mengurangi beban kerja analitis awal (*cognitive load*) sehingga tim strategis dapat lebih fokus pada diskusi penentuan keputusan akhir. | Srinivas & Chetan (2026) |
| **PU-4** | *Perceived Usefulness* | Secara keseluruhan, saya menilai sistem Panel Strategis *Dual-Mode* ini berguna sebagai alat bantu perencanaan pemasaran strategis di UBHINUS. | Heavin et al. (2026) |
| **AT-1** | *Algorithmic Trust* | Saya memercayai ketepatan kalkulasi numerik dan pemeringkatan alternatif yang disajikan oleh Mode Secondary berbantuan AI. | Liu & Chen (2026); Heavin et al. (2026) |
| **AT-2** | *Algorithmic Trust* | Keterlusuran bukti (*provenance*) yang merujuk langsung pada kutipan suara pasar Fase 2 dan profil internal kampus membuat alasan AI dapat dipertanggungjawabkan. | Saup et al. (2026) |
| **AT-3** | *Algorithmic Trust* | Saya merasa analisis Mode Secondary cukup objektif dalam meminimalkan bias subjektif atau asumsi sepihak dalam evaluasi strategi. | Kögel et al. (2026) |
| **AT-4** | *Algorithmic Trust* | Saya bersedia menjadikan rekomendasi AI sebagai pembanding utama (*second opinion*) sebelum menetapkan keputusan strategis final bersama tim. | Liu & Chen (2026) |
| **VA-1** | *Value Alignment* | Rekomendasi dan rasionalitas strategi yang dihasilkan sistem selaras dengan nilai, jati diri, dan visi pendidikan Universitas Bhinneka Nusantara. | Heavin et al. (2026) |
| **VA-2** | *Value Alignment* | Penggunaan AI dalam sistem ini tetap menghormati otoritas, kearifan lokal, dan akuntabilitas pimpinan kampus sebagai pengambil keputusan akhir. | Saup et al. (2026); Schulte & Kanbach (2026) |
| **VA-3** | *Value Alignment* | Pendekatan penetapan strategi berbasis suara murni pasar ("worth it") melalui AI tidak bertentangan dengan etika dan prinsip tata kelola perguruan tinggi. | Heavin et al. (2026) |
| **VA-4** | *Value Alignment* | *(Item Kontrol Terbalik — Reverse-Coded saat analisis)*: Penggunaan rekomendasi AI dalam panel ini terasa mengancam nilai-nilai profesional dan otonomi penilaian saya sebagai pengelola kampus. | Heavin et al. (2026) |

*(Catatan Skoring VA-4: Karena item `VA-4` bersifat negatif/terbalik sesuai konstruk "counter to my values" pada Heavin et al. (2026), skor responden pada `VA-4` dibalik terlebih dahulu dengan rumus $\text{Skor}_{\text{VA-4,adj}} = 6 - \text{Skor}_{\text{VA-4}}$ sebelum dihitung rata-rata konstruk Value Alignment).*

### 6.2 Pertanyaan Terbuka Pendukung (2 Butir)

1. **EVA-O1 (Titik Nilai Tambah):** *"Pada bagian mana hasil Mode Secondary (AI) paling membuka wawasan baru atau mengoreksi asumsi awal tim strategis mengenai Kota Batu dan Blitar?"*
2. **EVA-O2 (Batasan Kontekstual):** *"Pertimbangan lokal, sosiopolitik, atau keterbatasan internal UBHINUS apa yang menurut Anda paling tidak tertangkap oleh AI dalam sesi komparasi ini?"*

### 6.3 Kriteria Keberhasilan Evaluasi Pimpinan

Mengacu pada **Matriks Pengujian & Kriteria Keberhasilan** pada `BASELINE-PENELITIAN-TESIS-MAGISTER-MANAJEMEN.md` (Sub-bab 7), sistem dinyatakan layak secara manajerial apabila:
- Nilai rata-rata (*Mean*) konstruk **Perceived Usefulness ($PU$)** $\ge 4{,}00$ (skala 1-5).
- Nilai rata-rata (*Mean*) konstruk **Algorithmic Trust ($AT$)** $\ge 4{,}00$ (skala 1-5).
- Nilai rata-rata (*Mean*) konstruk **Value Alignment ($VA$)** $\ge 4{,}00$ (skala 1-5).

---

## 7. Spesifikasi Implementasi Sistem (TALL Stack + PostgreSQL + Python Worker)

### 7.1 Diagram Relasi Entitas Basis Data (ERD Mermaid)

Skema berikut mengintegrasikan pencatatan Mode Primary, Mode Secondary, metrik komparasi, log *AI-Induced Deviation*, dan survei penerimaan pimpinan ke dalam satu basis data PostgreSQL/Supabase:

```mermaid
erDiagram
    STRATEGIC_SESSIONS {
        uuid id PK
        string region_name "Kota Batu / Blitar"
        jsonb external_factors_snapshot "6-8 O/T dari Fase 2"
        jsonb internal_factors_snapshot "6-8 S/W dari 8 Domain"
        boolean baseline_locked
        string final_decision_status "Approved / Revised / Rejected"
        text final_decision_notes
        timestamp created_at
    }

    STRATEGY_ALTERNATIVES {
        uuid id PK
        uuid session_id FK
        string code "ALT-1 s.d. ALT-5"
        string title
        text description
        string segment_focus
    }

    QSPM_EVALUATIONS {
        uuid id PK
        uuid session_id FK
        uuid evaluator_user_id FK
        boolean is_finalized
        timestamp submitted_at
    }

    QSPM_SCORES {
        uuid id PK
        uuid evaluation_id FK
        uuid alternative_id FK
        string factor_code "E1..E8 / I1..I8"
        decimal weight_w
        int attractiveness_as "0-4"
        decimal tas_score "W x AS"
    }

    AI_EVALUATIONS {
        uuid id PK
        uuid session_id FK
        uuid gateway_id FK
        string model_id
        decimal temperature "0.0"
        boolean gate_quality_passed
        boolean gate_provenance_passed
        boolean gate_explainability_passed
        boolean gate_accountability_passed
        jsonb raw_json_response
        timestamp generated_at
    }

    AI_DIMENSION_SCORES {
        uuid id PK
        uuid ai_evaluation_id FK
        uuid alternative_id FK
        string dimension_code "D1..D4"
        int rubric_score "1-4"
        decimal dimension_weight
        jsonb evidence_refs
        text rationale
    }

    COMPARISON_METRICS {
        uuid id PK
        uuid session_id FK
        decimal spearman_rho
        int top_choice_match "0 atau 1"
        int bottom_choice_match "0 atau 1"
        jsonb per_alternative_z_deltas "Delta Z & Delta S_norm"
        timestamp computed_at
    }

    DEVIATION_LOGS {
        uuid id PK
        uuid session_id FK
        uuid alternative_id FK
        string deviation_code "DEV-01 s.d. DEV-05"
        decimal delta_z
        text primary_rationale
        text secondary_rationale
        text synthesis_note
    }

    LEADERSHIP_SURVEYS {
        uuid id PK
        uuid user_id FK
        int pu_score_avg
        int at_score_avg
        int va_score_avg
        jsonb item_responses "PU1-4, AT1-4, VA1-4"
        text open_feedback_value
        text open_feedback_limitation
        timestamp submitted_at
    }

    STRATEGIC_SESSIONS ||--o{ STRATEGY_ALTERNATIVES : "memiliki"
    STRATEGIC_SESSIONS ||--o{ QSPM_EVALUATIONS : "dinilai_oleh"
    QSPM_EVALUATIONS ||--o{ QSPM_SCORES : "memuat"
    STRATEGY_ALTERNATIVES ||--o{ QSPM_SCORES : "skor_qspm"
    STRATEGIC_SESSIONS ||--o{ AI_EVALUATIONS : "dievaluasi_ai"
    AI_EVALUATIONS ||--o{ AI_DIMENSION_SCORES : "memuat"
    STRATEGY_ALTERNATIVES ||--o{ AI_DIMENSION_SCORES : "skor_rubrik"
    STRATEGIC_SESSIONS ||--|| COMPARISON_METRICS : "menghasilkan"
    STRATEGIC_SESSIONS ||--o{ DEVIATION_LOGS : "mencatat"
    STRATEGY_ALTERNATIVES ||--o{ DEVIATION_LOGS : "titik_deviasi"
```

### 7.2 Kontrak AI Gateway & Determinisme Python Worker

Mengadopsi pola `RESMEET-STT/backend/src/ai.rs`, Python Worker membaca konfigurasi aktif dari tabel `ai_gateways` (`base_url`, `api_key`, `model_id`) yang mendukung OpenAI, Anthropic, OpenRouter, maupun gateway lokal **9Router**:
- **Normalisasi URL:** Fungsi `normalize_gateway_url` otomatis memetakan `127.0.0.1` / `localhost` ke `host.docker.internal` apabila worker berjalan di dalam kontainer Docker.
- **Endpoint & Header:** Mengarah ke `{normalized_url}/chat/completions` dengan header `X-9Router-Token-Saver: off` agar instruksi rubrik evaluasi strategis tidak dipangkas oleh heuristik penghemat token.
- **Determinisme & Anti-Halusinasi:** Parameter `temperature = 0` dan `response_format` JSON Schema strict wajib diaktifkan. Python Worker memvalidasi keluaran JSON terhadap skema Pydantic sebelum melakukan kalkulasi $SAIS_j$ secara deterministik dan menulis baris ke `AI_EVALUATIONS` serta `AI_DIMENSION_SCORES`.

### 7.3 Spesifikasi Antarmuka *Side-by-Side Comparison* (Livewire v3)

Pada dasbor Laravel + Livewire v3 + Tailwind CSS + Alpine.js, halaman `Panel Komparasi Strategis` menampilkan:
1. **Header Ringkasan Statistik Daerah:** Kartu metrik $\rho$ (Spearman), status $TCM$ (*Match* / *Diverged*), status $BCM$, dan tombol pengalih daerah (**Kota Batu** | **Kota/Kabupaten Blitar**).
2. **Tabel Perbandingan Berdampingan:** Kolom sejajar untuk `ALT-1` s.d. `ALT-5` yang menampilkan Peringkat & $STAS$ ($S_{\text{norm}}^{(P)}$) di sisi kiri, Peringkat & $SAIS$ ($S_{\text{norm}}^{(S)}$) di sisi kanan, serta lencana indikator $\Delta Z_j$ (penanda warna otomatis jika $|\Delta Z_j| \ge 0{,}50$).
3. **Panel Audit 8 Komponen & Log Deviasi:** Tab interaktif Alpine.js untuk menelusuri `evidence_refs` AI (4 gerbang admisi) dan formulir pencatatan kode `DEV-01` s.d. `DEV-05` oleh peneliti/moderator saat sesi *Management Review*.

---

## 8. Rencana Analisis Bab IV & Rujukan Literatur Inti

### 8.1 Urutan Langkah Analisis untuk Bab IV (Bulan ke-5)

1. **Verifikasi Integritas Baseline:** Memastikan `baseline_locked = true` untuk Kota Batu dan Blitar serta 4 gerbang admisi Mode Secondary lulus 100%.
2. **Komputasi Statistik Deskriptif & Komparasi:** Menghitung $\bar{W}_i$, $\overline{AS}_{ij}$, $\sigma_{AS,ij}$, $STAS_j$, $SAIS_j$, $Z_j$, $\Delta Z_j$, $\rho$, $TCM$, dan $BCM$ untuk masing-masing daerah.
3. **Pemetaan Komparasi Lintas-Daerah:** Membandingkan apakah profil rekomendasi strategi Kota Batu dan Kota/Kabupaten Blitar berbeda secara substantif (membuktikan daya segmentasi model terhadap kondisi pasar lokal).
4. **Pengodean Taksonomi *AI-Induced Deviation*:** Mengodekan setiap perbedaan skor signifikan ($|\Delta Z_j| \ge 0{,}50$) atau perbedaan pilihan utama ke dalam `DEV-01` s.d. `DEV-05` berdasarkan transkrip/catatan *Management Review*.
5. **Analisis Penerimaan Pimpinan:** Menghitung rata-rata dan sebaran skor $PU$, $AT$, dan $VA$ (setelah membalik skor `VA-4`) serta menyintesis temuan kualitatif `EVA-O1` dan `EVA-O2`.

### 8.2 Daftar Rujukan Inti (Terkurasi dari 50 Literatur Baseline)

- Biloslavo, R., Edgar, D., Aydin, E., & Bulut, C. (2025). Artificial intelligence (AI) and strategic planning process within VUCA environments: A research agenda and guidelines. *Management Decision*, 63(10), 3599-3624.
- Björkum, K., & Basic, G. (2024). Conditions for higher education study: The perspectives of prospective students from rural areas. *Educational Research*, 66(4), 448-465.
- Csaszar, F. A., Ketkar, H., & Kim, H. (2024). Artificial intelligence and strategic decision-making: Evidence from entrepreneurs and investors. *Strategy Science*, 9(4), 322-345.
- David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
- Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583-610.
- Dunivin, Z. O. (2025). Scalable qualitative coding with LLMs: Chain-of-thought reasoning matches human performance in some hermeneutic tasks.
- Heavin, C., Phillips-Wren, G., & Jefferson, T. (2026). An exploratory study of factors influencing the use of Generative AI for decision-making: A missing link. *Journal of Decision Systems*, 35(1), 2688525.
- Kögel, D., Meile, S., & Canos-Daros, L. (2026). Who's steering whom and in what direction? An experiment on AI versus top management decision-making in projects. *Project Management Journal*, 57(2), 205-221.
- Kotler, P., Keller, K. L., & Chernev, A. (2026). *Marketing Management* (17th ed.). Pearson Education.
- Li, H., & Tian, F. (2026). Advancing decision-making through AI-human collaboration: A systematic review and conceptual framework. *Group Decision and Negotiation*, 35, Article 26.
- Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1-42.
- Miftahussa'adiah, Adi, W. C., & Hadi, A. (2025). Analisis SWOT untuk Penerimaan Mahasiswa Baru (PMB) PTKIN 2024. *Research and Development Journal of Education*, 11(2), 863-875.
- Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
- Schulte, N., & Kanbach, D. K. (2026). Rethinking organizational decision-making: The emerging roles and tasks of generative artificial intelligence. *Management Review Quarterly*.
- Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224-227.
- Srinivas, R., & Chetan, S. S. (2026). Integrating artificial intelligence in strategic decision-making: Contexts for delegation and augmentation. *Group Decision and Negotiation*, 35, 59.
