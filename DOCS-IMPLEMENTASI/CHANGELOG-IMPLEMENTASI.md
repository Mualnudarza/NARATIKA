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

---

## 3. Catatan Rilis Sprint 2 (Panel Admin, Pengelolaan Form, Responden & Validasi, AI Gateway)

1. **Panel Admin & Tata Letak Sidebar (`AdminLayout.tsx`, `ToastContext.tsx`):**
   - Sidebar dilengkapi tombol *hide/show* desktop (persisten di `localStorage`) serta *drawer* mobile, tanpa tautan cepat duplikat di sidebar.
   - Seluruh notifikasi admin menggunakan *toast* popup di pojok kanan bawah (hilang otomatis dalam 4 detik dan dapat ditutup manual).
2. **Pengelolaan Form & Soft-Delete/Restore (`admin_forms.py`, `FormsManagerPage.tsx`):**
   - CRUD kampanye daerah, editor visual *Welcome Screen*, Bagian 1 (`other_details`), dan Bagian 2 (`D1`–`D8`).
   - Pencarian serta filter (`Aktif`, `Diarsipkan`, `Semua`), mekanisme arsip (*soft delete* via `deleted_at`) di *Danger Zone* yang menjaga seluruh setelan `form_config` dan data responden tetap aman untuk di-*restore* kapan saja.
3. **Responden & Validasi 2-Level Drilldown (`admin_hygiene.py`, `demo_seeder.py`, `HygienePage.tsx`):**
   - Penyederhanaan istilah (`Responden & Validasi`, `Valid`, `Tidak Valid`) dengan pemetaan alasan penolakan teknis ke label Bahasa Indonesia.
   - Level 1 menampilkan 4 kartu KPI (`Total Form Aktif`, `Total Responden`, `Valid / Tidak Valid`, `Penerjemahan AI`), pencarian/filter wilayah, tombol `Isi Data Simulasi` dan `Bersihkan Data` (aktif saat `ENABLE_DEMO_SEEDER=true`), serta grid kartu daerah yang dapat diklik.
   - Level 2 menampilkan tabel responden per daerah, status `Penerjemahan AI`, *drawer* detail `D1`–`D8`, override manual `Validkan` / `Tolak`, dan ekspor CSV per daerah.
4. **AI Gateway Dinamis (`ai_gateway.py`, `admin_gateways.py`, `AiGatewayPage.tsx`):**
   - Tabel `ai_gateways` di PostgreSQL dengan enkripsi `Fernet` (`cryptography`) untuk API key dan masking di UI.
   - Dukungan `9Router`, `OpenAI`, `OpenRouter`, `Anthropic`, dan `Custom`, normalisasi otomatis `localhost`/`127.0.0.1` ke `host.docker.internal` di Docker, header wajib `X-9Router-Token-Saver: off`, parameter riset deterministik (`temperature = 0`, `top_p = 1`, `stream = false`, `reasoning.enabled = false` untuk OpenRouter), aktivasi tunggal, serta tombol `Uji Koneksi`.

---

## 4. Catatan Rilis Sprint 3 (Log Eksekusi AI, Koding LLM, Audit HITL, & Profil Market Insight)

1. **Audit Log Eksekusi AI (`ai_execution_logs` / FR-4.5):**
   - Tabel `ai_execution_logs` di PostgreSQL mencatat seluruh panggilan LLM (`gateway_test`, `phase2_coding`, `phase2_coding_retry`) lengkap dengan `prompt_tokens`, `completion_tokens`, `total_tokens`, `latency_ms`, `status`, dan `error_message`.
   - Tab **Log Eksekusi AI** pada `AiGatewayPage.tsx` menyajikan ringkasan KPI token/latensi serta tabel riwayat panggilan.
