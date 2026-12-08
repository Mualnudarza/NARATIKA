# DESAIN INSTRUMEN KUESIONER PASAR (FASE 1)

## Dokumen Rancangan Operasional dan Implementasi Sistem Survei Persepsi "Worth It"

| Parameter Dokumen | Keterangan |
|---|---|
| **Judul Tesis** | Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara) |
| **Cakupan Dokumen** | Rancangan Operasional Fase 1: Instrumen Kuesioner, UX Mobile-First, Data Hygiene, Simulasi Data, dan Spesifikasi Implementasi TALL Stack |
| **Wilayah Uji Percontohan** | Kota Batu dan Kota/Kabupaten Blitar, Jawa Timur |
| **Target Sampel Valid** | Minimal 100–150 responden valid per daerah (Total 200–300 responden valid) |
| **Konteks Instrumen** | Kuliah di Perguruan Tinggi Swasta (PTS) secara umum (bebas bias merek; tanpa menyebut nama UBHINUS) |
| **Arsitektur Teknis** | Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js (TALL Stack) dan PostgreSQL/Supabase |
| **Horizon Pelaksanaan** | Fase 1 disiapkan pada Bulan 1 dan dieksekusi penuh pada Bulan 2 (dari total horizon 6 Bulan) |

---

## 1. Landasan Metodologis dan Posisi Instrumen dalam Arsitektur 3 Fase

Instrumen kuesioner pasar pada Fase 1 merupakan pintu masuk empiris (*empirical intake*) dari keseluruhan model 3 fase. Berbeda dari survei kepuasan atau minat masuk perguruan tinggi konvensional yang bertumpu pada skala Likert tertutup, instrumen ini dirancang untuk menjaring **suara murni pasar daerah (*Voice of Customer*)** mengenai makna kesepadanan nilai (*worth it*) berkuliah di Perguruan Tinggi Swasta (PTS).

Desain instrumen ini berpijak pada lima landasan teoretis dan metodologis dari korpus literatur inti penelitian:

1. **Multidimensionalitas *Customer Perceived Value* (Zeithaml et al., 2006; Chong et al., 2024; Iskandar et al., 2024; Amado et al., 2023):** Konsumen jasa pendidikan tinggi menilai kesepadanan nilai (*worth it*) bukan semata dari murahnya uang kuliah, melainkan dari rasio antara seluruh manfaat yang diterima (kualitas akademik, pengalaman sosial, reputasi, prospek kerja) terhadap seluruh pengorbanan moneter dan non-moneter (biaya hidup, waktu tempuh, kelelahan komuter, biaya peluang waktu kerja, serta risiko psikologis).
2. **Segmentasi Geografis, Psikografis, dan Perilaku (Kotler et al., 2026; Björkum & Basic, 2024; Brownie et al., 2025; Retamosa et al., 2022; Hutagalung et al., 2025):** Preferensi dan batasan kelayakan studi sangat dipengaruhi oleh konteks lokal daerah—seperti keterikatan keluarga, biaya relokasi, ketersediaan transportasi komuter, dan struktur ekonomi setempat. Oleh karena itu, pemilihan dua wilayah kontras di Jawa Timur (**Kota Batu** dan **Kota/Kabupaten Blitar**) bertujuan menguji sensitivitas instrumen dalam menangkap perbedaan definisi *worth it* lintas wilayah.
3. **Keunggulan Format Hibrida Sikap Terkunci + Alasan Terbuka (Bernhard-Harrer & Pfaff, 2025; Clemons & Jance, 2024):** Skala tertutup sering menutupi fragmentasi sikap dan kritik tersembunyi responden. Sebaliknya, pertanyaan terbuka tanpa jangkar sikap rentan menghasilkan ambiguitas polaritas saat dianalisis oleh *Large Language Model* (LLM) di Fase 2. Penguncian sikap awal (`[Ya, Worth It / Gak sih / Netral / Tergantung]`) yang diikuti kolom alasan ketik manual memaksa responden merefleksikan alasan konkret di balik sikapnya sekaligus menjaga kejelasan polaritas data.
4. **Kualitas Semantik dan Bahasa Konsumen 4C (Kabel et al., 2024; Paleardi & Novello, 2025):** Agar korpus teks siap diterjemahkan secara tematik di Fase 2, jawaban terbuka harus memenuhi kriteria 4C (*Clear, Contextual, Customer language, Concise*). Penerapan batas minimal 20 karakter (anjuran 1–3 kalimat) menjaga kekayaan semantik tanpa memicu kelelahan responden (*survey fatigue*).
5. **Prinsip *Tailored Design Method* dan *Data Hygiene* (Dillman et al., 2014; Gottfried, 2024):** Pengisian daring mandiri rentan terhadap *speeding*, pengisian acak (*careless responses*), dan *dropout*. Instrumen menggunakan antarmuka *mobile-first* satu pertanyaan per layar, *progress bar*, narasi pembuka berbasis *Social Exchange Theory*, satu butir *attention check*, serta penyaringan kebersihan data otomatis dan manual.

### 1.1 Aturan Mutlak Netralitas Merek (Bebas Bias)

Seluruh layar kuesioner—mulai dari *Welcome Screen*, Blok A, Blok B, hingga *Thank-You Screen*—**dilarang keras menyebut nama Universitas Bhinneka Nusantara (UBHINUS)** ataupun merujuk pada kampus tertentu. Pertanyaan selalu dibingkai pada **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"**. Aturan ini mencegah bias kesopanan (*courtesy bias*), efek halo merek, atau penolakan apriori terhadap satu institusi tertentu, sehingga standar *worth it* yang terekam murni merepresentasikan ekspektasi pasar di Kota Batu dan Blitar.

---

## 2. Arsitektur Alur Kuesioner dan Skema Basis Data (Mermaid)

### 2.1 Diagram Alur Layar (*Mobile-First Survey Flow*)

Instrumen disajikan secara linear satu pertanyaan per layar (*single-question-per-screen*) untuk meminimalkan beban kognitif pada layar ponsel pintar. Responden yang memilih opsi **"Tidak Berencana / Tidak Berminat Kuliah"** pada Blok A tidak dikeluarkan dari survei (*non-termination rule*), melainkan tetap diarahkan mengisi Blok B D1–D8 untuk menggali akar hambatan mengapa kuliah di PTS dinilai tidak *worth it*. Responden hanya dieliminasi pada tahap *Data Hygiene* pasca-pengisian apabila berasal dari luar wilayah sasaran, gagal *attention check*, mengisi terlalu cepat, atau menulis teks tidak bermakna.

