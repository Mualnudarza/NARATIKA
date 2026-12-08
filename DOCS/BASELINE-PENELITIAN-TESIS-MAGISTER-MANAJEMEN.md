# BASELINE PENELITIAN TESIS MAGISTER MANAJEMEN (VERSI 4.0)

## Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Panel Strategis Berbantuan AI (Studi Kasus PTS: Universitas Bhinneka Nusantara)

| Parameter                          | Keterangan                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Versi Baseline**                 | 4.0 (Arsitektur Bersih 3 Fase: Suara Pasar Daerah, Penerjemahan AI, & Panel Strategis Dual-Mode) |
| **Tanggal Penyusunan**             | 6 Desember 2026                                                                                  |
| **Peneliti**                       | Darwanza (Program Studi Magister Manajemen)                                                      |
| **Fokus Manajemen**                | Manajemen Pemasaran Strategis, Perilaku Konsumen, dan Sistem Pendukung Keputusan Strategis       |
| **Objek Mitra Adopsi (Fase 3)**    | Perguruan Tinggi Swasta (PTS): Universitas Bhinneka Nusantara                                    |
| **Cakupan Wilayah Uji (Fase 1-2)** | 1 hingga 2 Daerah Sasaran Penetrasi Pasar (Percontohan, misal: Kota Batu dan/atau Blitar)        |
| **Basis Literatur Terkurasi**      | 50 Literatur Inti (5 Buku Induk + 45 Artikel Jurnal Internasional/Nasional Bereputasi)           |
| **Target Horizon Pelaksanaan**     | 6 Bulan                                                                                          |

## 1. Latar Belakang Masalah & Celah Riset (_The Problem Anchor_)

### 1.1 Masalah Nyata di Lapangan (Konteks Bisnis PTS)

1. **Strategi Penetrasi Pasar yang Masih Pukul Rata (**_**One-Size-Fits-All**_**):** Perguruan Tinggi Swasta (PTS) di Indonesia sangat bergantung pada penerimaan mahasiswa baru di tengah persaingan ketat melawan PTN dan sesama PTS (Prastyabudi et al., 2024; Setiyawan et al., 2025). Ketika PTS hendak menyisir calon mahasiswa di suatu wilayah baru, strategi promosi dan penawaran program masih sering disusun secara seragam berdasarkan asumsi internal manajemen. Padahal, penelitian empiris menunjukkan bahwa lokasi geografis, jarak tempuh, latar belakang sosial-ekonomi, dan budaya lokal secara nyata membentuk preferensi serta pertimbangan kelayakan studi yang berbeda antar-daerah (Björkum & Basic, 2024; Brownie et al., 2025; Retamosa et al., 2022; Hutagalung et al., 2025).
    
2. **Abstraknya Makna "Worth It" di Kepala Pasar:** Keputusan calon mahasiswa dan keluarga dalam memilih perguruan tinggi bermuara pada penilaian _Customer Perceived Value_—yakni apakah pengalaman dan hasil yang didapat terasa sepadan (_worth it_) dibanding seluruh pengorbanan moneter dan non-moneter (waktu, tenaga, jarak, dan biaya psikologis) yang dikeluarkan (Zeithaml et al., 2006; Kotler et al., 2026; Chong et al., 2024; Iskandar et al., 2024; Amado et al., 2023). Definisi _worth it_ ini bersifat multi-dimensi dan sangat kontekstual per wilayah: di satu daerah bisa berarti fleksibilitas studi dan prospek kerja cepat, sedangkan di daerah lain bisa berarti biaya terjangkau disertai ekosistem komunitas pengembangan diri (IT, AI/ML, musik, HR, dan sebagainya).
    
3. **Kesenjangan Penciptaan Nilai (**_**Value Creation Gap**_**):** Orientasi pasar saja tidak otomatis mendongkrak kinerja pemasaran PTS apabila tidak diterjemahkan menjadi penciptaan nilai nyata (_value creation_) yang selaras dengan kebutuhan pasar dan kemampuan internal kampus (Maulana et al., 2025; Moussa & Massoud, 2025; Daymond et al., 2024).
    

### 1.2 Tiga Celah Metodologis yang Dipecahkan

1. **Celah Penjaringan Data (Fase 1):** Mayoritas survei pasar kampus memakai skala Likert tertutup yang dangkal dan gagal menangkap alasan tersembunyi di balik penilaian konsumen. Sebaliknya, pertanyaan terbuka mampu membongkar nuansa dan fragmentasi sikap secara jauh lebih kaya, namun membutuhkan desain antarmuka serta standar kebersihan data agar tidak menghasilkan jawaban kosong atau asal-asalan (Dillman et al., 2014; Clemons & Jance, 2024; Gottfried, 2024; Bernhard-Harrer & Pfaff, 2025; Paleardi & Novello, 2025).
    
