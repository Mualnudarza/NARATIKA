# DESAIN INSTRUMEN PROFIL KONDISI INTERNAL ORGANISASI (FASE 3: SHARED INPUT BASELINE)

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara / UBHINUS) |
| **Kode Artefak** | `RANCANGAN-OPERASIONAL/DESAIN-INSTRUMEN-PROFIL-INTERNAL` |
| **Posisi dalam Pipeline** | Fase 3 — Input Internal (*Single Source of Truth* untuk Mode *Primary* QSPM dan Mode *Secondary* AI-Assisted) |
| **Objek Mitra Adopsi** | Universitas Bhinneka Nusantara (UBHINUS) |
| **Pengisi Instrumen** | 3–4 Pemangku Kepentingan Kunci UBHINUS (Wakil Rektor, Dekan/Wakil Dekan, Kaprodi, dan Bagian Pemasaran/PMB) |
| **Arsitektur Sistem** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack), PostgreSQL/Supabase, dan Python FastAPI/CLI Worker |
| **Tanggal Penyusunan** | 6 Desember 2026 |

---

## 1. Kedudukan Strategis dan Landasan Konseptual

### 1.1 Peran Instrumen dalam Arsitektur 3 Fase

Dalam penelitian ini, perumusan strategi penetrasi pasar tersegmentasi untuk **Kota Batu** dan **Kota/Kabupaten Blitar** bertumpu pada pertemuan dua arus data utama di Fase 3:
1. **Arus Data Eksternal (Otomatis dari Fase 2):** Peta *Regional Market Insight Profile* yang berisi 6–8 faktor peluang (*Opportunities*) dan ancaman (*Threats*) hasil penerjemahan korpus suara pasar (*Voice of Customer*) menggunakan LLM dan audit *Human-in-the-Loop* (HITL).
2. **Arus Data Internal (Input Terstruktur UBHINUS):** Kondisi aktual kapabilitas, sumber daya, dan keterbatasan organisasi Universitas Bhinneka Nusantara (UBHINUS) yang dijaring melalui **Formulir Profil Kondisi Internal** pada 8 domain terstruktur, kemudian dikonsolidasikan menjadi **6–8 faktor kunci internal** (*Strengths* dan *Weaknesses* dalam Matriks IFE).

Prinsip fundamental Fase 3 adalah **Shared Input Baseline**. Baik **Mode Primary** (*Strategic Team Assessment* berbasis QSPM) maupun **Mode Secondary** (*AI-Assisted Strategic Assessment* ala JEV AI) wajib membaca basis data input yang **100% identik** dari repositori PostgreSQL/Supabase. Dengan demikian, instrumen profil internal ini bukan sekadar kuesioner manajemen biasa, melainkan mekanisme pembakuan *single source of truth* yang menjamin perbandingan *head-to-head* antara keputusan tim manusia dan rekomendasi berbantuan AI bebas dari bias perbedaan data awal.

```mermaid
flowchart TD
    subgraph P1 ["1. Penjaringan Input Internal (8 Domain x 3-4 Aktor)"]
        A1["Wakil Rektor"] --> F["Modul Form Profil Internal (TALL Stack)"]
        A2["Dekan / Wakil Dekan"] --> F
        A3["Ketua Program Studi"] --> F
        A4["Bagian Pemasaran / PMB"] --> F
    end

    subgraph P2 ["2. Konsolidasi & Rekonsiliasi (IFE Builder)"]
        F --> C1["Agregasi Skor Domain (Mean & Sebaran)"]
        C1 --> C2{"Selisih Skor >= 2?"}
        C2 -->|"Ya"| C3["Sesi Rekonsiliasi Singkat Berbasis Bukti"]
        C2 -->|"Tidak"| C4["Seleksi 6-8 Faktor Kunci IFE (AQCD)"]
        C3 --> C4
        C4 --> C5["Penetapan Bobot Awal (Total W = 1,00)"]
    end

    subgraph P3 ["3. Penguncian Shared Input Baseline"]
        E1["6-8 Faktor Eksternal O/T (Otomatis Fase 2)"] --> B["Shared Input Baseline (Frozen DB Snapshot)"]
        C5 --> B
        B --> G["Strategic Fit Analysis & Penguncian 4-5 Alternatif Strategi"]
    end

    subgraph P4 ["4. Eksekusi Panel Strategis Dual-Mode"]
        G --> M1["Mode Primary: QSPM Multi-Evaluator (Manusia)"]
        G --> M2["Mode Secondary: AI-Assisted Rubric & Mesin Hitung Deterministik"]
        M1 --> K["Komparasi Head-to-Head (Spearman rho, Top-Choice Match, AI-Induced Deviation)"]
        M2 --> K
    end
```

### 1.2 Landasan Teoretis dan Empiris

Rancangan 8 domain, skala penilaian, dan protokol pembuktian dalam dokumen ini diturunkan secara ketat dari literatur inti tesis:

