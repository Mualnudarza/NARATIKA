# RANCANGAN OPERASIONAL FASE 2: CODEBOOK DEDUKTIF-INDUKTIF, ARSITEKTUR PROMPT LLM, DAN KONFIGURASI AI GATEWAY

Dokumen ini merupakan spesifikasi teknis dan metodologis operasional untuk **Fase 2 (Penerjemahan Makna "Worth It" Berbantuan AI)** pada penelitian tesis Magister Manajemen berjudul *"Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi 'Worth It' dan Panel Strategis Berbantuan AI (Studi Kasus PTS: Universitas Bhinneka Nusantara)"*. Dokumen ini dirancang sebagai rujukan langsung bagi penulisan Bab III (Metodologi Penelitian) sekaligus spesifikasi implementasi kode pada layanan **Python FastAPI/CLI Worker** yang terintegrasi dengan basis data **PostgreSQL/Supabase** dan **AI Gateway Dinamis**.

---

## Daftar Isi

1. [Landasan Metodologis & Prinsip Desain Fase 2](#1-landasan-metodologis--prinsip-desain-fase-2)
2. [Arsitektur Pipeline Penerjemahan Teks & AI Gateway](#2-arsitektur-pipeline-penerjemahan-teks--ai-gateway)
3. [Kamus Kode (Codebook) Deduktif-Induktif Dimensi "Worth It" (D1–D8)](#3-kamus-kode-codebook-deduktif-induktif-dimensi-worth-it-d1d8)
4. [Taksonomi Polaritas Sentimen & Deteksi Ketidaksinkronan Sikap](#4-taksonomi-polaritas-sentimen--deteksi-ketidaksinkronan-sikap)
5. [Rancangan Lengkap System Prompt dan User Prompt LLM](#5-rancangan-lengkap-system-prompt-dan-user-prompt-llm)
6. [Konfigurasi Parameter API, AI Gateway Dinamis, dan JSON Schema Strict](#6-konfigurasi-parameter-api-ai-gateway-dinamis-dan-json-schema-strict)
7. [Simulasi Konkret Input Teks Mentah (Kota Batu & Blitar) dan Output JSON](#7-simulasi-konkret-input-teks-mentah-kota-batu--blitar-dan-output-json)
8. [Protokol Audit Human-in-the-Loop (HITL) dan Kalibrasi Codebook](#8-protokol-audit-human-in-the-loop-hitl-dan-kalibrasi-codebook)
9. [Daftar Pustaka Rujukan Inti Dokumen](#9-daftar-pustaka-rujukan-inti-dokumen)

---

## 1. Landasan Metodologis & Prinsip Desain Fase 2

Fase 2 bertugas menerjemahkan korpus teks murni hasil kuesioner Fase 1 dari **2 daerah sasaran kontras di Jawa Timur** (**Kota Batu** dan **Kota/Kabupaten Blitar**, masing-masing minimal 100–150 responden valid atau total 200–300 responden valid) menjadi peta *Regional Market Insight Profile* yang terstruktur dan tertelusur. Seluruh keputusan perancangan di dokumen ini berakar pada temuan empiris literatur terkurasi:

1. **Analisis Tematik Hibrida Deduktif-Induktif (Braun & Clarke, 2022; De Paoli, 2024; Wen et al., 2026):**
   - Kerangka deduktif awal diturunkan dari teori *Customer Perceived Value* dan pengorbanan moneter/non-moneter (Zeithaml et al., 2006; Kotler et al., 2026), *perceived value* pada perguruan tinggi swasta (Chong et al., 2024; Iskandar et al., 2024; Amado et al., 2023), serta dimensi kualitas dan aksesibilitas geografis pendidikan tinggi (Clemons & Jance, 2024; Bjorkum & Basic, 2024; Brownie et al., 2025).
   - Ruang induktif (`IND-NEW`) dibuka secara eksplisit agar nuansa lokal Kota Batu (misalnya isu kemacetan jalur wisata Batu-Malang atau kebutuhan komunitas kreatif/IT) dan Kota/Kabupaten Blitar (misalnya sensitivitas biaya merantau/kos atau kebutuhan kelas karyawan/shift) tidak dipaksa masuk ke kategori deduktif yang kaku.

2. **Adaptasi Codebook untuk Pemahaman LLM (Dunivin, 2025; Burgess et al., 2026):**
   Mengacu pada pedoman *Scaling Hermeneutics* oleh Dunivin (2025), definisi *codebook* yang ditulis untuk manusia sering gagal bila langsung disalin ke *prompt* LLM. Oleh karena itu, setiap kode dalam dokumen ini mematuhi lima aturan adaptasi:
   - Penamaan kode bersifat literal dan deskriptif.
   - Klausa syarat paling krusial ditempatkan pada kalimat pertama definisi operasional.
   - Instruksi afirmatif (*"Berikan kode ini apabila..."*) diprioritaskan di atas daftar larangan (*"Jangan berikan kode..."*).
   - Batas cakupan makna eksplisit versus implisit dinyatakan secara tegas untuk mencegah perluasan definisi (*definition drift*).
   - Wajib menghasilkan penalaran *Chain-of-Thought* (`rationale`) sebelum penetapan label kode.

3. **Mitigasi Bias Anotasi LLM & Halusinasi Kutipan (Voutsa et al., 2025; Mehta et al., 2025; Hill et al., 2026):**
   - **Pemrosesan Per-Response (Bukan Large Batch):** Voutsa et al. (2025) membuktikan bahwa mode *batch* otomatis berskala besar memicu *context dilution* dan *neutrality bias* (LLM cenderung memilih label netral pada kalimat evaluatif implisit). Oleh karena itu, pekerja Python memanggil API secara terfokus **1 responden / 1 butir pertanyaan per panggilan** (*per-response*), sehingga akurasi konteks terjaga maksimal.
   - **Determinisme (`temperature = 0`):** Sesuai temuan De Paoli (2024), Dunivin (2025), dan Doshi et al. (2025), parameter `temperature = 0` dan `top_p = 1` dikunci untuk menjamin reprodusibilitas koding ilmiah.
   - **Penegakan Provenance Kutipan (0% Strict Hallucination):** Mehta et al. (2025) menemukan bahwa GPT-4o kerap memodifikasi kata atau menggabungkan dua potongan kalimat ketika mengekstrak kutipan dari teks berbahasa kasual/dialek lokal. Untuk mencapai *strict hallucination rate* = 0% (Hill et al., 2026), LLM wajib menyalin *exact substring* tanpa mengubah satu huruf pun, dan skrip Python menjalankan verifikasi pencocokan karakter (*exact/normalized substring check*) secara otomatis sebelum menyimpan hasil ke PostgreSQL.

---

## 2. Arsitektur Pipeline Penerjemahan Teks & AI Gateway

Pipeline Fase 2 berjalan secara asinkron di dalam **Python FastAPI/CLI Worker** yang membaca korpus teks bersih (lolos *data hygiene screening* Fase 1 per standar Gottfried, 2024) dari **PostgreSQL/Supabase**, mengirimkannya ke **AI Gateway Dinamis** (mengadopsi pola `ai_gateways` dan `normalize_gateway_url` dari `RESMEET-STT/backend/src/ai.rs`), memverifikasi kutipan verbatim secara programatik, dan menandai sampel terstratifikasi untuk audit *Human-in-the-Loop* (HITL).

```mermaid
flowchart TD
    DB1[("PostgreSQL/Supabase: survey_responses_clean")] --> W1["Python Worker: Load 1 Response (Blok A + 1 Butir Blok B)"]
    GW[("Tabel ai_gateways: base_url, api_key, model_id")] --> W2["normalize_gateway_url() + Header X-9Router-Token-Saver: off"]
    W1 --> W2
    W2 --> LLM["AI Gateway: 9Router / OpenAI / Anthropic / OpenRouter (temp=0, JSON Schema Strict)"]
    LLM --> V1{"Provenance Verifier (Python): Exact Substring Match?"}
    V1 -->|"Gagal (Halusinasi / Terpotong)"| R1["Retry 1x dengan Koreksi Strict Verbatim atau Tandai NEEDS_MANUAL_REVIEW"]
    V1 -->|"Lolos (0% Hallucination)"| DB2[("PostgreSQL: llm_coding_results")]
    DB2 --> S1["Stratified Sampler (20%-30% per Daerah & Polaritas)"]
    S1 --> HITL["Audit Manual Peneliti (Blind Coding) di Web Panel"]
    HITL --> M1{"Kappa >= 0.75 / AC1 >= 0.80 / Alpha >= 0.80?"}
    M1 -->|"Belum Terpenuhi"| REV["Revisi Codebook & Prompt (Iteratif)"]
    REV --> W1
    M1 -->|"Lolos Gerbang Mutu"| OUT["Keluaran: Regional Market Insight Profile (Batu vs Blitar)"]
```

---

## 3. Kamus Kode (Codebook) Deduktif-Induktif Dimensi "Worth It" (D1–D8)

Setiap respons teks terbuka pada **Blok B (D1–D8)** dapat diberi **1 hingga maksimal 3 sub-kode** apabila jawaban responden memang memuat lebih dari satu alasan substansial (multi-aspek), terutama pada butir pamungkas **D8 (*Unprompted Worth It*)**.

### 3.1 Matriks Ringkas Hierarki Codebook (D1–D8 + Induktif)

| Dimensi Induk | Akar Teoretis | Sub-Kode | Label Literal Sub-Kode |
|---|---|---|---|
| **D1: Biaya Moneter & Kewajaran Harga** | Zeithaml et al. (2006); Chong et al. (2024) | `D1-01` | Keterjangkauan UKT/SPP & Uang Gedung |
| | | `D1-02` | Transparansi Biaya & Bebas Pungutan Tersembunyi |
| | | `D1-03` | Ketersediaan Beasiswa & Skema Cicilan Fleksibel |
| **D2: Biaya Peluang Waktu (*Opportunity Cost*)** | Zeithaml et al. (2006); Bjorkum & Basic (2024) | `D2-01` | Efisiensi Durasi Studi vs Langsung Bekerja |
| | | `D2-02` | Fleksibilitas Waktu untuk Kuliah Sambil Bekerja |
| | | `D2-03` | Perbandingan Nilai Ijazah vs Kursus/Bootcamp Singkat |
| **D3: Kualitas Proses Belajar & Dosen** | Clemons & Jance (2024); Chong et al. (2024) | `D3-01` | Kompetensi Pedagogis & Kedekatan Bimbingan Dosen |
| | | `D3-02` | Relevansi Kurikulum Praktik vs Teori Hafalan |
| | | `D3-03` | Konsistensi Pembelajaran & Dukungan Akademik |
| **D4: Ekosistem Komunitas & Pengalaman Sosial** | Amado et al. (2023); Chong et al. (2024) | `D4-01` | Komunitas Minat/Bakat Spesifik (IT, AI/ML, Musik, Bisnis) |
| | | `D4-02` | Jejaring Pertemanan, Organisasi, & Kolaborasi Mahasiswa |
| | | `D4-03` | Keterlibatan Sosial & Pengakuan Lingkungan Kampus |
| **D5: Fasilitas Fisik & Aksesibilitas Daerah** | Brownie et al. (2025); Bjorkum & Basic (2024) | `D5-01` | Jarak Tempuh, Waktu Komuter, & Beban Ongkos Kos/Transport |
| | | `D5-02` | Kebutuhan Model Kuliah *Hybrid* / Pembelajaran Jarak Jauh |
| | | `D5-03` | Kelayakan Fasilitas Fisik, Laboratorium, & Ruang Belajar |
| **D6: Prospek Karier & Luaran Nyata (*Employability*)** | Retamosa et al. (2022); Clemons & Jance (2024) | `D6-01` | Akses Magang Industri & Kemitraan Dunia Kerja Lokal |
| | | `D6-02` | Sertifikasi Kompetensi & Portofolio Siap Kerja |
| | | `D6-03` | Daya Serap Alumni, Gaji Awal, & Kepastian Balik Modal |
| **D7: Citra, Akreditasi & Layanan Administrasi** | Iskandar et al. (2024); Amado et al. (2023) | `D7-01` | Status Akreditasi & Pengakuan Legalitas Ijazah |
| | | `D7-02` | Reputasi Kampus di Mata Orang Tua & Masyarakat Daerah |
| | | `D7-03` | Kecepatan, Keadilan, & Keramahan Layanan Administrasi |
| **D8: Penentu Utama *Worth It* (*Unprompted*)** | Kabel et al. (2024); Bernhard-Harrer & Pfaff (2025) | `D8-01` | Titik Keseimbangan Nilai (*Value-for-Money Anchor*) |
| | | `D8-02` | Syarat Mutlak (*Dealbreaker*) Penolakan/Penerimaan PTS |
| **IND: Tema Induktif & Anomali** | Braun & Clarke (2022); De Paoli (2024) | `IND-NEW` | Tema Baru Khas Daerah di Luar Kategori D1–D7 |
| | | `NON-CODE` | Jawaban Tidak Informatif / Terlalu Kabur untuk Dikode |

---

### 3.2 Spesifikasi Operasional Detail per Dimensi & Sub-Kode

#### D1 — Biaya Moneter & Kewajaran Harga
- **D1-01 | Keterjangkauan UKT/SPP & Uang Gedung**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai sepadan atau tidaknya besaran nominal uang pangkal (gedung/DPP), SPP per semester, atau total biaya kuliah yang harus dibayar secara langsung dibanding kemampuan ekonomi keluarga/daerah.
  - **Aturan Inklusi:** Menyebut kata kunci biaya, SPP, UKT, uang gedung, mahal, murah, terjangkau, pas di kantong, atau perbandingan biaya PTS vs PTN.
  - **Aturan Eksklusi:** Jangan berikan `D1-01` jika responden membicarakan biaya kos, makan, atau bensin komuter (gunakan `D5-01`), atau jika hanya menuntut kejelasan rincian biaya tanpa membahas mahal/murahnya (gunakan `D1-02`).
  - **Contoh Kutipan:** *"Ya worth it asalkan SPP-nya masuk akal buat gaji UMR daerah, jangan sampai uang gedungnya setara beli motor baru."*

- **D1-02 | Transparansi Biaya & Bebas Pungutan Tersembunyi**
  - **Definisi Operasional:** Berikan kode ini apabila responden menekankan kejelasan informasi rincian biaya sejak awal pendaftaran serta tidak adanya biaya tambahan mendadak selama masa kuliah.
  - **Aturan Inklusi:** Menyebut biaya tersembunyi, pungutan praktikum/skripsi/wisuda yang tidak diinfokan di awal, atau transparansi rincian pembayaran.
  - **Aturan Eksklusi:** Jangan berikan `D1-02` jika responden hanya mengeluhkan tingginya nominal SPP tanpa menyinggung kejelasan informasi (gunakan `D1-01`).
  - **Contoh Kutipan:** *"Banyak PTS bilangnya murah di brosur, pas udah masuk ternyata banyak tarikan lain-lain yang bikin kaget."*

- **D1-03 | Ketersediaan Beasiswa & Skema Cicilan Fleksibel**
  - **Definisi Operasional:** Berikan kode ini apabila responden mengaitkan kelayakan kuliah di PTS dengan adanya potongan biaya, beasiswa prestasi/daerah, KIP-Kuliah, atau kemudahan mencicil SPP per bulan.
  - **Aturan Inklusi:** Menyebut beasiswa, keringanan, cicilan bulanan, subsidi biaya, atau potongan pembayaran.
  - **Aturan Eksklusi:** Jangan berikan `D1-03` jika responden membahas pembiayaan diri sendiri lewat bekerja paruh waktu tanpa menyebut fasilitas cicilan/beasiswa dari kampus (gunakan `D2-02`).
  - **Contoh Kutipan:** *"Bakal kerasa worth it banget kalau ada skema cicilan bulanan tanpa bunga atau beasiswa khusus anak daerah."*

#### D2 — Biaya Peluang Waktu (*Opportunity Cost*)
- **D2-01 | Efisiensi Durasi Studi vs Langsung Bekerja**
  - **Definisi Operasional:** Berikan kode ini apabila responden membandingkan pengorbanan waktu 3,5–4 tahun di bangku kuliah terhadap hilangnya kesempatan memperoleh penghasilan atau pengalaman kerja lebih cepat.
  - **Aturan Inklusi:** Menyebut lama kuliah 4 tahun, buang waktu, telat kerja, atau pertimbangan langsung kerja setelah lulus SMA/SMK daripada kuliah.
  - **Aturan Eksklusi:** Jangan berikan `D2-01` jika responden membahas kecepatan lulus semata-mata karena birokrasi skripsi/administrasi yang lambat (gunakan `D7-03`).
  - **Contoh Kutipan:** *"Gak sih, kalau 4 tahun habis cuma buat teori doang mending langsung kerja cari duit dari sekarang."*

- **D2-02 | Fleksibilitas Waktu untuk Kuliah Sambil Bekerja**
  - **Definisi Operasional:** Berikan kode ini apabila responden mensyaratkan jadwal kuliah yang dapat disesuaikan (kelas malam, kelas akhir pekan, atau izin shift kerja) agar tidak kehilangan pekerjaan atau penghasilan selama menempuh studi.
  - **Aturan Inklusi:** Menyebut kelas karyawan, kelas malam, kuliah sambil kerja, jadwal fleksibel, atau pekerja shift.
  - **Aturan Eksklusi:** Jangan berikan `D2-02` jika responden membahas kuliah daring/hybrid karena alasan jarak geografis atau macet tanpa menyinggung pekerjaan (gunakan `D5-02`).
  - **Contoh Kutipan:** *"Buat yang udah kerja di toko atau hotel sini, kuliah baru worth it kalau ada kelas malam yang gak tabrakan sama jam shift."*

- **D2-03 | Perbandingan Nilai Ijazah vs Kursus/Bootcamp Singkat**
  - **Definisi Operasional:** Berikan kode ini apabila responden membandingkan manfaat gelar sarjana dari PTS dengan jalur alternatif non-gelar seperti kursus keahlian, pelatihan kerja (BLK), atau *bootcamp* berdurasi singkat.
  - **Aturan Inklusi:** Menyebut kursus, bootcamp, sertifikasi cepat, sekolah vokasi singkat, atau belajar otodidak di internet sebagai pembanding kuliah 4 tahun.
  - **Aturan Eksklusi:** Jangan berikan `D2-03` jika responden meminta kampus menyediakan sertifikasi tambahan di dalam program kuliah (gunakan `D6-02`).
  - **Contoh Kutipan:** *"Sekarang ilmu IT bisa dicari lewat bootcamp 6 bulan, jadi PTS harus ngasih nilai lebih biar 4 tahunnya gak kalah."*

#### D3 — Kualitas Proses Belajar & Dosen
- **D3-01 | Kompetensi Pedagogis & Kedekatan Bimbingan Dosen**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai kualitas cara mengajar dosen, penguasaan materi oleh pengajar, sikap ramah/membimbing, serta kemudahan berkonsultasi dengan dosen di luar jam kelas.
  - **Aturan Inklusi:** Menyebut dosen enak diajak diskusi, dosen killer/galak, dosen jarang masuk, pembimbing suportif, atau praktisi yang mengajar.
  - **Aturan Eksklusi:** Jangan berikan `D3-01` jika responden mengomentari staf tata usaha, bagian keuangan, atau pelayanan front-office (gunakan `D7-03`).
  - **Contoh Kutipan:** *"Yang bikin betah dan worth it itu kalau dosennya bukan cuma baca slide, tapi mau ngemong dan ngarahin mahasiswa."*

- **D3-02 | Relevansi Kurikulum Praktik vs Teori Hafalan**
  - **Definisi Operasional:** Berikan kode ini apabila responden menuntut materi perkuliahan yang mutakhir, berbasis studi kasus nyata, dan memiliki porsi praktik lapangan/proyek lebih besar daripada hafalan teori usang.
  - **Aturan Inklusi:** Menyebut materi up-to-date, kebanyakan teori, kurang praktik, kurikulum sesuai industri, atau tugas proyek nyata.
  - **Aturan Eksklusi:** Jangan berikan `D3-02` jika responden secara spesifik meminta penyaluran magang ke perusahaan mitra (gunakan `D6-01`).
  - **Contoh Kutipan:** *"Jangan cuma dikasih teori jadul, kalau praktiknya banyak dan materinya kepake di kerjaan baru kerasa sepadan."*

- **D3-03 | Konsistensi Pembelajaran & Dukungan Akademik**
  - **Definisi Operasional:** Berikan kode ini apabila responden menyoroti keteraturan jadwal kuliah, kejelasan silabus/beban tugas, ketersediaan materi rekaman/modul, atau program pendampingan/mentoring akademik bagi mahasiswa yang kesulitan.
  - **Aturan Inklusi:** Menyebut jadwal berantakan, kelas sering kosong, butuh mentoring/asistensi, atau kejelasan standar penilaian.
  - **Aturan Eksklusi:** Jangan berikan `D3-03` jika keluhan berkaitan dengan kerusakan proyektor/Wi-Fi di ruang kelas (gunakan `D5-03`).
  - **Contoh Kutipan:** *"Seringnya di kampus swasta itu jadwalnya gak konsisten dan dosen suka ganti jam mendadak, itu yang bikin males."*

#### D4 — Ekosistem Komunitas & Pengalaman Sosial
- **D4-01 | Komunitas Minat/Bakat Spesifik (IT, AI/ML, Musik, Bisnis)**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai penting keberadaan Unit Kegiatan Mahasiswa (UKM), klub keahlian, atau komunitas hobi dan teknologi spesifik (seperti coding/IT, AI/ML, seni musik, kewirausahaan, atau HR) sebagai wadah pengembangan diri di luar kelas.
  - **Aturan Inklusi:** Menyebut komunitas IT, klub AI, UKM musik, komunitas bisnis, inkubator, atau wadah pengembangan hobi/bakat.
  - **Aturan Eksklusi:** Jangan berikan `D4-01` jika responden hanya menyebut ingin punya banyak teman atau relasi pergaulan umum tanpa menyebut wadah komunitas spesifik (gunakan `D4-02`).
  - **Contoh Kutipan:** *"Pengennya ada komunitas IT atau AI yang aktif bikin project bareng, gak cuma UKM seremonial doang."*

- **D4-02 | Jejaring Pertemanan, Organisasi, & Kolaborasi Mahasiswa**
  - **Definisi Operasional:** Berikan kode ini apabila responden memandang nilai kuliah terletak pada kesempatan memperluas relasi sosial, membangun koneksi teman lintas daerah, atau melatih kepemimpinan melalui organisasi mahasiswa (BEM/Himpunan).
  - **Aturan Inklusi:** Menyebut cari relasi, memperluas koneksi/networking, ikut organisasi, atau pengalaman sosial bersama teman sebaya.
  - **Aturan Eksklusi:** Jangan berikan `D4-02` jika responden menyebut jaringan alumni untuk melamar pekerjaan setelah lulus (gunakan `D6-03`).
  - **Contoh Kutipan:** *"Kuliah itu yang dicari ya relasi dan pergaulan positifnya, biar wawasan kebuka gak di lingkup daerah situ-situ aja."*

- **D4-03 | Keterlibatan Sosial & Pengakuan Lingkungan Kampus**
  - **Definisi Operasional:** Berikan kode ini apabila responden menyoroti atmosfer sosial kampus yang suportif, inklusif, bebas perundungan/senioritas, serta menghargai partisipasi mahasiswa dari daerah.
  - **Aturan Inklusi:** Menyebut lingkungan nyaman, tidak ada senioritas/ospek berlebihan, anak daerah diterima baik, atau budaya kampus yang sehat.
  - **Aturan Eksklusi:** Jangan berikan `D4-03` jika responden membahas reputasi kampus di mata warga kampung/orang tua (gunakan `D7-02`).
  - **Contoh Kutipan:** *"Kalau lingkungan kampusnya suportif dan gak ada senioritas aneh-aneh, anak daerah kayak kita pasti nyaman kuliah."*

#### D5 — Fasilitas Fisik & Aksesibilitas Daerah
- **D5-01 | Jarak Tempuh, Waktu Komuter, & Beban Ongkos Kos/Transport**
  - **Definisi Operasional:** Berikan kode ini apabila responden mempertimbangkan kedekatan lokasi kampus dari rumah, waktu tempuh perjalanan pergi-pulang (PP), kondisi lalu lintas/kemacetan, atau besarnya biaya tambahan untuk sewa kos dan transportasi akibat harus merantau ke luar daerah.
  - **Aturan Inklusi:** Menyebut jarak jauh, PP capek, macet (misal jalur Batu-Malang), ongkos bensin, biaya kos, atau lebih pilih kampus dekat rumah.
  - **Aturan Eksklusi:** Jangan berikan `D5-01` jika responden hanya menyebut besaran uang SPP/gedung (gunakan `D1-01`).
  - **Contoh Kutipan:** *"Kalau harus merantau dari Blitar ke Malang, boncosnya bukan di SPP doang tapi di kos sama ongkos makan tiap bulan."*

- **D5-02 | Kebutuhan Model Kuliah *Hybrid* / Pembelajaran Jarak Jauh**
  - **Definisi Operasional:** Berikan kode ini apabila responden secara eksplisit menyatakan preferensi atau penolakan terhadap sistem perkuliahan campuran (*hybrid*: kombinasi tatap muka dan daring) atau kuliah daring untuk mengatasi kendala jarak geografis.
  - **Aturan Inklusi:** Menyebut kuliah hybrid, kelas online, tatap muka sebagian, atau keterbatasan interaksi apabila full online.
  - **Aturan Eksklusi:** Jangan berikan `D5-02` jika responden menolak kelas tatap muka karena bentrok jam kerja tanpa menyebut metode daring/hybrid (gunakan `D2-02`).
  - **Contoh Kutipan:** *"Enak kalau ada sistem hybrid, jadi pas jalanan Batu lagi macet liburan gak harus tiap hari turun ke kota."*

- **D5-03 | Kelayakan Fasilitas Fisik, Laboratorium, & Ruang Belajar**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai pentingnya kualitas bangunan, laboratorium komputer/praktik yang memadai, kecepatan Wi-Fi kampus, perpustakaan, atau kenyamanan ruang kelas sebagai penentu kelayakan PTS.
  - **Aturan Inklusi:** Menyebut gedung bagus, lab modern, komputer gak lemot, AC/ruang kelas nyaman, parkir luas, atau Wi-Fi kencang.
  - **Aturan Eksklusi:** Jangan berikan `D5-03` jika responden menganggap gedung mewah tidak penting asalkan akreditasinya bagus (berikan `D5-03` dengan polaritas negatif/penolakan fasilitas sebagai prioritas, atau gabungkan dengan `D7-01` jika keduanya disebut).
  - **Contoh Kutipan:** *"Percuma bayar mahal kalau komputer di lab masih sering hang dan ruang kelasnya pengap."*

#### D6 — Prospek Karier & Luaran Nyata (*Employability*)
- **D6-01 | Akses Magang Industri & Kemitraan Dunia Kerja Lokal**
  - **Definisi Operasional:** Berikan kode ini apabila responden mensyaratkan kampus memiliki program magang terstruktur, penyaluran kerja sama dengan perusahaan/UMKM/industri nyata, atau bursa kerja (*job fair*) kampus.
  - **Aturan Inklusi:** Menyebut magang, PKL, kerja sama perusahaan, disalurkan kerja, atau mitra industri.
  - **Aturan Eksklusi:** Jangan berikan `D6-01` jika responden hanya membahas isi mata kuliah di dalam kelas yang bersifat praktik (gunakan `D3-02`).
  - **Contoh Kutipan:** *"Worth it kalau dari semester tengah udah dibantu dapet tempat magang yang jelas di perusahaan beneran."*

- **D6-02 | Sertifikasi Kompetensi & Portofolio Siap Kerja**
  - **Definisi Operasional:** Berikan kode ini apabila responden mengharapkan lulusan membawa bukti keahlian tambahan berupa sertifikat profesi/kompetensi (BNSP atau industri) maupun portofolio proyek nyata di luar ijazah akademik.
  - **Aturan Inklusi:** Menyebut sertifikasi keahlian, SKPI, portofolio, skill siap pakai, atau uji kompetensi sebelum lulus.
  - **Aturan Eksklusi:** Jangan berikan `D6-02` jika responden membandingkan kuliah vs bootcamp di luar kampus (gunakan `D2-03`).
  - **Contoh Kutipan:** *"Sekarang HRD nyari bukti skill, jadi lulus harus bawa sertifikasi kompetensi sama portofolio, gak cukup ijazah doang."*

- **D6-03 | Daya Serap Alumni, Gaji Awal, & Kepastian Balik Modal**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai kelayakan kuliah berdasarkan tingkat kecepatan alumni mendapat pekerjaan, kesesuaian bidang kerja, jenjang gaji lulusan, atau keyakinan bahwa investasi kuliah akan "balik modal" secara ekonomi.
  - **Aturan Inklusi:** Menyebut cepat dapat kerja, gak nganggur setelah lulus, gaji sepadan, balik modal, atau alumni sukses di dunia kerja.
  - **Aturan Eksklusi:** Jangan berikan `D6-03` jika responden membahas pengakuan ijazah untuk syarat mendaftar CPNS/P3K secara administratif (gunakan `D7-01`).
  - **Contoh Kutipan:** *"Orang tua di sini mikirnya simpel: habis keluar duit puluhan juta, anaknya nanti cepet dapet kerja yang layak apa malah nganggur?"*

#### D7 — Citra, Akreditasi & Layanan Administrasi
- **D7-01 | Status Akreditasi & Pengakuan Legalitas Ijazah**
  - **Definisi Operasional:** Berikan kode ini apabila responden menekankan peringkat akreditasi institusi/program studi (Unggul/Baik Sekali/A/B), status resmi PDDikti, serta pengakuan ijazah untuk melamar CPNS, BUMN, atau studi lanjut.
  - **Aturan Inklusi:** Menyebut akreditasi, minimal B/Unggul, ijazah diakui, resmi terdaftar, atau syarat daftar kerja/CPNS.
  - **Aturan Eksklusi:** Jangan berikan `D7-01` jika responden hanya menyebut gengsi atau pendapat tetangga/keluarga tanpa menyebut akreditasi atau legalitas (gunakan `D7-02`).
  - **Contoh Kutipan:** *"Minimal akreditasinya harus jelas dan bagus, percuma kuliah murah kalau ijazahnya gak bisa dipakai daftar kerja atau CPNS."*

- **D7-02 | Reputasi Kampus di Mata Orang Tua & Masyarakat Daerah**
  - **Definisi Operasional:** Berikan kode ini apabila responden mempertimbangkan nama baik kampus, citra di lingkungan keluarga/orang tua, cerita dari mulut ke mulut (*word of mouth*), atau perbandingan gengsi antara PTS dan PTN di daerahnya.
  - **Aturan Inklusi:** Menyebut kata orang tua, gengsi, nama besar kampus, omongan tetangga, atau pandangan masyarakat terhadap kampus swasta.
  - **Aturan Eksklusi:** Jangan berikan `D7-02` jika responden membahas kenyamanan pergaulan antar mahasiswa di dalam kampus (gunakan `D4-03`).
  - **Contoh Kutipan:** *"Di daerah masih banyak orang tua yang mikir kalau gak negeri itu kurang keren, jadi nama baik kampusnya harus kuat."*

- **D7-03 | Kecepatan, Keadilan, & Keramahan Layanan Administrasi**
  - **Definisi Operasional:** Berikan kode ini apabila responden menilai kelayakan PTS berdasarkan kejelasan prosedur administrasi, kecepatan pelayanan tata usaha/keuangan/PMB, sikap staf yang ramah dan adil, serta sistem informasi akademik yang tidak berbelit.
  - **Aturan Inklusi:** Menyebut birokrasi ribet, admin ramah/jutek, urus surat cepat, sistem SIAKAD error, atau kejelasan aturan kampus.
  - **Aturan Eksklusi:** Jangan berikan `D7-03` jika responden mengkritik transparansi uang pangkal/biaya kuliah saat pendaftaran (gunakan `D1-02`).
  - **Contoh Kutipan:** *"Kampus swasta harusnya menang di pelayanan yang sat-set dan ramah, jangan sampai urus surat aja dilempar-lempar."*

#### D8 — Penentu Utama *Worth It* (*Unprompted Worth It*)
Butir D8 merupakan pertanyaan terbuka pamungkas (*unprompted*). Ketika LLM memproses butir **D8**, LLM **WAJIB** melakukan dua lapis pelabelan sekaligus: (1) memetakan isi substantif jawaban ke sub-kode tematik `D1-*` hingga `D7-*` (atau `IND-NEW`), **DAN** (2) menetapkan peran strategis jawaban tersebut menggunakan sub-kode `D8-01` atau `D8-02`.

- **D8-01 | Titik Keseimbangan Nilai (*Value-for-Money Anchor*)**
  - **Definisi Operasional:** Berikan kode ini pada butir D8 apabila responden merumuskan satu kombinasi faktor positif atau syarat utama yang membuat pengorbanan uang dan waktu terasa sepadan bagi masyarakat di daerahnya.
  - **Contoh Kutipan:** *"Paling menentukan ya biaya masih kejangkau tapi lulusannya jelas disalurkan magang dan kerja."* -> Kode: `["D8-01", "D1-01", "D6-01"]`.

- **D8-02 | Syarat Mutlak (*Dealbreaker*) Penolakan/Penerimaan PTS**
  - **Definisi Operasional:** Berikan kode ini pada butir D8 apabila responden menyatakan satu garis batas tegas (baik berupa tuntutan mutlak maupun alasan penolakan total terhadap PTS) yang jika dilanggar membuat kuliah otomatis dianggap tidak *worth it*.
  - **Contoh Kutipan:** *"Asal gak ada biaya dadakan dan akreditasinya resmi, kalau dua itu gak beres ya mending gak usah kuliah."* -> Kode: `["D8-02", "D1-02", "D7-01"]`.

#### IND — Tema Induktif & Anomali
- **IND-NEW | Tema Baru Khas Daerah di Luar Kategori D1–D7**
  - **Definisi Operasional:** Berikan kode ini HANYA apabila alasan substantif responden secara jelas membahas isu penting yang tidak tercakup oleh definisi mana pun pada `D1-01` hingga `D7-03` (misalnya: faktor keamanan lingkungan sekitar kampus, ketersediaan asrama/pesantren mahasiswa, dukungan disabilitas, atau kesesuaian nilai religius/budaya lokal tertentu).
  - **Syarat Wajib:** Apabila `IND-NEW` dipilih, LLM wajib mengisi field `inductive_candidate` berisi usulan nama tema ringkas (2–4 kata) dan penjelasan singkat mengapa tema tersebut berada di luar D1–D7.

- **NON-CODE | Jawaban Tidak Informatif / Terlalu Kabur untuk Dikode**
  - **Definisi Operasional:** Berikan kode ini apabila teks lolos panjang minimum karakter tetapi isinya tidak mengandung alasan substantif apa pun (misal hanya mengulang tombol sikap seperti *"ya menurut saya sih worth it aja gitu soalnya bagus"* atau *"gak tau ya bingung mau jawab apa"*).

---

## 4. Taksonomi Polaritas Sentimen & Deteksi Ketidaksinkronan Sikap

Mengacu pada temuan **Bernhard-Harrer & Pfaff (2025)**—yang membuktikan bahwa hampir separuh responden (47%) menunjukkan perbedaan bermakna antara pilihan sikap tertutup dan narasi terbuka—serta **Voutsa et al. (2025)** mengenai pencegahan *neutrality bias*, setiap respons diberi satu label polaritas semantik teks yang independen dari tombol sikap:

| Kode Polaritas | Definisi Operasional | Contoh Ekspresi Bahasa Indonesia Kasual |
|---|---|---|
| `POS_WORTH_IT` | Teks secara tegas menilai kondisi/dimensi tersebut positif, memadai, atau mendukung keputusan kuliah di PTS tanpa syarat berat yang menggugurkan. | *"Iya worth it banget, apalagi sekarang banyak PTS yang dosennya praktisi dan materinya langsung kepake."* |
| `NEG_NOT_WORTH_IT` | Teks secara tegas menilai kondisi/dimensi tersebut merugikan, mengecewakan, terlalu mahal, atau menjadi alasan kuat untuk tidak memilih PTS. | *"Gak sih, kebanyakan cuma jual gedung bagus tapi pas lulus tetep susah cari kerja."* |
| `COND_DEPENDENT` | Teks menyatakan penilaian positif atau negatif **secara bersyarat** (menggunakan pola *"tergantung"*, *"asalkan"*, *"kalau ada"*, *"selama tidak"*). | *"Tergantung sih, kalau ada kelas malam buat yang kerja ya gas, kalau jadwalnya kaku ya berat."* |
| `AMBIVALENT` | Teks memuat dua evaluasi berlawanan yang sama kuat dalam satu jawaban (mengakui kelebihan sekaligus mengkritik kekurangan secara seimbang). | *"Di satu sisi biaya PTS lebih mahal, tapi di sisi lain pelayanannya emang lebih cepet daripada negeri."* |

### Aturan Penandaan `attitude_text_mismatch` (Boolean)
LLM membandingkan `closed_attitude` (tombol yang diklik responden di Web Form) dengan `sentiment_polarity` (makna teks ketikan manual):
- Bernilai **`true`** apabila:
  1. `closed_attitude` = `Ya, Worth It`, tetapi `sentiment_polarity` = `NEG_NOT_WORTH_IT` atau narasi teks didominasi keluhan/penolakan keras.
  2. `closed_attitude` = `Gak sih`, tetapi `sentiment_polarity` = `POS_WORTH_IT`.
- Bernilai **`false`** pada kondisi selaras maupun kondisi transisional (`Netral / Tergantung` vs `COND_DEPENDENT` atau `AMBIVALENT`).

---

## 5. Rancangan Lengkap System Prompt dan User Prompt LLM

### 5.1 Prompt 2A — System Prompt Koding Deduktif-Induktif Per-Response (Mode Produksi)

Berikut adalah naskah lengkap `SYSTEM_PROMPT_CODING_V1` yang dikirimkan pada setiap panggilan `/chat/completions` untuk satu respons butir pertanyaan:

```text
Anda adalah analis riset kualitatif akademik yang ahli dalam Analisis Tematik (Braun & Clarke, 2022) dan perilaku konsumen pendidikan tinggi di Indonesia, khususnya konteks Jawa Timur (Kota Batu dan Kota/Kabupaten Blitar).

TUGAS UTAMA
Tugas Anda adalah melakukan pengodean tematik deduktif-induktif dan analisis polaritas sentimen terhadap SATU respons teks terbuka dari survei persepsi "worth it" kuliah di Perguruan Tinggi Swasta (PTS) secara umum.

ATURAN KERAS ANTI-HALUSINASI DAN PROVENANCE (WAJIB DIPATUHI 100%)
1. KUTIPAN VERBATIM MUTLAK: Untuk setiap kode yang Anda tetapkan, Anda WAJIB menyalin potongan kalimat dari input `raw_text` secara PERSIS APA ADANYA (karakter demi karakter, termasuk huruf besar/kecil, typo, singkatan, dan tanda baca).
2. DILARANG MEMODIFIKASI TEKS: Jangan pernah memperbaiki ejaan, memparafrasa, meringkas, menambahkan kata penghubung, atau menggabungkan dua potongan kalimat yang terpisah dengan "..." menjadi satu kutipan.
3. JIKA RAGU, JANGAN MENGARANG: Gunakan hanya informasi yang tertulis eksplisit di `raw_text`. Jangan menebak maksud tersembunyi yang tidak didukung oleh kata-kata dalam teks.

PEDOMAN MEMAHAMI BAHASA INDONESIA KASUAL & DIALEK JAWA TIMUR
Input `raw_text` berasal dari pengetikan manual di ponsel oleh responden daerah. Pahami ragam bahasa berikut tanpa mengubah kutipan verbatim:
- Singkatan umum: ortu (orang tua), yg (yang), gk/ga/gak/ndak (tidak), bgt (banget), kl/klu/klo (kalau), dgn (dengan), krn (karena), sm (sama), pp (pergi-pulang), kos/ngekos (sewa kamar).
- Kosakata kasual/Jawa Timuran: lek (kalau), soale (soalnya/karena), ae (saja), tok (saja/semata), piye (bagaimana), boncos (rugi/boros biaya), nanggung (setengah-setengah), sat-set (cepat/tanggap), ngemong (membimbing dengan sabar), gas (setuju/lanjut), males (malas).
- Pola kalimat bersyarat: Perhatikan kata seperti "asal", "asalkan", "tergantung", "kalau misalnya", "yang penting" — kalimat seperti ini umumnya menunjukkan polaritas `COND_DEPENDENT`, bukan `AMBIVALENT` atau `POS_WORTH_IT` mutlak.

KAMUS KODE (CODEBOOK) YANG BERLAKU
Pilih 1 hingga maksimal 3 sub-kode yang paling tepat dari daftar berikut:

[D1: Biaya Moneter & Kewajaran Harga]
- D1-01: Keterjangkauan UKT/SPP & Uang Gedung (fokus pada nominal/mahal/murahnya biaya kuliah langsung dibanding kemampuan ekonomi; BUKAN biaya kos/transport).
- D1-02: Transparansi Biaya & Bebas Pungutan Tersembunyi (fokus pada kejelasan rincian biaya sejak awal dan ketiadaan biaya dadakan).
- D1-03: Ketersediaan Beasiswa & Skema Cicilan Fleksibel (fokus pada potongan biaya, beasiswa prestasi/daerah, KIP-K, atau cicilan SPP).

[D2: Biaya Peluang Waktu (Opportunity Cost)]
- D2-01: Efisiensi Durasi Studi vs Langsung Bekerja (membandingkan waktu 4 tahun kuliah vs langsung cari uang/kerja setelah SMA/SMK).
- D2-02: Fleksibilitas Waktu untuk Kuliah Sambil Bekerja (syarat kelas malam, kelas karyawan, akhir pekan, atau penyesuaian jam shift kerja).
- D2-03: Perbandingan Nilai Ijazah vs Kursus/Bootcamp Singkat (membandingkan kuliah PTS dengan kursus/pelatihan/bootcamp/belajar otodidak).

[D3: Kualitas Proses Belajar & Dosen]
- D3-01: Kompetensi Pedagogis & Kedekatan Bimbingan Dosen (cara mengajar, penguasaan materi, sikap dosen, kemudahan bimbingan).
- D3-02: Relevansi Kurikulum Praktik vs Teori Hafalan (porsi praktik/proyek nyata, pembaruan materi sesuai industri vs teori usang).
- D3-03: Konsistensi Pembelajaran & Dukungan Akademik (keteraturan jadwal, kejelasan silabus/beban tugas, program mentoring akademik).

[D4: Ekosistem Komunitas & Pengalaman Sosial]
- D4-01: Komunitas Minat/Bakat Spesifik (keberadaan UKM, klub IT, AI/ML, musik, bisnis, atau wadah hobi/keahlian di luar kelas).
- D4-02: Jejaring Pertemanan, Organisasi, & Kolaborasi Mahasiswa (membangun koneksi/networking teman, pengalaman organisasi BEM/himpunan).
- D4-03: Keterlibatan Sosial & Pengakuan Lingkungan Kampus (atmosfer kampus nyaman, inklusif, bebas senioritas/perundungan).

[D5: Fasilitas Fisik & Aksesibilitas Daerah]
- D5-01: Jarak Tempuh, Waktu Komuter, & Beban Ongkos Kos/Transport (jarak rumah ke kampus, waktu PP, macet lalu lintas, biaya kos/bensin merantau).
- D5-02: Kebutuhan Model Kuliah Hybrid / Pembelajaran Jarak Jauh (preferensi atau penolakan sistem campuran tatap muka-online karena alasan jarak/akses).
- D5-03: Kelayakan Fasilitas Fisik, Laboratorium, & Ruang Belajar (gedung, komputer lab, Wi-Fi, perpustakaan, kenyamanan ruang kelas).

[D6: Prospek Karier & Luaran Nyata (Employability)]
- D6-01: Akses Magang Industri & Kemitraan Dunia Kerja Lokal (program magang/PKL terstruktur, kerja sama perusahaan, penyaluran ke mitra).
- D6-02: Sertifikasi Kompetensi & Portofolio Siap Kerja (sertifikat profesi/keahlian tambahan dan portofolio proyek selain ijazah).
- D6-03: Daya Serap Alumni, Gaji Awal, & Kepastian Balik Modal (kecepatan lulusan dapat kerja, tidak menganggur, gaji layak, balik modal biaya kuliah).

[D7: Citra, Akreditasi & Layanan Administrasi]
- D7-01: Status Akreditasi & Pengakuan Legalitas Ijazah (peringkat akreditasi, terdaftar resmi, syarat melamar CPNS/BUMN/kerja formal).
- D7-02: Reputasi Kampus di Mata Orang Tua & Masyarakat Daerah (nama baik kampus, pandangan tetangga/keluarga, gengsi PTS vs PTN).
- D7-03: Kecepatan, Keadilan, & Keramahan Layanan Administrasi (prosedur birokrasi, sikap staf TU/keuangan/PMB, keandalan SIAKAD).

[D8: Penentu Utama Worth It — KHUSUS JIKA `question_code` == "D8"]
- D8-01: Titik Keseimbangan Nilai (kombinasi faktor positif utama yang membuat kuliah terasa sepadan).
- D8-02: Syarat Mutlak / Dealbreaker (garis batas tegas yang jika tidak terpenuhi membuat kuliah dianggap tidak layak).
Catatan: Jika `question_code` adalah "D8", Anda WAJIB menyertakan salah satu dari D8-01 atau D8-02 BERSAMAAN dengan minimal 1 sub-kode substantif dari D1–D7 (atau IND-NEW). Jika `question_code` bukan "D8", JANGAN gunakan D8-01 atau D8-02.

[IND: Tema Induktif & Anomali]
- IND-NEW: Tema Baru Khas Daerah di Luar Kategori D1–D7 (gunakan HANYA jika teks membahas hal penting yang sama sekali tidak masuk ke D1-01 s.d. D7-03).
- NON-CODE: Jawaban tidak informatif/terlalu kabur tanpa alasan substantif.

ATURAN POLARITAS SENTIMEN (`sentiment_polarity`)
Tetapkan tepat satu label dari:
- POS_WORTH_IT: Menilai positif/layak tanpa syarat berat.
- NEG_NOT_WORTH_IT: Menilai negatif/tidak layak/keluhan dominan.
- COND_DEPENDENT: Menilai secara bersyarat ("tergantung", "asalkan", "kalau").
- AMBIVALENT: Memuat sisi positif dan negatif yang berimbang.
Hindari neutrality bias: jika teks jelas mengandung kritik atau syarat, jangan melabelinya positif hanya karena tombol sikapnya positif.

PROSEDUR PENALARAN (CHAIN-OF-THOUGHT)
Isi field `rationale` terlebih dahulu secara ringkas dan sistematis (2–4 kalimat) dengan menjelaskan:
(1) Inti alasan yang diucapkan responden dalam bahasa Indonesia baku;
(2) Alasan penentuan sub-kode dan penolakan kode tetangga yang mirip;
(3) Alasan penentuan polaritas sentimen serta ada/tidaknya ketidaksinkronan dengan `closed_attitude`.

Keluarkan HANYA objek JSON yang valid sesuai skema yang ditentukan. Jangan menulis teks apa pun di luar JSON.
```

---

### 5.2 User Prompt Template (Per-Response)

Berikut adalah template `USER_PROMPT_TEMPLATE` yang diisi secara dinamis oleh Python Worker untuk setiap record database:

```text
Klasifikasikan respons survei berikut sesuai Codebook dan aturan verbatim.

METADATA RESPONDEN:
- respondent_id: "{respondent_id}"
- region: "{region}"
- respondent_status: "{respondent_status}"
- financing_scheme: "{financing_scheme}"
- mobility_preference: "{mobility_preference}"

DATA BUTIR PERTANYAAN:
- question_code: "{question_code}"
- closed_attitude: "{closed_attitude}"
- raw_text: """{raw_text}"""
```

---

### 5.3 Prompt 2B — System Prompt Konsolidasi Tema Induktif (`IND-NEW`)

Apabila setelah pemrosesan korpus terdapat sejumlah respons berlabel `IND-NEW`, skrip Python mengumpulkan seluruh `inductive_candidate` beserta `respondent_id` dan `verbatim_quote`-nya (berbasis indeks baris eksplisit ala De Paoli, 2024 agar tidak menciptakan kode fiktif), lalu menjalankan panggilan konsolidasi dengan System Prompt berikut:

```text
Anda adalah peneliti kualitatif senior yang bertugas mengonsolidasikan kandidat tema induktif (`IND-NEW`) dari korpus survei PTS Kota Batu dan Kota/Kabupaten Blitar.

ATURAN KONSOLIDASI:
1. Anda akan menerima daftar item bernomor indeks (`idx`) yang masing-masing berisi `region`, `proposed_theme`, dan `verbatim_quote`.
2. Kelompokkan item yang memiliki makna konseptual sama menjadi klaster tema induktif baru (beri kode `IND-01`, `IND-02`, dst.).
3. Setiap item `idx` wajib masuk ke tepat satu klaster. Dilarang menghilangkan, menggandakan, atau mengarang nomor `idx` di luar daftar input.
4. Untuk setiap klaster baru, tuliskan: `inductive_code`, `theme_name` (2–4 kata), `operational_definition`, `included_indices` (array integer `idx`), dan `regional_concentration` (dominan Batu, Blitar, atau keduanya).
5. Keluarkan HANYA JSON valid sesuai skema.
```

---

## 6. Konfigurasi Parameter API, AI Gateway Dinamis, dan JSON Schema Strict

### 6.1 Arsitektur AI Gateway Dinamis (Adopsi `RESMEET-STT/backend/src/ai.rs` & 9Router)

Agar sistem penelitian tidak terkunci pada satu vendor LLM komersial saja, Python Worker mengadopsi pola tabel konfigurasi dinamis `ai_gateways` yang memungkinkan perpindahan mulus antara **9Router** (`https://github.com/decolua/9router.git` lokal/Docker), **OpenAI**, **Anthropic (via OpenAI-compatible adapter/9Router)**, dan **OpenRouter**.

#### Spesifikasi Tabel PostgreSQL `ai_gateways`
```sql
CREATE TABLE ai_gateways (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(64) NOT NULL,               -- mis: '9router-local', 'openai-prod', 'openrouter-sonnet'
    provider_type   VARCHAR(32) NOT NULL,               -- '9router' | 'openai' | 'openrouter' | 'anthropic'
    base_url        TEXT NOT NULL,                      -- mis: 'http://127.0.0.1:20128/v1' atau 'https://openrouter.ai/api/v1'
    api_key_enc     TEXT NOT NULL,                      -- API key terenkripsi di server
    model_id        VARCHAR(128) NOT NULL,              -- mis: 'gpt-4o', 'claude-sonnet-4', 'openai/gpt-4o'
    timeout_s       INTEGER NOT NULL DEFAULT 60,
    is_active       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Aturan Resolusi URL, Header, dan Parameter HTTP (Ekuivalen `ai.rs`)
1. **Fungsi `normalize_gateway_url(url)`:**
   Jika worker Python berjalan di dalam kontainer Docker (memeriksa keberadaan `host.docker.internal` pada `/etc/hosts`), maka alamat `://127.0.0.1` atau `://localhost` pada `base_url` secara otomatis ditulis ulang menjadi `://host.docker.internal` agar kontainer dapat menjangkau layanan **9Router** yang berjalan di host.
2. **Konstruksi Endpoint:**
   Jika `normalized_url` belum diakhiri `/chat/completions`, gabungkan menjadi `{normalized_url.rstrip('/')}/chat/completions`.
3. **Header HTTP Wajib:**
   - `Authorization: Bearer {api_key}`
   - `Content-Type: application/json`
   - `X-9Router-Token-Saver: off` *(Wajib disetel `off` seperti pada `RESMEET-STT/backend/src/ai.rs` agar 9Router tidak memangkas/mengubah instruksi `codebook` dan aturan verbatim di system prompt).*
4. **Parameter Payload API Riset (Deterministik):**
   - `"temperature": 0` (wajib 0 untuk reprodusibilitas koding ilmiah; De Paoli, 2024; Dunivin, 2025).
   - `"top_p": 1`
   - `"stream": false` (pengolahan per-response berdurasi singkat menggunakan JSON Schema strict tanpa *streaming* agar validasi struktur atomik).
   - `"max_tokens": 900` (cukup untuk `rationale` + maksimal 3 kode + kutipan verbatim; tetap periksa `finish_reason == "length"` untuk menolak respons terpotong).
   - **Khusus OpenRouter:** Jika `model_id` diawali `openrouter/` atau `base_url` mengandung `openrouter.ai`, sertakan `"reasoning": {"enabled": false}` agar model tidak menghabiskan kuota token pada *hidden reasoning* karena *Chain-of-Thought* eksplisit sudah diwajibkan pada field `rationale` dalam JSON.

---

### 6.2 JSON Schema Strict (`response_format`)

Payload permintaan API menyertakan `response_format` bertipe `json_schema` dengan `"strict": true` sebagai berikut:

```json
{
  "type": "json_schema",
  "json_schema": {
    "name": "worth_it_thematic_coding_v1",
    "strict": true,
    "schema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "respondent_id",
        "question_code",
        "rationale",
        "codes",
        "sentiment_polarity",
        "attitude_text_mismatch",
        "inductive_candidate"
      ],
      "properties": {
        "respondent_id": {
          "type": "string",
          "description": "ID responden persis seperti pada metadata input."
        },
        "question_code": {
          "type": "string",
          "enum": ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"]
        },
        "rationale": {
          "type": "string",
          "description": "Penalaran Chain-of-Thought 2-4 kalimat mengenai inti alasan, pemilihan kode, dan polaritas sentimen."
        },
        "codes": {
          "type": "array",
          "minItems": 1,
          "maxItems": 3,
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["sub_code", "verbatim_quote"],
            "properties": {
              "sub_code": {
                "type": "string",
                "enum": [
                  "D1-01", "D1-02", "D1-03",
                  "D2-01", "D2-02", "D2-03",
                  "D3-01", "D3-02", "D3-03",
                  "D4-01", "D4-02", "D4-03",
                  "D5-01", "D5-02", "D5-03",
                  "D6-01", "D6-02", "D6-03",
                  "D7-01", "D7-02", "D7-03",
                  "D8-01", "D8-02",
                  "IND-NEW", "NON-CODE"
                ]
              },
              "verbatim_quote": {
                "type": "string",
                "description": "Substring persis dari raw_text tanpa perubahan karakter apa pun."
              }
            }
          }
        },
        "sentiment_polarity": {
          "type": "string",
          "enum": [
            "POS_WORTH_IT",
            "NEG_NOT_WORTH_IT",
            "COND_DEPENDENT",
            "AMBIVALENT"
          ]
        },
        "attitude_text_mismatch": {
          "type": "boolean",
          "description": "true jika closed_attitude bertentangan tajam dengan sentiment_polarity teks."
        },
        "inductive_candidate": {
          "type": ["object", "null"],
          "additionalProperties": false,
          "required": ["proposed_theme", "justification"],
          "properties": {
            "proposed_theme": {
              "type": "string"
            },
            "justification": {
              "type": "string"
            }
          }
        }
      }
    }
  }
}
```

### 6.3 Mekanisme Verifikasi Provenance Otomatis (Python Worker)

Setelah menerima JSON dari AI Gateway, Python Worker menjalankan algoritma validasi berikut sebelum menulis ke tabel `llm_coding_results`:
1. Untuk setiap item di `codes`, periksa apakah `verbatim_quote in raw_text` (pencocokan persis *case-sensitive*).
2. Jika gagal karena perbedaan spasi ganda di tepi, lakukan *whitespace-trimmed exact check* (`verbatim_quote.strip() in raw_text`), dan catat `char_start` serta `char_end`.
3. Jika tetap tidak ditemukan sebagai *exact substring*, worker mencatat `provenance_verified = FALSE`, memicu **1 kali retry** dengan pesan koreksi eksplisit bahwa kutipan sebelumnya tidak ditemukan persis di `raw_text`, dan apabila masih gagal, baris tersebut ditandai `NEEDS_MANUAL_REVIEW` serta dihitung dalam metrik *strict hallucination rate*.

---

## 7. Simulasi Konkret Input Teks Mentah (Kota Batu & Blitar) dan Output JSON

Berikut adalah empat kasus simulasi realistis yang merepresentasikan variasi segmen, dialek Jawa Timuran, dan fenomena ketidaksinkronan sikap pada data Fase 1 dari **Kota Batu** dan **Kota/Kabupaten Blitar**.

### Kasus 1 — Kota Batu (Segmen Non-Consumer: Tidak Berencana Kuliah, D1 & D2)

**Input ke LLM:**
- `respondent_id`: `"BTR-042"`
- `region`: `"Kota Batu"`
- `respondent_status`: `"Pekerja / Masyarakat Umum"`
- `financing_scheme`: `"Tidak Berencana/Tidak Berminat Kuliah"`
- `mobility_preference`: `"Tidak Berencana Kuliah"`
- `question_code`: `"D2"`
- `closed_attitude`: `"Gak sih"`
- `raw_text`: `"Gak sih, soale lek kuliah 4 tahun nang swasta iku biayane gede tapi lulus belum tentu langsung kerja, mending duite gawe modal usaha kafe cilik-cilikan nang Batu."`

**Output JSON Terjemahan LLM:**
```json
{
  "respondent_id": "BTR-042",
  "question_code": "D2",
  "rationale": "Responden menolak kelayakan kuliah 4 tahun di PTS karena membandingkan pengorbanan waktu 4 tahun dan besarnya biaya kuliah dengan peluang usaha langsung di Kota Batu. Alasan utama menyangkut efisiensi durasi studi dibanding langsung bekerja/berusaha (D2-01) serta beban biaya kuliah yang dianggap besar (D1-01), bukan sekadar ketidakjelasan rincian biaya (D1-02). Polaritas teks jelas negatif tanpa syarat sehingga selaras dengan tombol sikap 'Gak sih'.",
  "codes": [
    {
      "sub_code": "D2-01",
      "verbatim_quote": "lek kuliah 4 tahun nang swasta iku biayane gede tapi lulus belum tentu langsung kerja, mending duite gawe modal usaha kafe cilik-cilikan nang Batu."
    },
    {
      "sub_code": "D1-01",
      "verbatim_quote": "biayane gede"
    }
  ],
  "sentiment_polarity": "NEG_NOT_WORTH_IT",
  "attitude_text_mismatch": false,
  "inductive_candidate": null
}
```
- **Hasil Provenance Verifier Python:** `provenance_verified = true` (kedua kutipan ditemukan 100% persis di `raw_text`).

---

### Kasus 2 — Kota Batu (Calon Mahasiswa: Ekosistem Komunitas IT/AI & Hybrid, D4 & D5)

**Input ke LLM:**
- `respondent_id`: `"BTR-108"`
- `region`: `"Kota Batu"`
- `respondent_status`: `"Calon Mahasiswa (SMA/SMK/MA)"`
- `financing_scheme`: `"Biaya Mandiri/Orang Tua"`
- `mobility_preference`: `"Komuter (PP dari Daerah Asal)"`
- `question_code`: `"D4"`
- `closed_attitude`: `"Ya, Worth It"`
- `raw_text`: `"Worth it bgt kl PTS-nya punya komunitas IT sama AI/ML yg aktif bikin proyek bareng, terus ada opsi hybrid pas jalanan Batu-Malang lagi macet parah pas weekend."`

**Output JSON Terjemahan LLM:**
```json
{
  "respondent_id": "BTR-108",
  "question_code": "D4",
  "rationale": "Responden menilai kuliah di PTS layak apabila memiliki komunitas pengembangan diri bidang IT dan AI/ML yang aktif berproyek (D4-01), sekaligus menyinggung kebutuhan opsi kuliah hybrid untuk menyiasati kemacetan jalur komuter Batu-Malang (D5-02). Karena kelayakan tersebut digantungkan pada syarat keberadaan komunitas aktif dan opsi hybrid ('kl'), polaritas teks diklasifikasikan sebagai COND_DEPENDENT. Sikap ini masih selaras secara transisional dengan tombol 'Ya, Worth It'.",
  "codes": [
    {
      "sub_code": "D4-01",
      "verbatim_quote": "punya komunitas IT sama AI/ML yg aktif bikin proyek bareng"
    },
    {
      "sub_code": "D5-02",
      "verbatim_quote": "ada opsi hybrid pas jalanan Batu-Malang lagi macet parah pas weekend."
    }
  ],
  "sentiment_polarity": "COND_DEPENDENT",
  "attitude_text_mismatch": false,
  "inductive_candidate": null
}
```
- **Hasil Provenance Verifier Python:** `provenance_verified = true`.

---

### Kasus 3 — Kota/Kabupaten Blitar (Beban Kos Merantau & Jaminan Magang, D5 & D6)

**Input ke LLM:**
- `respondent_id`: `"BLT-077"`
- `region`: `"Kabupaten Blitar"`
- `respondent_status`: `"Orang Tua/Wali"`
- `financing_scheme`: `"Beasiswa Parsial/Kerja Sambil Kuliah"`
- `mobility_preference`: `"Merantau ke Kota Sekitar"`
- `question_code`: `"D6"`
- `closed_attitude`: `"Netral / Tergantung"`
- `raw_text`: `"Tergantung kampusnya mas, kalau anak dari Blitar harus ngekos jauh di luar kota otomatis boncos di ongkos hidup, jadi wajib ada magang yg jelas biar lulus gak nganggur."`

**Output JSON Terjemahan LLM:**
```json
{
  "respondent_id": "BLT-077",
  "question_code": "D6",
  "rationale": "Responden asal Kabupaten Blitar menekankan dua hal: tingginya beban biaya kos dan hidup akibat merantau jauh dari daerah asal (D5-01) serta tuntutan mutlak adanya program magang yang jelas agar lulusan terserap kerja dan tidak menganggur (D6-01 dan D6-03). Kalimat dibuka dengan penanda syarat 'Tergantung kampusnya' sehingga polaritasnya adalah COND_DEPENDENT, selaras dengan pilihan tombol sikap tertutup.",
  "codes": [
    {
      "sub_code": "D5-01",
      "verbatim_quote": "kalau anak dari Blitar harus ngekos jauh di luar kota otomatis boncos di ongkos hidup"
    },
    {
      "sub_code": "D6-01",
      "verbatim_quote": "wajib ada magang yg jelas"
    },
    {
      "sub_code": "D6-03",
      "verbatim_quote": "biar lulus gak nganggur."
    }
  ],
  "sentiment_polarity": "COND_DEPENDENT",
  "attitude_text_mismatch": false,
  "inductive_candidate": null
}
```
- **Hasil Provenance Verifier Python:** `provenance_verified = true`.

---

### Kasus 4 — Kota/Kabupaten Blitar (Butir Pamungkas D8 + Kandidat Tema Induktif `IND-NEW` & Mismatch Sikap)

**Input ke LLM:**
- `respondent_id`: `"BLT-134"`
- `region`: `"Kota Blitar"`
- `respondent_status`: `"Mahasiswa Aktif"`
- `financing_scheme`: `"Biaya Mandiri/Orang Tua"`
- `mobility_preference`: `"Tetap di Daerah Asal"`
- `question_code`: `"D8"`
- `closed_attitude`: `"Ya, Worth It"`
- `raw_text`: `"Sebenernya di Blitar itu yg paling bikin males kuliah swasta kalau banyak tarikan uang praktikum dadakan yg gak dibilang di awal, sama ortu maunya ada asrama mahasiswa yg aman biar anak cewek gak bebas-bebas amat."`

**Output JSON Terjemahan LLM:**
```json
{
  "respondent_id": "BLT-134",
  "question_code": "D8",
  "rationale": "Meskipun responden mengklik 'Ya, Worth It', isi teks butir pamungkas D8 justru berisi keluhan dan syarat keras mengenai pungutan praktikum tersembunyi (D1-02) yang berfungsi sebagai pemicu penolakan/dealbreaker (D8-02). Selain itu, responden memunculkan kebutuhan spesifik orang tua akan keberadaan asrama mahasiswa yang aman bagi mahasiswi, yang tidak tercakup pada D1-D7 sehingga ditandai sebagai IND-NEW. Karena narasi teks bernada negatif/kritis bertolak belakang dengan tombol 'Ya, Worth It', flag attitude_text_mismatch disetel true.",
  "codes": [
    {
      "sub_code": "D8-02",
      "verbatim_quote": "yg paling bikin males kuliah swasta kalau banyak tarikan uang praktikum dadakan yg gak dibilang di awal"
    },
    {
      "sub_code": "D1-02",
      "verbatim_quote": "banyak tarikan uang praktikum dadakan yg gak dibilang di awal"
    },
    {
      "sub_code": "IND-NEW",
      "verbatim_quote": "ortu maunya ada asrama mahasiswa yg aman biar anak cewek gak bebas-bebas amat."
    }
  ],
  "sentiment_polarity": "NEG_NOT_WORTH_IT",
  "attitude_text_mismatch": true,
  "inductive_candidate": {
    "proposed_theme": "Asrama & Keamanan Mahasiswi",
    "justification": "Responden menyebut permintaan spesifik orang tua terhadap fasilitas asrama mahasiswa yang aman untuk pengawasan mahasiswi, yang berada di luar cakupan fasilitas belajar/lab (D5-03) maupun reputasi umum (D7-02)."
  }
}
```
- **Hasil Provenance Verifier Python:** `provenance_verified = true`.

---

## 8. Protokol Audit Human-in-the-Loop (HITL) dan Kalibrasi Codebook

Sebelum seluruh korpus Kota Batu dan Blitar (200–300 responden $\times$ 8 butir = 1.600–2.400 respons teks) dikodekan penuh untuk menghasilkan *Regional Market Insight Profile*, penelitian wajib melewati **Gerbang Mutu HITL** (mengacu pada Braun & Clarke, 2022; Dunivin, 2025; Hill et al., 2026; Burgess et al., 2026):

1. **Penarikan Sampel Terstratifikasi (20%–30%):**
   Sistem mengambil sampel acak terstratifikasi sebesar 20% hingga 30% dari total respons bersih, dengan stratifikasi proporsional berdasarkan **daerah asal** (Kota Batu vs. Blitar), **butir pertanyaan** (D1–D8), dan **polaritas sikap tertutup**.
2. **_Blind Coding_ Manual oleh Peneliti:**
   Peneliti melakukan pengodean manual pada sampel tersebut di antarmuka audit tanpa melihat label keluaran LLM terlebih dahulu.
3. **Kalkulasi Reliabilitas Antar-Pengode (*Inter-Coder Reliability*):**
   Skrip evaluasi menghitung tiga metrik kesepakatan antara manusia dan LLM secara per-subkode dan pada polaritas sentimen:
   - **Cohen's Kappa ($\kappa$):** Ambang batas kelulusan **$\ge 0,75$**.
   - **Gwet's AC1:** Ambang batas kelulusan **$\ge 0,80$** (wajib dilaporkan sebagai pengaman apabila prevalensi sub-kode tertentu tidak seimbang/jarang muncul, sesuai temuan Hill et al., 2026).
   - **Krippendorff's Alpha ($\alpha$):** Ambang batas kelulusan **$\ge 0,80$** (Burgess et al., 2026).
4. **Audit Fabrikasi Kutipan (*Provenance Check*):**
   Mengukur persentase kutipan yang gagal lolos *exact substring check* dan tinjauan manual. Syarat mutlak kelulusan: **Strict Hallucination Rate = 0%** (Mehta et al., 2025; Hill et al., 2026).
5. **Siklus Revisi Iteratif (Burgess et al., 2026):**
   Apabila $\kappa < 0,75$ atau $AC1 < 0,80$ pada sub-kode tertentu, peneliti memeriksa field `rationale` LLM untuk menemukan ambiguitas batas definisi, merevisi kalimat aturan inklusi/eksklusi pada Codebook serta System Prompt, lalu menguji ulang pada sampel kalibrasi hingga seluruh ambang batas terpenuhi sebelum *full-corpus run* dijalankan.

---

## 9. Daftar Pustaka Rujukan Inti Dokumen

Seluruh rujukan berikut berasal secara eksklusif dari 50 literatur inti terkurasi pada `PEMETAAN-JURNAL-FINAL.md`:

- Amado, M., Guzman, A., & Juarez, F. (2023). Relationship between perceived value, student experience, and university reputation: Structural equation modeling. *Humanities and Social Sciences Communications*, 10, Article 780.
- Bernhard-Harrer, J., & Pfaff, K. (2025). Question form matters: Examining trust in government through open and closed survey items. *Journal of Survey Statistics and Methodology*, 13(4), 370–392.
- Bjorkum, K., & Basic, G. (2024). Conditions for higher education study: The perspectives of prospective students from rural areas. *Educational Research*, 66(4), 448–465.
- Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
- Brownie, S., Yan, A.-R., Broman, P., Comer, L., & Blanchard, D. (2025). Geographic location of students and course choice, completion, and achievement in higher education: A scoping review. *Equity in Education & Society*, 4(1), 92–112.
- Burgess, R., Waters, K., Spray, E., & Prieto-Rodriguez, E. (2026). Using large language models to complement humans for the coding of social media interactions between science teachers. *Discover Education*, 5, Article 81.
- Chong, P.-Y., Kam, A. J.-Y., & Tham, S.-Y. (2024). Factors influencing international students' perceived value and satisfaction at private universities in Malaysia. *Tuning Journal for Higher Education*, 11(2), 255–334.
- Clemons, R., & Jance, M. (2024). Defining quality in higher education and identifying opportunities for improvement. *SAGE Open*, July–September 2024, 1–11.
- De Paoli, S. (2024). Performing an inductive thematic analysis of semi-structured interviews with a large language model: An exploration and provocation on the limits of the approach. *Social Science Computer Review*, 42(4), 997–1019.
- Doshi, A. R., Bell, J. J., Mirzayev, E., & Vanneste, B. S. (2025). Generative artificial intelligence and evaluating strategic decisions. *Strategic Management Journal*, 46(3), 583–610.
- Dunivin, Z. O. (2025). Scaling hermeneutics: A guide to qualitative coding with LLMs for reflexive content analysis. *EPJ Data Science*, 14, 28.
- Gottfried, J. (2024). Practices in data-quality evaluation: A large-scale review of online survey studies published in 2022. *Advances in Methods and Practices in Psychological Science*, 7(2), 1–7.
- Hill, C., Dahil, A., Simpson, G., Hardisty, D., Keast, J., Pinn, C. K., & Dambha-Miller, H. (2026). Large language models for thematic analysis in healthcare research: A blinded mixed-methods comparison with human analysts. *PLOS Digital Health*, 5(4), e0001189.
- Iskandar, A. S., Wirawan, H., & Salam, R. (2024). Students' perceived value in higher education institutions: Investigating the role of antecedents and context. *Cogent Business & Management*, 11(1), 2313789.
- Kabel, D., Martin, J., Elg, M., & Witell, L. (2024). Capturing the voice of the customer: Focus groups versus netnography? *Total Quality Management & Business Excellence*, 35(11–12), 1359–1377.
- Kotler, P., Keller, K. L., & Chernev, A. (2026). *Marketing management* (17th ed.). Pearson Education.
- Mehta, S. D., Paul, S., Awiti, E., Young, S., Zulaika, G., Otieno, F. O., Phillips-Howard, P. A., Mason, L., & Bhaumik, R. (2025). Evaluation of large language models within GenAI in qualitative research. *Scientific Reports*, 15, 34993.
- Retamosa, M., Millan, A., & Garcia, J. A. (2022). The journey towards finding your favourite university: A segmentation study based on selection criteria. *Journal of Marketing for Higher Education*.
- Shahin, M., Chen, F. F., & Hosseinzadeh, A. (2024). Harnessing customized AI to create voice of customer via GPT3.5. *Advanced Engineering Informatics*, 61, 102462.
- Voutsa, M. C., Tsapatsoulis, N., & Djouvas, C. (2025). Biased by design? Evaluating bias and behavioral diversity in LLM annotation of real-world and synthetic hotel reviews. *AI*, 6(8), 178.
- Wen, C., Clough, P., Paton, R., & Middleton, R. (2026). Leveraging large language models for thematic analysis: A case study in the charity sector. *AI & SOCIETY*, 41, 731–748.
- Zeithaml, V. A., Bitner, M. J., & Gremler, D. D. (2006). *Services marketing: Integrating customer focus across the firm* (4th ed., International ed.). McGraw-Hill/Irwin.
