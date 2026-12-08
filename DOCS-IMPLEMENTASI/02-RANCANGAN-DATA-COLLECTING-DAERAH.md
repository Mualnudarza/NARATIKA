# RANCANGAN OPERASIONAL PENGUMPULAN DATA DAERAH (FASE 1)

**Judul Tesis:** Model Perencanaan Penetrasi Pasar Tersegmentasi Berbasis Penerjemahan Persepsi "Worth It" dan Sistem Panel Keputusan Strategis Teraugmentasi AI (Studi Kasus PTS: Universitas Bhinneka Nusantara)  
**Dokumen:** Rancangan Operasional Pengumpulan Data Daerah (Fase 1)  
**Kode Dokumen:** `RANCANGAN-DATA-COLLECTING-DAERAH`  
**Versi:** 1.0 (Selaras dengan Baseline Penelitian Versi 4.0)  
**Tanggal Penyusunan:** 6 Desember 2026  
**Peneliti:** Darwanza (Program Studi Magister Manajemen)  
**Horizon Fase 1:** Bulan 1 hingga Bulan 2 (dari total 6 Bulan Pelaksanaan)

---

## 1. Tujuan dan Posisi Strategis Dokumen

Dokumen ini menetapkan rancangan operasional, metodologis, dan teknis untuk **Fase 1: Penjaringan Suara Murni Pasar per Daerah**. Pada arsitektur model tiga fase penelitian ini, kualitas keluaran analisis AI pada Fase 2 dan ketepatan rekomendasi Panel Strategis Universitas Bhinneka Nusantara (UBHINUS) pada Fase 3 bergantung sepenuhnya pada kemurnian, keberagaman segmen, dan kebersihan korpus data yang dikumpulkan pada Fase 1.

Secara khusus, rancangan ini mengatur lima pilar operasional:
1. Rasionalisasi pemilihan dua wilayah uji percontohan yang kontras di Jawa Timur (**Kota Batu** dan **Kota/Kabupaten Blitar**).
2. Penetapan target kuota sampel per daerah dan proporsi lima segmen responden untuk menjamin representasi suara pasar yang utuh.
3. Strategi distribusi multi-kanal di lapangan yang bebas bias merek (tidak menyebut nama UBHINUS).
4. Jadwal eksekusi mingguan sepanjang Bulan 1 dan Bulan 2.
5. Protokol teknis dan manual pembersihan data (*data hygiene screening*) sebelum korpus dikirim ke *pipeline* AI Fase 2.

---

## 2. Profil dan Alasan Kontras Dua Daerah Sasaran Percontohan

Pemilihan wilayah uji didasarkan pada argumen empiris bahwa lokasi geografis, jarak tempuh, struktur sosial-ekonomi, dan budaya lokal membentuk ekspektasi serta penilaian kelayakan studi tinggi (*worth it*) yang berbeda antar-wilayah (Björkum & Basic, 2024; Brownie et al., 2025; Hutagalung et al., 2025; Retamosa et al., 2022). Menguji model pada dua daerah yang memiliki karakteristik kontras diperlukan untuk membuktikan bahwa model mampu menghasilkan profil *Market Insight* (Fase 2) dan rekomendasi strategi penetrasi yang spesifik serta berbeda antar-daerah (Fase 3).

### 2.1 Profil Wilayah Uji 1: Kota Batu

Kota Batu dipilih sebagai representasi daerah penyangga (*hinterland* terdekat) dengan kedekatan geografis langsung terhadap klaster perguruan tinggi di Malang Raya (tempat UBHINUS beroperasi).
- **Kedekatan Geografis dan Mobilitas:** Jarak tempuh Kota Batu menuju pusat kota Malang berkisar 15 hingga 25 km (waktu tempuh komuter sekitar 30 hingga 50 menit). Kondisi ini membuat mahasiswa asal Kota Batu memiliki opsi komuter harian (*pulang-pergi*) tanpa keharusan menanggung biaya sewa hunian (*kos*) atau migrasi penuh.
- **Karakteristik Ekonomi dan Sosial:** Perekonomian Kota Batu bertumpu pada sektor pariwisata, perhotelan, jasa kreatif, agrowisata, dan usaha mikro/kecil pendukung wisata. Masyarakat muda di wilayah ini terpapar ekosistem ekonomi jasa yang dinamis, peluang kerja paruh waktu (*part-time*) di sektor hospitality/kreatif, serta eksposur informasi digital yang tinggi.
- **Implikasi Awal terhadap Persepsi "Worth It":** Karena akses fisik ke kampus di Malang relatif mudah dan persaingan PTS/PTN di Malang sangat padat, keputusan memilih PTS di kalangan pasar Kota Batu diduga kuat tidak lagi semata-mata dipicu oleh jarak fisik, melainkan oleh relevansi kurikulum praktik, fleksibilitas jadwal untuk bekerja paruh waktu, jejaring industri/komunitas, dan nilai tambah diferensiasi dibanding kampus lain yang sama-sama mudah dijangkau.

### 2.2 Profil Wilayah Uji 2: Kota/Kabupaten Blitar