```mermaid
flowchart TD
    S0["Layar 0: Welcome Screen & Persetujuan<br/>(Terkunci pada 1 Daerah Setup Kampanye: Kota N)"] --> A1["Layar 1 (A1): Domisili Biner<br/>(Kota N vs. Luar Kota N)"]
    A1 --> A2["Layar 2 (A2): Status/Peran Responden"]
    A2 --> A3["Layar 3 (A3): Rencana/Riwayat Skema Pembiayaan"]
    A3 -->|"Termasuk opsi Tidak Berminat Kuliah"| A4["Layar 4 (A4): Preferensi Jarak & Mobilitas"]
    A4 --> A5["Layar 5 (A5): Saluran Informasi Utama"]
    A5 --> AC1["Layar 6 (AC1): Attention Check"]
    AC1 --> D1["Layar 7 (D1): Biaya Moneter & Kewajaran Harga"]
    D1 --> D2["Layar 8 (D2): Biaya Peluang Waktu (Opportunity Cost)"]
    D2 --> D3["Layar 9 (D3): Kualitas Proses Belajar & Dosen"]
    D3 --> D4["Layar 10 (D4): Ekosistem Komunitas & Sosial"]
    D4 --> D5["Layar 11 (D5): Fasilitas Fisik & Aksesibilitas Daerah"]
    D5 --> D6["Layar 12 (D6): Prospek Karier & Employability"]
    D6 --> D7["Layar 13 (D7): Citra, Akreditasi & Layanan Admin"]
    D7 --> D8["Layar 14 (D8): Pertanyaan Pamungkas Unprompted Worth It"]
    D8 --> SUB["Submit & Kalkulasi Durasi Otomatis"]
    SUB --> HYG{"Screening Data Hygiene Sistem"}
    HYG -->|"Lolos Semua Kriteria"| VAL["Status: VALID (Siap Pipeline Fase 2)"]
    HYG -->|"Gagal Domisili/AC/Speeding/Gibberish"| FLG["Status: FLAGGED / EXCLUDED (Tercatat di Audit Log)"]
    SUB --> TY["Layar 15: Thank-You Screen & Kode Konfirmasi"]
```

### 2.2 Skema Basis Data Relasional (PostgreSQL / Supabase)

Struktur tabel dirancang agar mendukung *single source of truth* antara aplikasi web survei Fase 1 (Laravel + Livewire) dan *worker* analitik Python Fase 2.

```mermaid
erDiagram
    SURVEY_RESPONDENTS {
        uuid id PK
        varchar respondent_code UK
        varchar region_domicile
        varchar sub_region
        varchar respondent_status
        varchar financing_scheme
        varchar mobility_preference
        varchar info_channel
        boolean is_non_consumer
        boolean passed_attention_check
        integer total_duration_seconds
        varchar device_type
        varchar hygiene_status
        text exclusion_reason
        timestamp started_at
        timestamp submitted_at
    }

    SURVEY_RESPONSES {
        uuid id PK
        uuid respondent_id FK
        varchar dimension_code
        varchar stance_label
        text reason_text
        integer char_count
        integer word_count
        integer screen_duration_seconds
        timestamp created_at
    }

    HYGIENE_AUDIT_LOGS {
        uuid id PK
        uuid respondent_id FK
        varchar check_rule
        varchar check_result
        text detail_note
        varchar reviewed_by
        timestamp checked_at
    }

    SURVEY_RESPONDENTS ||--|{ SURVEY_RESPONSES : "mengisi D1-D8"
    SURVEY_RESPONDENTS ||--o{ HYGIENE_AUDIT_LOGS : "diaudit oleh"
```

---

## 3. Spesifikasi Antarmuka dan Copywriting Layar Mobile-First

Seluruh teks antarmuka menggunakan Bahasa Indonesia yang santai, bersahabat, namun tetap jelas dan menghormati responden (*conversational yet respectful*), sesuai karakteristik demografis calon mahasiswa hingga orang tua/pekerja di Jawa Timur.

### 3.1 Prinsip Tata Letak Layar (*Mobile-First Layout Rules*)

1. **Satu Layar Satu Fokus + Kartu Skenario (*Vignette Box*):** Setiap dimensi Blok B menampilkan nomor langkah, *progress bar*, **kotak skenario singkat (1–2 kalimat konkret)** sebagai jangkar konteks sebelum pertanyaan inti, tombol pilihan sikap, satu kotak teks alasan, dan satu tombol aksi utama (`Lanjut`).
2. **Target Sentuh Nyaman:** Tombol pilihan sikap memiliki tinggi minimal `48px`, lebar penuh (`w-full`) pada layar ponsel, dengan jarak antar-tombol `12px` untuk mencegah salah ketuk.
3. **Navigasi Mundur Terkontrol:** Tombol `Kembali` disediakan di pojok kiri atas agar responden dapat memperbaiki jawaban sebelumnya tanpa kehilangan teks yang sudah diketik (tersimpan di *state* Livewire dan *session storage*).

### 3.2 Naskah *Welcome Screen* (Layar 0)

- **Label Atas (*Badge*):** `RISET PASAR PENDIDIKAN TINGGI JAWA TIMUR`
- **Judul Utama (*Headline*):** `Menurut kamu, kuliah di Perguruan Tinggi Swasta itu beneran "Worth It" (sepadan) atau nggak sih?`
- **Sub-judul (*Body Copy*):**
  `Kami sedang meneliti pandangan nyata masyarakat Kota Batu dan Blitar tentang kelayakan kuliah di Perguruan Tinggi Swasta (PTS) secara umum. Tidak ada jawaban benar atau salah—yang kami cari adalah pendapat jujur dari sudut pandang kamu sendiri.`
