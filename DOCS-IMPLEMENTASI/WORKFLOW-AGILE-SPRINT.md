# WORKFLOW AGILE PER-SPRINT — PROYEK NARATIKA

Dokumen ini menetapkan siklus kerja berulang (*iterative loop*) untuk setiap sprint pembangunan aplikasi **NARATIKA**.

---

## Siklus Looping Setiap Sprint

1. **Fase 1 — Klarifikasi & Penguncian Ruang Lingkup (`/grill-me`)**
   - Membedah kebutuhan fitur pada bagian yang menjadi fokus sprint menggunakan wawancara terstruktur satu-per-satu hingga tidak ada asumsi tersembunyi.
   - Menyusun rencana sprint (`sprint_X_plan.md`) dan mendapatkan persetujuan pengguna.

2. **Fase 2 — Implementasi & Uji Lokal (Belum Push)**
   - Membangun backend FastAPI, migrasi skema PostgreSQL idempoten, dan antarmuka React Astryx Neutral (`#fae345`).
   - Menjalankan pengujian otomatis (`pytest` + `tsc -b && vite build`) di kontainer Docker lokal.
   - Menyerahkan hasil ke pengguna untuk uji coba langsung di browser.

3. **Fase 3 — Iterasi Perbaikan (Loop dalam Sprint)**
   - Apabila pengguna menemukan penyesuaian UI/UX atau alur bisnis, perbaikan dikerjakan dan diuji ulang di lokal hingga pengguna menyatakan **Sprint Selesai / Sesuai**.
   - **Aturan Ketat:** Dilarang melakukan *push* ke GitHub atau memperbarui log perubahan final sebelum sprint dinyatakan selesai oleh pengguna.

4. **Fase 4 — Penutupan Sprint (Update Docs + Git Commit & Push)**
   - Memperbarui `DOCS-IMPLEMENTASI/CHANGELOG-IMPLEMENTASI.md` (dan catatan terkait di `DOCS-IMPLEMENTASI/`) untuk merekam seluruh fitur final sprint tersebut. (`DOCS/` asli tetap *read-only*).
   - Menjalankan `git add`, `git commit`, dan `git push origin main` ke `https://github.com/Mualnudarza/NARATIKA.git`.
   - Lanjut ke Sprint berikutnya (kembali ke Fase 1).
