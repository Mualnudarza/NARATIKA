# LOG PERUBAHAN IMPLEMENTASI VS SPESIFIKASI AWAL (DOCS)

Dokumen ini mencatat seluruh deviasi arsitektur, alur kerja, dan penyesuaian instrumen survei pada implementasi **NARATIKA** dibandingkan cetak biru awal di `DOCS/` (yang tetap dipertahankan utuh).

---

## 1. Perubahan Tech Stack & Metodologi Kerja

| Aspek | Spesifikasi Awal (`DOCS/`) | Implementasi Aktual | Alasan Perubahan |
|---|---|---|---|
| **Frontend** | Laravel Blade + Livewire v3 + Tailwind CSS + Alpine.js | **Vite + React + TypeScript + `@astryxdesign/core` (`0.7.20`) + `@astryxdesign/theme-neutral`** | Menghilangkan latensi rendering server-side (~1 detik pada bind-mount Windows) dan memakai komponen aksesibel Astryx Neutral. |
| **Backend** | Laravel 11/12 (PHP) + Python FastAPI Worker terpisah | **Python 3.11+ FastAPI sebagai Backend Tunggal** | Menyatukan REST API, Auth/RBAC, Data Hygiene, Pipeline AI Fase 2, dan Panel Strategis Fase 3 dalam satu layanan cepat. |
| **Pendekatan Build** | Per-fase besar sekaligus | **Per-Sprint Fokus** (tuntas satu bagian sebelum lanjut ke bagian berikutnya) | Memastikan kualitas UX dan kesesuaian tiap modul sebelum melangkah ke modul berikutnya. |

---

## 2. Perubahan Instrumen & UX Form Survei (`DOCS/01-DESAIN-INSTRUMEN-KUESIONER-PASAR.md`)

1. **Tampilan Awal (Layar 0):**
   - Judul pertanyaan diubah menjadi pernyataan formal yang dapat diedit dari database (`welcome_title`): *"Memahami Persepsi Masyarakat terhadap Nilai Pendidikan Tinggi Swasta di Kota Batu"*.
   - Badge wilayah (`badge_label`) disimpan di database agar dapat diubah melalui modul Setup / Edit Setup.
   - Catatan 3 poin diringkas menjadi satu badge **`Estimasi waktu: 5–7 menit`** di pojok kanan atas kartu.
2. **Desain Visual & Interaksi Adaptif:**
   - Layout adaptif untuk desktop (`max-width: 880px`) dan mobile (penuh), dengan opsi pilihan ditata horizontal (`options-grid-2` dan `options-grid-3`).
   - Tema aksen kuning tegas `#fae345` (terinspirasi `satupersen.net`) pada *progress bar*, kotak **`BAYANGKAN SITUASI INI`** (tanpa ikon buku), pilihan terpilih, dan tombol navigasi panah kiri/kanan.
   - Animasi hover terangkat (`translateY(-2px)`) dengan bayangan lembut di sisi kiri, bawah, dan kanan tanpa outline hitam, serta sudut seragam `10px–12px`.
   - Menghilangkan badge identitas dimensi (`D1 · ...` s.d. `D8`) di layar responden.
3. **Opsi `"Lainnya"` pada Bagian 1 (`A2`–`A5`):**
   - Menambahkan opsi **`Lainnya (tuliskan manual)`** beserta kotak input teks kondisional yang tersimpan ke `respondents.other_details` (`JSONB`).
4. **Keseimbangan Skenario *Vignette* (`D1`–`D7`):**
   - Memperbarui angka biaya pada `D1` (uang gedung Rp12.000.000, SPP Rp750.000–Rp2.000.000, tambahan Rp250.000–Rp1.000.000/mata kuliah untuk 6–8 mata kuliah) beserta skema cicilan/potongan prestasi.
   - Menyeimbangkan seluruh skenario `D1`–`D7` agar selalu memuat dua sisi pertimbangan (manfaat beserta syarat/biaya/pengorbanan) dan memperbaiki kontradiksi pada `D7`.
5. **Konfigurasi Form Dinamis di PostgreSQL (`regions.form_config`):**
   - Seluruh daftar pertanyaan Bagian 1, Bagian 2, skenario, opsi, dan *placeholder* disimpan sebagai `JSONB` di `regions.form_config` sehingga dapat di-CRUD (tambah/kurangi/edit) layaknya Google Form pada modul Setup di Sprint 2.