1. **Kerangka Manajemen Strategis & Matriks IFE (David et al., 2023):** Audit internal organisasi berlandaskan *Resource-Based View* (RBV) yang memetakan kekuatan (*Strengths*) dan kelemahan (*Weaknesses*) fungsional. Setiap faktor internal yang masuk ke Matriks *Internal Factor Evaluation* (IFE) wajib memenuhi kriteria **AQCD** (*Actionable, Quantitative, Comparative, Divisional*) agar tidak berupa pernyataan normatif yang kabur saat dinilai pada tahap *Quantitative Strategic Planning Matrix* (QSPM).
2. **Penyelarasan Nilai dan Penutupan Kesenjangan Jasa (Zeithaml et al., 2006; Maulana et al., 2025; Moussa & Massoud, 2025):** Dalam jasa pendidikan tinggi, kegagalan penetrasi pasar bersumber dari *Provider Gaps* 1–4—yakni ketidakmampuan institusi menerjemahkan ekspektasi pasar ke dalam desain kurikulum, standar layanan, eksekusi SDM, dan komunikasi harga yang realistis. Penelitian Maulana et al. (2025) pada PTS di Indonesia membuktikan bahwa orientasi pasar baru berdampak signifikan pada kinerja pemasaran apabila dimediasi oleh *Value Creation* yang didukung kapabilitas internal.
3. **Atribut Mutu Pendidikan Tinggi & Pengalaman Mahasiswa (Clemons & Jance, 2024; Amado et al., 2023; Chong et al., 2024):** Ketidakpuasan mahasiswa PTS berpusat pada dimensi *Accessibility and Convenience* (dukungan karier, fleksibilitas akses), *Completeness* (mentoring, materi ajar), dan *Consistency* layanan, sementara *Perceived Value* sangat dipengaruhi kualitas dosen, infrastruktur non-akademik, dan ekosistem komunitas kampus.
4. **Preseden Audit Internal PTS Indonesia (Setiyawan et al., 2025; Miftahussa'adiah et al., 2025; Tarigan et al., 2024; Lestari et al., 2026):** Penerapan IFE–EFE–QSPM pada PTS di Jawa Timur dan Indonesia menuntut keterlibatan lintas fungsi (pimpinan universitas, fakultas/prodi, dan tim PMB/humas) serta pencatatan keterbatasan riil seperti kapasitas tim konten digital, ragam prodi, kualifikasi dosen, dan keterbatasan anggaran promosi.
5. **Tata Kelola Sistem Keputusan Berbantuan AI (Saup et al., 2026; Daymond et al., 2024; Liu & Chen, 2026):** Agar input internal sah diproses oleh Mode *Secondary* (AI-Assisted) dan tidak memicu *garbage-in, garbage-out* maupun *automation bias*, formulir mewajibkan penyertaan bukti nyata (*Provenance*) dan penjelasan terstruktur (*Explainability*), serta mempertahankan akuntabilitas pimpinan (*Accountability*) melalui tanda persetujuan penguncian basis data.

---

## 2. Desain Panel Pemangku Kepentingan Internal (3–4 Evaluator)

### 2.1 Komposisi dan Mandat Strategis Aktor

Untuk menghindari bias perspektif tunggal (*single-informant bias*) dan mencerminkan struktur pengambilan keputusan PTS, pengisian profil internal dilakukan oleh **3 hingga 4 pemangku kepentingan kunci UBHINUS** yang merepresentasikan tiga lapisan organisasi (strategis puncak, operasional akademik, dan garda depan pasar):

| Kode Peran | Jabatan / Unsur Organisasi | Mandat Perspektif dalam Pengisian | Fokus Validasi Utama |
| :--- | :--- | :--- | :--- |
| **ROLE-WR** | **Wakil Rektor** (Bidang Akademik, Keuangan, atau Pengembangan/Kemahasiswaan) | Kebijakan makro universitas, alokasi anggaran, kapasitas pembiayaan/beasiswa, akreditasi institusi, dan batasan regulasi yayasan. | Kelaikan finansial, kapasitas sumber daya tingkat institusi, dan risiko eksekusi lintas unit. |
| **ROLE-DEK** | **Dekan / Wakil Dekan** | Kesiapan sumber daya fakultas, distribusi beban & kualifikasi dosen, tata kelola laboratorium/fasilitas fakultas, dan kerja sama DUDI/mitra eksternal. | Keseimbangan kapasitas akademik antar-prodi dan kelayakan operasional di level fakultas. |
| **ROLE-KPD** | **Ketua Program Studi (Kaprodi)** | Relevansi kurikulum aktual, skema tugas akhir/magang, sertifikasi kompetensi, ekosistem komunitas keilmuan mahasiswa, serta kendala retensi di tingkat prodi. | Kesesuaian konten pembelajaran dengan profil kebutuhan spesifik daerah (misal IT/AI, bisnis, atau kelas fleksibel). |
| **ROLE-PMB** | **Bagian Pemasaran / Penerimaan Mahasiswa Baru (PMB)** | Realitas daya tarik merek di lapangan, efektivitas kanal digital/CRM, skema cicilan/promo yang paling dicari pendaftar, kecepatan respons admisi, serta hambatan konversi dari prospek ke registrasi. | Kesiapan layanan garda depan, celah komunikasi janji promosi vs realitas kampus, dan batasan anggaran promosi. |

*(Catatan Operasional: Sistem web mengimplementasikan otentikasi multi-evaluator dinamis. Apabila pada sesi tertentu jumlah pengisi berjumlah 3 orang—misalnya peran Dekan dan Kaprodi dirangkap atau diwakili 1 pejabat—atau bertambah menjadi lebih dari 4 orang, skema basis data mendukung agregasi fleksibel tanpa mengubah struktur tabel).*

### 2.2 Matriks Fokus Pengisian Lintas Domain (RACI-Adapted Mapping)

Seluruh 4 pemangku kepentingan **wajib** mengisi seluruh 8 domain pada sistem agar diperoleh triangulasi persepsi lintas level. Namun, untuk keperluan pembobotan bukti (*evidence weighting*) dan fokus wawancara pendampingan, setiap domain memiliki penanggung jawab bukti primer (**P** = *Primary Evidence Owner*) dan peninjau sekunder (**S** = *Secondary Reviewer*):

| Kode Domain | Nama Domain Internal | ROLE-WR (Wakil Rektor) | ROLE-DEK (Dekan/WD) | ROLE-KPD (Kaprodi) | ROLE-PMB (Pemasaran/PMB) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **INT-D1** | SDM & Kualitas Dosen | **S** | **P** | **P** | S |
| **INT-D2** | Kurikulum & Akademik | S | **P** | **P** | S |
| **INT-D3** | Fasilitas & Infrastruktur | **P** | **P** | S | S |
| **INT-D4** | Teknologi & Sistem Digital | **P** | S | S | **P** |
| **INT-D5** | Struktur Keuangan & Skema Biaya/Beasiswa | **P** | S | S | **P** |
| **INT-D6** | Program Unggulan & Ekosistem Komunitas | S | S | **P** | **P** |
| **INT-D7** | Proses Bisnis & Layanan Administrasi | **P** | S | S | **P** |
| **INT-D8** | Keterbatasan Sumber Daya Saat Ini | **P** | **P** | S | **P** |

---

## 3. Spesifikasi Formulir Terstruktur 8 Domain Kondisi Internal

Formulir diimplementasikan pada modul web **TALL Stack (Laravel Livewire v3)** dengan pendekatan *tabbed/stepped domain entry* (1 domain per layar agar fokus evaluator terjaga dan mendukung penyimpanan draf otomatis/*auto-save*).

Setiap domain terdiri dari **4 komponen isian wajib**:
1. **Skor Kondisi Aktual (Skala IFE 1–4):** Penilaian kuantitatif apakah kondisi domain saat ini merupakan kelemahan utama (1), kelemahan minor (2), kekuatan minor (3), atau kekuatan utama (4).
2. **Indikator Kuantitatif / Fakta Terukur (Field Terstruktur):** Angka atau status faktual spesifik domain untuk memenuhi kriteria *Quantitative* dan *Comparative* (AQCD David et al., 2023).
3. **Deskripsi Analitis & Dampak Strategis (Textarea Wajib, min. 50 karakter):** Penjelasan konkret mengenai *mengapa* kondisi tersebut menjadi kekuatan atau kelemahan apabila UBHINUS melakukan penetrasi pasar ke daerah sasaran (Kota Batu / Blitar).
4. **Bukti Pendukung (*Provenance Tag*):** Klasifikasi sumber bukti (`Dokumen Resmi/SK/Laporan`, `Data Sistem SIAKAD/PMB`, `Observasi Operasional Langsung`, atau `Estimasi Manajemen`) beserta keterangan rujukan dokumen/angka agar lolos gerbang *Provenance* Saup et al. (2026).

> **Prinsip Integrasi Lintas Fase (*Market-Anchored Internal Assessment*):** Seluruh contoh spesifik (*"misalnya..."*) yang tercantum pada pertanyaan 8 domain di bawah ini **bukan asumsi statis**, melainkan **berlandaskan dan diturunkan secara dinamis dari temuan data empiris Fase 1 (suara mentah pasar) dan Fase 2 (*Regional Market Insight Profile*)** pada daerah sasaran yang sedang diuji. Di antarmuka sistem web, setiap domain menampilkan ringkasan temuan Fase 1–2 yang relevan di samping formulir agar tim strategis UBHINUS menilai kapabilitas internal secara langsung terhadap tuntutan pasar daerah.

Berikut rincian operasional ke-8 domain internal:

### 3.1 Domain 1 (`INT-D1`): SDM & Kualitas Dosen

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D3** (Kualitas Proses Belajar & Dosen) dan **D6** (Prospek Karier melalui bimbingan).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Kualifikasi & Kapasitas Mengajar:* Bagaimana komposisi kualifikasi akademik (persentase S2 vs S3/Lektor Kepala) dan pengalaman praktis/industri dosen tetap saat ini?
  2. *Rasio & Ketersediaan Pembimbingan:* Apakah rasio dosen terhadap mahasiswa serta beban kerja tridharma memungkinkan pendampingan personal yang intensif (termasuk jika ada peningkatan mahasiswa dari Kota Batu/Blitar)?
  3. *Gaya Pengajaran & Adaptabilitas:* Sejauh mana dosen menguasai metode pengajaran berbasis praktik, proyek (*project-based learning*), dan pemanfaatan teknologi pembelajaran?
  4. *Ketersediaan Tenaga Kependidikan (Tendik):* Apakah jumlah dan kompetensi staf administrasi/laboran memadai untuk melayani operasional harian?
- **Field Kuantitatif Spesifik:** Persentase dosen berpendidikan S3 (%), persentase dosen berjabatan fungsional minimal Lektor (%), rasio rata-rata dosen:mahasiswa (`1 : N`), dan jumlah dosen praktisi/bersertifikat kompetensi industri.
- **Contoh Bukti Objektif yang Diterima:** Rekapitulasi data SDM/PDDIKTI semester berjalan, laporan Beban Kerja Dosen (BKD), atau daftar sertifikat kompetensi dosen.

### 3.2 Domain 2 (`INT-D2`): Kurikulum & Akademik

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D2** (Biaya Peluang Waktu / *Opportunity Cost* studi 4 tahun), **D3** (Relevansi Materi), dan **D6** (*Employability*).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Relevansi Kurikulum & DUDI:* Seberapa mutakhir kurikulum program studi terhadap kebutuhan industri dan ekspektasi pasar daerah saat ini (misalnya—berlandaskan temuan data pada Fase 1 dan Fase 2—integrasi AI, analitik data, kewirausahaan, atau keterampilan terapan yang paling banyak diminta responden)?
  2. *Fleksibilitas Skema Studi:* Apakah UBHINUS memiliki skema pembelajaran yang mengakomodasi mahasiswa bekerja atau komuter dari luar kota (misalnya—berlandaskan temuan Fase 1 dan Fase 2—kelas sore/malam, *blended/hybrid*, atau Rekognisi Pembelajaran Lampau/RPL)?
  3. *Program Magang & Sertifikasi:* Apakah program magang industri, MBKM, dan sertifikasi kompetensi pendamping ijazah (SKPI) sudah berjalan terstruktur atau masih bergantung pada inisiatif mahasiswa?
  4. *Status Akreditasi:* Bagaimana status akreditasi institusi dan peringkat akreditasi mayoritas program studi saat ini?
- **Field Kuantitatif Spesifik:** Peringkat akreditasi institusi, persentase prodi terakreditasi minimal Baik Sekali/B/Unggul (%), ketersediaan kelas fleksibel/karyawan (`Ya/Terbatas/Tidak`), dan jumlah mitra DUDI aktif untuk magang.
- **Contoh Bukti Objektif yang Diterima:** SK Akreditasi BAN-PT/LAM, dokumen kurikulum OBE/MBKM, dan daftar MoU/PKS mitra magang yang aktif dalam 12 bulan terakhir.

### 3.3 Domain 3 (`INT-D3`): Fasilitas & Infrastruktur

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D5** (Fasilitas Fisik & Aksesibilitas Daerah).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Kualitas Ruang Kuliah & Laboratorium:* Bagaimana kondisi fisik, kapasitas, dan kemutakhiran peralatan laboratorium praktik (komputer, studio, lab keahlian) serta ruang kelas?
  2. *Aksesibilitas Geografis & Transportasi:* Seberapa mudah lokasi kampus dijangkau dari jalur utama menuju Kota Batu dan Blitar (ketersediaan angkutan umum, waktu tempuh komuter, kapasitas area parkir, dan ketersediaan informasi kos terjangkau di sekitar kampus)?
  3. *Ruang Komunal & Pendukung Belajar:* Apakah tersedia ruang kolaborasi mahasiswa (*co-working space*), perpustakaan modern, dan fasilitas penunjang kegiatan non-akademik yang memadai?
- **Field Kuantitatif Spesifik:** Kapasitas daya tampung mahasiswa baru maksimal tanpa perlu bangun gedung baru (`N` kursi), tingkat utilisasi ruang/lab saat ini (%), dan estimasi waktu tempuh rata-rata dari titik pusat Kota Batu dan Kota Blitar (menit).
- **Contoh Bukti Objektif yang Diterima:** Daftar inventaris aset sarana-prasarana, laporan kapasitas kelas/lab tahun akademik berjalan, dan peta rute akses transportasi kampus.

### 3.4 Domain 4 (`INT-D4`): Teknologi & Sistem Digital

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D5** (Fleksibilitas kuliah *hybrid*), **D7** (Kecepatan administrasi), serta kesiapan saluran pemasaran digital.
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Sistem Pembelajaran Daring (LMS):* Apakah *Learning Management System* (LMS) berfungsi stabil, mudah diakses dari perangkat seluler, dan digunakan konsisten oleh mayoritas dosen?
  2. *Sistem Admisi & CRM Calon Mahasiswa:* Apakah portal pendaftaran mahasiswa baru (PMB) sudah *end-to-end online* (dari pendaftaran, unggah berkas, pembayaran, hingga pengumuman), dan apakah tim PMB memiliki sistem pelacakan prospek (*lead tracking*/CRM)?
  3. *Infrastruktur Jaringan & SIAKAD:* Bagaimana stabilitas koneksi internet/Wi-Fi kampus serta keandalan Sistem Informasi Akademik (SIAKAD) dalam melayani KRS, nilai, dan tagihan keuangan?
  4. *Kapasitas Ekosistem Konten Digital:* Sejauh mana kesiapan alat dan sistem pengelolaan kanal digital (media sosial, situs web PMB, SEO) untuk menjangkau target audiens di daerah sasaran?
- **Field Kuantitatif Spesifik:** Tingkat adopsi LMS aktif oleh dosen (%), status sistem PMB daring (`Penuh/Parsial/Manual`), dan ketersediaan basis data/CRM pelacakan calon mahasiswa per asal daerah (`Ya/Belum Terstruktur`).
- **Contoh Bukti Objektif yang Diterima:** Log statistik penggunaan LMS/SIAKAD, tangkapan layar alur pendaftaran PMB daring, dan laporan analitik lalu lintas situs web/media sosial kampus.

### 3.5 Domain 5 (`INT-D5`): Struktur Keuangan & Skema Biaya/Beasiswa

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D1** (Biaya Moneter & Kewajaran Harga) dan segmen pembiayaan Blok A (*Biaya Mandiri*, *Beasiswa Penuh*, *Beasiswa Parsial/Kerja Sambil Kuliah*).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Daya Saing Tarif Kuliah:* Bagaimana posisi tarif total kuliah (uang gedung/DPP dan SPP per semester) UBHINUS dibandingkan PTS pesaing utama di Jawa Timur dan rata-rata daya beli keluarga di Kota Batu/Blitar?
  2. *Fleksibilitas Skema Pembayaran:* Apakah tersedia skema cicilan bulanan tanpa denda berat, penundaan pembayaran terstruktur, atau potongan pembayaran lunas?
  3. *Portofolio & Kuota Beasiswa:* Apa saja jenis beasiswa yang tersedia (KIP-Kuliah, beasiswa prestasi akademik/non-akademik, beasiswa mitra/daerah, beasiswa kerja paruh waktu kampus) dan seberapa besar kuotanya?
  4. *Transparansi Biaya & Kesehatan Kas:* Apakah seluruh komponen biaya diinformasikan transparan di awal tanpa biaya tersembunyi, serta bagaimana ketergantungan kas operasional kampus terhadap pemasukan SPP mahasiswa baru?
- **Field Kuantitatif Spesifik:** Kisaran total biaya semester 1 (Rp), kisaran SPP per bulan/semester (Rp), jumlah opsi skema cicilan yang tersedia, dan persentase mahasiswa penerima beasiswa/potongan biaya saat ini (%).
- **Contoh Bukti Objektif yang Diterima:** SK Tarif Biaya Pendidikan dan Uang Kuliah Tahun Akademik berjalan, daftar kuota KIP-K dan beasiswa yayasan, serta brosur skema cicilan resmi.

### 3.6 Domain 6 (`INT-D6`): Program Unggulan & Ekosistem Komunitas Mahasiswa

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D4** (Ekosistem Komunitas & Pengalaman Sosial) dan **D8** (*Unprompted Worth It*).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Identitas Program Unggulan (Flagship):* Program studi atau program khas apa yang paling menjadi daya tarik dan pembeda nyata UBHINUS dibanding PTS lain?
  2. *Keaktifan Komunitas Pengembangan Diri:* Bagaimana kondisi nyata komunitas/UKM mahasiswa yang relevan dengan minat pasar daerah (misalnya—berlandaskan temuan data Fase 1 dan Fase 2—komunitas teknologi/IT/AI, bisnis/kewirausahaan, seni/musik, kepemimpinan/HR, dan olahraga): apakah aktif menghasilkan karya/prestasi atau sekadar nama organisasi?
  3. *Ekosistem Alumni & Jejaring Karier:* Sejauh mana ikatan alumni dan pusat karier (*career center*) aktif membantu penyaluran magang, *job fair*, dan *mentoring* mahasiswa tingkat akhir?
- **Field Kuantitatif Spesifik:** Jumlah komunitas/UKM yang aktif berkegiatan rutin dalam 1 tahun terakhir, jumlah prestasi mahasiswa tingkat regional/nasional (12 bulan terakhir), dan ketersediaan program inkubasi/komunitas unggulan yang terverifikasi (`Ada & Aktif / Ada tapi Pasif / Belum Ada`).
- **Contoh Bukti Objektif yang Diterima:** Daftar program kerja dan laporan kegiatan kemahasiswaan (BEM/UKM/Komunitas), rekap prestasi mahasiswa, dan laporan *tracer study* alumni.

### 3.7 Domain 7 (`INT-D7`): Proses Bisnis & Layanan Administrasi

- **Keterkaitan dengan Fase 1–2:** Menjawab dimensi **D7** (Citra, Akreditasi & Layanan Administrasi) serta keadilan layanan (*Organisational Justice* dalam Iskandar et al., 2024).
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Kecepatan Layanan Admisi (SLA PMB):* Berapa lama rata-rata waktu respons tim PMB terhadap pertanyaan calon mahasiswa (WhatsApp/DM/tatap muka) dan proses penerbitan surat diterima (*LoA*)?
  2. *Kejelasan Prosedur & Birokrasi:* Apakah alur administrasi akademik, pengajuan surat, cuti, dan pembayaran berjalan ringkas dengan SOP yang jelas, atau masih berbelit-belit (*red tape*)?
  3. *Koordinasi Lintas Unit (Pemasaran vs Akademik):* Bagaimana sinkronisasi antara janji yang disampaikan tim pemasaran/PMB kepada calon mahasiswa daerah dengan kesiapan pelaksanaan oleh fakultas/prodi dan bagian keuangan?
- **Field Kuantitatif Spesifik:** Rata-rata *Service Level Agreement* (SLA) balasan pertanyaan calon mahasiswa (jam/menit), durasi proses daftar hingga verifikasi diterima (hari kerja), dan skor rata-rata survei kepuasan layanan mahasiswa internal (jika ada).
- **Contoh Bukti Objektif yang Diterima:** Dokumen SOP PMB dan layanan akademik, laporan tingkat konversi prospek ke registrasi (*conversion rate*), dan hasil survei kepuasan mahasiswa internal.

### 3.8 Domain 8 (`INT-D8`): Keterbatasan Sumber Daya Saat Ini (*Resource Constraints*)

- **Keterkaitan dengan Fase 1–2:** Menjadi faktor pembatas realistis (*feasibility boundary*) dalam menilai alternatif strategi pada Fase 3, mencegah rekomendasi strategi yang tidak dapat dieksekusi dalam horizon 6 bulan–1 tahun.
- **Butir Pertanyaan Terstruktur pada Sistem:**
  1. *Keterbatasan Anggaran Pemasaran & Ekspansi:* Seberapa besar ruang gerak anggaran promosi khusus untuk menggarap wilayah sasaran baru (Kota Batu dan Blitar), termasuk subsidi transportasi/acara *roadshow* atau insentif khusus daerah?
  2. *Keterbatasan SDM Pelaksana:* Unit atau fungsi mana yang paling kekurangan tenaga saat ini (misal ketiadaan tim produksi konten digital khusus, kurangnya tenaga *follow-up* PMB, atau beban berlebih pada dosen tetap)?
  3. *Keterbatasan Otonomi & Kecepatan Keputusan:* Adakah hambatan struktur persetujuan yayasan/senat yang memperlambat peluncuran skema baru (seperti pembukaan skema cicilan baru, perubahan jadwal kelas fleksibel, atau kerja sama sekolah daerah)?
  4. *Kapasitas Fisik & Regulasi Eksternal:* Batasan keras (*hard constraints*) apa yang tidak mungkin diubah dalam waktu dekat (6–12 bulan ke depan)?
- **Field Kuantitatif Spesifik:** Estimasi pagu anggaran pemasaran/akuisisi wilayah baru per tahun (kategori/rentang Rp), jumlah personel penuh waktu khusus tim konten/digital marketing, dan estimasi waktu persetujuan perubahan kebijakan tarif/akademik di internal kampus (minggu).
- **Contoh Bukti Objektif yang Diterima:** Ringkasan RKAT/pagu anggaran unit PMB & kemahasiswaan, struktur organisasi tim pemasaran aktual, dan kalender siklus persetujuan kebijakan yayasan/rektorat.

---

## 4. Skala Penilaian dan Rubrik Operasional IFE (Skala 1–4)

Mengacu pada standar Matriks *Internal Factor Evaluation* (IFE) David et al. (2023), penilaian terhadap setiap domain dan faktor internal menggunakan **skala ordinal 4 poin tanpa nilai tengah (netral)**. Peniadaan nilai tengah memaksa pemangku kepentingan menentukan secara tegas apakah suatu kondisi internal berada pada posisi **Kelemahan** atau **Kekuatan**.

| Skor | Kategori Polaritas | Label Baku | Definisi Operasional dan Kriteria Rubrik | Implikasi Strategis pada Penetrasi Daerah |
| :---: | :---: | :--- | :--- | :--- |
| **1** | **Kelemahan Utama** (*Major Weakness*) | `W-MAJ` | Kapabilitas atau sumber daya tidak tersedia, tertinggal jauh dari standar kompetitor PTS di Jawa Timur, atau sering menimbulkan keluhan operasional/hambatan konversi calon mahasiswa. Tidak dapat diperbaiki dalam waktu singkat tanpa investasi besar. | **Risiko Kritis:** Dilarang dijadikan nilai jual promosi; wajib dimitigasi atau diprioritaskan pembenahannya sebelum ekspansi agresif di daerah terkait. |
| **2** | **Kelemahan Minor** (*Minor Weakness*) | `W-MIN` | Kapabilitas sudah ada secara dasar namun belum konsisten, kapasitasnya terbatas, atau kalah menonjol dibanding pesaing. Masih dapat ditangani melalui perbaikan prosedur atau realokasi sumber daya jangka pendek. | **Celah Perbaikan:** Memerlukan penyesuaian taktis agar tidak menggerus persepsi *worth it* calon mahasiswa daerah. |
| **3** | **Kekuatan Minor** (*Minor Strength*) | `S-MIN` | Kapabilitas berjalan baik, memenuhi standar layanan yang diharapkan pasar, dan memiliki bukti operasional yang stabil, meskipun belum menjadi pembeda unik yang sulit ditiru pesaing. | **Modal Pendukung:** Layak dipertahankan dan dijadikan argumen pendukung dalam narasi nilai kampus. |
| **4** | **Kekuatan Utama** (*Major Strength*) | `S-MAJ` | Kapabilitas unggulan yang matang, terukur jelas buktinya, unggul nyata dibanding rata-rata PTS pesaing di Jawa Timur, dan langsung menjawab ekspektasi pasar daerah. | **Jangkar Diferensiasi:** Harus dijadikan ujung tombak proposisi nilai (*Value Proposition*) dalam strategi penetrasi pasar tersegmentasi. |

### Aturan Kontrol Bias Penilaian (*Anti-Halo Error*)
Untuk mencegah *halo error* (kecenderungan pimpinan menilai seluruh domain kampus bernilai 3 atau 4 karena rasa memiliki institusi), sistem web menerapkan dua aturan validasi otomatis:
1. **Validasi Kontradiksi Bukti:** Apabila evaluator memilih skor `4` (*Major Strength*), kolom bukti wajib mencantumkan minimal satu rujukan terukur (`Dokumen Resmi` atau `Data Sistem`); jika hanya berupa `Estimasi Manajemen`, sistem memunculkan peringatan konfirmasi.
2. **Kewajiban Penyeimbangan Domain 8:** Pada Domain 8 (`INT-D8`: Keterbatasan Sumber Daya), skor yang tinggi tidak dimaknai sebagai kekuatan, melainkan sistem mengunci klasifikasi Domain 8 sebagai sumber utama identifikasi faktor kelemahan (*Weakness*) agar keterbatasan anggaran, SDM, dan birokrasi tidak terlewatkan dalam daftar IFE.

---

## 5. Panduan Wawancara dan Pendampingan Pengisian (*Facilitated Entry Protocol*)

Pengisian Modul Profil Kondisi Internal dapat dilaksanakan melalui dua moda fleksibel sesuai ketersediaan waktu pimpinan UBHINUS:
- **Moda A (*Self-Administered Web Entry*):** Pemangku kepentingan login ke portal Panel Strategis dan mengisi secara mandiri.
- **Moda B (*Facilitated Entry / Pendampingan Wawancara Singkat*):** Peneliti mendampingi pemangku kepentingan secara tatap muka atau daring (durasi 30–45 menit per aktor) sambil mengentri langsung jawaban ke sistem web agar setiap isian tercatat rapi, ringkas, dan memenuhi standar bukti.

### 5.1 Alur Pelaksanaan Sesi Pendampingan (45 Menit)

1. **Tahap 1 — Pembukaan dan Kalibrasi Konteks (5 Menit):**
   - Peneliti menjelaskan tujuan pengisian sebagai penyusunan *Single Source of Truth* kondisi aktual UBHINUS (bukan evaluasi kinerja personal pejabat).
   - Peneliti menyepakati aturan kerahasiaan data internal dan menegaskan bahwa seluruh masukan akan disandingkan dengan data suara pasar riil dari Kota Batu dan Blitar (Fase 2).
2. **Tahap 2 — Pengisian Berbasis Bukti pada 8 Domain (25–30 Menit):**
   - Fasilitator memandu pengisian dari `INT-D1` hingga `INT-D8` secara berurutan pada antarmuka sistem web.
   - Setiap kali evaluator memberikan penilaian awal (misal: *"Dosen kita sudah sangat bagus"*), fasilitator mengajukan pertanyaan pendalaman (*probing*) untuk mengonversi klaim normatif menjadi indikator AQCD.
3. **Tahap 3 — Verifikasi *Resource Constraints* & *Sign-off* Digital (10 Menit):**
   - Fasilitator meninjau kembali Domain 8 (`INT-D8`) untuk memastikan batasan keras (anggaran, SDM, waktu) teridentifikasi jujur.
   - Evaluator menekan tombol **Simpan & Kunci Isian Individu** pada sistem web sehingga tercatat *timestamp* dan log audit.

### 5.2 Daftar Pertanyaan Pendalaman (*Probing Questions*) Anti-Bias

| Situasi Bias yang Muncul | Pertanyaan Pendalaman (*Probing*) oleh Peneliti | Tujuan Metodologis |
| :--- | :--- | :--- |
| **Klaim Normatif Tanpa Angka** (*"Biaya kuliah kita sudah sangat terjangkau"*) | *"Dibandingkan PTS pesaing utama di Malang/Jawa Timur, berapa selisih nominal SPP per semester kita, dan apakah ada skema cicilan yang terbukti paling banyak dipakai mahasiswa?"* | Memenuhi syarat *Quantitative* & *Comparative* (AQCD). |
| **Bias Optimisme Berlebih** (*"Semua UKM dan komunitas kita aktif"*) | *"Dari seluruh komunitas yang terdaftar, berapa komunitas yang benar-benar rutin berkegiatan minimal sebulan sekali dalam 1 tahun terakhir dan apa buktinya?"* | Memastikan *Provenance* dan mencegah *overestimation* kekuatan. |
| **Menghindari Penyebutan Kelemahan** (*"Layanan administrasi kita tidak ada masalah"*) | *"Pada tahap mana dalam alur PMB atau perkuliahan yang paling sering membuat calon mahasiswa bertanya ulang atau mengalami keterlambatan proses?"* | Menggali *Provider Gaps* 2–3 (Zeithaml et al., 2006) secara objektif. |
| **Mengabaikan Keterbatasan Eksekusi** (*"Kita bisa langsung buka kelas khusus di daerah"*) | *"Dengan jumlah dosen dan anggaran operasional saat ini, apakah pembukaan skema tersebut realistis dieksekusi dalam 6 bulan ke depan tanpa mengganggu jadwal reguler?"* | Menguji batas kelayakan (*feasibility*) untuk Fase 3. |

---

## 6. Mekanisme Konsolidasi Menjadi 6–8 Faktor IFE & *Single Source of Truth*

Setelah seluruh 3–4 pemangku kepentingan menyelesaikan pengisian 8 domain (menghasilkan 24–32 rekaman penilaian domain), sistem dan peneliti menjalankan protokol konsolidasi empat langkah untuk membentuk daftar akhir **6 hingga 8 Faktor Kunci Internal** (terdiri atas **3–4 Kekuatan / *Strengths*** dan **3–4 Kelemahan / *Weaknesses***).

### 6.1 Langkah Agregasi dan Deteksi Ketidaksepakatan

1. **Kalkulasi Skor Rata-Rata (*Mean*) dan Rentang Sebaran per Domain:**
   Untuk setiap domain $d \in \{1..8\}$, sistem menghitung nilai rata-rata skor dari $K$ evaluator ($K = 3$ atau $4$):
   $$\bar{R}_d = \frac{1}{K} \sum_{k=1}^{K} R_{d,k}$$
   Sekaligus menghitung selisih maksimum antar-evaluator:
   $$\Delta_d = \max(R_{d,k}) - \min(R_{d,k})$$

2. **Protokol Rekonsiliasi (*Disagreement Resolution*):**
   - Jika $\Delta_d \le 1$ (misal antar-aktor memberi skor `3` dan `4`, atau `1` dan `2`), maka polaritas disepakati dan nilai $\bar{R}_d$ diterima langsung.
   - Jika $\Delta_d \ge 2$ (terjadi silang polaritas, misal satu aktor menilai `2` Kelemahan Minor sementara aktor lain menilai `4` Kekuatan Utama), sistem menandai domain tersebut dengan status **`PERLU REKONSILIASI`**. Peneliti memfasilitasi klarifikasi singkat (15 menit) dengan memprioritaskan bukti dari pemilik bukti primer (**P**) sesuai matriks pada Sub-bab 2.2 hingga tercapai skor konsensus berbasis bukti.

### 6.2 Aturan Seleksi 6–8 Faktor Kunci IFE (Kriteria AQCD)

Dari 8 domain yang telah teragregasi, tidak semua butir dimasukkan mentah-mentah ke matriks strategi. Peneliti bersama perwakilan panel memilih **6 hingga 8 faktor paling strategis** yang paling relevan terhadap peta kebutuhan pasar daerah hasil Fase 2:
- **3–4 Faktor Kekuatan (`S1`–`S4`):** Dipilih dari domain dengan $\bar{R}_d \ge 2,51$ yang memiliki bukti terkuat dan berpotensi menjawab dimensi *worth it* daerah sasaran.
- **3–4 Faktor Kelemahan (`W1`–`W4`):** Dipilih dari domain dengan $\bar{R}_d \le 2,50$ serta butir kritis pada `INT-D8` yang berpotensi menjadi penghambat penetrasi pasar di Kota Batu/Blitar.
- **Formulasi Kalimat Faktor:** Setiap faktor dirumuskan dalam 1 kalimat ringkas memenuhi kriteria **AQCD** (contoh: *"Skema cicilan SPP bulanan fleksibel dengan rasio penerima beasiswa mencapai 22% mahasiswa aktif"* bukan sekadar *"Biaya kuliah murah"*).

### 6.3 Penetapan Bobot IFE ($W_i$) dan Penguncian *Baseline*

1. **Penetapan Bobot ($W_i$):** Setiap faktor internal $i \in \{1..n\}$ ($6 \le n \le 8$) diberi bobot $W_i \in [0,05; 0,30]$ yang mencerminkan tingkat kepentingan strategisnya terhadap keberhasilan penetrasi pasar, dengan syarat mutlak validasi sistem:
   $$\sum_{i=1}^{n} W_i = 1,00$$
2. **Skor Terbobot IFE (*Weighted Score*):**
   $$WS_i = W_i \times \bar{R}_i$$
   Total skor IFE ($\sum WS_i$) berkisar antara `1,00` hingga `4,00` dengan titik tengah `2,50` sebagai indikator posisi internal rata-rata (David et al., 2023).
3. **Pembekuan Basis Data (*Freeze Baseline*):**
   Setelah daftar 6–8 faktor IFE (bersama 6–8 faktor EFE dari Fase 2) dan 4–5 alternatif strategi tersegmentasi disetujui, sistem membuat *snapshot* terkunci (`is_frozen = true`) di PostgreSQL. **Mode Primary (QSPM)** dan **Mode Secondary (AI-Assisted)** hanya diizinkan membaca dari *snapshot* terkunci ini, memenuhi empat gerbang admisi Saup et al. (2026):
   - **Quality:** Seluruh 8 domain terisi lengkap, bebas kontradiksi angka bobot ($\sum W = 1,00$).
   - **Provenance:** Setiap faktor IFE tertaut ke `assessment_item_id` dan sumber bukti asli evaluator.
   - **Explainability:** Alasan skor dan selisih antar-aktor tercatat pada log rekonsiliasi.
   - **Accountability:** Terdapat catatan `approved_by` dan `frozen_at` dari pimpinan UBHINUS.

---

## 7. Spesifikasi Skema Basis Data & Kontrak Data Sistem (TALL Stack + Python Worker)

Untuk menjamin keselarasan penuh antara antarmuka input **Laravel 11/12 + Livewire v3**, basis data **PostgreSQL/Supabase**, dan mesin inferensi **Python FastAPI/CLI Worker**, berikut adalah rancangan Entity-Relationship Diagram (ERD) dan kontrak *payload* JSON untuk Modul Profil Kondisi Internal.

### 7.1 Diagram Relasi Entitas (ERD) Modul Profil Internal

```mermaid
erDiagram
    USERS ||--o{ INTERNAL_ASSESSMENTS : "mengisi (evaluator)"
    STRATEGIC_CYCLES ||--o{ INTERNAL_ASSESSMENTS : "memiliki siklus/daerah"
    INTERNAL_ASSESSMENTS ||--|{ INTERNAL_ASSESSMENT_ITEMS : "berisi 8 domain"
    INTERNAL_DOMAINS ||--o{ INTERNAL_ASSESSMENT_ITEMS : "definisi domain"
    STRATEGIC_CYCLES ||--o{ IFE_FACTORS : "konsolidasi 6-8 faktor"
    IFE_FACTORS }o--o{ INTERNAL_ASSESSMENT_ITEMS : "provenance rujukan"
    STRATEGIC_CYCLES ||--|| STRATEGIC_BASELINES : "snapshot terkunci (SSOT)"

    USERS {
        uuid id PK
        string name
        string role_code "ROLE-WR, ROLE-DEK, ROLE-KPD, ROLE-PMB"
        string email
    }
    STRATEGIC_CYCLES {
        uuid id PK
        string target_region "Kota Batu / Blitar"
        string status "draft, reconciling, frozen"
        timestamp frozen_at
        uuid approved_by FK
    }
    INTERNAL_DOMAINS {
        string code PK "INT-D1 .. INT-D8"
        string title
        int sort_order
    }
    INTERNAL_ASSESSMENTS {
        uuid id PK
        uuid cycle_id FK
        uuid user_id FK
        string entry_mode "self_entry, facilitated"
        timestamp submitted_at
    }
    INTERNAL_ASSESSMENT_ITEMS {
        uuid id PK
        uuid assessment_id FK
        string domain_code FK
        int rating "1..4"
        jsonb quantitative_metrics
        text narrative_analysis
        string provenance_type
        string provenance_ref
    }
    IFE_FACTORS {
        uuid id PK
        uuid cycle_id FK
        string factor_code "S1..S4, W1..W4"
        string polarity "Strength, Weakness"
        text aqcd_statement
        decimal mean_rating
        decimal weight "sum = 1.00"
        decimal weighted_score
        jsonb source_item_ids
    }
    STRATEGIC_BASELINES {
        uuid id PK
        uuid cycle_id FK
        jsonb efe_snapshot
        jsonb ife_snapshot
        jsonb locked_alternatives
        string sha256_hash
    }
```

### 7.2 Kontrak *Payload* JSON *Single Source of Truth* (Dibaca Mode *Primary* & *Secondary*)

Ketika `STRATEGIC_BASELINES` dibekukan, baik antarmuka QSPM Laravel maupun layanan Python Worker pada Mode *Secondary* membaca struktur JSON identik berikut untuk faktor internal:

```json
{
  "cycle_id": "2026-BATU-01",
  "target_region": "Kota Batu",
  "baseline_status": "frozen",
  "evaluator_count": 4,
  "ife_summary": {
    "total_factors": 8,
    "total_weight": 1.00,
    "total_weighted_score": 2.66
  },
  "ife_factors": [
    {
      "factor_code": "S1",
      "polarity": "Strength",
      "domain_code": "INT-D5",
      "aqcd_statement": "Tersedia skema cicilan SPP bulanan fleksibel dan kuota beasiswa/potongan biaya bagi 22% mahasiswa aktif.",
      "mean_rating": 3.75,
      "weight": 0.16,
      "weighted_score": 0.60,
      "provenance": [
        "SK Tarif & Beasiswa TA 2026/2027",
        "Data SIAKAD Keuangan Semester Ganjil"
      ],
      "evaluator_dispersion": 1
    },
    {
      "factor_code": "W1",
      "polarity": "Weakness",
      "domain_code": "INT-D8",
      "aqcd_statement": "Ketiadaan tim konten digital khusus dan keterbatasan anggaran promosi wilayah baru (pagu < Rp50 juta/tahun).",
      "mean_rating": 1.25,
      "weight": 0.14,
      "weighted_score": 0.175,
      "provenance": [
        "RKAT Unit PMB 2026",
        "Struktur Organisasi Aktual Pemasaran"
      ],
      "evaluator_dispersion": 1
    }
  ]
}
```

---

## 8. Contoh Simulasi Isian dan Konsolidasi IFE UBHINUS

Untuk memvalidasi kejelasan operasional instrumen sebelum implementasi kode dan turun lapangan, berikut disajikan simulasi konkret pengisian oleh 4 pemangku kepentingan UBHINUS serta hasil konsolidasinya menjadi Matriks IFE yang siap digunakan pada Fase 3 untuk daerah sasaran **Kota Batu** dan **Blitar**.

### 8.1 Simulasi Isian Lintas Aktor pada Domain Kritis (Sampel 3 Domain)

| Domain | Aktor | Rating (1–4) | Cuplikan Isian Analitis & Fakta Kuantitatif | Bukti (*Provenance*) | Status Agregasi |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **INT-D2** (Kurikulum & Akademik) | `ROLE-WR` | **3** | Akreditasi institusi Baik Sekali; 75% prodi sudah menerapkan kurikulum berbasis proyek dan membuka kelas sore untuk pekerja. | SK Akreditasi & Buku Pedoman Akademik | $\bar{R} = 3,25$, $\Delta = 1$ (Sepakat: Kekuatan) |
| **INT-D2** | `ROLE-DEK` | **3** | Kurikulum prodi teknik/IT dan manajemen telah memuat modul AI terapan dan magang 1 semester bersama 18 mitra DUDI aktif. | Dokumen Kurikulum OBE & Daftar MoU | |
| **INT-D2** | `ROLE-KPD` | **4** | Mahasiswa semester 6 ke atas wajib sertifikasi kompetensi pendamping ijazah; tingkat serapan magang lokal cukup tinggi. | Laporan SKPI Prodi | |
| **INT-D2** | `ROLE-PMB` | **3** | Opsi kelas fleksibel/karyawan menjadi nilai jual kuat bagi pendaftar dari luar kota yang ingin kerja sambil kuliah. | Data Minat Prospek PMB | |
| **INT-D4** (Teknologi & Sistem Digital) | `ROLE-WR` | **4** | LMS dan SIAKAD sudah terintegrasi daring penuh dan stabil digunakan selama 3 tahun terakhir. | Laporan Sistem Informasi Kampus | $\bar{R} = 2,50$, $\Delta = 2$ (**PERLU REKONSILIASI**) |
| **INT-D4** | `ROLE-DEK` | **3** | 85% dosen aktif mengunggah materi di LMS, meski fitur analitik keterlibatan mahasiswa belum dimanfaatkan optimal. | Log Statistik LMS | |
| **INT-D4** | `ROLE-KPD` | **3** | Pengisian KRS dan bimbingan tugas akhir daring berjalan lancar tanpa antrean fisik. | Observasi Operasional Prodi | |
| **INT-D4** | `ROLE-PMB` | **2** | Portal pendaftaran sudah online, tetapi sistem pelacakan prospek (CRM) belum terotomatisasi dan situs web PMB masih lambat di ponsel. | Analitik Situs Web & CRM Manual (Excel) | |
| **INT-D8** (Keterbatasan Sumber Daya) | `ROLE-WR` | **1** | Anggaran ekspansi promosi di luar kota induk dibatasi di bawah Rp50 juta/tahun karena prioritas pemeliharaan fasilitas kampus. | RKAT Tahunan Kampus | $\bar{R} = 1,25$, $\Delta = 1$ (Sepakat: Kelemahan Utama) |
| **INT-D8** | `ROLE-DEK` | **2** | Dosen tetap di beberapa prodi memiliki beban mengajar penuh sehingga sulit ditugaskan mendampingi *roadshow* SMA secara rutin. | Data BKD Fakultas | |
| **INT-D8** | `ROLE-KPD` | **1** | Belum ada staf khusus pengelola kemitraan industri di tiap prodi; seluruh komunikasi magang masih ditangani Kaprodi langsung. | Struktur Organisasi Prodi | |
| **INT-D8** | `ROLE-PMB` | **1** | Tim PMB hanya berjumlah 3 orang tanpa desainer/videografer khusus konten media sosial daerah. | Struktur Tim PMB Aktual | |

**Catatan Resolusi Konflik Simulasi pada `INT-D4`:**
Karena $\Delta = 2$ (`ROLE-WR` menilai `4` berfokus pada SIAKAD internal, sedangkan `ROLE-PMB` menilai `2` berfokus pada sistem admisi/CRM eksternal), peneliti memfasilitasi rekonsiliasi singkat. Hasilnya, kedua aspek dipisahkan secara adil ke dalam faktor berbeda: kesiapan LMS/SIAKAD diakui sebagai kekuatan pendukung operasional (`S4`), sementara lemahnya sistem CRM pelacakan prospek dan optimasi web seluler PMB ditetapkan sebagai kelemahan yang berdampak langsung pada penetrasi daerah (`W3`).

### 8.2 Simulasi Tabel Matriks IFE Terkonsolidasi (8 Faktor Kunci — *Single Source of Truth*)

Tabel berikut menjadi bagian dari *Shared Input Baseline* yang masuk ke kalkulator QSPM (Mode *Primary*) dan rubrik evaluasi AI (Mode *Secondary*):

| Kode | Polaritas | Domain Asal | Pernyataan Faktor Internal (Kriteria AQCD) | Bobot ($W_i$) | Rating ($\bar{R}_i$) | Skor Terbobot ($WS_i$) | Rujukan Bukti Utama |
| :---: | :---: | :---: | :--- | :---: | :---: | :---: | :--- |
| **S1** | Kekuatan | `INT-D5` | Skema cicilan SPP bulanan fleksibel dengan cakupan beasiswa/potongan biaya mencapai 22% dari total mahasiswa aktif. | 0,16 | 3,75 | 0,60 | SK Tarif & Data Keuangan |
| **S2** | Kekuatan | `INT-D2` | Akreditasi institusi Baik Sekali dengan ketersediaan kelas sore/*hybrid* serta program magang pada 18 mitra DUDI aktif. | 0,15 | 3,25 | 0,49 | SK BAN-PT & Daftar MoU |
| **S3** | Kekuatan | `INT-D1` | Rasio dosen-mahasiswa terjaga (1:22) dengan kedekatan pembimbingan personal dan 40% dosen berlatar praktisi industri. | 0,12 | 3,25 | 0,39 | Data PDDIKTI & BKD |
| **S4** | Kekuatan | `INT-D6` | Keberadaan 4 komunitas minat-bakat aktif (IT/AI, Kewirausahaan, Musik, dan Kepemimpinan) yang rutin mencetak prestasi regional. | 0,11 | 3,00 | 0,33 | Laporan Kegiatan Kemahasiswaan |
| **W1** | Kelemahan | `INT-D8` | Keterbatasan pagu anggaran promosi wilayah sasaran baru (< Rp50 juta/tahun) dan minimnya SDM khusus tim konten digital PMB (3 staf). | 0,15 | 1,25 | 0,19 | RKAT & Struktur Tim PMB |
| **W2** | Kelemahan | `INT-D3` | Jarak tempuh kampus dari Kota Batu (45–60 menit) dan Blitar (90–120 menit) belum didukung layanan informasi hunian terjangkau/transportasi komuter terintegrasi. | 0,12 | 1,75 | 0,21 | Peta Akses & Layanan Mahasiswa |
| **W3** | Kelemahan | `INT-D4` | Belum tersedianya sistem CRM pelacakan prospek pendaftar per daerah secara otomatis serta performa situs web PMB yang belum optimal di perangkat seluler. | 0,10 | 2,00 | 0,20 | Analitik Web & Log PMB |
| **W4** | Kelemahan | `INT-D7` | Kecepatan respons layanan pertanyaan PMB via kanal digital rata-rata masih > 6 jam kerja dan belum adanya integrasi data antara tim PMB dan prodi. | 0,09 | 1,75 | 0,16 | Log Layanan & SOP PMB |
| | | | **TOTAL MATRIKS IFE** | **1,00** | | **2,57** | **Siap ke Tahap Matching & QSPM** |

*(Interpretasi Simulasi: Nilai total IFE sebesar **2,57** menunjukkan posisi internal UBHINUS sedikit di atas rata-rata (`2,50`). Kekuatan finansial melalui cicilan/beasiswa (`S1`) dan fleksibilitas kurikulum/magang (`S2`) menjadi modal kuat untuk menjawab kepekaan biaya dan prospek kerja di daerah, namun ekspansi agresif ke Kota Batu dan Blitar dibatasi oleh kelemahan anggaran/tim konten digital (`W1`) serta hambatan aksesibilitas informasi komuter dan kecepatan layanan PMB (`W2`, `W4`)).*

---

## 9. Daftar Rujukan Literatur Inti yang Digunakan

1. Amado, M., Guzmán, A., & Juarez, F. (2023). Relationship between perceived value, student experience, and university reputation: Structural equation modeling. *Humanities and Social Sciences Communications*, 10, Article 780.
2. Chong, P.-Y., Kam, A. J.-Y., & Tham, S.-Y. (2024). Factors influencing international students' perceived value and satisfaction at private universities in Malaysia. *Tuning Journal for Higher Education*, 11(2), 255–334.
3. Clemons, R., & Jance, M. (2024). Defining quality in higher education and identifying opportunities for improvement. *SAGE Open*, July–September 2024, 1–11.
4. David, F. R., David, F. R., & David, M. E. (2023). *Strategic Management: A Competitive Advantage Approach, Concepts and Cases* (17th ed., Global ed.). Pearson Education Limited.
5. Daymond, J., Meisiek, S., & Knight, E. (2024). Into the customers' shoes: Multimodal practices for customer-centric strategizing. *Organization Studies*, 45(11), 1579–1609.
6. Iskandar, A. S., Wirawan, H., & Salam, R. (2024). Students' perceived value in higher education institutions: Investigating the role of antecedents and context. *Cogent Business & Management*, 11(1), 2313789.
7. Lestari, R. F., Ningsih, S. A., Pitriyani, P., Fauzi, R., Ariani, W., Mangunsong, C. J., & Saputra, A. H. (2026). Formulasi strategi pengembangan bisnis KedeLIFE menggunakan analisis SWOT, IFE-EFE, dan QSPM. *Economics, Business and Management Science Journal*, 6(2), 188–198.
8. Liu, C. C.-H., & Chen, C. S.-c. (2026). AI technical competence and algorithmic trust in strategic decision making: An organizational information processing theory approach. *Journal of Global Information Management*, 34(1), 1–42.
9. Maulana, A., Clara, C., & Novalia, N. (2025). Market orientation, competitive environment, and value creation in private higher education: Evidence from Palembang during COVID-19. *Binus Business Review*, 16(3), 291–302.
10. Miftahussa'adiah, Adi, W. C., & Hadi, A. (2025). Analisis SWOT untuk Penerimaan Mahasiswa Baru (PMB) PTKIN 2024. *Research and Development Journal of Education*, 11(2), 863–875.
11. Moussa, K., & Massoud, M. (2025). The influence of customer voice on educational service quality through the mediating effects of perceived trust, value, and customer relationship management. *Knowledge and Performance Management*, 9(2), 217–233.
12. Saup, T.-O., Asghar, J., Kanbach, D. K., & Kraus, S. (2026). From pilots to decision systems: Embedding generative AI into strategic decision-making through a socio-technical and governance lens. *Journal of Decision Systems*, 35(1), 2597835.
13. Setiyawan, R., Suryaningsih, I. B., & Afandi, M. F. (2025). A model of marketing strategies to increase new student admissions. *ABM: International Journal of Administration, Business and Management*, 7(2), 224–227.
14. Tarigan, U. P. P., Hasibuan, M., & Damanik, I. R. S. (2024). *Analisis Peningkatan Brand Awareness Teknik Industri Menggunakan SWOT dan Quantitative Strategic Planning Matrix (QSPM)*. UNPRI PRESS.
15. Zeithaml, V. A., Bitner, M. J., & Gremler, D. D. (2006). *Services Marketing: Integrating Customer Focus Across the Firm* (4th ed., International ed.). McGraw-Hill/Irwin.