- **Kartu Informasi Singkat (3 Poin):**
  - `Estimasi waktu: 5 hingga 7 menit (14 layar singkat).`
  - `Privasi terjaga: Tidak perlu mengisi nama lengkap atau nomor WhatsApp jika tidak berkenan; data hanya dipakai untuk keperluan riset akademik Magister Manajemen.`
  - `Terbuka untuk semua: Baik kamu yang berencana kuliah, sedang kuliah, sudah bekerja, orang tua, maupun yang memilih tidak kuliah, pendapatmu sama berharganya.`
- **Persetujuan (*Checkbox* Wajib):** `Saya bersedia berpartisipasi secara sukarela dan memahami bahwa jawaban saya akan dianalisis secara anonim untuk riset akademik.`
- **Tombol Utama (*CTA*):** `Mulai Isi Survei`

### 3.3 Spesifikasi *Progress Bar* dan *Micro-Copy*

*Progress bar* ditempatkan secara menetap (*sticky*) di bagian atas layar dengan indikator persentase dan teks penunjuk fase agar responden merasakan kemajuan yang konkret:

| Tahap Layar | Persentase | Teks Indikator di Atas *Progress Bar* | *Micro-Copy* Penyemangat (Di Bawah Tombol) |
|---|---|---|---|
| Layar 1 – 6 (Blok A + AC1) | `7%` – `40%` | `Bagian 1 dari 2: Profil & Konteks Daerah` | `Sebentar saja, cukup pilih yang paling sesuai kondisimu.` |
| Layar 7 – 10 (D1 – D4) | `47%` – `67%` | `Bagian 2 dari 2: Penilaian Nilai Kuliah (1/2)` | `Tulis singkat 1–3 kalimat seperti bercerita ke teman.` |
| Layar 11 – 13 (D5 – D7) | `73%` – `87%` | `Bagian 2 dari 2: Penilaian Nilai Kuliah (2/2)` | `Hampir selesai! Pendapat jujurmu sangat membantu.` |
| Layar 14 (D8 Pamungkas) | `95%` | `Pertanyaan Terakhir: Penentu Utama` | `Satu langkah lagi sebelum selesai.` |

### 3.4 Spesifikasi Validasi Input dan Pesan Galat (*Error & Min-Char Validation*)

Validasi dilakukan secara bertingkat di sisi klien (Alpine.js) untuk umpan balik instan dan di sisi server (Livewire) untuk integritas data:

1. **Validasi Pilihan Sikap Belum Dipilih:**
   - Kondisi: Responden menekan `Lanjut` tanpa memilih salah satu dari 3 tombol (`Ya, Worth It` / `Gak sih` / `Netral / Tergantung`).
   - Pesan Galat: `Pilih salah satu sikap di atas terlebih dahulu sebelum melanjutkan.`
2. **Validasi Panjang Minimal Karakter Alasan (*Min-Char Validation*):**
   - Kondisi: Panjang karakter bersih (setelah *trim* spasi berlebih) `< 20` karakter.
   - Penghitung Karakter *Real-Time*: Di kanan bawah kotak teks ditampilkan teks abu-abu `0 / minimal 20 karakter (anjuran 1–3 kalimat)`, yang berubah menjadi hijau `Memenuhi syarat` setelah `>= 20` karakter.
   - Pesan Galat saat klik `Lanjut` jika `< 20` karakter: `Alasan masih terlalu singkat (minimal 20 karakter). Ceritakan sedikit alasan utamanya agar pendapatmu bisa dipahami dengan tepat.`
3. **Validasi Anti-Spam / Karakter Berulang di Klien:**
   - Kondisi: Teks hanya berisi angka, simbol, atau pengulangan satu huruf/kata yang sama (misal `aaaaaa`, `asdfghjkl`, `tidak tau tidak tau`).
   - Pesan Galat: `Mohon tuliskan alasan dengan kalimat yang jelas dan bermakna, bukan karakter acak atau pengulangan.`
4. **Batas Maksimal Karakter:**
   - Batas atas ditetapkan `600` karakter agar responden tetap ringkas (*concise*) namun tidak terpotong jika sedang menjelaskan konteks penting.

### 3.5 Naskah *Thank-You Screen* (Layar 15)

- **Judul Utama:** `Terima kasih banyak atas pendapat jujurmu!`
- **Isi Pesan:**
  `Jawabanmu telah tersimpan dengan aman. Suara masyarakat dari daerahmu akan menjadi bahan analisis utama dalam merumuskan gambaran nyata mengenai kelayakan pendidikan tinggi swasta yang lebih relevan bagi kebutuhan lokal.`
- **Kartu Kode Konfirmasi:**
  - `Kode Partisipasi: [KODE-UNIK-8-KARAKTER, mis. BTL-2026-8F4A]`
  - `Waktu Pengisian: [X menit Y detik]`
- **Catatan Penutup:** `Kamu dapat menutup halaman peramban ini sekarang.`

---

## 4. Instrumen Lengkap Blok A: Profil, Segmentasi Daerah, Pembiayaan, Mobilitas, dan *Attention Check*

### 4.1 Mekanisme Sistem: *Setup* 1 Daerah Sasaran (*Single-Region Campaign Binding*)

Sebelum survei disebarkan ke lapangan, pengguna organisasi (Admin/Peneliti PTS) **wajib melakukan proses *setup* kampanye survei dengan memilih tepat 1 daerah sasaran** (pada uji coba tesis ini: memilih `Kota Batu` **atau** `Kota/Kabupaten Blitar`, secara generik disebut **Daerah/Kota `N`**). Mekanisme ini memiliki dua konsekuensi mutlak pada antarmuka responden:
1. **Satu Tautan Kampanye = Satu Daerah Sasaran:** Setiap tautan survei terikat pada satu `region_id` aktif hasil *setup* (misalnya tautan `/s/batu` terikat ke `Kota Batu`, dan `/s/blitar` terikat ke `Kota/Kabupaten Blitar`).
2. **Pembatasan Ketat Opsi A1 (Maksimal 2 Pilihan Biner):** Layar pertanyaan **A1** tidak pernah menampilkan daftar seluruh daerah secara bersamaan dan **dilarang menampilkan lebih dari 2 pilihan**. Sistem secara dinamis hanya merender dua opsi biner:
   - Opsi 1: **`[Nama Kota/Daerah N]`** (contoh saat *setup* = Kota Batu: **`Kota Batu`**; saat *setup* = Blitar: **`Kota/Kabupaten Blitar`**).
   - Opsi 2: **`Luar [Nama Kota/Daerah N]`** (contoh: **`Luar Kota Batu`** atau **`Luar Kota/Kabupaten Blitar`**).

