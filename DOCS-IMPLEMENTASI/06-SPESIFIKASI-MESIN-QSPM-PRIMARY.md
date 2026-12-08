# SPESIFIKASI OPERASIONAL MESIN QSPM MODE PRIMARY (FASE 3: PANEL STRATEGIS MANAJEMEN UBHINUS)

| Parameter Dokumen | Keterangan |
|---|---|
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara) |
| **Kode Dokumen** | `06-SPESIFIKASI-MESIN-QSPM-PRIMARY.md` |
| **Fase & Modul** | Fase 3 — Mode *Primary* (*Human-Led Quantitative Strategic Planning Matrix*) |
| **Objek Mitra Adopsi** | Universitas Bhinneka Nusantara (UBHINUS) |
| **Wilayah Uji Percontohan** | Kota Batu dan Kota/Kabupaten Blitar (Jawa Timur) |
| **Tech Stack Implementasi** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack) & PostgreSQL/Supabase |
| **Rujukan Metodologis Inti** | David et al. (2023); Setiyawan et al. (2025); Miftahussa'adiah et al. (2025); Lestari et al. (2026); Daymond et al. (2024) |

---

## 1. Kedudukan Mesin QSPM Mode Primary dalam Arsitektur 3 Fase

Mesin *Quantitative Strategic Planning Matrix* (QSPM) Mode *Primary* adalah komponen pengambilan keputusan strategis berbasis manusia di dalam aplikasi Web Panel Strategis (Fase 3). Berbeda dengan perumusan strategi konvensional yang kerap terputus dari suara pasar empiris (David et al., 2023; Setiyawan et al., 2025), mesin ini mengikat dua sumber bukti ke dalam satu *Shared Input Baseline* pada basis data PostgreSQL/Supabase:

1. **Input Eksternal Terstruktur:** Peta *Regional Market Insight* hasil penerjemahan persepsi *"worth it"* dari 100–150 responden valid per daerah pada Fase 2 (Kota Batu dan Blitar).
2. **Input Internal Terstruktur:** Profil kondisi aktual UBHINUS yang diisi oleh 3–4 pemangku kepentingan kunci pada 8 domain operasional di modul formulir sistem.

Prinsip arsitektural paling krusial pada Fase 3 adalah **kesamaan basis data input 100% (*Shared Input Baseline*)** antara Mode *Primary* (QSPM manusia) dan Mode *Secondary* (*AI-Assisted Strategic Assessment* ala JEV AI). Dengan demikian, setiap perbedaan peringkat strategi yang muncul pada tahap komparasi *head-to-head* (korelasi Spearman $\rho$, *Top-Choice Match*, dan *AI-Induced Deviation*) murni mencerminkan perbedaan mekanisme penalaran antara panel pimpinan kampus dan AI, bukan karena perbedaan data masukan (Doshi et al., 2025; Liu & Chen, 2026).

```mermaid
flowchart TD
    subgraph INP [STAGE 1: SHARED INPUT BASELINE DI POSTGRESQL]
        F2["Output Fase 2: Regional Market Insight (Kota Batu / Blitar)"] -->|"Konversi & Kurasi AQCD"| EFE["6-8 Faktor Eksternal EFE (Opportunities & Threats)"]
        INT["Modul Form 8 Domain Internal UBHINUS (3-4 Pimpinan)"] -->|"Konsolidasi & Kurasi AQCD"| IFE["6-8 Faktor Internal IFE (Strengths & Weaknesses)"]
    end

    subgraph MAT [STAGE 2: MATCHING & PENGUNCIAN ALTERNATIF]
        EFE --> FIT["Strategic Fit & Gap Analysis (Matriks SWOT: SO, WO, ST, WT)"]
        IFE --> FIT
        FIT --> ALT["Penguncian 4-5 Alternatif Strategi Tersegmentasi Daerah"]
    end

    subgraph QSPM [STAGE 3: MESIN QSPM MODE PRIMARY MULTI-EVALUATOR]
        ALT --> AUTH["Login Independen Tim Strategis UBHINUS (Dinamis, Pilot 3-4 Orang)"]
        AUTH --> WGT["Input Bobot Individu W_i (Sum Eksternal = 1,00; Sum Internal = 1,00)"]
        AUTH --> ASC["Input Attractiveness Score Individu AS_ij (Skala 1-4 atau -/0)"]
        WGT --> AGG["Agregasi Mean Panel & Audit Log Individu"]
        ASC --> AGG
        AGG --> CALC["Kalkulasi Deterministik: TAS_ij = W_mean * AS_mean; STAS_j = Sum(TAS_ij)"]
        CALC --> TIE{"Selisih STAS Near-Tie (<= 0,05)?"}
        TIE -->|"Ya"| TB["Protokol Tie-Breaker 4 Tingkat"]
        TIE -->|"Tidak"| OUT["Output Seragam 8 Komponen Mode Primary"]
        TB --> OUT
    end
```

---

## 2. Alur Konversi Market Insight Daerah (Fase 2) ke Faktor Eksternal EFE

Pada pendekatan klasik David et al. (2023), penyusunan matriks *External Factor Evaluation* (EFE) sering bertumpu pada opini subjektif manajer tanpa data primer pelanggan. Dalam model tesis ini, faktor eksternal EFE diturunkan langsung secara tertelusur dari **Regional Market Insight Profile** Fase 2 (*customer-centric strategizing*; Daymond et al., 2024; Lestari et al., 2026).

### 2.1 Protokol Ekstraksi dan Transformasi 5 Langkah

