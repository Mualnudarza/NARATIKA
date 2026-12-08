from typing import Any


def build_default_form_config(
    region_name: str, badge_label: str, welcome_title: str
) -> dict[str, Any]:
    """Konfigurasi default form survei per daerah (editable layaknya Google Form di DB)."""
    return {
        "welcome": {
            "badge_label": badge_label,
            "estimated_time_label": "Estimasi waktu: 5–7 menit",
            "title": welcome_title,
            "subtitle": (
                f"Kami sedang meneliti pandangan nyata masyarakat {region_name} tentang kelayakan kuliah di "
                "Perguruan Tinggi Swasta (PTS) secara umum. Tidak ada jawaban benar atau salah—yang kami cari "
                "adalah pendapat jujur dari sudut pandang kamu sendiri."
            ),
            "consent_label": (
                "Saya bersedia berpartisipasi secara sukarela dan memahami bahwa jawaban saya akan "
                "dianalisis secara anonim untuk riset akademik."
            ),
        },
        "part1": [
            {
                "id": "A1",
                "field": "domicile_choice",
                "type": "binary_domicile",
                "prompt": "Saat ini kamu berdomisili (tinggal menetap/sekolah/kerja) di mana?",
                "options": [
                    {"value": "in_region", "label": region_name},
                    {"value": "outside_region", "label": f"Luar {region_name}"},
                ],
                "sub_question": {
                    "field": "subdistrict_name",
                    "show_when": "in_region",
                    "label": "Di kecamatan mana kamu tinggal saat ini? (Opsional)",
                    "placeholder": "Contoh: Batu / Bumiaji / Junrejo / Kepanjenkidul",
                },
                "allow_other": False,
                "is_required": True,
            },
            {
                "id": "A2",
                "field": "status_segment",
                "type": "single_choice",
                "prompt": "Mana yang paling menggambarkan statusmu saat ini?",
                "options": [
                    {"value": "siswa_sma_smk", "label": "Siswa SMA/SMK/MA kelas XII (atau sederajat)"},
                    {"value": "gap_year", "label": "Lulusan SMA/SMK/MA sedang menunda kuliah (gap year)"},
                    {"value": "mahasiswa_aktif", "label": "Mahasiswa aktif (PTS atau PTN)"},
                    {"value": "alumni_muda", "label": "Alumni muda / lulusan perguruan tinggi"},
                    {"value": "orang_tua_wali", "label": "Orang tua / wali siswa atau calon mahasiswa"},
                    {"value": "pekerja_masyarakat", "label": "Pekerja / wirausaha / masyarakat umum"},
                ],
                "allow_other": True,
                "other_label": "Tuliskan statusmu saat ini",
                "other_placeholder": "Contoh: Santri / Guru / Calon mahasiswa pindahan...",
                "is_required": True,
            },
            {
                "id": "A3",
                "field": "funding_scheme",
                "type": "single_choice",
                "prompt": "Jika berbicara soal kuliah, skema pembiayaan mana yang paling sesuai dengan rencanamu atau kondisimu saat ini?",
                "options": [
                    {"value": "biaya_mandiri_ortu", "label": "Biaya mandiri / dibiayai penuh oleh orang tua atau keluarga"},
                    {"value": "beasiswa_penuh", "label": "Mengandalkan beasiswa penuh (KIP-Kuliah / yayasan)"},
                    {"value": "beasiswa_parsial_kerja", "label": "Beasiswa parsial / kuliah sambil bekerja / cicilan bertahap"},
                    {"value": "tidak_berencana_kuliah", "label": "Tidak berencana atau tidak berminat kuliah"},
                ],
                "allow_other": True,
                "other_label": "Tuliskan skema pembiayaanmu",
                "other_placeholder": "Contoh: Dibiayai instansi tempat kerja / bantuan desa...",
                "is_required": True,
            },
            {
                "id": "A4",
                "field": "mobility_preference",
                "type": "single_choice",
                "prompt": "Terkait lokasi dan jarak kampus, mana yang paling kamu pilih atau jalani?",
                "options": [
                    {"value": "tetap_di_daerah", "label": "Kuliah di kampus yang ada di kota/kabupaten asal saja"},
                    {"value": "komuter", "label": "Pulang-pergi (komuter) harian ke kota terdekat"},
                    {"value": "merantau_kota_sekitar", "label": "Merantau dan tinggal di kos/kontrakan di kota lain"},
                    {"value": "hybrid_fleksibel", "label": "Kuliah sistem fleksibel (hybrid / daring / akhir pekan)"},
                    {"value": "tidak_berencana_kuliah", "label": "Tidak berencana kuliah"},
                ],
                "allow_other": True,
                "other_label": "Tuliskan preferensi lokasi/jarakmu",
                "other_placeholder": "Contoh: Kuliah penuh daring dari luar kota...",
                "is_required": True,
            },
            {
                "id": "A5",
                "field": "info_channel",
                "type": "single_choice",
                "prompt": "Dari mana kamu atau orang di sekitarmu paling sering mencari informasi saat mempertimbangkan pilihan kampus?",
                "options": [
                    {"value": "media_sosial", "label": "Media sosial (TikTok, Instagram, YouTube)"},
                    {"value": "keluarga_teman_alumni", "label": "Cerita atau rekomendasi keluarga, teman, dan alumni"},
                    {"value": "guru_bk_sekolah", "label": "Guru BK / sosialisasi sekolah"},
                    {"value": "web_google", "label": "Situs web resmi kampus atau pencarian Google"},
                    {"value": "tidak_pernah", "label": "Tidak pernah mencari informasi kampus"},
                ],
                "allow_other": True,
                "other_label": "Tuliskan sumber informasi lainnya",
                "other_placeholder": "Contoh: Pameran pendidikan / spanduk daerah...",
                "is_required": True,
            },
            {
                "id": "AC1",
                "field": "attention_check",
                "type": "attention_check",
                "prompt": 'Pengecekan Fokus Singkat: Untuk memastikan kamu membaca pertanyaan dengan saksama, silakan pilih jawaban "Pilihan Ketiga: Saya Membaca Dengan Teliti" di bawah ini.',
                "options": [
                    {"value": "opsi_1", "label": "Pilihan Pertama: Saya sering terburu-buru"},
                    {"value": "opsi_2", "label": "Pilihan Kedua: Saya asal memilih saja"},
                    {"value": "opsi_3", "label": "Pilihan Ketiga: Saya Membaca Dengan Teliti"},
                    {"value": "opsi_4", "label": "Pilihan Keempat: Saya tidak yakin"},
                ],
                "correct_value": "opsi_3",
                "allow_other": False,
                "is_required": True,
            },
        ],
        "part2": [
            {
                "code": "D1",
                "vignette": (
                    "Bayangkan ada sebuah Perguruan Tinggi Swasta dengan biaya masuk/uang gedung sekitar "
                    "Rp12.000.000, biaya SPP bulanan sekitar Rp750.000–Rp2.000.000, serta biaya tambahan "
                    "sekitar Rp250.000–Rp1.000.000 untuk setiap mata kuliah yang diambil. Dalam satu semester, "
                    "mahasiswa umumnya mengambil sekitar 6–8 mata kuliah. Di sisi lain, kampus tersebut "
                    "menyediakan skema cicilan bulanan tanpa bunga dan potongan biaya bagi mahasiswa "
                    "berprestasi atau yang aktif membantu kegiatan kampus."
                ),
                "prompt": "Dengan kisaran biaya dan skema keringanan seperti itu, apakah kuliah di Perguruan Tinggi Swasta tersebut terasa worth it (sepadan) menurutmu?",
                "has_stance": True,
                "reason_label": "Apa alasan utamamu memilih jawaban di atas?",
                "placeholder": "Contoh: Menurut saya worth it asalkan uang SPP transparan dan ada cicilan bulanan, atau sebaliknya tetap terasa berat karena...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D2",
                "vignette": (
                    "Sebuah program sarjana (S1) di Perguruan Tinggi Swasta menuntut komitmen waktu sekitar "
                    "3,5 hingga 4 tahun penuh sebelum lulus, padahal di waktu yang sama seseorang sebenarnya "
                    "bisa langsung bekerja, berwirausaha, atau ikut kursus keahlian singkat 3–6 bulan untuk "
                    "segera mendapat penghasilan. Namun, memiliki ijazah S1 sering kali membuka peluang jenjang "
                    "karier dan batas gaji awal yang lebih tinggi di banyak perusahaan."
                ),
                "prompt": "Jika menimbang waktu 4 tahun beserta peluang kariernya, apakah kuliah di Perguruan Tinggi Swasta tetap terasa worth it (sepadan) bagimu atau orang di daerahmu?",
                "has_stance": True,
                "reason_label": "Kenapa kamu menilai waktu 4 tahun itu sepadan atau tidak sepadan?",
                "placeholder": "Contoh: Di daerah sini cari kerja tetap butuh ijazah S1, atau lebih baik kerja dulu karena...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D3",
                "vignette": (
                    "Misalkan di sebuah Perguruan Tinggi Swasta, dosennya aktif membimbing mahasiswa di luar "
                    "jam kelas dan materi kuliahnya banyak memakai contoh kasus dunia kerja nyata. Akan tetapi, "
                    "standar tugas proyeknya cukup padat, menuntut kehadiran disiplin, dan ada kewajiban mengikuti "
                    "asistensi atau riset kecil bersama dosen sebelum ujian akhir."
                ),
                "prompt": "Sejauh pengalaman atau pengamatanmu terhadap Perguruan Tinggi Swasta pada umumnya, apakah kualitas pengajaran dan tuntutan belajar seperti itu bikin kuliah terasa worth it (sepadan)?",
                "has_stance": True,
                "reason_label": "Pengalaman atau harapan apa yang mendasari penilaianmu soal dosen dan materi kuliah?",
                "placeholder": "Contoh: Saya tidak masalah tugas padat asalkan dosennya enak diajak diskusi dan materinya praktik langsung...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D4",
                "vignette": (
                    "Bayangkan sebuah Perguruan Tinggi Swasta tidak hanya menyediakan ruang kelas, tetapi juga "
                    "menghidupkan berbagai komunitas pengembangan diri yang aktif (teknologi, bisnis/UMKM, musik, "
                    "bidang kepegawaian/HR, atau organisasi kreatif) beserta pembimbingnya. Namun, untuk aktif "
                    "di komunitas tersebut, mahasiswa harus rela meluangkan waktu sore atau akhir pekan di luar "
                    "jam kuliah dan kadang menanggung iuran kegiatan secara swadaya."
                ),
                "prompt": "Dibandingkan kampus yang hanya fokus datang-kuliah-pulang, apakah keberadaan komunitas seperti ini membuat kuliah di Perguruan Tinggi Swasta jauh lebih worth it (sepadan)?",
                "has_stance": True,
                "reason_label": "Ceritakan mengapa komunitas dan lingkungan pergaulan itu penting atau tidak terlalu berpengaruh bagimu.",
                "placeholder": "Contoh: Penting banget buat nambah relasi meski harus menyisihkan waktu akhir pekan, atau saya lebih fokus kuliah-pulang...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D5",
                "vignette": (
                    "Sebuah Perguruan Tinggi Swasta punya ruang praktik yang memadai dan menawarkan jadwal "
                    "fleksibel atau kuliah campuran (tatap muka dan online) agar mahasiswa daerah tidak perlu "
                    "setiap hari menempuh perjalanan 45–90 menit atau ngekos. Meski begitu, beberapa mata kuliah "
                    "praktikum tetap mewajibkan kehadiran fisik di kampus dan membutuhkan koneksi internet serta "
                    "perangkat pribadi yang stabil saat sesi online."
                ),
                "prompt": "Dalam kondisi seperti itu, apakah faktor kemudahan akses lokasi, fasilitas, dan opsi kuliah campuran membuat kuliah di Perguruan Tinggi Swasta terasa worth it (sepadan) bagimu?",
                "has_stance": True,
                "reason_label": "Faktor lokasi, jarak, fasilitas, atau jadwal kuliah fleksibel mana yang paling kamu rasakan pengaruhnya?",
                "placeholder": "Contoh: Kalau tidak perlu ngekos setiap hari biayanya jauh lebih hemat, asal jadwal praktikumnya jelas...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D6",
                "vignette": (
                    "Misalkan sebuah Perguruan Tinggi Swasta mewajibkan program magang kerja di perusahaan mitra, "
                    "memberi pendampingan sertifikat keahlian resmi, dan aktif menyalurkan lulusan lewat jaringan "
                    "alumni sebelum wisuda. Akan tetapi, ada biaya tambahan untuk uji sertifikasi profesi sekitar "
                    "Rp500.000–Rp1.500.000 serta syarat minimal nilai dan keaktifan proyek pengabdian sebelum "
                    "diizinkan mengikuti jalur penyaluran kerja tersebut."
                ),
                "prompt": "Dengan adanya jalur karier beserta biaya tambahan dan syarat tersebut, apakah hasil kuliah di Perguruan Tinggi Swasta terasa worth it (sepadan) untuk masa depan kerja atau usahamu?",
                "has_stance": True,
                "reason_label": "Menurutmu, dukungan karier seperti apa yang sepadan dengan syarat atau biaya tambahannya?",
                "placeholder": "Contoh: Tidak masalah bayar sertifikasi tambahan kalau memang terbukti dipakai perusahaan dan magangnya bukan formalitas...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D7",
                "vignette": (
                    "Bayangkan ada sebuah Perguruan Tinggi Swasta yang sudah terakreditasi baik dan lulusannya "
                    "dipercaya oleh perusahaan, tetapi proses pengurusan administrasinya masih lambat dan sering "
                    "butuh tatap muka—atau sebaliknya, layanan administrasinya serba cepat dan digital, namun "
                    "akreditasi program studinya masih baru sehingga sebagian orang tua masih ragu."
                ),
                "prompt": "Dalam situasi seperti ini, bagaimana pandanganmu soal pengaruh status akreditasi, nama baik di masyarakat, dan kecepatan layanan administrasi terhadap rasa worth it (sepadan) saat kuliah di Perguruan Tinggi Swasta?",
                "has_stance": True,
                "reason_label": "Mana yang lebih memengaruhi keputusanmu atau keluargamu: akreditasi, reputasi, atau kemudahan administrasi?",
                "placeholder": "Contoh: Orang tua saya lihat status resminya dulu karena takut ijazah tidak laku, tapi kalau adminnya ribet bikin malas...",
                "min_chars": 20,
                "max_chars": 600,
            },
            {
                "code": "D8",
                "vignette": (
                    "Bayangkan kamu atau keluargamu harus memilih satu Perguruan Tinggi Swasta dari sekian banyak "
                    "pilihan kampus yang ada saat ini, dengan segala pertimbangan biaya, waktu, jarak, pengorbanan, "
                    "dan masa depan di daerahmu."
                ),
                "prompt": "Kalau kamu hanya boleh menyebut 1 hal paling menentukan yang bikin kuliah di Perguruan Tinggi Swasta terasa benar-benar WORTH IT (sepadan) buat orang-orang di daerahmu, apa itu dan kenapa?",
                "has_stance": False,
                "reason_label": "Tuliskan 1 hal paling menentukan beserta alasannya (minimal 20 karakter):",
                "placeholder": "Contoh: Yang paling menentukan di daerah saya adalah biaya yang bisa dicicil sambil kerja dan jaminan magang yang jelas, karena...",
                "min_chars": 20,
                "max_chars": 600,
            },
        ],
        "thank_you": {
            "title": "Terima kasih banyak atas pendapat jujurmu!",
            "message": (
                f"Jawabanmu telah tersimpan dengan aman. Suara masyarakat dari {region_name} akan menjadi "
                "bahan analisis utama dalam merumuskan gambaran nyata mengenai kelayakan pendidikan tinggi "
                "swasta yang lebih relevan bagi kebutuhan lokal."
            ),
            "footer_note": "Kamu dapat menutup halaman peramban ini sekarang.",
        },
    }