### 4.2 Daftar Pertanyaan Blok A (A1–A5 dan AC1)

Blok A terdiri atas **5 butir segmentasi (A1–A5)** dan **1 butir *attention check* (AC1)**. Seluruh butir menggunakan format pilihan tunggal (*single-select radio card*) agar cepat diisi di ponsel.

| Kode | Pertanyaan Persis di Layar | Opsi Jawaban di Antarmuka | Fungsi Analitis & Rujukan |
|---|---|---|---|
| **A1** | **Saat ini kamu berdomisili (tinggal menetap/sekolah/kerja) di mana?** | **Tepat 2 opsi dinamis sesuai *setup* 1 daerah (`N`):**<br>1. **`[Nama Kota/Daerah N]`** *(misal: `Kota Batu` atau `Kota/Kabupaten Blitar`)*<br>2. **`Luar [Nama Kota/Daerah N]`** *(misal: `Luar Kota Batu` atau `Luar Kota/Kabupaten Blitar`)* | Filter validasi biner wilayah uji hasil *setup* PTS. Sistem melarang opsi > 2. Responden opsi 2 ditandai `OUT_OF_REGION` pada *hygiene screening*. (Brownie et al., 2025) |
| **A1b** *(Kondisional jika pilih Opsi 1)* | **Di kecamatan mana kamu tinggal saat ini?** *(Opsional pilih dari daftar atau ketik singkat)* | *Dropdown* kecamatan sesuai daerah `N` hasil *setup* (jika `N` = Kota Batu: Batu, Bumiaji, Junrejo; jika `N` = Blitar: daftar kecamatan Kota & Kab. Blitar) + opsi `Lainnya`. | Memetakan sebaran mikro pusat kota vs. pinggiran/pedesaan pada daerah `N` untuk analisis aksesibilitas geografis. (Björkum & Basic, 2024; Prastyabudi et al., 2024) |
| **A2** | **Mana yang paling menggambarkan statusmu saat ini?** | 1. Siswa SMA/SMK/MA kelas XII (atau sederajat)<br>2. Lulusan SMA/SMK/MA yang sedang menunda kuliah (*gap year*)<br>3. Mahasiswa aktif (PTS atau PTN)<br>4. Alumni muda / lulusan perguruan tinggi<br>5. Orang tua / wali dari siswa atau calon mahasiswa<br>6. Pekerja / wirausaha / masyarakat umum | Segmentasi peran pengambil keputusan dan pembanding persepsi antara calon mahasiswa, konsumen aktif, orang tua, dan pekerja. (Retamosa et al., 2022; Hutagalung et al., 2025) |
| **A3** | **Jika berbicara soal kuliah, skema pembiayaan mana yang paling sesuai dengan rencanamu atau kondisimu saat ini?** | 1. Biaya mandiri / dibiayai penuh oleh orang tua atau keluarga<br>2. Mengandalkan beasiswa penuh (misal KIP-Kuliah atau beasiswa yayasan)<br>3. Beasiswa parsial / kuliah sambil bekerja / skema cicilan bertahap<br>4. **Tidak berencana atau tidak berminat kuliah** | Variabel kontrol sensitivitas finansial sekaligus penanda segmen *non-consumer* (`is_non_consumer = true`). **Aturan Sistem:** Memilih opsi 4 **tidak menghentikan** survei; responden tetap lanjut ke A4 dan Blok B. (Chong et al., 2024) |
| **A4** | **Terkait lokasi dan jarak kampus, mana yang paling kamu pilih atau jalani?** | 1. Ingin/memilih kuliah di kampus yang ada di kota/kabupaten asal saja<br>2. Bersedia pulang-pergi (*komuter*) harian ke kota terdekat (misal ke Malang/Kediri)<br>3. Memilih merantau dan tinggal di kos/kontrakan di kota lain<br>4. Memilih kuliah dengan sistem fleksibel (*hybrid* / kelas daring / akhir pekan)<br>5. Tidak berencana kuliah | Memetakan preferensi mobilitas dan sensitivitas pengorbanan jarak/relokasi antar-daerah. (Björkum & Basic, 2024; Brownie et al., 2025) |
| **A5** | **Dari mana kamu atau orang di sekitarmu paling sering mencari informasi saat mempertimbangkan pilihan kampus?** | 1. Media sosial (TikTok, Instagram, YouTube)<br>2. Cerita atau rekomendasi keluarga, teman, dan alumni<br>3. Guru BK / sosialisasi sekolah<br>4. Situs web resmi kampus atau pencarian Google<br>5. Tidak pernah mencari informasi kampus | Pemetaan keandalan saluran komunikasi per segmen daerah untuk masukan strategi penetrasi Fase 3. (Retamosa et al., 2022; Tarigan et al., 2024) |
| **AC1** | **Pengecekan Fokus Singkat:** Untuk memastikan kamu membaca pertanyaan dengan saksama, silakan pilih jawaban **"Pilihan Ketiga: Saya Membaca Dengan Teliti"** di bawah ini. | 1. Pilihan Pertama: Saya sering terburu-buru<br>2. Pilihan Kedua: Saya asal memilih saja<br>3. Pilihan Ketiga: Saya Membaca Dengan Teliti<br>4. Pilihan Keempat: Saya tidak yakin | Deteksi *careless responding* dan bot otomatis sebelum memasuki blok teks terbuka inti. Responden yang tidak memilih opsi 3 ditandai gagal *attention check*. (Gottfried, 2024; Iskandar et al., 2024) |

---

## 5. Instrumen Lengkap Blok B: Eksplorasi Multi-Dimensi Persepsi "Worth It" Berbasis Skenario (D1–D8)

Blok B menggali delapan dimensi *Customer Perceived Value* dalam konteks **kuliah di Perguruan Tinggi Swasta (PTS) secara umum**. Agar seluruh responden membayangkan situasi yang setara dan konkret sebelum menilai (mencegah jawaban abstrak yang terlalu mengawang), **setiap butir D1–D8 diawali dengan satu Skenario Singkat (*Vignette*) sepanjang 1–2 kalimat yang padat dan tidak bertele-tele**, baru diikuti pertanyaan inti.