Kota dan Kabupaten Blitar dipilih sebagai representasi wilayah pasar sekunder di luar klaster Malang Raya yang menghadapi dilema keputusan relokasi studi tinggi.
- **Kedekatan Geografis dan Mobilitas:** Jarak tempuh wilayah Blitar menuju Malang berkisar 70 hingga 85 km (waktu tempuh sekitar 2 hingga 2,5 jam perjalanan darat). Jarak ini menempatkan calon mahasiswa asal Blitar pada persimpangan keputusan antara merantau/kos di luar kota, memanfaatkan opsi kelas *hybrid*, atau memilih perguruan tinggi lokal di sekitar Blitar/Tulungagung/Kediri (sebagaimana fenomena *is it worth moving for higher education?* pada Björkum & Basic, 2024).
- **Karakteristik Ekonomi dan Sosial:** Struktur ekonomi Blitar didominasi sektor agribisnis, peternakan, perdagangan lokal, UMKM, serta jasa umum, dengan struktur biaya hidup yang relatif lebih rendah daripada wilayah metropolitan. Pengambilan keputusan studi lanjut di daerah ini cenderung melibatkan pertimbangan keluarga dan orang tua secara lebih intensif, termasuk sensitivitas terhadap akumulasi biaya total (uang kuliah ditambah biaya hidup/kos di kota tujuan) dan *opportunity cost* menunda penghasilan.
- **Implikasi Awal terhadap Persepsi "Worth It":** Untuk meyakinkan pasar Blitar agar mau menempuh studi di PTS luar daerah (atau mengambil skema fleksibel), standar *worth it* menuntut bukti manfaat yang jauh lebih nyata untuk menutup pengorbanan moneter dan non-moneter (Zeithaml et al., 2006; Chong et al., 2024)—misalnya transparansi skema beasiswa/cicilan, kepastian daya serap kerja atau magang, serta keberadaan komunitas pengembangan diri yang tidak tersedia di daerah asal.

### 2.3 Matriks Perbandingan Kontras Dua Daerah Sasaran

| Dimensi Perbandingan | Wilayah Uji 1: Kota Batu | Wilayah Uji 2: Kota/Kabupaten Blitar | Signifikansi Metodologis bagi Tesis |
|---|---|---|---|
| **Jarak ke Klaster Kampus (Malang)** | Dekat (15–25 km; zona komuter harian) | Jauh (70–85 km; zona relokasi/kos atau *hybrid*) | Menguji pengaruh biaya transportasi, waktu, dan hambatan relokasi (Brownie et al., 2025) |
| **Struktur Ekonomi Dominan** | Pariwisata, jasa hospitality, agrowisata, ekonomi kreatif | Agribisnis, peternakan, perdagangan lokal, UMKM | Menguji perbedaan orientasi karier, minat komunitas, dan ekspektasi keterampilan kerja |
| **Komponen Pengorbanan Biaya** | Biaya pendidikan langsung (SPP/gedung) + biaya komuter | Biaya pendidikan + biaya hidup/kos + biaya psikologis merantau | Menguji sensitivitas *Customer Perceived Value* & biaya non-moneter (Zeithaml et al., 2006) |
| **Lanskap Kompetisi Pilihan Studi** | Paparan langsung seluruh PTN/PTS besar di Malang Raya | Persaingan antara PT lokal, merantau ke Malang/Surabaya, atau langsung bekerja | Menguji variasi argumen segmen *non-consumer* dan pertimbangan *opportunity cost* |
| **Peran Pengaruh Keluarga** | Relatif moderat (masih dalam jangkauan pengawasan keluarga) | Tinggi (keputusan merantau menyangkut restu dan anggaran keluarga) | Menguji perbedaan suara segmen orang tua/wali antar-daerah |

---

## 3. Desain Kuota Sampel dan Segmentasi Responden

### 3.1 Besaran Sampel dan Teknik Penarikan Sampel

Mengacu pada standar desain baseline penelitian, target sampel minimal ditetapkan sebanyak **100 hingga 150 responden valid per daerah**, sehingga total korpus bersih untuk dua daerah mencapai **200 hingga 300 responden valid**.