1. **Tarik Data Peringkat Dimensi & Tema Fase 2:** Sistem mengambil daftar tema hasil analisis tematik hibrida (Braun & Clarke, 2022) untuk daerah sasaran (misal Kota Batu) yang sudah lolos audit *Human-in-the-Loop* ($\kappa \ge 0,75$, *strict hallucination rate* kutipan = 0%).
2. **Pemetaan Polaritas ke Peluang (*Opportunities*) dan Ancaman (*Threats*):**
   - **Peluang (O):** Tema kebutuhan/ekspektasi dengan prevalensi tinggi dan polaritas dominan `Ya, Worth It` atau `Netral / Tergantung` bersyarat yang dapat dipenuhi oleh penawaran PTS (contoh: kebutuhan komunitas pengembangan diri IT/kreatif, preferensi kuliah *hybrid*, atau kedekatan jarak komuter).
   - **Ancaman (T):** Tema hambatan struktural atau persepsi negatif dengan polaritas dominan `Gak sih` atau keraguan tajam (contoh: skeptisisme *opportunity cost* 4 tahun waktu kuliah, sensitivitas biaya tersembunyi, atau daya tarik PTN/PTS pesaing di wilayah sekitar).
3. **Seleksi 6–8 Faktor Eksternal Kunci:** Peneliti bersama moderator panel menyaring tema-tema paling dominan (berdasarkan persentase frekuensi kemunculan responden di korpus daerah) menjadi tepat **6 hingga 8 faktor eksternal** (rekomendasi seimbang: 3–4 *Opportunities* dan 3–4 *Threats*) agar matriks QSPM fokus, tidak melebihi beban kognitif evaluator, dan selaras dengan praktik QSPM PTS (Setiyawan et al., 2025; Miftahussa'adiah et al., 2025).
4. **Standarisasi Redaksi Kriteria AQCD (David et al., 2023):** Setiap pernyataan faktor wajib memenuhi empat syarat:
   - *Actionable* (bermakna bagi perumusan tindakan strategis),
   - *Quantitative* (memuat angka persentase prevalensi responden atau metrik terukur dari Fase 2),
   - *Comparative* (menunjukkan posisi relatif atau perbandingan kondisi daerah),
   - *Divisional* (relevan dengan unit/program di UBHINUS).
5. **Penyediaan *Market-Informed Weight Anchor*:** Sistem menampilkan persentase frekuensi kemunculan tema Fase 2 dan 2–3 kutipan verbatim terverifikasi sebagai referensi objektif di layar panel ketika evaluator menetapkan bobot $W_i$.

### 2.2 Tabel Aturan Konversi Fase 2 ke Faktor EFE

| Atribut Sumber (Fase 2 Market Insight) | Aturan Klasifikasi EFE | Format Penulisan AQCD di Sistem | Contoh Konkret (Kota Batu) |
|---|---|---|---|
| Prevalensi $\ge 35\%$, sentimen positif/bersyarat, selaras dengan kebutuhan produk/layanan PTS | **Opportunity (O)** | `[Faktor pasar] + [Angka % Fase 2] + [Implikasi permintaan]` | O1: 68% responden Batu menilai ekosistem komunitas IT/kreatif dan sertifikasi praktis sebagai penentu utama kuliah PTS terasa *worth it*. |
| Prevalensi $\ge 30\%$, sentimen `Gak sih` / keraguan *worth it*, atau tekanan kompetitor/ekonomi lokal | **Threat (T)** | `[Hambatan/ancaman pasar] + [Angka % Fase 2] + [Risiko bagi PTS]` | T1: 42% responden Batu meragukan kelayakan pengorbanan waktu 4 tahun kuliah dibanding langsung bekerja atau mengikuti kursus singkat. |

---

## 3. Alur Konversi Profil Kondisi Internal UBHINUS ke Faktor Internal IFE

Kondisi internal Universitas Bhinneka Nusantara (UBHINUS) dikumpulkan melalui **Modul Formulir Profil Kondisi Internal** di dalam sistem web yang sama, diisi oleh **3 hingga 4 pemangku kepentingan kunci** (Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB).

### 3.1 Struktur 8 Domain Formulir Internal UBHINUS

| Kode | Domain Internal | Fokus Data Aktual yang Diinput Pemangku Kepentingan | Kecenderungan Muara IFE |
|---|---|---|---|
| **D-INT-1** | SDM & Kualitas Dosen | Rasio dosen S3/jabatan fungsional, kompetensi praktisi, kedekatan bimbingan mahasiswa. | Kekuatan / Kelemahan |
| **D-INT-2** | Kurikulum & Akademik | Fleksibilitas kurikulum, porsi praktik/proyek, keselarasan dengan kebutuhan industri. | Kekuatan / Kelemahan |
| **D-INT-3** | Fasilitas & Infrastruktur | Ketersediaan ruang belajar, laboratorium, lokasi kampus, dan aksesibilitas fisik. | Kekuatan / Kelemahan |
| **D-INT-4** | Teknologi & Sistem Digital | Kesiapan LMS, sistem kelas *hybrid*, layanan digital mahasiswa, dan sistem informasi PMB. | Kekuatan / Kelemahan |
| **D-INT-5** | Struktur Keuangan & Skema Biaya | Daya saing SPP/uang gedung, skema cicilan, kuota dan syarat beasiswa internal/mitra. | Kekuatan / Kelemahan |
| **D-INT-6** | Program Unggulan & Ekosistem Komunitas | Keaktifan UKM, komunitas IT/AI/musik/bisnis, program inkubasi, dan portofolio prestasi. | Kekuatan / Kelemahan |
| **D-INT-7** | Proses Bisnis & Layanan Administrasi | Kecepatan respons PMB, transparansi rincian biaya, kemudahan alur pendaftaran & layanan akademik. | Kekuatan / Kelemahan |
| **D-INT-8** | Keterbatasan Sumber Daya Saat Ini | Kendala anggaran promosi, jumlah staf tim pemasaran/konten, dan kapasitas ekspansi saat ini. | Kelemahan Utama |

### 3.2 Protokol Konsolidasi menjadi 6–8 Faktor Internal IFE

1. **Pengisian Multi-Perspektif:** Masing-masing dari 3–4 pimpinan mengisi penilaian kondisi faktual pada 8 domain di atas (dapat diisi mandiri di web atau didampingi peneliti saat wawancara singkat agar langsung tersimpan di PostgreSQL).
2. **Triangulasi & Reduksi:** Jika terdapat perbedaan pandangan antar-unit (misalnya Bagian Pemasaran menilai respons layanan PMB lambat, sementara pimpinan menilai cukup cepat), perbedaan tersebut diselesaikan dalam sesi klarifikasi singkat berbasis bukti operasional (misal data SLA respons PMB atau jumlah staf aktif) untuk menghasilkan profil faktual tunggal.
3. **Seleksi 6–8 Faktor Internal (S dan W):** Dari 8 domain tersebut, sistem dan panel menyarikan **6 hingga 8 faktor internal paling menentukan** (rekomendasi: 3–4 *Strengths* dan 3–4 *Weaknesses*) dengan format AQCD yang kuantitatif/terukur (David et al., 2023).
4. **Penetapan Rating Stage 1 (IFE & EFE) Sebagai Konteks Awal:** Sebelum masuk ke Stage 3 (QSPM), sistem mencatat skor IFE dan EFE (Rating 1–4) untuk memetakan posisi kuadran UBHINUS di wilayah tersebut (misal Kuadran I Agresif atau Kuadran II Pengembangan Internal; Tarigan et al., 2024; Lestari et al., 2026). Rating Stage 1 ini bersifat kontekstual bagi *Shared Input Baseline*, sedangkan pada Stage 3 QSPM yang digunakan adalah **Bobot ($W_i$)** dan **Attractiveness Score ($AS_{ij}$)**.

---

## 4. Tahap Matching & Penguncian 4–5 Alternatif Strategi Tersegmentasi

Sebelum panel evaluator masuk ke layar penilaian QSPM, daftar alternatif strategi **wajib dikunci terlebih dahulu** di dalam basis data (`strategic_alternatives.is_locked = true`) agar Mode *Primary* dan Mode *Secondary* mengevaluasi opsi yang 100% sama.

1. **Strategic Fit & Gap Analysis:** Sistem menampilkan matriks persandingan antara 6–8 faktor EFE daerah dan 6–8 faktor IFE UBHINUS. Panel mengidentifikasi *Strategic Gap* (celah antara standar *worth it* masyarakat daerah dengan kondisi aktual kampus).
2. **Perumusan Matriks SWOT (SO, WO, ST, WT):**
   - **Strategi SO (*Strengths-Opportunities*):** Memanfaatkan kekuatan internal untuk menangkap peluang khas daerah.
   - **Strategi WO (*Weaknesses-Opportunities*):** Membenahi kelemahan internal agar mampu menangkap peluang pasar daerah.
   - **Strategi ST (*Strengths-Threats*):** Menggunakan kekuatan kampus untuk meredam ancaman/skeptisisme pasar daerah.
   - **Strategi WT (*Weaknesses-Threats*):** Strategi defensif atau pembenahan mendesak agar tidak kalah bersaing.
3. **Penguncian 4–5 Alternatif Strategi:** Dari butir-butir SWOT, dirumuskan dan dikunci **4 hingga 5 Alternatif Strategi Tersegmentasi** (mencakup strategi penonjolan pemasaran maupun pembenahan program/layanan internal) yang spesifik untuk daerah sasaran (Kota Batu atau Blitar), termasuk 1 alternatif *baseline* konvensional sebagai pembanding objektif.

---

## 5. Aturan Pembobotan Multi-Evaluator Dinamis & Agregasi Panel

Pada penerapan QSPM klasik yang hanya mengandalkan satu konsensus rapat terbuka, suara pimpinan senior berisiko mendominasi suara unit teknis (*groupthink* atau *halo error*). Untuk mengatasi hal tersebut sekaligus mendukung fleksibilitas organisasi, sistem web mengimplementasikan **Arsitektur Multi-Evaluator Dinamis**.

### 5.1 Tata Kelola Akun & Dinamika Jumlah Evaluator

1. **Login Independen per Anggota Tim:** Setiap anggota Tim Strategis UBHINUS (pilot tesis: $K = 3$ hingga $4$ orang, yakni Wakil Rektor, Dekan/WD, Kaprodi, dan Bagian Pemasaran/PMB) memiliki kredensial akun terpisah dengan peran `evaluator` pada tabel `panel_evaluators`.
2. **Fleksibilitas Penambahan/Pengurangan Evaluator ($K$ Dinamis):** Mesin perhitungan tidak melakukan *hardcode* jumlah penilai (misalnya tidak mengunci $K = 4$). Seluruh rumus agregasi membaca jumlah evaluator aktif yang telah menyelesaikan pengisian pada sesi tersebut ($K \ge 1$, idealnya $K \ge 3$). Jika di masa depan UBHINUS menambah atau mengurangi anggota tim strategis, sistem tetap berjalan normal tanpa perubahan kode.
3. **Penilaian Terbutakan Antar-Evaluator (*Blind Individual Scoring*):** Selama status sesi masih `scoring_open`, setiap evaluator hanya dapat melihat dan mengisi bobot serta skornya sendiri. Skor milik evaluator lain baru dapat dilihat setelah seluruh evaluator menekan tombol finalisasi atau moderator mengunci sesi (`aggregated`).

### 5.2 Aturan Normalisasi Bobot ($W_i$)

Sesuai kaidah baku David et al. (2023), bobot faktor eksternal dan bobot faktor internal dinormalisasi secara terpisah agar masing-masing berjumlah tepat `1,00`:

$$\sum_{i=1}^{N_{ext}} W_{i,k}^{(ext)} = 1,00 \quad \text{dan} \quad \sum_{m=1}^{N_{int}} W_{m,k}^{(int)} = 1,00$$

di mana $k \in \{1, 2, \dots, K\}$ adalah indeks evaluator, $N_{ext} \in [6, 8]$, dan $N_{int} \in [6, 8]$.

**Mekanisme Kontrol di Antarmuka Livewire v3:**
- Setiap faktor memiliki rentang bobot valid $0,01 \le W_{i,k} \le 0,50$ (mencegah satu faktor memonopoli 100% bobot).
- Antarmuka menampilkan indikator *real-time counter* **Total Bobot Eksternal** dan **Total Bobot Internal**.
- Tombol **Simpan & Kunci Penilaian** hanya aktif apabila $\left|\sum W_{i,k}^{(ext)} - 1,00\right| \le 0,0001$ dan $\left|\sum W_{m,k}^{(int)} - 1,00\right| \le 0,0001$. Sistem juga menyediakan tombol bantu *"Proporsionalkan ke 1,00"* jika evaluator ingin menormalkan angka mentah (misal skala 1–100) secara otomatis dengan pembulatan terkendali ke faktor terbesar agar total tepat `1,0000`.

### 5.3 Agregasi Mean Panel & Pembuktian Konsistensi Matematis

Setelah seluruh $K$ evaluator menyelesaikan pengisian, mesin menghitung rata-rata aritmetika (*mean*) panel untuk setiap bobot faktor:

$$\bar{W}_i = \frac{1}{K} \sum_{k=1}^{K} W_{i,k}$$

**Bukti Konservasi Total Bobot = 1,00:**
$$\sum_{i=1}^{N_{ext}} \bar{W}_i^{(ext)} = \sum_{i=1}^{N_{ext}} \left(\frac{1}{K} \sum_{k=1}^{K} W_{i,k}^{(ext)}\right) = \frac{1}{K} \sum_{k=1}^{K} \left(\sum_{i=1}^{N_{ext}} W_{i,k}^{(ext)}\right) = \frac{1}{K} \sum_{k=1}^{K} (1,00) = 1,00$$

Hal yang sama berlaku identik untuk faktor internal ($\sum \bar{W}_m^{(int)} = 1,00$). Dengan demikian, agregasi *mean* panel secara matematis menjamin bahwa total bobot eksternal dan total bobot internal tetap masing-masing bernilai `1,00` tanpa memerlukan normalisasi ulang yang mendistorsi proporsi.

### 5.4 Log Audit Individu (*Per-Evaluator Audit Trail*)

Meskipun keputusan akhir Mode *Primary* menggunakan rata-rata panel ($\bar{W}_i$ dan $\overline{AS}_{ij}$), sistem wajib menyimpan seluruh nilai mentah individu ($W_{i,k}$, $AS_{ij,k}$, serta catatan rasionalitas singkat evaluator) di tabel `evaluator_weights` dan `evaluator_scores`. Log audit ini berfungsi untuk:
1. Menghitung simpangan baku (*standard deviation*, $SD$) antar-pimpinan pada setiap faktor dan alternatif guna mendeteksi polarisasi opini internal (misal antara Bagian PMB dan Dekanat).
2. Menguji konsistensi antar-penilai (*Inter-Rater Reliability* menggunakan *Intraclass Correlation Coefficient* / ICC) sebagai bahan analisis Bab IV tesis.

---

## 6. Skala Attractiveness Score (AS), Rumus TAS/STAS, dan Penanganan Tie-Breaker

### 6.1 Skala Attractiveness Score ($AS_{ij}$)

Mengacu pada David et al. (2023), *Attractiveness Score* ($AS_{ij}$) mengukur daya tarik relatif masing-masing alternatif strategi $j$ terhadap faktor kunci $i$ dengan mengajukan pertanyaan: *"Apakah faktor kunci ini memengaruhi pilihan strategi yang dibuat, dan seberapa menarik alternatif strategi $j$ dalam merespons faktor $i$?"*

| Nilai $AS_{ij}$ | Label Skala | Definisi Operasional Penilaian |
|---|---|---|
| **1** | Tidak Menarik (*Not Attractive*) | Alternatif strategi tidak merespons faktor ini atau justru bertentangan/tidak cocok dengan faktor tersebut. |
| **2** | Agak Menarik (*Somewhat Attractive*) | Alternatif strategi memiliki keterkaitan lemah atau dampak minor dalam memanfaatkan peluang/kekuatan atau meredam ancaman/kelemahan ini. |
| **3** | Cukup Menarik (*Reasonably Attractive*) | Alternatif strategi merespons faktor ini secara baik dan logis, meskipun bukan pendorong utamanya. |
| **4** | Sangat Menarik (*Highly Attractive*) | Alternatif strategi secara langsung dan kuat memanfaatkan peluang/kekuatan ini atau secara efektif mengatasi ancaman/kelemahan ini. |
| **`-` (atau `0`)** | Tidak Relevan (*Not Applicable*) | Faktor kunci tersebut sama sekali tidak relevan atau tidak memengaruhi pemilihan alternatif strategi tersebut. |

**Aturan Operasional Skor `-` (`0`) pada Multi-Evaluator:**
- Dalam database PostgreSQL, input `-` disimpan sebagai nilai numerik `0` disertai penanda boolean `is_not_applicable = true`.
- Pada agregasi *mean* panel $\overline{AS}_{ij} = \frac{1}{K} \sum_{k=1}^{K} AS_{ij,k}$, nilai `0` diikutsertakan dalam pembilang dengan penyebut tetap $K$ (bukan diabaikan), sehingga ketidakrelevanan yang dinilai oleh sebagian evaluator secara proporsional menurunkan rata-rata daya tarik strategi pada faktor tersebut. Jika seluruh evaluator memberi `-`, maka $\overline{AS}_{ij} = 0$ dan tampil sebagai `-` pada tabel laporan.

### 6.2 Rumus Matematis Deterministik QSPM

Seluruh kalkulasi dilakukan oleh *service class* deterministik pada backend Laravel (menggunakan tipe desimal presisi tetap 4 angka di belakang koma), bukan dihitung manual atau oleh LLM:

1. **Rata-rata Bobot Panel ($\bar{W}_i$):**
   $$\bar{W}_i = \frac{1}{K} \sum_{k=1}^{K} W_{i,k}$$
2. **Rata-rata Attractiveness Score Panel ($\overline{AS}_{ij}$):**
   $$\overline{AS}_{ij} = \frac{1}{K} \sum_{k=1}^{K} AS_{ij,k}$$
3. **Total Attractiveness Score ($TAS_{ij}$) per Sel:**
   $$TAS_{ij} = \bar{W}_i \times \overline{AS}_{ij}$$
4. **Sum Total Attractiveness Score ($STAS_j$) per Alternatif Strategi:**
   $$STAS_j = \sum_{i=1}^{N_{ext}} TAS_{ij}^{(ext)} + \sum_{m=1}^{N_{int}} TAS_{mj}^{(int)}$$

Rentang teoretis $STAS_j$ berada pada interval $[0,0000,\; 8,0000]$, karena $\sum \bar{W}_{ext} = 1,00$ (maksimal $STAS_{ext} = 4,00$) dan $\sum \bar{W}_{int} = 1,00$ (maksimal $STAS_{int} = 4,00$). Alternatif strategi dengan nilai $STAS_j$ tertinggi ditetapkan sebagai **Recommended Strategy** Mode *Primary*.

### 6.3 Protokol Penanganan Tie-Breaker (Jika Terjadi Seri atau Near-Tie)

Apabila dua atau lebih alternatif strategi teratas memiliki nilai $STAS_j$ yang identik ($\Delta STAS = 0$) atau berada dalam zona *near-tie* ($\Delta STAS \le 0,0500$ poin), sistem menandai status `TIE_DETECTED` dan menjalankan **Protokol Tie-Breaker 4 Tingkat** secara berurutan:

| Tingkat | Kriteria Tie-Breaker | Rumus / Aturan Keputusan | Rasionalitas Metodologis |
|---|---|---|---|
| **Tahap 1** | **Dominansi *Market-Pull* ($STAS_{ext}$)** | Pilih strategi dengan nilai subtotal $STAS_{ext}$ (Faktor Eksternal / Suara Pasar Daerah Fase 2) lebih tinggi. | Menjamin keselarasan dengan tujuan utama tesis: penetrasi pasar berbasis kebutuhan nyata daerah (*market-driven*). |
| **Tahap 2** | **Konsensus Panel Terkuat ($SD$ Terendah)** | Jika $STAS_{ext}$ masih seri, pilih strategi dengan simpangan baku ($SD$) skor $STAS_{j,k}$ antar-evaluator yang lebih kecil. | Mencerminkan tingkat kesepakatan dan dukungan internal pimpinan yang lebih solid tanpa polarisasi tajam. |
| **Tahap 3** | **Skor pada Faktor Bobot Tertinggi** | Jika masih seri, bandingkan nilai $TAS_{ij}$ pada faktor eksternal dengan bobot $\bar{W}_i$ terbesar (peringkat 1 isu daerah). | Memastikan strategi unggul pada isu paling krusial menurut responden daerah. |
| **Tahap 4** | **Validasi Kelayakan Biaya & Eksekusi (*Management Review*)** | Jika tetap berimbang, moderator memicu rapat *Management Review* untuk membandingkan estimasi biaya implementasi, kesiapan SDM, dan risiko eksekusi dalam horizon 6 bulan–1 tahun (David et al., 2023). | Keputusan akhir tetap berada di tangan pimpinan dengan pertimbangan sumber daya nyata organisasi. |

---

## 7. Contoh Simulasi Lengkap Matriks QSPM (Studi Kasus Kota Batu)

Berikut adalah simulasi operasional lengkap untuk wilayah uji **Kota Batu** dengan **4 evaluator internal UBHINUS ($K=4$)**: Evaluator 1 (Wakil Rektor), Evaluator 2 (Dekan/WD), Evaluator 3 (Ketua Program Studi), dan Evaluator 4 (Bagian Pemasaran/PMB).

### 7.1 Daftar Alternatif Strategi Tersegmentasi Terkunci (Kota Batu)

- **AS-1:** Paket Kuliah *Hybrid*-Komunitas (*Tech & Creative Career Track*) — kelas fleksibel bagi pekerja/komuter Batu, inkubasi komunitas IT/kreatif, dan magang terstruktur.
- **AS-2:** Penetrasi Beasiswa Kemitraan SMA/SMK Kota Batu & Skema Cicilan Bulanan Transparan (*Zero Hidden-Fee*).
- **AS-3:** Kampanye Digital Tersegmentasi & Edukasi *Return on Education* (ROI Karier 4 Tahun) Berbasis Testimoni Alumni Asal Batu.
- **AS-4:** Ekspansi *Roadshow* Konvensional & *Open House* Umum di Kota Batu (Alternatif *Baseline* Pembanding).

### 7.2 Simulasi Pembobotan Multi-Evaluator & Log Agregasi ($\bar{W}_i$)

| Kode | Faktor Kunci Strategis (AQCD) | E1 (WR) | E2 (Dekan) | E3 (Kaprodi) | E4 (PMB) | Mean ($\bar{W}_i$) | $SD$ |
|---|---|---|---|---|---|---|---|
| **O1** | 68% responden Batu menilai ekosistem komunitas IT/kreatif dan sertifikasi praktis sebagai penentu kuliah PTS terasa *worth it*. | 0,18 | 0,16 | 0,20 | 0,18 | **0,1800** | 0,0163 |
| **O2** | 54% responden Batu membutuhkan skema kuliah fleksibel/*hybrid* agar tetap bisa bekerja atau membantu usaha keluarga. | 0,16 | 0,14 | 0,14 | 0,16 | **0,1500** | 0,0115 |
| **O3** | 61% responden Batu memprioritaskan jaminan magang industri lokal & sertifikasi kompetensi sebelum lulus. | 0,16 | 0,18 | 0,16 | 0,14 | **0,1600** | 0,0163 |
| **O4** | 49% responden Batu memilih kuliah dekat/komuter ke Malang Raya untuk menekan biaya kos dan risiko merantau. | 0,12 | 0,12 | 0,10 | 0,14 | **0,1200** | 0,0163 |
| **T1** | 42% responden Batu meragukan pengorbanan 4 tahun waktu kuliah dibanding langsung bekerja atau ikut kursus singkat. | 0,14 | 0,16 | 0,14 | 0,12 | **0,1400** | 0,0163 |
| **T2** | 47% responden Batu sensitif terhadap ketidakjelasan biaya tersembunyi (uang gedung/SPP) dibanding kampus pesaing. | 0,14 | 0,14 | 0,16 | 0,16 | **0,1500** | 0,0115 |
| **T3** | 38% responden Batu masih menempatkan PTN ternama di Malang Raya sebagai pilihan utama siswa berprestasi. | 0,10 | 0,10 | 0,10 | 0,10 | **0,1000** | 0,0000 |
| | **Subtotal Bobot Eksternal ($\sum W_{ext}$)** | **1,00** | **1,00** | **1,00** | **1,00** | **1,0000** | — |
| **S1** | UBHINUS memiliki program unggulan & inkubasi komunitas aktif (IT/AI, bisnis digital, kreatif) dengan portofolio proyek mahasiswa. | 0,18 | 0,18 | 0,20 | 0,16 | **0,1800** | 0,0163 |
| **S2** | Infrastruktur LMS kampus siap menyelenggarakan perkuliahan *hybrid* terstruktur bagi mahasiswa komuter/pekerja. | 0,16 | 0,14 | 0,18 | 0,16 | **0,1600** | 0,0163 |
| **S3** | Struktur biaya kuliah UBHINUS kompetitif dengan opsi cicilan bulanan dan kuota beasiswa prestasi daerah. | 0,16 | 0,14 | 0,14 | 0,16 | **0,1500** | 0,0115 |
| **S4** | Tersedia jejaring mitra industri Malang-Batu untuk penempatan magang terapan mahasiswa semester akhir. | 0,14 | 0,16 | 0,14 | 0,12 | **0,1400** | 0,0163 |
| **W1** | *Brand awareness* UBHINUS di kalangan siswa SMA/SMK Kota Batu masih rendah dibanding PTS mapan di Malang. | 0,14 | 0,14 | 0,12 | 0,16 | **0,1400** | 0,0163 |
| **W2** | Kapasitas tim pemasaran/PMB dan produksi konten digital tersegmentasi per wilayah masih terbatas (staf merangkap tugas). | 0,12 | 0,14 | 0,12 | 0,14 | **0,1300** | 0,0115 |
| **W3** | Kecepatan respons layanan administrasi PMB dan keterbukaan simulasi biaya di kanal daring belum terstandar. | 0,10 | 0,10 | 0,10 | 0,10 | **0,1000** | 0,0000 |
| | **Subtotal Bobot Internal ($\sum W_{int}$)** | **1,00** | **1,00** | **1,00** | **1,00** | **1,0000** | — |

### 7.3 Tabel Lengkap Matriks QSPM Kota Batu (Agregasi Panel $K=4$)

*(Catatan: Nilai $\overline{AS}$ merupakan rata-rata skor 4 evaluator pada skala 1–4 atau `-`/0; nilai $TAS = \bar{W}_i \times \overline{AS}_{ij}$ dihitung presisi 4 angka desimal).*

| Faktor Kunci | $\bar{W}_i$ | AS-1 ($\overline{AS}$) | AS-1 ($TAS$) | AS-2 ($\overline{AS}$) | AS-2 ($TAS$) | AS-3 ($\overline{AS}$) | AS-3 ($TAS$) | AS-4 ($\overline{AS}$) | AS-4 ($TAS$) |
|---|---|---|---|---|---|---|---|---|---|
| **FAKTOR EKSTERNAL (EFE)** | | | | | | | | | |
| O1: Ekosistem komunitas IT/kreatif & sertifikasi (68%) | 0,1800 | 3,75 | 0,6750 | 2,25 | 0,4050 | 2,75 | 0,4950 | 1,50 | 0,2700 |
| O2: Kebutuhan kuliah fleksibel/*hybrid* sambil kerja (54%) | 0,1500 | 4,00 | 0,6000 | 2,00 | 0,3000 | 2,50 | 0,3750 | 1,25 | 0,1875 |
| O3: Prioritas jaminan magang & sertifikasi kerja (61%) | 0,1600 | 3,50 | 0,5600 | 2,00 | 0,3200 | 3,25 | 0,5200 | 1,75 | 0,2800 |
| O4: Preferensi kuliah komuter dekat Batu-Malang (49%) | 0,1200 | 3,25 | 0,3900 | 3,00 | 0,3600 | 2,50 | 0,3000 | 2,75 | 0,3300 |
| T1: Skeptisisme *opportunity cost* 4 tahun waktu (42%) | 0,1400 | 3,50 | 0,4900 | 2,50 | 0,3500 | 3,75 | 0,5250 | 1,50 | 0,2100 |
| T2: Sensitivitas biaya tersembunyi (47%) | 0,1500 | 2,50 | 0,3750 | 4,00 | 0,6000 | 2,75 | 0,4125 | 1,25 | 0,1875 |
| T3: Dominasi daya tarik PTN di Malang Raya (38%) | 0,1000 | 3,00 | 0,3000 | 2,75 | 0,2750 | 2,50 | 0,2500 | 1,50 | 0,1500 |
| **Subtotal Eksternal ($STAS_{ext}$)** | **1,0000** | — | **3,3900** | — | **2,6100** | — | **2,8775** | — | **1,6150** |
| **FAKTOR INTERNAL (IFE)** | | | | | | | | | |
| S1: Program unggulan & inkubasi komunitas aktif | 0,1800 | 4,00 | 0,7200 | 2,00 | 0,3600 | 3,00 | 0,5400 | 1,75 | 0,3150 |
| S2: Kesiapan LMS & perkuliahan *hybrid* | 0,1600 | 3,75 | 0,6000 | 1,50 | 0,2400 | 2,50 | 0,4000 | 1,25 | 0,2000 |
| S3: Biaya kompetitif, cicilan, & beasiswa daerah | 0,1500 | 2,75 | 0,4125 | 4,00 | 0,6000 | 2,75 | 0,4125 | 1,50 | 0,2250 |
| S4: Jejaring mitra industri lokal untuk magang | 0,1400 | 3,50 | 0,4900 | 2,25 | 0,3150 | 3,00 | 0,4200 | 1,50 | 0,2100 |
| W1: *Brand awareness* di Kota Batu masih rendah | 0,1400 | 2,75 | 0,3850 | 3,50 | 0,4900 | 3,75 | 0,5250 | 2,25 | 0,3150 |
| W2: Kapasitas tim pemasaran/konten digital terbatas | 0,1300 | 2,25 | 0,2925 | 2,50 | 0,3250 | 2,00 | 0,2600 | 1,75 | 0,2275 |
| W3: Respons admin PMB & simulasi biaya belum standar | 0,1000 | 2,25 | 0,2250 | 3,00 | 0,3000 | 2,50 | 0,2500 | `-` (0) | 0,0000 |
| **Subtotal Internal ($STAS_{int}$)** | **1,0000** | — | **3,1250** | — | **2,6300** | — | **2,8075** | — | **1,4925** |
| **TOTAL $STAS_j$ ($STAS_{ext} + STAS_{int}$)** | — | — | **6,5150** | — | **5,2400** | — | **5,6850** | — | **3,1075** |
| **PERINGKAT AKHIR MODE PRIMARY** | — | — | **Peringkat 1** | — | **Peringkat 3** | — | **Peringkat 2** | — | **Peringkat 4** |

**Interpretasi Hasil Simulasi:**
Strategi **AS-1 (Paket Kuliah *Hybrid*-Komunitas — *Tech & Creative Career Track*)** menempati Peringkat 1 dengan $STAS = 6,5150$, unggul signifikan dengan selisih $+0,8300$ poin di atas Peringkat 2 (**AS-3**, $STAS = 5,6850$). Tidak diperlukan *tie-breaker* karena margin jauh melampaui ambang batas $\Delta STAS \le 0,0500$. Keunggulan AS-1 didorong oleh kesesuaian kuat antara peluang utama pasar Batu (O1 komunitas = `0,6750`, O2 *hybrid* = `0,6000`, O3 magang = `0,5600`) dengan kekuatan inti UBHINUS (S1 inkubasi komunitas = `0,7200`, S2 LMS *hybrid* = `0,6000`).

---

## 8. Spesifikasi Teknis Implementasi (Laravel 11/12 + Livewire v3 + PostgreSQL/Supabase)

### 8.1 Skema Relasional Basis Data (PostgreSQL/Supabase)

```mermaid
erDiagram
    STRATEGIC_SESSIONS ||--o{ STRATEGIC_FACTORS : "memiliki 12-16 faktor"
    STRATEGIC_SESSIONS ||--o{ STRATEGIC_ALTERNATIVES : "mengunci 4-5 strategi"
    STRATEGIC_SESSIONS ||--o{ PANEL_EVALUATORS : "melibatkan K penilai"
    STRATEGIC_SESSIONS ||--o{ QSPM_RESULTS : "menghasilkan skor agregat"
    STRATEGIC_SESSIONS ||--o{ MANAGEMENT_DECISIONS : "mencatat keputusan akhir"

    PANEL_EVALUATORS ||--o{ EVALUATOR_WEIGHTS : "mengisi bobot W_i"
    STRATEGIC_FACTORS ||--o{ EVALUATOR_WEIGHTS : "dinilai bobotnya"

    PANEL_EVALUATORS ||--o{ EVALUATOR_SCORES : "mengisi skor AS_ij"
    STRATEGIC_FACTORS ||--o{ EVALUATOR_SCORES : "menjadi baris matriks"
    STRATEGIC_ALTERNATIVES ||--o{ EVALUATOR_SCORES : "menjadi kolom matriks"

    STRATEGIC_SESSIONS {
        uuid id PK
        string region_name "Kota Batu / Blitar"
        string status "draft|baseline_locked|scoring_open|aggregated|reviewed"
        timestamp locked_at
    }
    STRATEGIC_FACTORS {
        uuid id PK
        uuid session_id FK
        string category "O|T|S|W"
        string dimension_type "external|internal"
        text aqcd_statement
        decimal market_prevalence_pct
        jsonb verbatim_evidence_ids
    }
    STRATEGIC_ALTERNATIVES {
        uuid id PK
        uuid session_id FK
        string code "AS-1..AS-5"
        string swot_quadrant "SO|WO|ST|WT"
        text title_and_description
        boolean is_locked
    }
    PANEL_EVALUATORS {
        uuid id PK
        uuid session_id FK
        uuid user_id FK
        string role_label "WR|Dekan|Kaprodi|PMB"
        boolean has_submitted
    }
    EVALUATOR_WEIGHTS {
        uuid id PK
        uuid evaluator_id FK
        uuid factor_id FK
        decimal weight "NUMERIC(6,4)"
    }
    EVALUATOR_SCORES {
        uuid id PK
        uuid evaluator_id FK
        uuid factor_id FK
        uuid alternative_id FK
        integer attractiveness_score "0..4"
        boolean is_not_applicable
        text rationale_note
    }
    QSPM_RESULTS {
        uuid id PK
        uuid session_id FK
        uuid alternative_id FK
        decimal stas_external "NUMERIC(7,4)"
        decimal stas_internal "NUMERIC(7,4)"
        decimal stas_total "NUMERIC(7,4)"
        integer rank_order
        boolean tie_breaker_applied
    }
```

### 8.2 Spesifikasi Layanan Kalkulasi & Output 8 Komponen

1. **Presisi Numerik Deterministik:** Seluruh perhitungan di kelas layanan Laravel (`App\Services\Qspm\QspmCalculatorService`) wajib menggunakan ekstensi `bcmath` (skala 4 desimal) atau tipe `NUMERIC(7,4)` di PostgreSQL agar bebas dari galat pembulatan *floating-point* biner (`0.1 + 0.2 != 0.3`).
2. **State Machine Penguncian:**
   - Transisi `baseline_locked` -> `scoring_open` memicu pembekuan `strategic_factors` dan `strategic_alternatives` (*read-only* bagi seluruh evaluator).
   - Transisi `scoring_open` -> `aggregated` hanya diizinkan setelah minimal $K \ge 3$ evaluator berstatus `has_submitted = true` dan seluruh validasi $\sum W_{ext} = 1,0000$ serta $\sum W_{int} = 1,0000$ terpenuhi.
3. **Keluaran Seragam 8 Komponen:** Mesin QSPM Mode *Primary* mengekspor laporan JSON dan tampilan antarmuka Livewire ke dalam **8 komponen baku** agar sejajar sempurna dengan Mode *Secondary*:
   1. *Market Insight* (ringkasan peta *worth it* daerah dari Fase 2),
   2. *Internal Condition* (ringkasan 8 domain UBHINUS),
   3. *Strategic Gap* (celah ekspektasi daerah vs. realitas kampus),
   4. *Strategic Alternatives* (4–5 alternatif terkunci),
   5. *Strategic Evaluation* (tabel matriks QSPM lengkap $\bar{W}_i$, $\overline{AS}_{ij}$, $TAS_{ij}$, $STAS_j$, serta lampiran *SD* antar-evaluator),
   6. *Recommended Strategy* (strategi Peringkat 1 + status *tie-breaker* jika ada),
   7. *Strategic Rationale* (catatan rasionalitas panel pimpinan per alternatif),
   8. *Management Decision* (status final: *Approved*, *Revised*, atau *Rejected* oleh pimpinan UBHINUS).

---

## 9. Daftar Rujukan Literatur Inti

1. Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
2. David, F. R., David, F. R., & David, M. E. (2023). *Strategic management: A competitive advantage approach, concepts and cases* (17th ed., Global ed.). Pearson Education Limited.
3. Daymond, J., Meisiek, S., & Knight, E. (2024). Into the customers' shoes: Multimodal practices for customer-centric strategizing. *Organization Studies*, 45(11), 1579–1609.
4. Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583–610.
5. Lestari, R. F., Ningsih, S. A., Pitriyani, P., Fauzi, R., Ariani, W., Mangunsong, C. J., & Saputra, A. H. (2026). Formulasi strategi pengembangan bisnis KedeLIFE menggunakan analisis SWOT, IFE-EFE, dan QSPM. *Economics, Business and Management Science Journal*, 6(2), 188–198.
6. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1–42.
7. Miftahussa'adiah, Adi, W. C., & Hadi, A. (2025). Analisis SWOT untuk Penerimaan Mahasiswa Baru (PMB) PTKIN 2024. *Research and Development Journal of Education*, 11(2), 863–875.
8. Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224–227.
9. Tarigan, U. P. P., Hasibuan, M., & Damanik, I. R. S. (2024). *Analisis peningkatan brand awareness Teknik Industri menggunakan SWOT dan Quantitative Strategic Planning Matrix (QSPM)*. UNPRI PRESS.