Pada butir **D1 hingga D7**, responden wajib melakukan dua langkah berurutan pada layar yang sama setelah membaca skenario:
1. Menekan satu tombol sikap kasual: **`Ya, Worth It`**, **`Gak sih`**, atau **`Netral / Tergantung`**.
2. Mengetikkan alasan utama di kotak teks wajib (minimal 20 karakter; anjuran 1–3 kalimat).

Pada butir **D8 (Pertanyaan Pamungkas)**, tidak ada tombol sikap 3 pilihan karena bertujuan menjaring faktor penentu paling dominan secara spontan (*unprompted*).

### 5.1 Rincian Skenario dan Pertanyaan D1–D8

#### D1 — Biaya Moneter dan Kewajaran Harga
- **Konstruk Teoretis:** *Monetary Sacrifice & Value for Money* (Zeithaml et al., 2006; Chong et al., 2024).
- **Skenario Singkat (*Vignette*):**
  `Bayangkan ada sebuah Perguruan Tinggi Swasta dengan biaya masuk/uang gedung sekitar Rp10.000.000, biaya SPP bulanan sekitar Rp750.000–Rp2.000.000, dan biaya tambahan per satuan mata kuliah yang diambil sekitar Rp50.000–Rp250.000 (di mana dalam satu semester mahasiswa biasanya mengambil sekitar 6–8 mata kuliah).`
- **Teks Pertanyaan di Layar:**
  `Dengan kisaran biaya seperti itu, apakah kuliah di Perguruan Tinggi Swasta tersebut terasa worth it (sepadan) menurutmu?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Apa alasan utamamu memilih jawaban di atas?`
  - *Placeholder*: `Contoh: Menurut saya worth it asalkan uang SPP transparan dan ada cicilan bulanan, atau sebaliknya terlalu berat untuk...`

#### D2 — Biaya Peluang Waktu (*Opportunity Cost*)
- **Konstruk Teoretis:** *Nonmonetary Cost — Time & Opportunity Sacrifice* (Zeithaml et al., 2006; Björkum & Basic, 2024).
- **Skenario Singkat (*Vignette*):**
  `Sebuah program sarjana (S1) di Perguruan Tinggi Swasta menuntut komitmen waktu sekitar 3,5 hingga 4 tahun penuh sebelum lulus, sedangkan di waktu yang sama seseorang sebenarnya bisa langsung bekerja, berwirausaha, atau ikut kursus/pelatihan keahlian singkat selama 3–6 bulan.`
- **Teks Pertanyaan di Layar:**
  `Jika menimbang waktu 4 tahun tersebut, apakah menghabiskan waktu untuk kuliah di Perguruan Tinggi Swasta tetap terasa worth it (sepadan) bagimu atau orang di daerahmu?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Kenapa kamu menilai waktu 4 tahun itu sepadan atau tidak sepadan?`
  - *Placeholder*: `Contoh: Di daerah sini cari kerja tetap butuh ijazah S1, atau lebih baik kerja dulu karena...`

#### D3 — Kualitas Proses Belajar dan Dosen
- **Konstruk Teoretis:** *Academic Internal Environment & Learning Quality* (Chong et al., 2024; Clemons & Jance, 2024).
- **Skenario Singkat (*Vignette*):**
  `Misalkan di sebuah Perguruan Tinggi Swasta, dosennya aktif membimbing mahasiswa di luar jam kelas, materi kuliahnya banyak memakai contoh kasus dunia kerja nyata (tidak hanya teori lama), dan suasana kelasnya interaktif.`
- **Teks Pertanyaan di Layar:**
  `Sejauh pengalaman atau pengamatanmu terhadap Perguruan Tinggi Swasta pada umumnya, apakah kualitas pengajaran seperti itu sudah terasa nyata dan bikin kuliah terasa worth it (sepadan)?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Pengalaman atau harapan apa yang mendasari penilaianmu soal dosen dan materi kuliah?`
  - *Placeholder*: `Contoh: Saya harap dosennya enak diajak diskusi dan materinya banyak praktik langsung, bukan teori terus...`

#### D4 — Ekosistem Komunitas dan Pengalaman Sosial
- **Konstruk Teoretis:** *Social Value, Belongingness & Student Experience* (Amado et al., 2023; Kabel et al., 2024).
- **Skenario Singkat (*Vignette*):**
  `Bayangkan sebuah Perguruan Tinggi Swasta tidak hanya menyediakan ruang kelas, tetapi juga menghidupkan berbagai komunitas pengembangan diri yang aktif (misalnya komunitas teknologi/komputer, bisnis/UMKM, musik, bidang kepegawaian/HR, atau organisasi kreatif) beserta pembimbingnya.`
- **Teks Pertanyaan di Layar:**
  `Dibandingkan kampus yang hanya fokus datang-kuliah-pulang, apakah keberadaan komunitas pengembangan diri seperti ini membuat kuliah di Perguruan Tinggi Swasta jauh lebih worth it (sepadan)?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Ceritakan mengapa komunitas dan lingkungan pergaulan itu penting atau tidak terlalu berpengaruh bagimu.`
  - *Placeholder*: `Contoh: Penting banget buat nambah relasi dan pengalaman sebelum lulus, atau saya lebih fokus kuliah-pulang...`

#### D5 — Fasilitas Fisik dan Aksesibilitas Daerah
- **Konstruk Teoretis:** *Accessibility, Convenience, & Physical Evidence* (Clemons & Jance, 2024; Brownie et al., 2025; Zeithaml et al., 2006).
- **Skenario Singkat (*Vignette*):**
  `Sebuah Perguruan Tinggi Swasta punya gedung dan ruang praktik yang memadai, namun jarak tempuhnya 45–90 menit dari daerahmu (harus pulang-pergi harian atau ngekos), sementara kampus lain menawarkan jadwal fleksibel atau kuliah campuran tatap muka dan online agar tidak perlu sering bolak-balik.`
- **Teks Pertanyaan di Layar:**
  `Dalam kondisi seperti itu, apakah faktor kemudahan akses lokasi, fasilitas, atau opsi kuliah campuran tatap muka dan online membuat kuliah di Perguruan Tinggi Swasta terasa worth it (sepadan) bagimu?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Faktor lokasi, jarak, fasilitas, atau jadwal kuliah fleksibel mana yang paling kamu rasakan pengaruhnya?`
  - *Placeholder*: `Contoh: Kalau harus macet atau ngekos jauh biayanya membengkak, jadi lebih worth it kalau dekat atau ada kuliah online...`