2. **Celah Penerjemahan Teks Pasar (Fase 2):** Pengolahan ratusan hingga ribuan kalimat ketik manual secara konvensional lambat dan subjektif. Pemanfaatan _Large Language Model_ (LLM) mampu mempercepat analisis tematik dan ekstraksi _Voice of Customer_, tetapi tetap rentan terhadap _neutrality bias_, dilusi konteks mode _batch_, dan halusinasi kutipan jika tidak diikat dengan _codebook_ terstruktur dan verifikasi _Human-in-the-Loop_ (Braun & Clarke, 2022; Shahin et al., 2024; Voutsa et al., 2025; Mehta et al., 2025; Dunivin, 2025; Hill et al., 2026).
    
3. **Celah Penyelarasan Strategis Manusia vs. AI (Fase 3):** Perumusan strategi konvensional menggunakan _Quantitative Strategic Planning Matrix_ (QSPM) sering terputus dari suara pasar empiris yang terstruktur (David et al., 2023; Miftahussa'adiah et al., 2025; Setiyawan et al., 2025). Di sisi lain, pendelegasian keputusan strategis secara penuh kepada AI berisiko memicu _automation bias_ dan mengabaikan konteks sosiopolitik lokal organisasi (_AI-induced deviation_), sehingga dibutuhkan sistem panel strategis kolaboratif dengan tata kelola yang tertelusur serta uji perbandingan objektif antara penilaian manusia dan AI (Csaszar et al., 2024; Doshi et al., 2025; Liu & Chen, 2026; Saup et al., 2026; Schulte & Kanbach, 2026; Kögel et al., 2026).
    

## 2. Arsitektur Utuh Model 3 Fase (_End-to-End Pipeline_)

Penelitian ini dijalankan dalam **3 Fase Utama** yang saling terhubung secara sekuensial. Tidak ada Fase 4 eksplisit; potensi replikasi model ke merek lain atau UMKM menjadi implikasi arsitektural dari sifat model yang generik.

```
flowchart TD
    subgraph F1 [FASE 1: PENJARINGAN SUARA MURNI PASAR PER DAERAH]
        A1[Penentuan 1-2 Daerah Sasaran Penetrasi: mis. Kota Batu & Blitar] --> A2[Web Form Mobile-First: 1 Pertanyaan per Layar]
        A2 --> A3[Format Input: Pilihan Sikap Kasual + Ketik Manual Alasan Murni]
        A3 --> A4[Konteks PTS Umum + Data Hygiene Screening]
    end

    subgraph F2 [FASE 2: PENERJEMAHAN MAKNA WORTH IT BERBANTUAN AI]
        A4 --> B1[Korpus Teks Bersih per Daerah]
        B1 --> B2[LLM Thematic & Sentiment Coding: Codebook + Chain-of-Thought]
        B2 --> B3[Audit Human-in-the-Loop 20-30%: Cohen's Kappa & Verifikasi Kutipan]
        B3 --> B4[Output Terstruktur: Peta Market Insight Spesifik per Daerah]
    end

    subgraph F3 [FASE 3: PANEL STRATEGIS DUAL-MODE — UNIV. BHINNEKA NUSANTARA]
        B4 --> C1[Shared Input Baseline di Sistem: Market Insight Daerah + Input Kondisi Internal UBHINUS]
        C1 --> C2[Strategic Fit Analysis & Perumusan 4-5 Alternatif Strategi Tersegmentasi]
        C2 --> C3[MODE PRIMARY: QSPM oleh 3-4 Tim Strategis UBHINUS]
        C2 --> C4[MODE SECONDARY: AI-Assisted Assessment ala JEV AI + Rubrik Tertelusur]
        C3 --> C5[Komparasi Head-to-Head Output Seragam: Primary vs Secondary]
        C4 --> C5
        C5 --> C6[Rekomendasi Strategi Tersegmentasi Daerah + Management Review]
    end

    F1 --> F2 --> F3
```

## 3. Spesifikasi Operasional Fase 1: Penjaringan Suara Murni Pasar per Daerah

### 3.1 Cakupan Wilayah & Target Responden

- **Wilayah Percontohan:** 1 hingga 2 daerah sasaran penetrasi pasar (contoh operasional: **Kota Batu** dan/atau **Blitar**) guna menangkap kekhasan persepsi lokal dan menguji kemampuan model menghasilkan strategi berbeda antar-daerah.
    
- **Target Sampel:** Minimal **100 hingga 150 responden valid per daerah** (total 200 hingga 300 responden jika menggunakan 2 daerah), mencakup segmen calon mahasiswa (siswa SMA/SMK/MA tingkat akhir atau _gap year_), mahasiswa aktif PTS/PTN asal daerah tersebut, alumni muda, orang tua/wali, serta masyarakat/pekerja setempat (termasuk yang tidak berencana kuliah).
    
- **Konteks Pertanyaan (Bebas Bias Merek):** Seluruh pertanyaan pada Fase 1 merujuk pada **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"**, **tidak menyebut nama Universitas Bhinneka Nusantara**. Tujuannya agar responden menuliskan standar _worth it_ murni di kepala pasar daerah tersebut tanpa bias kesopanan atau prasangka terhadap satu nama kampus.
    

### 3.2 Format Penulisan Kuesioner & Mekanisme Input

Mengacu pada prinsip _Tailored Design Method_ (Dillman et al., 2014) dan temuan kualitas respons terbuka (Bernhard-Harrer & Pfaff, 2025; Paleardi & Novello, 2025), instrumen survei dirancang berbasis web (_mobile-first_, 1 pertanyaan per layar dengan _progress bar_) menggunakan mekanisme **Sikap Terkunci + Ketik Manual Alasan**:

- **Format Baku Jawaban Inti:**
    
    $$\texttt{[Ya / Gak sih / Netral] - [Alasan Utama yang Diketik Manual]}$$
    
    _(Catatan: Bahasa tombol sikap dibuat luwes/kasual agar dekat dengan bahasa sehari-hari pasar daerah—seperti `Ya, Worth It`, `Gak sih`, `Netral / Tergantung`—diikuti kotak isian ketik manual wajib untuk menuliskan alasan murni dari isi hati responden)._
    
- **Alasan Pemilihan Format Ini:**
    
    1. Tombol sikap awal mencegah ambiguitas polaritas sikap saat diproses AI di Fase 2.
        
    2. Ketik manual alasan menjaga kemurnian suara pasar (_customer language_ sesuai kriteria 4C Kabel et al., 2024) dan mencegah responden hanya mengklik angka skala Likert tanpa berpikir.
        
    3. Batas panjang anjuran dibuat nyaman (minimal 15–20 karakter atau 4–5 kata; panduan ringkas 1–3 kalimat) untuk menekan _survey fatigue_ tanpa mengorbankan kekayaan semantik (Paleardi & Novello, 2025).
        

### 3.3 Struktur Blok Pertanyaan Fase 1

1. **Blok A — Profil & Segmentasi Daerah (4–5 Butir Tertutup):**
    
    - Domisili/daerah asal (filter validasi daerah sasaran).
        
    - Status responden (calon mahasiswa, mahasiswa aktif, alumni, orang tua/wali, atau pekerja/masyarakat umum).
        
    - Rencana/riwayat skema pembiayaan (_Biaya Mandiri/Orang Tua_, _Beasiswa Penuh_, _Beasiswa Parsial/Kerja Sambil Kuliah_, atau _Tidak Berencana/Tidak Berminat Kuliah_) sebagai variabel kontrol sensitivitas finansial sekaligus identifikasi segmen _non-consumer_ (skeptis kuliah) di daerah sasaran.
        
    - Preferensi jarak/mobilitas studi (tetap di daerah asal, komuter, merantau ke kota sekitar, atau _Tidak Berencana Kuliah_).
        
    
    _(Catatan Analitis: Responden yang memilih opsi "Tidak Berencana/Tidak Berminat Kuliah" tidak dibuang, melainkan tetap mengisi Blok B karena pandangan mereka mengungkap akar hambatan mengapa kuliah dianggap tidak worth it di daerah tersebut)._
    
2. **Blok B — Eksplorasi Multi-Dimensi Persepsi "Worth It" (7–8 Butir Inti Format `[Ya / Gak sih / Netral] - [Alasan]`):** Dirancang mencakup seluruh dimensi _Perceived Value_ (Zeithaml et al., 2006; Chong et al., 2024; Iskandar et al., 2024; Clemons & Jance, 2024), tidak terbatas pada biaya semata:
    
    - **D1 — Biaya Moneter & Kewajaran Harga:** Persepsi kesepadanan uang gedung/SPP dan skema cicilan/beasiswa.
        
    - **D2 — Biaya Peluang Waktu (**_**Opportunity Cost**_**):** Kesepadanan mengorbankan 4 tahun waktu produktif dibanding langsung bekerja atau ikut kursus/sertifikasi.
        
    - **D3 — Kualitas Proses Belajar & Dosen:** Cara mengajar, relevansi materi praktik, dan kedekatan bimbingan dosen.
        
    - **D4 — Ekosistem Komunitas & Pengalaman Sosial:** Pentingnya keberadaan komunitas pengembangan diri (IT, AI/ML, musik, bisnis, HR, organisasi) dan jejaring pergaulan.
        
    - **D5 — Fasilitas Fisik & Aksesibilitas Daerah:** Perbandingan pentingnya gedung/lab modern, kemudahan akses transportasi/jarak, atau fleksibilitas kuliah _hybrid_.
        
    - **D6 — Prospek Karier & Luaran Nyata (**_**Employability**_**):** Dukungan magang industri, sertifikasi kompetensi, jejaring alumni, dan daya serap kerja.
        
    - **D7 — Citra, Akreditasi & Layanan Administrasi:** Peran akreditasi, reputasi di mata keluarga/masyarakat, kecepatan administrasi, dan transparansi aturan.
        
    - **D8 — Pertanyaan Terbuka Pamungkas (**_**Unprompted Worth It**_**):** _"Kalau kamu disuruh milih 1 hal paling menentukan yang bikin kuliah di PTS terasa benar-benar WORTH IT buat orang-orang di daerahmu, apa itu dan kenapa?"_
        

### 3.4 Protokol Kebersihan Data (_Data Hygiene_)

Mengadopsi standar evaluasi kualitas data survei daring (Gottfried, 2024), respons disaring otomatis dan manual sebelum masuk ke Fase 2 dengan kriteria eksklusi:

1. Pengisian tidak tuntas (_incomplete submission_).
    
2. Waktu pengisian total terlalu cepat secara tidak wajar (_speeding_, misal $< 60$ detik untuk keseluruhan blok inti).
    
3. Jawaban teks tidak bermakna (_gibberish_, karakter acak, atau salin-tempel kalimat identik di mayoritas pertanyaan).
    
4. Gagal pada 1 butir pengecekan perhatian (_attention check_) atau domisili di luar daerah sasaran.
    

## 4. Spesifikasi Operasional Fase 2: Penerjemahan Makna "Worth It" Berbantuan AI

### 4.1 Pendekatan Analisis Tematik Hibrida (Deduktif-Induktif)

Fase 2 menerjemahkan korpus teks mentah per daerah menjadi peta _Market Insight_ terstruktur dengan mengadaptasi tahapan _Thematic Analysis_ (Braun & Clarke, 2022) ke dalam alur kerja _LLM-Assisted Coding_ (De Paoli, 2024; Dunivin, 2025; Wen et al., 2026; Shahin et al., 2024):

- **Tahap 2A — Penyusunan** _**Codebook**_ **Awal & Penemuan Tema Baru:** Peneliti menyusun _codebook_ deduktif awal dari dimensi _Perceived Value_ (fungsional, finansial, emosional, sosial, epistemik, pengorbanan waktu/jarak), namun tetap membuka ruang koding induktif agar tema khas daerah (misalnya tuntutan komunitas spesifik atau fleksibilitas kerja lokal) tetap tertangkap dan tidak dipaksa masuk ke kategori kaku.
    
- **Tahap 2B — Eksekusi Ekstraksi Berbantuan LLM:**
    
    - Setiap jawaban teks bersih diproses melalui API LLM (model kelas _frontier_, misal GPT-4o / Claude Sonnet / Gemini Pro) menggunakan skrip Python dengan format keluaran **JSON terstruktur**.
        
    - **Kontrol Teknis Anti-Bias & Anti-Halusinasi:**
        
        - Mengatur parameter `temperature = 0` untuk menjaga konsistensi dan reprodusibilitas koding (De Paoli, 2024; Dunivin, 2025).
            
        - Menerapkan pemrosesan terfokus (_per-response_ atau _chunk_ kecil dengan _ID_ baris eksplisit) dan menghindari _batch_ terlalu besar agar terhindar dari _context dilution_ dan _neutrality bias_ (Voutsa et al., 2025).
            
        - Menyertakan instruksi _Chain-of-Thought_ singkat (`rationale`) serta mewajibkan penyertaan **kutipan verbatim asli beserta ID responden** untuk setiap kode yang ditetapkan (Dunivin, 2025; Hill et al., 2026).
            

### 4.2 Protokol Audit _Human-in-the-Loop_ (HITL)

Untuk menjamin keabsahan ilmiah (_trustworthiness_) dan mengatasi keterbatasan halusinasi kutipan LLM (Mehta et al., 2025; Hill et al., 2026; Burgess et al., 2026), diterapkan validasi wajib:

1. **Audit Sampel Terstratifikasi (20%–30%):** Peneliti melakukan _blind coding_ manual pada 20% hingga 30% sampel acak terstratifikasi (mewakili tiap daerah dan polaritas sikap) tanpa melihat label LLM terlebih dahulu.
    
2. **Pengukuran Reliabilitas Antar-Pengode (**_**Inter-Coder Reliability**_**):**
    
    - Menghitung kesepakatan antara manusia dan LLM menggunakan **Cohen's Kappa (**$\kappa \ge 0,75$**)** serta **Gwet's AC1** (sebagai pengaman apabila prevalensi kode tidak seimbang; Hill et al., 2026) atau **Krippendorff's Alpha (**$\alpha \ge 0,80$**)** (Burgess et al., 2026).
        
    - Apabila nilai kesepakatan di bawah ambang batas, definisi _codebook_ dan _prompt_ direvisi secara iteratif hingga memenuhi standar sebelum memproses ulang seluruh korpus.
        
3. **Verifikasi Kutipan (**_**Provenance Check**_**):** Memastikan tingkat fabrikasi kutipan (_strict hallucination rate_) berada pada angka **0%** melalui pencocokan teks otomatis (_exact/fuzzy substring matching_) terhadap basis data mentah Fase 1.
    

### 4.3 Keluaran Terstruktur Fase 2 (_Regional Market Insight Profile_)

Untuk setiap daerah sasaran, Fase 2 menghasilkan ringkasan terstruktur yang siap menjadi input Fase 3:

1. **Peringkat Dimensi Penentu** _**Worth It**_ **Daerah:** Daftar faktor kunci beserta frekuensi kemunculan (%) dan proporsi bobot kepentingan pasar.
    
2. **Peta Polaritas Sentimen per Faktor:** Persentase sikap positif (_Ya, worth it_), negatif (_Gak sih_), dan bersyarat (_Netral/Tergantung_) per dimensi.
    
3. **Daftar Kebutuhan & Harapan Spesifik Daerah:** Tema-tema konkret yang paling dicari masyarakat daerah tersebut (misal: komunitas minat/bakat, skema cicilan transparan, magang lokal, kelas fleksibel).
    
4. **Bank Bukti Verbatim Terverifikasi:** Kutipan asli pilihan responden yang menjelaskan _mengapa_ faktor tersebut dianggap krusial.
    

## 5. Spesifikasi Operasional Fase 3: Panel Strategis _Dual-Mode_ (_AI-Assisted Strategic Alignment_)

Fase 3 mempertemukan **Kebutuhan Pasar Daerah (Fase 2)** dengan **Kondisi Internal Organisasi (Universitas Bhinneka Nusantara)** di dalam aplikasi Web Panel Strategis untuk memilih satu rekomendasi strategi utama penetrasi pasar bagi daerah sasaran tersebut.

### 5.1 Input Identik (_Shared Input Baseline_) di Dalam Sistem untuk Kedua Mode

Prinsip kunci desain Fase 3 adalah **seluruh data input masuk dan tersimpan pada basis data sistem yang sama**, sehingga **kedua mode (**_**Primary**_ **dan** _**Secondary**_**) memproses basis data input yang 100% identik** dan hanya berbeda pada metode pemrosesan serta penilaiannya:

1. **Input Eksternal (Faktor Pasar Daerah — Otomatis dari Fase 2 di Sistem):**
    
    - Sistem memuat daftar faktor kunci peluang (_Opportunities_) dan tantangan/hambatan (_Threats_) yang diturunkan langsung dari peta _Market Insight_ daerah sasaran hasil Fase 2 (misal: 6–8 faktor eksternal utama).
        
2. **Input Internal (Kondisi Aktual Universitas Bhinneka Nusantara — Diinputkan ke Modul Form Sistem):**
    
    - Pemangku kepentingan kunci UBHINUS (**3 hingga 4 orang**: unsur Wakil Rektor, Dekan/Wakil Dekan, Ketua Program Studi, dan Bagian Pemasaran/PMB) menginputkan data kondisi aktual kampus ke dalam **Modul Formulir Profil Kondisi Internal di sistem web** (pengisian dapat dilakukan langsung secara mandiri oleh pemangku kepentingan di antarmuka sistem, atau didampingi peneliti melalui sesi wawancara singkat sambil langsung dientri ke sistem agar seluruh data terekam rapi di basis data).
        
    - Formulir di dalam sistem mencakup **8 domain internal terstruktur**: (1) SDM & kualitas dosen, (2) kurikulum & akademik, (3) fasilitas & infrastruktur, (4) teknologi & sistem digital, (5) struktur keuangan & skema biaya/beasiswa, (6) program unggulan & ekosistem komunitas mahasiswa, (7) proses bisnis & layanan administrasi, serta (8) keterbatasan sumber daya saat ini.
        
    - Data yang tersimpan di sistem tersebut kemudian diringkas menjadi daftar faktor kekuatan (_Strengths_) dan kelemahan (_Weaknesses_) aktual kampus (misal: 6–8 faktor internal utama) sebagai _single source of truth_ bagi kedua mode.
        
3. **Analisis Kesesuaian (**_**Strategic Fit Analysis**_**) & Penguncian Alternatif Strategi di Sistem:**
    
    - Berdasarkan pencocokan data _Market Insight_ daerah dan data _Kondisi Internal_ UBHINUS yang sudah tersimpan di sistem, dipetakan _Strategic Gap_ dan dikunci **4 hingga 5 Alternatif Strategi Tersegmentasi** di dalam sistem (berupa strategi penonjolan pemasaran maupun strategi pembenahan/pengembangan program internal kampus) sebelum masuk ke tahap evaluasi _Primary_ dan _Secondary_.
        

### 5.2 Mode _Primary_ — _Strategic Team Assessment_ (Metode QSPM)

Mengacu pada kerangka _Strategic Management_ Fred R. David et al. (2023) serta preseden penerapannya pada PTS Indonesia (Miftahussa'adiah et al., 2025; Setiyawan et al., 2025; Tarigan et al., 2024; Lestari et al., 2026):

- **Pengendali Penilaian:** Sepenuhnya dipegang oleh **3–4 anggota Tim Strategis UBHINUS** melalui mekanisme konsensus/rata-rata panel pada antarmuka Panel Strategis.
    
- **Mekanisme Perhitungan Matematis QSPM:**
    
    1. Tim strategis menetapkan **Bobot (**$W_i$**)** untuk setiap faktor kunci eksternal (total $\sum W_{eksternal} = 1,00$) dan faktor kunci internal (total $\sum W_{internal} = 1,00$) berdasarkan tingkat kepentingannya (dengan referensi data frekuensi Fase 2).
        
    2. Tim strategis memberikan **Attractiveness Score (**$AS_{ij}$**)** pada skala 1 hingga 4 untuk setiap alternatif strategi $j$ terhadap faktor $i$:
        
        - $1$ = Tidak menarik (_not attractive_)
            
        - $2$ = Agak menarik (_somewhat attractive_)
            
        - $3$ = Cukup menarik (_reasonably attractive_)
            
        - $4$ = Sangat menarik (_highly attractive_)
            
        - _(Tanda strip `-` atau_ $0$ _diberikan apabila faktor tersebut tidak relevan mempengaruhi pilihan strategi)._
            
    3. Sistem menghitung **Total Attractiveness Score (**$TAS_{ij}$**)** secara otomatis:
        
        $$TAS_{ij} = W_i \times AS_{ij}$$
    4. Sistem menjumlahkan skor total setiap alternatif strategi menjadi **Sum Total Attractiveness Score (**$STAS_j$**):**
        
        $$STAS_j = \sum_{i=1}^{n} TAS_{ij}$$
- **Output Mode** _**Primary**_**:** Satu strategi utama dengan nilai $STAS$ tertinggi, tabel matriks QSPM lengkap, urutan peringkat seluruh alternatif, serta catatan rasionalitas tim strategis.
    

### 5.3 Mode _Secondary_ — _AI-Assisted Strategic Assessment_ (Mekanisme Interaktif ala JEV AI)

Mengacu pada prinsip _AI-Augmented Strategic Decision-Making_ dan tata kelola sosio-teknis (Csaszar et al., 2024; Doshi et al., 2025; Saup et al., 2026; Schulte & Kanbach, 2026; Srinivas & Chetan, 2026):

- **Pengendali Penilaian:** Sistem berbantuan AI secara menyeluruh; tim strategis tidak perlu menghitung atau mengisi bobot dan skor matriks QSPM secara manual.
    
- **Mekanisme Kerja Terstruktur & Anti-Halusinasi Matematika:**
    
    1. Modul AI membaca **basis data input yang identik** dengan Mode _Primary_ dari sistem—yakni peta _Market Insight_ Daerah (Fase 2) dan data _Kondisi Internal_ UBHINUS yang sudah diinputkan pada Modul Formulir Sistem di Sub-bab 5.1 (pada penggunaan sistem secara mandiri di luar sesi komparasi, antarmuka ini juga dapat menyajikan pertanyaan terstruktur interaktif untuk melengkapi kolom profil internal tersebut).
        
    2. AI melakukan pemetaan _Strategic Fit_ dan _Gap Analysis_, lalu mengevaluasi **4–5 alternatif strategi yang sama** terhadap rubrik evaluasi terdefinisi (misal 4 dimensi terukur: _Kesesuaian dengan Pasar Daerah_, _Kesiapan Kapabilitas Internal_, _Kelayakan Sumber Daya/Biaya_, dan _Dampak Daya Saing_).
        
    3. **Pemisahan Penalaran AI dan Kalkulasi Numerik (**_**Deterministic Scoring**_**):** AI mengekstrak skor kriteria terstruktur (skala 1–4 beserta bukti/alasan spesifik per butir) dalam format JSON; selanjutnya **mesin kode sistem (bukan LLM)** yang menjalankan rumus agregasi bobot dan statistik kesesuaian secara deterministik agar bebas dari kesalahan hitung AI.
        
    4. AI menyusun narasi _Strategic Rationale_ yang menjelaskan mengapa strategi peringkat teratas direkomendasikan beserta statistik pendukung dan risiko eksekusinya.
        
- **Tata Kelola 4 Gerbang Admisi (Saup et al., 2026):** Setiap keluaran Mode _Secondary_ wajib memenuhi 4 syarat: **Quality** (skor rubrik lengkap), **Provenance** (merujuk langsung data Fase 2 & data internal), **Explainability** (alasan tiap skor terbaca jelas), dan **Accountability** (keputusan final tetap di tangan manajemen).
    

### 5.4 Format Output Seragam & Komparasi _Head-to-Head_ (_Primary_ vs. _Secondary_)

Baik Mode _Primary_ maupun Mode _Secondary_ menghasilkan **8 komponen output yang seragam**:

1. _Market Insight_ (peta kebutuhan & _worth it_ daerah).
    
2. _Internal Condition_ (ringkasan kekuatan & keterbatasan UBHINUS).
    
3. _Strategic Gap_ (celah antara ekspektasi daerah dan realitas kampus).
    
4. _Strategic Alternatives_ (4–5 opsi strategi tersegmentasi).
    
5. _Strategic Evaluation_ (tabel skor QSPM pada _Primary_ vs. tabel skor & statistik rubrik pada _Secondary_).
    
6. _Recommended Strategy_ (1 strategi utama terpilih untuk daerah tersebut).
    
7. _Strategic Rationale_ (alasan terstruktur A-B-C-D yang dapat ditelusuri).
    
8. _Management Decision_ (status persetujuan, revisi, atau penolakan oleh pimpinan UBHINUS).
    

**Protokol Analisis Komparatif (Nilai Ilmiah Kunci Bab IV):** Karena kedua mode memproses input yang sama persis, peneliti melakukan perbandingan langsung antara keluaran **Mode Primary (Tim Strategis / QSPM)** dan **Mode Secondary (AI-Assisted)** pada daerah sasaran yang sama, mencakup:

- **Keselarasan Peringkat (**_**Rank Agreement**_**):** Menggunakan korelasi peringkat **Spearman (**$\rho$**)** dan kesesuaian pilihan terbaik (_Top-Choice Match_; Doshi et al., 2025).
    
- **Analisis Penyimpangan (**_**AI-Induced Deviation**_**):** Memetakan titik perbedaan antara rasionalitas analitis berbasis data milik AI versus kepekaan konteks lokal, budaya, dan batasan sosiopolitik milik pimpinan UBHINUS (Kögel et al., 2026; Srinivas & Chetan, 2026).
    

## 6. Bentuk Akhir Penelitian (_Final Research Deliverables_)

Pada akhir pelaksanaan penelitian (Bulan ke-6), penelitian ini menghasilkan empat luaran konkret:

1. **Model Konseptual & Protokol Operasional 3 Fase:** Kerangka kerja tervalidasi untuk merencanakan penetrasi pasar tersegmentasi berbasis penerjemahan persepsi _worth it_ (Fase 1 $\rightarrow$ Fase 2 $\rightarrow$ Fase 3) yang terdokumentasi rapi sehingga secara konseptual dapat direplikasi pada merek, produk, atau UMKM di luar sektor pendidikan.
    
2. **Artefak Sistem Web Panel Strategis** _**Dual-Mode**_**:** Perangkat lunak berbasis web yang terdiri dari:
    
    - _Modul Pengumpulan Suara Pasar:_ Formulir survei daring _mobile-first_ 1-pertanyaan-per-layar berformat `[Ya / Gak sih / Netral] - [Alasan]` tersimpan di basis data terpusat.
        
    - _Modul Penerjemah AI:_ Pipeline pengolahan teks (LLM + log audit _Human-in-the-Loop_) yang menampilkan peta _Market Insight_ per daerah.
        
    - _Modul Panel Strategis Dual-Mode:_ Dasbor interaktif berisi **Formulir Profil Kondisi Internal**, **Mode Primary (Kalkulator QSPM)**, dan **Mode Secondary (Asistensi AI Terstruktur)** dengan 8 komponen output seragam serta tampilan perbandingan berdampingan (_side-by-side comparison_).
        
3. **Laporan Rekomendasi Strategi Penetrasi Pasar Tersegmentasi Universitas Bhinneka Nusantara:** Dokumen manajerial siap pakai bagi pimpinan UBHINUS yang merinci profil _worth it_ di daerah sasaran (misal: Kota Batu dan/atau Blitar) beserta satu strategi penetrasi utama (kombinasi apa yang harus ditonjolkan dalam pemasaran dan apa yang perlu diperkuat di internal kampus) lengkap dengan dasar bukti dan alasannya.
    
4. **Temuan Empiris Komparasi Keputusan Manusia (QSPM) vs. AI & Uji Penerimaan Sistem:** Bukti empiris mengenai tingkat keselarasan dan titik koreksi antara QSPM pimpinan manusia dan rekomendasi AI, disertai evaluasi persepsi kegunaan, kepercayaan (_algorithmic trust_), dan keselarasan nilai oleh tim strategis UBHINUS (Heavin et al., 2026; Liu & Chen, 2026).
    

## 7. Matriks Pengujian & Kriteria Keberhasilan (_Validation Matrix_)

|Fase / Lapisan Uji|Aspek yang Diuji|Metode / Metrik Evaluasi|Kriteria Keberhasilan|Rujukan Utama|
|---|---|---|---|---|
|**Fase 1 (Input Data)**|Kualitas & kebersihan korpus teks daerah|_Data hygiene screening_ (_completion_, _speeding_, _attention check_, panjang semantik)|Minimal 100–150 respons valid per daerah; tingkat jawaban kosong/tak bermakna $< 10\%$|Dillman et al. (2014); Gottfried (2024); Paleardi & Novello (2025)|
|**Fase 2 (Penerjemahan AI)**|Reliabilitas koding LLM vs. audit manual (20–30% sampel)|_Cohen's Kappa_ ($\kappa$), _Gwet's AC1_, & audit verifikasi kutipan verbatim|$\kappa \ge 0,75$ (atau _AC1_ $\ge 0,80$); _strict hallucination rate_ kutipan $= 0\%$|Braun & Clarke (2022); Dunivin (2025); Mehta et al. (2025); Hill et al. (2026)|
|**Fase 3A (Mode Primary)**|Konsistensi & ketepatan kalkulasi QSPM|Validasi total bobot ($\sum W = 1,00$), verifikasi rumus $STAS$ sistem vs. manual|Selisih kalkulasi sistem vs. hitung manual $= 0$; disepakati 3–4 tim strategis UBHINUS|David et al. (2023); Setiyawan et al. (2025)|
|**Fase 3B (Mode Secondary)**|Keterlusuran & kepatuhan tata kelola AI|Audit 4 gerbang admisi (_Quality, Provenance, Explainability, Accountability_)|100% skor & alasan merujuk data Fase 2 & internal tanpa halusinasi hitung|Saup et al. (2026); Schulte & Kanbach (2026)|
|**Fase 3C (Komparasi & Evaluasi)**|Keselarasan _Primary_ vs. _Secondary_ & kelayakan manajerial|Korelasi Spearman ($\rho$), _Top-Choice Match_, & evaluasi persepsi pimpinan (skala 1–5)|Terpetakannya tingkat keselarasan + titik koreksi manusia; skor kegunaan & kepercayaan $\ge 4,00$|Doshi et al. (2025); Kögel et al. (2026); Heavin et al. (2026); Liu & Chen (2026)|

## 8. Rencana Tahapan Eksekusi (Horizon 6 Bulan)

|Bulan|Tahapan Utama|Keluaran Kunci|
|---|---|---|
|**Bulan 1**|Finalisasi naskah Proposal (Bab I–III), pengurusan izin riset UBHINUS, penetapan 1–2 daerah sasaran, serta pengembangan & _pilot test_ Web Form Fase 1.|Proposal disetujui, izin UBHINUS terbit, dan Web Form Fase 1 _live_ tanpa kendala.|
|**Bulan 2**|Eksekusi pengumpulan data lapangan pada 1–2 daerah sasaran hingga kuota minimal terpenuhi, dilanjutkan _data hygiene screening_.|Korpus teks bersih per daerah ($\ge 100$–$150$ responden valid per daerah).|
|**Bulan 3**|Pembangunan _codebook_, eksekusi penerjemahan AI (LLM) Fase 2, audit manual _Human-in-the-Loop_ (20–30%), dan finalisasi _Regional Market Insight Profile_.|Nilai $\kappa \ge 0,75$, _hallucination rate_ $0\%$, dan peta _Market Insight_ per daerah siap pakai.|
|**Bulan 4**|Penginputan _Kondisi Internal_ bersama 3–4 tim strategis UBHINUS ke sistem, penyusunan 4–5 alternatif strategi, serta pengembangan Modul Web Panel Strategis _Dual-Mode_ (QSPM & AI-Assisted).|_Shared Input Baseline_ terkunci di sistem dan aplikasi Web Panel Strategis _Dual-Mode_ siap uji.|
|**Bulan 5**|Eksekusi sesi penilaian _Primary_ (QSPM) dan _Secondary_ (AI-Assisted), komparasi _head-to-head_, uji penerimaan/kelayakan oleh pimpinan UBHINUS, serta penulisan Bab IV–V.|Rekomendasi strategi daerah terpilih, hasil komparasi Manusia vs. AI, dan draf lengkap Bab IV–V.|
|**Bulan 6**|Penyempurnaan akhir naskah tesis, penyiapan demonstrasi sistem Panel Strategis, dan Sidang Tesis Magister Manajemen.|Tesis tuntas dan artefak sistem siap diserahterimakan.|