2. **Pipeline Penerjemahan AI & Provenance Verifier (`llm_coder.py`, `admin_coding.py`, `HygienePage.tsx`):**
   - Pemrosesan sekuensial per butir `D1`–`D8` melalui AI Gateway aktif dengan `temperature = 0`, JSON Schema strict `worth_it_thematic_coding_v1`, normalisasi defensif, dan fallback `response_format` untuk kompatibilitas 9Router.
   - Verifikasi *exact substring* `verbatim_quote` dengan 1 kali retry otomatis dan status `VERIFIED` / `NEEDS_MANUAL_REVIEW`.
   - Integrasi pada `HygienePage.tsx` (`Terjemahkan Semua` batch per wilayah, tombol `Terjemahkan` per responden, dan hasil koding di *Detail Drawer*), serta perpanjangan timeout proxy Nginx (`proxy_read_timeout 600s`).
3. **Audit HITL & Kalkulator Reliabilitas (`hitl_audit.py`, `admin_audit.py`, `AuditHitlPage.tsx`):**
   - Sampling acak terstratifikasi 25% berbasis `(Wilayah, Segmen, Sikap)` dengan `random_seed` deterministik.
   - Mode *Blind Coding* menyembunyikan label AI hingga seluruh item diaudit dan batch di-*unlock*, lengkap dengan panel **Panduan Codebook (`CB-WORTH-V1`)**.
   - Kalkulasi otomatis **Cohen's Kappa** ($\ge 0,75$), **Gwet's AC1** ($\ge 0,80$), **Krippendorff's Alpha** ($\ge 0,80$), dan **Strict Hallucination Rate** ($= 0\%$) untuk status gerbang `LOLOS_FASE_2`.
4. **Generator Profil Market Insight (`market_insight.py`, `admin_insights.py`, `MarketInsightPage.tsx` / FR-2.7):**
   - Tabel `regional_market_insights` mengagregasi peringkat dimensi, peta sentimen, kebutuhan/tema induktif dominan, dan bank bukti verbatim terverifikasi, dengan penguncian ke Fase 3 (`LOLOS_FASE_2`) serta ekspor Markdown/JSON.

---

## 5. Catatan Rilis Sprint 4 (Manajemen Codebook, Shared Baseline, Panel Dual-Mode & Komparasi Fase 3)

1. **Manajemen Codebook Berversi (`codebooks`, `default_codebook.py`, `admin_codebooks.py`, `CodebookPage.tsx` / FR-2.1):**
   - Tabel `codebooks` dengan *seed* awal `CB-WORTH-V1` (25 kode `D1-01`..`D8-02`, `IND-NEW`, `NON-CODE`), fitur kloning versi, aktivasi, serta pembekuan (*freeze*) versi riset.
   - `llm_coder.py` dan `admin_audit.py` membaca codebook aktif langsung dari database.
2. **Shared Input Baseline (`strategic_baselines`, `SharedBaselinePage.tsx` / FR-3.1–FR-3.3):**
   - Penarikan Faktor Eksternal (`O/T`) dari Profil Market Insight Fase 2, pengisian 8 Domain Internal (`D-INT-1`..`D-INT-8`), kurasi Faktor Internal (`S/W`), penetapan Alternatif Strategi, serta penguncian baseline (`is_locked = TRUE`).
3. **Panel Dual-Mode: QSPM Primary vs AI Secondary (`phase3_engine.py`, `admin_phase3.py`, `StrategicPanelPage.tsx` / FR-3.4–FR-3.9):**
   - **Mode Primary**: Input bobot individu ($\sum W = 1,00$) & $AS_{ij}$ (0–4) multi-evaluator, agregasi $\bar{W}_i$ & $\overline{AS}_{ij}$, kalkulasi deterministik $TAS$, $STAS \in [0, 8]$, $S_{\text{norm}}$, $Z$-score, dan deteksi *near-tie*.
   - **Mode Secondary**: Evaluasi rubrik 4 dimensi ($D_1$–$D_4$) via AI Gateway aktif (`task_type = phase3_secondary`), kalkulasi deterministik $SAIS \in [1, 4]$, dan validasi 4 Gerbang Admisi Saup et al. (2026) (`quality`, `provenance`, `explainability`, `accountability`).
   - **Komparasi & Keputusan**: Perhitungan korelasi **Spearman ($\rho$)**, *Top-Choice Match*, $\Delta Z$, $\Delta S_{\text{norm}}$, pencatatan keputusan pimpinan + evaluasi skala 1–5, dan ekspor laporan Markdown.