#### D6 — Prospek Karier dan Luaran Nyata (*Employability*)
- **Konstruk Teoretis:** *Functional Value & Post-Graduation Outcomes* (Kotler et al., 2026; Clemons & Jance, 2024).
- **Skenario Singkat (*Vignette*):**
  `Misalkan sebuah Perguruan Tinggi Swasta mewajibkan program magang kerja di perusahaan mitra, memberi pendampingan sertifikat keahlian resmi, dan aktif menyalurkan lulusan lewat jaringan alumni sebelum wisuda.`
- **Teks Pertanyaan di Layar:**
  `Apakah menurutmu Perguruan Tinggi Swasta pada umumnya sudah cukup kuat membekali lulusannya dengan jalan karier nyata seperti itu sehingga hasilnya terasa worth it (sepadan) untuk masa depan kerja atau usahamu?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Menurutmu, bukti nyata atau dukungan karier seperti apa yang wajib ada agar lulusan Perguruan Tinggi Swasta tidak kesulitan mencari kerja?`
  - *Placeholder*: `Contoh: Harus ada magang yang beneran nyambung sama perusahaan, bukan cuma formalitas, atau...`

#### D7 — Citra, Akreditasi, dan Layanan Administrasi
- **Konstruk Teoretis:** *University Reputation, Image & Organisational Justice* (Amado et al., 2023; Iskandar et al., 2024; Chong et al., 2024).
- **Skenario Singkat (*Vignette*):**
  `Bayangkan ada sebuah Perguruan Tinggi Swasta yang sudah diakui resmi (terakreditasi baik) dan punya nama baik di mata masyarakat/orang tua, tetapi layanan administrasinya masih lambat atau berbelit—atau sebaliknya, layanannya sangat cepat dan transparan meski nama kampusnya belum terlalu populer.`
- **Teks Pertanyaan di Layar:**
  `Dalam situasi seperti ini, bagaimana pandanganmu soal pengaruh status pengakuan resmi kampus, nama baik di masyarakat, dan kecepatan layanan administrasi terhadap rasa worth it (sepadan) saat kuliah di Perguruan Tinggi Swasta?`