Penetapan ukuran sampel ini didasarkan pada tiga pertimbangan metodologis:
1. **Kecukupan Analisis Tematik Kualitatif Berbantuan AI:** Pada kajian kualitatif terbuka dan ekstraksi *Voice of Customer*, korpus sebanyak 100 hingga 150 responden per daerah (masing-masing mengisi 8 butir pertanyaan terbuka D1–D8, menghasilkan 800 hingga 1.200 unit kalimat per daerah) telah melampaui ambang batas kejenuhan tematik (*thematic saturation*) untuk mengidentifikasi pola makna dominan maupun sub-tema minoritas tanpa menimbulkan kelumpuhan komputasi pada pemrosesan per-respons (Braun & Clarke, 2022; Kabel et al., 2024).
2. **Stabilitas Proporsi Kuantitatif Deskriptif:** Pada Fase 2, penelitian memetakan persentase polaritas sikap (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung`) per dimensi dan antar-daerah. Ukuran 100–150 responden per kelompok memberikan granularitas persentase yang stabil dan cukup untuk memisahkan segmen demografis/perilaku (Hutagalung et al., 2025).
3. **Antisipasi Penyusutan Data (*Data Hygiene Buffer*):** Survei daring dengan isian teks terbuka rentan terhadap pengisian tidak tuntas, *speeding*, dan jawaban tidak bermakna (Gottfried, 2024; Paleardi & Novello, 2025). Oleh karena itu, target pengumpulan kotor (*gross submissions*) dipatok pada kisaran **130 hingga 180 respons per daerah** (cadangan penyusutan 20%–25%) agar kuota bersih 100–150 responden tetap terpenuhi setelah penyaringan ketat.

Teknik penarikan sampel menggunakan **Non-probability Purposive Quota Sampling** berstratifikasi berdasarkan lima segmen pasar pendidikan tinggi, yang diperkuat dengan **Snowball Sampling Terkendali** pada komunitas lokal (selaras dengan praktik survei perguruan tinggi pada Hutagalung et al., 2025 dan Chong et al., 2024).

### 3.2 Matriks Kuota dan Rasionalitas Lima Segmen Responden

Untuk menghindari bias sudut pandang tunggal (misalnya hanya menanyai siswa SMA yang belum merasakan realitas kuliah atau biaya kerja), sampel di masing-masing daerah dibagi ke dalam lima segmen dengan proporsi kuota target sebagai berikut:

| Kode Segmen | Segmen Responden | Target Proporsi | Target Kuota Valid / Daerah | Peran Analitis dalam Memaknai "Worth It" |
|---|---|---|---|---|
| **S1** | **Calon Mahasiswa** (Siswa SMA/SMK/MA kelas XII dan lulusan *gap year*) | 35% – 40% | 40 – 60 responden | Menangkap ekspektasi murni pengambil keputusan primer, faktor penarik awal, ketakutan biaya, dan aspirasi komunitas/karier. |
| **S2** | **Mahasiswa Aktif** (Mahasiswa PTS/PTN asal Batu/Blitar, baik komuter, merantau, maupun kuliah lokal) | 20% – 25% | 25 – 35 responden | Menangkap evaluasi *experience value* nyata: kesenjangan antara janji promosi kampus dengan realitas kualitas dosen, fasilitas, dan layanan. |
| **S3** | **Alumni Muda** (Lulusan D3/S1 dalam 1–5 tahun terakhir asal daerah sasaran) | 10% – 15% | 12 – 20 responden | Menangkap evaluasi retrospektif *return on investment* (ROI) dan *employability*: apakah biaya dan waktu 4 tahun kuliah benar-benar sepadan di dunia kerja. |
| **S4** | **Orang Tua / Wali** (Orang tua siswa SMA/SMK atau mahasiswa asal daerah sasaran) | 15% – 20% | 18 – 28 responden | Menangkap pertimbangan penyandang dana (*economic buyer*) terkait kewajaran biaya, transparansi cicilan, akreditasi, keamanan merantau, dan citra institusi. |
| **S5** | **Pekerja / Masyarakat Non-Kuliah** (Termasuk yang memilih opsi *Tidak Berencana/Tidak Berminat Kuliah*) | 10% – 15% | 12 – 20 responden | Menangkap sudut pandang *non-consumer* (skeptis kuliah): akar hambatan struktural, *opportunity cost* waktu, dan alasan mengapa kuliah di PTS dinilai tidak *worth it* dibanding langsung bekerja atau sertifikasi. |
| **TOTAL** | **Seluruh Segmen per Daerah** | **100%** | **100 – 150 responden** | **Total 2 Daerah: 200 – 300 responden valid (1.600 – 2.400 unit teks terbuka D1–D8)** |

### 3.3 Protokol Khusus untuk Segmen Non-Consumer (S5)

Sesuai ketetapan instrumen Blok A, responden yang memilih skema pembiayaan *"Tidak Berencana / Tidak Berminat Kuliah"* **tidak dikeluarkan (*screened out*)** dari survei. Sistem Web Form tetap mengarahkan mereka ke seluruh pertanyaan Blok B (D1–D8) dengan konteks pertanyaan umum mengenai kuliah di PTS. Keputusan desain ini krusial karena dalam pemasaran strategis (Kotler et al., 2026), memahami alasan penolakan dari pasar yang tidak terkonversi (*non-consumer*) sering kali mengungkap hambatan nilai terbesar (seperti persepsi biaya mahal yang tidak sebanding dengan upah lokal atau ketidaksesuaian jadwal kuliah dengan jam kerja) yang tidak terlihat jika survei hanya menyasar peminat kuliah.

---

## 4. Protokol Instrumen dan Aturan Bebas Bias Merek

Meskipun rincian antarmuka teknis dibangun oleh tim rekayasa pada tahap implementasi sistem, rancangan pengumpulan data menetapkan aturan wajib berikut pada instrumen Web Form Fase 1 (Laravel 11/12 + Livewire v3 + Tailwind CSS + Alpine.js + PostgreSQL):

1. **Aturan Bebas Bias Merek (*Brand-Blind Framing*):** Seluruh teks pengantar, instruksi, dan 8 butir pertanyaan Blok B wajib menggunakan frasa **"kuliah di Perguruan Tinggi Swasta (PTS) secara umum"**. Penyebutan nama **Universitas Bhinneka Nusantara (UBHINUS)**, logo kampus, atau afiliasi pemasaran UBHINUS **dilarang mutlak** di seluruh halaman survei agar tidak memicu bias kesopanan (*social desirability bias*) maupun prasangka terhadap satu merek kampus.
2. **Mekanisme Antarmuka *Mobile-First* 1 Pertanyaan per Layar:** Mengacu pada *Tailored Design Method* (Dillman et al., 2014) serta temuan kualitas pertanyaan terbuka (Bernhard-Harrer & Pfaff, 2025; Paleardi & Novello, 2025), formulir web disajikan satu pertanyaan per layar dengan *progress bar* yang jelas untuk mencegah kelelahan visual di ponsel.
3. **Format Input Baku Blok B (D1–D8):** Setiap butir dimensi *worth it* mewajibkan dua langkah berurutan dalam satu layar:
   - Langkah 1: Pemilihan satu tombol sikap kasual (`Ya, Worth It`, `Gak sih`, `Netral / Tergantung`).
   - Langkah 2: Pengetikan manual alasan murni di kotak teks terbuka dengan validasi panjang minimal **15–20 karakter** (disertai panduan ringkas di layar: *"Tuliskan alasan jujurmu dalam 1–3 kalimat singkat"*).
4. **Penempatan *Attention Check*:** Disisipkan 1 butir pengecekan perhatian secara wajar di antara transisi Blok A dan Blok B (atau di tengah alur tanpa mengganggu konteks) untuk menyaring pengisian acak otomatis.
5. **Pelacakan Metadata Non-Intrusif:** Sistem secara otomatis mencatat `started_at`, `submitted_at`, durasi pengisian per layar dan total (`duration_seconds`), kode kanal distribusi (`channel_code` via parameter URL `?src=...`), dan status validasi *data hygiene* ke basis data PostgreSQL.

---

## 5. Strategi Distribusi Kanal dan Pengendalian Bias Sampling

Distribusi tautan survei daring dirancang berdasarkan prinsip *Social Exchange Theory* (Dillman et al., 2014): meningkatkan kepercayaan responden melalui legitimasi akademik riset Magister Manajemen, meminimalkan beban waktu pengisian (target 5–8 menit), dan memberikan apresiasi insentif yang wajar tanpa memicu pemburu hadiah (*survey bots*).

### 5.1 Arsitektur Empat Kanal Distribusi

> **Catatan Sifat Rekomendasi Strategi:** Tabel empat kanal distribusi di bawah ini disusun sebagai **rekomendasi strategi penyebaran yang bersifat fleksibel**, bukan keharusan prosedural yang kaku dalam pelaksanaan penelitian ini. Di lapangan, peneliti dapat memanfaatkan kanal-kanal tersebut secara terarah, maupun tetap membuka opsi **penyebaran secara merata (pukul rata)** ke seluruh kanal yang paling mudah dan realistis dijangkau di daerah sasaran guna memenuhi target kuota sampel.

Setiap kanal dapat diberikan tautan pelacakan unik (`?region=batu&src=...` atau `?region=blitar&src=...`) agar dasbor pemantauan dapat melacak kontribusi setiap kanal terhadap keterisian lima segmen kuota secara *real-time*.

| Kanal Distribusi (Rekomendasi) | Target Segmen Utama | Mekanisme Operasional Lapangan | Mitigasi Bias Kanal |
|---|---|---|---|
| **Kanal 1: Sekolah Menengah & Komite Wali Murid** (SMA/SMK/MA Negeri & Swasta di Batu dan Blitar) | **S1** (Calon Mahasiswa) & **S4** (Orang Tua/Wali) | Koordinasi dengan Guru BK, Wakil Kepala Sekolah Bidang Kesiswaan, atau pengurus OSIS untuk menyebarkan tautan ke grup kelas XII dan grup paguyuban/komite orang tua murid. | Menyertakan minimal 3–4 jenis sekolah berbeda per daerah (SMA umum, SMK vokasi, dan MA) agar tidak didominasi satu latar belakang jurusan atau tingkat ekonomi saja. |
| **Kanal 2: Komunitas Lokal & Organisasi Pemuda Daerah** | **S2** (Mahasiswa Aktif), **S3** (Alumni Muda), & **S5** (Pekerja/Non-Kuliah) | Distribusi melalui Karang Taruna kecamatan/kelurahan, komunitas hobi/minat (IT/coding, musik, olahraga, desain), komunitas UMKM muda, serta forum ikatan mahasiswa daerah asal Batu dan Blitar. | Menyeimbangkan komunitas berbasis hobi/kreatif dengan komunitas berbasis kewilayahan agar aspirasi tidak hanya datang dari kalangan tertentu. |
| **Kanal 3: Media Sosial & Iklan *Geotargeted*** (Instagram, TikTok, Facebook Lokal) | **S1** (*Gap Year*), **S4** (Orang Tua), & **S5** (Pekerja/Non-Kuliah) | Penayangan konten ajakan riset singkat dan iklan berbayar *geofencing* khusus pengguna berdomisili di radius Kota Batu dan Kota/Kabupaten Blitar dengan segmentasi usia 17–24 tahun (pemuda/pekerja) dan 38–55 tahun (orang tua). | Mengarahkan iklan hanya untuk menutup segmen yang sulit dijangkau secara luring (terutama pekerja non-kuliah dan *gap year*); membatasi frekuensi agar tidak memicu pengisian ganda. |
| **Kanal 4: *Snowballing* Terkendali (*Chain Referral*)** | Seluruh Segmen (**S1–S5**), khususnya **S3** & **S4** | Di layar akhir setelah pengisian tuntas, responden diajak membagikan tautan unik ke 1–2 kerabat atau rekan kerja yang berdomisili di Batu atau Blitar, terutama dari segmen yang kuotanya masih kurang. | Membatasi maksimal rujukan aktif per lingkaran pertemanan (*cluster cap*) agar sampel tidak terkumpul di satu lingkungan sosial atau satu sekolah saja. |

### 5.2 Alur Kendali Distribusi dan Pemantauan Kuota

```mermaid
flowchart TD
    Start["Peluncuran Web Form Fase 1 (Link Unik per Kanal)"] --> Dist["Distribusi 4 Kanal: Sekolah, Komunitas, Geo-Ads, Snowball"]
    Dist --> Masuk["Respons Masuk ke PostgreSQL"]
    Masuk --> Hygiene["Auto-Screening Awal: Domisili, Kelengkapan, Speeding, Attention Check"]
    Hygiene -->|"Lolos Awal"| Dashboard["Pemantauan Dasbor Kuota per Daerah dan Segmen (S1-S5)"]
    Hygiene -->|"Gagal"| LogTolak["Tandai Status Rejected + Catat Alasan di Audit Log"]
    Dashboard --> CekKuota{"Apakah Kuota Segmen dan Daerah Tercapai (100-150 Valid)?"}
    CekKuota -->|"Belum: Segmen Tertentu Kurang"| Adjust["Rekalibrasi Kanal: Aktifkan Geo-Ads / Target Snowball pada Segmen Kurang"]
    Adjust --> Dist
    CekKuota -->|"Sudah: Semua Segmen Terpenuhi"| Freeze["Tutup Pengumpulan Data dan Bekukan Korpus untuk Audit Manual"]
```

### 5.3 Kebijakan Insentif dan Etika Pengumpulan Data

1. **Insentif Terkendali:** Untuk mendorong partisipasi jujur tanpa menarik pengisi asal-asalan, apresiasi diberikan dalam bentuk undian *e-wallet* atau pulsa bernilai wajar (misal untuk 10–15 responden terpilih per daerah yang lolos seluruh tahap *data hygiene*) dan/atau ringkasan infografis hasil survei tren pendidikan daerah bagi sekolah/komunitas mitra.
2. **Pemisahan Data Identitas (*Zero-PII Corpus*):** Pada layar pembuka, responden membaca lembar persetujuan singkat (*informed consent*) yang menjelaskan bahwa penelitian bersifat akademik, sukarela, dan rahasia. Apabila responden mengisi nomor telepon/email di layar paling akhir untuk keperluan undian apresiasi, kolom tersebut disimpan pada tabel terpisah dan **tidak pernah dikirim** ke *pipeline* AI Gateway pada Fase 2.

---

## 6. Jadwal Eksekusi Terperinci (Bulan 1 hingga Bulan 2)

Pelaksanaan Fase 1 menempati dua bulan pertama dari total horizon 6 bulan penelitian, selaras dengan *roadmap* pada Baseline Penelitian Versi 4.0.

| Periode | Minggu | Fokus Kegiatan Utama | Aktivitas Operasional Konkret | Target Keluaran (*Deliverable*) |
|---|---|---|---|---|
| **Bulan 1** | **Minggu 1** | Finalisasi Instrumen & Administrasi Izin | 1. Mengunci redaksi final Blok A, *attention check*, dan Blok B (D1–D8) bebas bias merek.<br>2. Mengurus surat pengantar resmi riset dari program studi Magister Manajemen untuk sekolah, kelurahan/komunitas, dan pihak terkait di Batu serta Blitar. | Naskah final instrumen kuesioner Fase 1; Surat izin riset terbit. |
| **Bulan 1** | **Minggu 2** | Pembangunan Web Form & Pemetaan Mitra Kanal | 1. Implementasi Web Form Fase 1 (Laravel 11/12 + Livewire v3 + PostgreSQL) beserta pelacakan metadata durasi dan kode kanal.<br>2. Pemetaan daftar kontak awal sekolah (SMA/SMK/MA), karang taruna, dan komunitas lokal di Kota Batu dan Blitar. | Prototipe Web Form di *staging*; Daftar mitra kanal terverifikasi (minimal 6–8 titik per daerah). |
| **Bulan 1** | **Minggu 3** | *Pilot Test* & *Cognitive Interviewing* | 1. Uji coba sistem terhadap 10–15 responden uji coba (mewakili siswa, mahasiswa, orang tua, dan pekerja) menggunakan metode *cognitive interviewing* (Dillman et al., 2014).<br>2. Menguji keterbacaan bahasa tombol sikap, kenyamanan mengetik 15–20 karakter di ponsel, serta akurasi pencatatan waktu dan filter otomatis. | Laporan hasil *pilot test*; Data uji coba dibersihkan dari tabel produksi. |
| **Bulan 1** | **Minggu 4** | Perbaikan Pasca-Pilot & *Go-Live* Awal | 1. Penyesuaian redaksi kalimat yang membingungkan berdasarkan temuan *pilot test*.<br>2. Pembekuan versi instrumen produksi dan peluncuran resmi (*Go-Live*) ke mitra kanal awal di Batu dan Blitar. | Web Form Fase 1 *live* tanpa kendala teknis; Gelombang awal respons mulai masuk. |
| **Bulan 2** | **Minggu 5** | Eksekusi Gelombang 1 (Kanal Sekolah & Komunitas) | 1. Penyebaran aktif melalui Guru BK/OSIS di sekolah sasaran dan pengurus komunitas lokal di Batu dan Blitar.<br>2. Pemantauan harian dasbor kuota untuk melihat kecepatan masuknya data per segmen. | Tercapai minimal 40%–50% dari target kuota (sekitar 50–70 respons bersih per daerah). |
| **Bulan 2** | **Minggu 6** | Eksekusi Gelombang 2 (*Geo-Ads* & *Snowballing*) | 1. Mengaktifkan iklan *geotargeted* media sosial khusus Batu dan Blitar untuk menjaring segmen pekerja/non-kuliah (S5), *gap year* (S1), dan orang tua (S4).<br>2. Mengoptimalkan tautan rujukan *snowballing* pada segmen yang masih tertinggal. | Tercapai minimal 75%–85% dari target kuota (sekitar 85–115 respons bersih per daerah). |
| **Bulan 2** | **Minggu 7** | Penutupan Celah Kuota (*Gap-Filling*) & *Auto-Screening* | 1. Menghentikan promosi pada segmen yang sudah penuh (misal jika mahasiswa aktif S2 sudah melebihi kuota) dan memfokuskan distribusi hanya pada segmen yang kurang.<br>2. Menjalankan *script/query* penyaringan otomatis (*speeding*, *incomplete*, *attention check*, duplikasi teks). | Target *gross submission* (130–180/daerah) terpenuhi; Daftar kandidat respons bersih hasil *auto-screening*. |
| **Bulan 2** | **Minggu 8** | Audit Manual *Data Hygiene* & Pembekuan Korpus | 1. Peneliti melakukan audit manual pada teks terbuka (deteksi *gibberish*, jawaban tidak nyambung, atau indikasi *copy-paste* halus).<br>2. Menyusun laporan ringkas statistik penyaringan data dan membekukan korpus teks bersih (`valid_clean`). | **Korpus Teks Bersih Final**: minimal **100–150 responden valid per daerah** (total 200–300 responden valid) siap diproses ke Fase 2 pada Bulan 3. |

---

## 7. Protokol Pembersihan Data (*Data Hygiene*) Teknis dan Manual

Mengacu pada standar evaluasi kualitas data survei daring dari Gottfried (2024) serta bukti empiris kualitas panjang dan substansi teks terbuka dari Paleardi dan Novello (2025), seluruh data masuk wajib melewati dua lapis penyaringan sebelum dinyatakan valid untuk masuk ke analisis AI Fase 2.

### 7.1 Kriteria Eksklusi Lapis 1 (Penyaringan Otomatis di Sistem)

Sistem basis data dan aplikasi Laravel menandai respons sebagai `auto_rejected` secara otomatis apabila memenuhi salah satu kondisi berikut:

1. **Pengisian Tidak Tuntas (*Incomplete Submission*):**
   - Status pengisian tidak mencapai layar akhir (`submitted_at IS NULL`) atau terdapat kurang dari 8 butir jawaban pada Blok B (D1–D8).
2. **Kecepatan Pengisian Tidak Wajar (*Speeding*):**
   - Total durasi penyelesaian survei (`submitted_at - started_at`) kurang dari **60 detik** (`duration_seconds < 60`). Dengan 4–5 butir Blok A ditambah 8 butir Blok B yang mewajibkan pengetikan manual minimal 15–20 karakter per butir, waktu pengisian wajar manusia berada pada kisaran 3 hingga 8 menit; durasi di bawah 60 detik mengindikasikan pengisian asal-asalan tanpa membaca pertanyaan.
3. **Kegagalan Pengecekan Perhatian (*Failed Attention Check*):**
   - Responden memilih opsi yang salah pada 1 butir *attention check* yang disisipkan (`attention_check_passed = FALSE`).
4. **Domisili di Luar Wilayah Sasaran (*Out-of-Region*):**
   - Responden memilih domisili di Blok A selain Kota Batu maupun Kota/Kabupaten Blitar (`region_code NOT IN ('BATU', 'BLITAR')`).
5. **Anomali Teknis Panjang Teks dan Duplikasi Lintas Butir:**
   - Panjang teks di bawah batas minimal 15 karakter pada lebih dari 2 butir Blok B (meski telah dicegah di antarmuka *frontend*).
   - Terdeteksi pengulangan string identik (*exact copy-paste*) yang sama persis di mayoritas butir D1–D8 dalam satu `respondent_id` (misalnya menempelkan kalimat *"ya bagus sih menurutku"* yang sama persis pada 4 butir atau lebih).
   - Deteksi pola karakter acak berulang (*keyboard mashing*, misalnya string tanpa spasi sepanjang > 15 karakter atau pengulangan satu huruf > 5 kali berturut-turut seperti `aaaaaa` atau `asdfghjkl`).

### 7.2 Kriteria Eksklusi Lapis 2 (Audit Manual oleh Peneliti)

Respons yang lolos Lapis 1 berstatus `pending_manual_review` dan diperiksa secara manual oleh peneliti untuk menangkap cacat semantik yang sering lolos dari aturan berbasis string:

1. **Jawaban Teks Tidak Bermakna (*Semantic Gibberish* / Konten Kosong Makna):**
   - Kalimat panjang tetapi tidak menjawab substansi pertanyaan (contoh: mengetik *"saya tidak tahu mau jawab apa tapi harus diisi minimal dua puluh huruf yaudah ini saya ketik saja"*).
2. **Ketidaksesuaian Polaritas Tombol Sikap dan Alasan Teks (*Contradictory Entry*):**
   - Pengecekan silang terhadap anomali ekstrem, misalnya memilih `Gak sih` namun menuliskan alasan pujian penuh tanpa nuansa kritik, atau sebaliknya, yang menunjukkan salah klik akibat ketergesa-gesaan. (Catatan: jika tombol `Netral / Tergantung` disertai penjelasan pro-kontra, hal tersebut **valid** dan tidak dibuang).
3. **Indikasi Jawaban Generik Salinan AI (*AI-Generated Boilerplate*):**
   - Jawaban yang seluruh butirnya (D1–D8) berstruktur terlalu seragam, kaku seperti daftar poin ensiklopedia, dan kehilangan bahasa alami lokal masyarakat daerah (*customer language* menurut kriteria 4C Kabel et al., 2024).
4. **Pengiriman Ganda (*Duplicate Respondent*):**
   - Peneliti memeriksa kesamaan kombinasi profil Blok A, kemiripan gaya penulisan ekstrem, dan stempel waktu berdekatan untuk mencegah satu orang mengisi berkali-kali demi mengejar undian insentif.

### 7.3 Alur Keputusan dan Pencatatan Status *Data Hygiene*

```mermaid
flowchart TD
    Raw["Data Masuk Mentah (status: raw)"] --> L1A{"Tuntas dan Domisili Batu/Blitar?"}
    L1A -->|"Tidak"| R1["status: auto_rejected (incomplete / out_of_region)"]
    L1A -->|"Ya"| L1B{"Durasi >= 60 detik dan Lulus Attention Check?"}
    L1B -->|"Tidak"| R2["status: auto_rejected (speeding / failed_attention_check)"]
    L1B -->|"Ya"| L1C{"Lolos Cek Panjang Teks dan Anti-Copy-Paste?"}
    L1C -->|"Tidak"| R3["status: auto_rejected (gibberish_pattern / duplicate_text)"]
    L1C -->|"Ya"| L2["status: pending_manual_review (Audit Semantik Peneliti)"]
    L2 --> L2A{"Apakah Jawaban Bermakna dan Otentik?"}
    L2A -->|"Tidak: Filler / AI Boilerplate / Ganda"| R4["status: manual_rejected + Catat Alasan"]
    L2A -->|"Ya: Suara Pasar Murni"| Clean["status: valid_clean (Siap Ekstraksi AI Fase 2)"]
```

### 7.4 Standar Pelaporan Log Pembersihan Data (Untuk Bab IV Tesis)

Seluruh penyaringan data tidak boleh dilakukan secara diam-diam tanpa jejak. Sistem wajib menyimpan catatan jumlah data pada setiap tahap agar dapat disajikan dalam tabel akuntabilitas data pada Bab IV tesis:

| Tahap Penyaringan | Kriteria Eksklusi | Kode Status di DB | Kota Batu (Target/Aktual) | Kota/Kab. Blitar (Target/Aktual) | Total |
|---|---|---|---|---|---|
| **Total Respons Masuk (*Gross*)** | Seluruh sesi yang dimulai | `all_sessions` | `[Diisi saat eksekusi]` | `[Diisi saat eksekusi]` | `[...]` |
| **Eksklusi Otomatis 1** | Tidak tuntas (*incomplete*) | `auto_rejected:incomplete` | `[...]` | `[...]` | `[...]` |
| **Eksklusi Otomatis 2** | Domisili luar Batu/Blitar | `auto_rejected:out_of_region` | `[...]` | `[...]` | `[...]` |
| **Eksklusi Otomatis 3** | *Speeding* (< 60 detik) | `auto_rejected:speeding` | `[...]` | `[...]` | `[...]` |
| **Eksklusi Otomatis 4** | Gagal *attention check* | `auto_rejected:failed_attention` | `[...]` | `[...]` | `[...]` |
| **Eksklusi Otomatis 5** | Pola *gibberish* / *copy-paste* | `auto_rejected:pattern_invalid` | `[...]` | `[...]` | `[...]` |
| **Eksklusi Manual** | Filler tak bermakna / ganda / AI | `manual_rejected` | `[...]` | `[...]` | `[...]` |
| **Korpus Bersih Final (*Valid*)** | Lolos seluruh tahap | `valid_clean` | **Min. 100–150** | **Min. 100–150** | **200–300** |

---

## 8. Spesifikasi Struktur Data Minimal untuk Kesiapan Fase 2

Agar data hasil Fase 1 langsung dapat dikonsumsi oleh *pipeline* Python LLM Fase 2 melalui AI Gateway tanpa transformasi ulang yang rumit, tabel utama respons survei (`survey_responses` dan `survey_answers`) pada PostgreSQL wajib mengunci struktur metadata berikut:

1. **Tabel `survey_responses` (Header per Responden):**
   - `id` (UUID, *Primary Key* — berfungsi sebagai `respondent_id` resmi saat kutipan verbatim diverifikasi pada Fase 2).
   - `region_code` (ENUM: `BATU`, `BLITAR`, `OTHER`).
   - `segment_code` (ENUM: `S1_CALON_MHS`, `S2_MHS_AKTIF`, `S3_ALUMNI`, `S4_ORANG_TUA`, `S5_PEKERJA_NON_KULIAH`).
   - `financing_plan` (ENUM: `MANDIRI_ORTU`, `BEASISWA_PENUH`, `PARSIAL_KERJA`, `TIDAK_BERENCANA_KULIAH`).
   - `mobility_preference` (ENUM: `DAERAH_ASAL`, `KOMUTER`, `MERANTAU`, `TIDAK_BERENCANA_KULIAH`).
   - `channel_source` (VARCHAR: kode pelacakan kanal distribusi, misal `SEKOLAH_SMAN1_BATU`, `ADS_BLITAR_S5`, `SNOWBALL`).
   - `started_at`, `submitted_at` (TIMESTAMP), `duration_seconds` (INTEGER).
   - `attention_check_passed` (BOOLEAN).
   - `hygiene_status` (ENUM: `raw`, `auto_rejected`, `pending_manual_review`, `manual_rejected`, `valid_clean`).
   - `rejection_reason` (VARCHAR nullable).

2. **Tabel `survey_answers` (Detail Butir D1–D8 per Responden):**
   - `id` (UUID, *Primary Key*).
   - `response_id` (UUID, *Foreign Key* ke `survey_responses.id`).
   - `dimension_code` (ENUM: `D1_BIAYA`, `D2_OPPORTUNITY_COST`, `D3_DOSEN_BELAJAR`, `D4_KOMUNITAS`, `D5_FASILITAS_AKSES`, `D6_KARIER`, `D7_CITRA_LAYANAN`, `D8_UNPROMPTED`).
   - `stance` (ENUM: `YA_WORTH_IT`, `GAK_SIH`, `NETRAL_TERGANTUNG`).
   - `reason_text` (TEXT — teks murni ketik manual responden, tanpa modifikasi ejaan di tabel mentah untuk menjaga keaslian verifikasi kutipan *provenance check* di Fase 2).
   - `char_length` (INTEGER).

Dengan struktur terpisah dan terverifikasi ini, seluruh korpus yang berstatus `valid_clean` dapat diekspor atau dibaca langsung oleh *worker* Python Fase 2 berdasarkan `region_code` (`BATU` vs `BLITAR`) dengan jaminan 100% keterlusuran (*traceability*) hingga ke tingkat `respondent_id`.

---

## 9. Daftar Rujukan Inti (Terkurasi dari 50 Literatur Tesis)

Seluruh landasan konseptual dan prosedural pada rancangan pengumpulan data ini merujuk secara ketat pada korpus literatur inti tesis:
- Bernhard-Harrer, J., & Pfaff, K. (2025). Question form matters: Examining trust in government through open and closed survey items. *Journal of Survey Statistics and Methodology*, 13(4), 370–392.
- Björkum, K., & Basic, G. (2024). Conditions for higher education study: the perspectives of prospective students from rural areas. *Educational Research*, 66(4), 448–465.
- Braun, V., & Clarke, V. (2022). *Thematic analysis: A practical guide*. SAGE Publications.
- Brownie, S., Yan, A.-R., Broman, P., Comer, L., & Blanchard, D. (2025). Geographic location of students and course choice, completion, and achievement in higher education: A scoping review. *Equity in Education & Society*, 4(1), 92–112.
- Chong, P.-Y., Kam, A. J.-Y., & Tham, S.-Y. (2024). Factors influencing international students' perceived value and satisfaction at private universities in Malaysia. *Tuning Journal for Higher Education*, 11(2), 255–334.
- Dillman, D. A., Smyth, J. D., & Christian, L. M. (2014). *Internet, phone, mail, and mixed-mode surveys: The tailored design method* (4th ed.). John Wiley & Sons.
- Gottfried, J. (2024). Practices in data-quality evaluation: A large-scale review of online survey studies published in 2022. *Advances in Methods and Practices in Psychological Science*, 7(2), 1–7.
- Hutagalung, I. N. E., Maharani, A., & Widokarti, J. R. (2025). Analisis Segmentasi Pasar terhadap Preferensi Perguruan Tinggi Swasta di Kabupaten Tapanuli Utara dengan Kelompok Referensi sebagai Mediator. *Jurnal EMT KITA*, 9(4), 1834–1849.
- Kabel, D., Martin, J., Elg, M., & Witell, L. (2024). Capturing the voice of the customer: focus groups versus netnography? *Total Quality Management & Business Excellence*, 35(11–12), 1359–1377.
- Kotler, P., Keller, K. L., & Chernev, A. (2026). *Marketing management* (17th ed.). Pearson Education.
- Paleardi, F., & Novello, M. (2025). From words to categories: Data quality and the methodological value of open-ended questions in classifying economic activities. *Quality & Quantity*.
- Retamosa, M., Millán, A., & García, J. A. (2022). The journey towards finding your favourite university. A segmentation study based on selection criteria. *Journal of Marketing for Higher Education*.
- Zeithaml, V. A., Bitner, M. J., & Gremler, D. D. (2006). *Services Marketing: Integrating Customer Focus Across the Firm* (4th ed., International ed.). McGraw-Hill/Irwin.