- **Opsi Sikap:** `[Ya, Worth It]` | `[Gak sih]` | `[Netral / Tergantung]`
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Mana yang lebih memengaruhi keputusanmu atau keluargamu: pengakuan resmi/akreditasi, reputasi di masyarakat, atau kemudahan urusan administrasi?`
  - *Placeholder*: `Contoh: Orang tua saya lihat status resminya dulu karena takut ijazah tidak laku, selain itu kalau adminnya ribet bikin malas...`

#### D8 — Pertanyaan Terbuka Pamungkas (*Unprompted Worth It*)
- **Konstruk Teoretis:** *Unprompted Salient Value Driver* (Kabel et al., 2024; Paleardi & Novello, 2025).
- **Skenario Singkat (*Vignette*):**
  `Bayangkan kamu atau keluargamu harus memilih satu Perguruan Tinggi Swasta dari sekian banyak pilihan kampus yang ada saat ini, dengan segala pertimbangan biaya, waktu, jarak, dan masa depan di daerahmu.`
- **Teks Pertanyaan di Layar:**
  `Kalau kamu hanya boleh menyebut 1 hal paling menentukan yang bikin kuliah di Perguruan Tinggi Swasta terasa benar-benar WORTH IT (sepadan) buat orang-orang di daerahmu, apa itu dan kenapa?`
- **Opsi Sikap:** *(Tidak menggunakan tombol 3 pilihan; langsung kotak teks terbuka wajib untuk menangkap prioritas murni tanpa dipandu).*
- **Label & *Placeholder* Kotak Teks:**
  - Label: `Tuliskan 1 hal paling menentukan beserta alasannya (minimal 20 karakter):`
  - *Placeholder*: `Contoh: Yang paling menentukan di daerah saya adalah biaya yang bisa dicicil sambil kerja dan jaminan magang yang jelas, karena...`

---

## 6. Protokol Kebersihan Data (*Data Hygiene*) dan Kriteria Eksklusi

Mengacu pada standar evaluasi kualitas survei daring (Gottfried, 2024), setiap pengisian dievaluasi melalui gerbang penyaringan berlapis sebelum masuk ke korpus bersih Fase 2.

| Kode Aturan | Jenis Pemeriksaan | Mekanisme Deteksi | Ambang Batas / Kondisi Eksklusi | Status Akhir |
|---|---|---|---|---|
| **HYG-01** | Kelengkapan Pengisian (*Completion*) | Otomatis (SQL/Laravel) | Jumlah baris jawaban pada `survey_responses` `< 8` butir (D1–D8 tidak tuntas). | `EXCLUDED_INCOMPLETE` |
| **HYG-02** | Validasi Wilayah Sasaran | Otomatis (Laravel) | Responden memilih opsi ke-2 (`Luar [Nama Kota/Daerah N]`) pada A1 sehingga `domicile_verified = false`. | `EXCLUDED_OUT_OF_REGION` |
| **HYG-03** | Pengecekan Perhatian (*Attention Check*) | Otomatis (Laravel) | `passed_attention_check = false` (tidak memilih opsi ke-3 pada AC1). | `EXCLUDED_FAILED_AC` |
| **HYG-04** | Kecepatan Tidak Wajar (*Speeding*) | Otomatis (Laravel) | `total_duration_seconds < 60` detik untuk keseluruhan survei, atau rata-rata durasi Blok B `< 5` detik per layar teks. | `EXCLUDED_SPEEDING` |
| **HYG-05** | Teks Tidak Bermakna (*Gibberish / Copy-Paste*) | Semi-Otomatis (Regex + Audit Peneliti) | Karakter acak, panjang teks `< 20` karakter, atau tingkat kemiripan teks (*exact/near-duplicate*) `>= 50%` antar-dimensi D1–D8 pada satu responden. | `FLAGGED_MANUAL` -> `EXCLUDED_GIBBERISH` |

### 6.1 Matriks Pemantauan Kuota Sampel

Peneliti memantau keterisian kuota harian pada dasbor admin Laravel untuk memastikan keseimbangan representasi wilayah dan variasi segmen:

| Wilayah Sasaran | Target Minimal Valid | Target Ideal Valid | Komposisi Segmen yang Dipantau |
|---|---|---|---|
| **Kota Batu** | 100 responden | 150 responden | Proporsi seimbang antara siswa/gap year, mahasiswa/alumni, orang tua, dan pekerja/non-consumer |
| **Kota/Kabupaten Blitar** | 100 responden | 150 responden | Proporsi seimbang antara wilayah Kota Blitar dan Kabupaten Blitar serta ragam skema pembiayaan |
| **Total Korpus Bersih** | **200 responden** | **300 responden** | Siap diproses ke Fase 2 (LLM Thematic & Sentiment Coding) |

---

## 7. Simulasi Nyata Hasil Jawaban Responden (Kota Batu dan Blitar)

Berikut adalah tiga contoh simulasi respons lengkap untuk mengilustrasikan bagaimana desain instrumen menangkap perbedaan konteks antar-daerah dan perspektif segmen *non-consumer*.

### 7.1 Simulasi 1 — Responden Kota Batu (Calon Mahasiswa / *Gap Year*, Orientasi Ekosistem & Karier)

**Profil Blok A:**
- **A1 (Domisili):** Kota Batu (Kecamatan Bumiaji)
- **A2 (Status):** Lulusan SMA/SMK/MA yang sedang *gap year*
- **A3 (Pembiayaan):** Beasiswa parsial / kuliah sambil bekerja / skema cicilan bertahap
- **A4 (Mobilitas):** Bersedia pulang-pergi (*komuter*) harian ke kota terdekat (Malang)
- **A5 (Saluran Info):** Media sosial (TikTok, Instagram, YouTube)
- **AC1 (*Attention Check*):** Lulus (`Pilihan Ketiga: Saya Membaca Dengan Teliti`)

**Jawaban Blok B (D1–D8):**
- **D1 (Biaya):** `[Netral / Tergantung]` — "Kalau uang gedungnya langsung besar di awal agak berat buat keluarga di sini yang usahanya musiman, tapi kalau bisa dicicil per bulan dan transparan tanpa biaya dadakan masih masuk akal."
- **D2 (Waktu):** `[Ya, Worth It]` — "Empat tahun tetap worth it soalnya di bidang digital dan manajemen banyak perusahaan masih minta ijazah S1 buat naik posisi, asal sambil kuliah bisa magang atau freelance."
- **D3 (Dosen/Belajar):** `[Ya, Worth It]` — "Worth it kalau dosennya update sama tren industri sekarang, misalnya ngajarin tools kerja beneran bukan cuma baca slide teori lama."
- **D4 (Komunitas):** `[Ya, Worth It]` — "Ini penting banget sih, di Batu teman yang minat IT atau AI masih sedikit, jadi kalau di kampus ada komunitas aktif pasti kebantu buat bikin portofolio bareng."
- **D5 (Fasilitas/Akses):** `[Netral / Tergantung]` — "Dari Bumiaji ke arah Malang macetnya lumayan kalau jam berangkat kerja. Kalau jadwalnya padat tiap hari capek di jalan, tapi kalau ada kelas hybrid bakal jauh lebih ringan."
- **D6 (Karier):** `[Gak sih]` — "Banyak lulusan PTS yang saya lihat masih bingung cari kerja karena magangnya cuma syarat administratif, belum ada jembatan yang kuat ke perusahaan."
- **D7 (Citra/Admin):** `[Netral / Tergantung]` — "Orang tua saya selalu tanya akreditasinya minimal B atau Baik Sekali, tapi buat saya sendiri pelayanan admin yang cepat dan tidak berbelit sama pentingnya."
- **D8 (Pamungkas):** "Hal paling menentukan adalah adanya komunitas pengembangan skill yang nyata plus skema pembayaran yang fleksibel, karena anak muda di Batu butuh tempat berkembang tanpa bikin orang tua terbebani biaya besar di muka."

### 7.2 Simulasi 2 — Responden Kabupaten Blitar (Pekerja / Sensitif Biaya & Jarak)

**Profil Blok A:**
- **A1 (Domisili):** Kabupaten Blitar (Kecamatan Wlingi)
- **A2 (Status):** Pekerja / wirausaha / masyarakat umum
- **A3 (Pembiayaan):** Beasiswa parsial / kuliah sambil bekerja / skema cicilan bertahap
- **A4 (Mobilitas):** Memilih kuliah dengan sistem fleksibel (*hybrid* / kelas daring / akhir pekan)
- **A5 (Saluran Info):** Cerita atau rekomendasi keluarga, teman, dan alumni
- **AC1 (*Attention Check*):** Lulus (`Pilihan Ketiga: Saya Membaca Dengan Teliti`)

**Jawaban Blok B (D1–D8):**
- **D1 (Biaya):** `[Gak sih]` — "Untuk ukuran gaji di Blitar, biaya PTS di kota besar terasa mahal sekali apalagi kalau harus tambah biaya kos dan makan tiap bulan."
- **D2 (Waktu):** `[Netral / Tergantung]` — "Kalau harus berhenti kerja selama empat tahun jelas rugi waktu dan penghasilan, tapi kalau bisa jalan bareng kerja sore atau akhir pekan masih sangat worth it."
- **D3 (Dosen/Belajar):** `[Ya, Worth It]` — "Dosen yang mengerti kondisi mahasiswa pekerja dan mau memberi materi praktis langsung kepakai di tempat kerja itu bikin kuliah terasa ada hasilnya."
- **D4 (Komunitas):** `[Netral / Tergantung]` — "Buat saya yang sudah kerja, komunitas hobi tidak terlalu utama, yang lebih dicari justru relasi sesama pekerja atau pelaku usaha buat tukar peluang."
- **D5 (Fasilitas/Akses):** `[Gak sih]` — "Jarak dari Wlingi ke kota lain jauh, makan waktu dan ongkos bensin. Kampus baru terasa worth it kalau punya akses hybrid online atau lokasi yang mudah dijangkau."
- **D6 (Karier):** `[Ya, Worth It]` — "Punya gelar S1 di lingkungan kerja daerah masih sangat dihargai untuk promosi jabatan atau ikut seleksi pegawai, asalkan ilmunya memang terpakai."
- **D7 (Citra/Admin):** `[Ya, Worth It]` — "Di Blitar, nama baik kampus dari cerita tetangga atau alumni yang sudah sukses kerja jauh lebih dipercaya daripada sekadar iklan di media sosial."
- **D8 (Pamungkas):** "Yang paling menentukan buat orang Blitar adalah biaya terjangkau yang cocok dengan UMR daerah serta jadwal kuliah fleksibel (hybrid/akhir pekan) supaya tidak perlu meninggalkan pekerjaan atau keluarga."

### 7.3 Simulasi 3 — Responden *Non-Consumer* (Tidak Berminat Kuliah, Kota Blitar)

**Profil Blok A:**
- **A1 (Domisili):** Kota Blitar (Kecamatan Sananwetan)
- **A2 (Status):** Lulusan SMA/SMK/MA yang sedang bekerja / tidak kuliah
- **A3 (Pembiayaan):** **Tidak berencana atau tidak berminat kuliah** (`is_non_consumer = true`)
- **A4 (Mobilitas):** Tidak berencana kuliah
- **A5 (Saluran Info):** Tidak pernah mencari informasi kampus
- **AC1 (*Attention Check*):** Lulus (`Pilihan Ketiga: Saya Membaca Dengan Teliti`)

**Jawaban Blok B (D1–D8):**
- **D1 (Biaya):** `[Gak sih]` — "Biaya kuliah sampai lulus puluhan juta, sedangkan saya lihat banyak sarjana yang gajinya hampir sama saja dengan lulusan SMK yang sudah kerja duluan."
- **D2 (Waktu):** `[Gak sih]` — "Empat tahun terlalu lama buat menunggu balik modal. Mending waktu segitu dipakai bangun usaha kecil atau ambil sertifikasi keahlian yang langsung menghasilkan uang."
- **D3 (Dosen/Belajar):** `[Netral / Tergantung]` — "Saya dengar dari teman, banyak materi kuliah masih terlalu teoritis dan lambat mengikuti perubahan dunia kerja sekarang."
- **D4 (Komunitas):** `[Gak sih]` — "Di luar kampus sekarang sudah banyak komunitas belajar gratis di internet atau komunitas usaha lokal, jadi tidak harus bayar mahal buat cari pergaulan."
- **D5 (Fasilitas/Akses):** `[Netral / Tergantung]` — "Gedung bagus tidak menjamin lulusannya gampang dapat kerja, tapi kalau kampusnya dekat dan terjangkau mungkin orang tua masih mempertimbangkan."
- **D6 (Karier):** `[Gak sih]` — "Kalau tidak ada jaminan penyaluran kerja atau proyek nyata yang menghasilkan penghasilan sejak kuliah, risikonya terlalu besar buat keluarga menengah ke bawah."
- **D7 (Citra/Admin):** `[Netral / Tergantung]` — "Akreditasi penting buat syarat daftar CPNS atau BUMN, tapi kalau tujuannya kerja swasta atau usaha sendiri orang lebih lihat kemampuan nyatanya."
- **D8 (Pamungkas):** "Satu-satunya hal yang bisa mengubah pikiran orang yang tidak minat kuliah di daerah saya adalah bukti nyata bahwa lulusannya cepat dapat kerja layak atau punya penghasilan tambahan sejak masih kuliah, bukan sekadar janji brosur."

---

## 8. Spesifikasi Teknis Implementasi pada TALL Stack

Untuk menjamin keandalan pengambilan data di lapangan (termasuk pada koneksi seluler yang fluktuatif di wilayah pinggiran Kota Batu dan Kabupaten Blitar), sistem survei Fase 1 dibangun dengan spesifikasi teknis berikut:

1. **Komponen Livewire (`App\Livewire\Public\MarketSurveyWizard`):**
   - Mengelola *step* aktif (`step = 0` hingga `15`), menyimpan `started_at` saat tombol `Mulai Isi Survei` ditekan, dan mencatat `screen_duration_seconds` per layar menggunakan penanda waktu klien.
   - Menggunakan *trait* atau *browser event* Alpine.js untuk menyimpan draf sementara ke `localStorage` setiap kali ada perubahan input, sehingga muat ulang halaman tidak menghapus jawaban yang sedang diketik.
2. **Eksekusi Penyimpanan Transaksional:**
   - Seluruh jawaban Blok A dan D1–D8 disimpan dalam satu transaksi basis data (`DB::transaction`) saat responden menekan `Kirim Jawaban` pada layar 14, sekaligus menjalankan kelas layanan `DataHygieneEvaluator::evaluate($respondent)` untuk menetapkan `hygiene_status` secara langsung.
3. **Antarmuka Ekspor untuk Pipeline Python Fase 2:**
   - Sistem menyediakan *view* PostgreSQL `v_clean_market_corpus` yang hanya memfilter `hygiene_status = 'VALID'` dan mengekspor kolom terstruktur (`respondent_code`, `region_domicile`, `sub_region`, `respondent_status`, `financing_scheme`, `is_non_consumer`, `dimension_code`, `stance_label`, `reason_text`) dalam format JSON/CSV agar langsung dikonsumsi oleh *Python Worker* Fase 2 melalui AI Gateway terstandardisasi.

---
**Squad Execution Log:**
- **Direktorat**: `Direktorat I: Bisnis, Strategi & Pengetahuan`
- **Agent Pelaksana**: `ANALIS` (Rekayasa Kebutuhan & Desain Instrumen Riset)
- **Tugas**: Menyusun dokumen rancangan operasional lengkap instrumen kuesioner pasar Fase 1 (Blok A, Blok B D1–D8, UX mobile-first, data hygiene, simulasi Kota Batu & Blitar, dan spesifikasi TALL Stack).
- **Skill Terkait**: `REQUIREMENTS-ENGINEERING`
- **Lokasi Berkas**: `E:\WORKSPACE\MUALNURDARZA\DELIVERABLES\TESIS-S2-MANAJEMEN\RANCANGAN-OPERASIONAL\01-DESAIN-INSTRUMEN-KUESIONER-PASAR.md`
