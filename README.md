# General Banking Mock Test — Portal Latihan Ujian Per Modul

Website latihan ujian pilihan ganda interaktif berbasis **Vite + React + TypeScript** untuk 10 modul kompetensi *General Banking* (SKKNI). Dirancang mengikuti prinsip ***Single-Module Isolation*** dari [Panduan_dan_Spesifikasi_Mock_Test_Per_Modul.md](./Panduan_dan_Spesifikasi_Mock_Test_Per_Modul.md) dan siap di-deploy ke **Vercel**.

---

## Fitur Utama

1. **Gerbang Kode Akses (*Access Gate*):**
   - Seluruh halaman portal, rute langsung modul (`/modul/:slug`), dan pemuatan bank soal JSON dilindungi oleh gerbang kode akses (verifikasi hash SHA-256 di sisi klien + tombol **Kunci Akses** pada header portal untuk mengunci kembali kapan saja).
   - *Catatan:* Karena aplikasi berjalan 100% statis (*client-side*) tanpa server backend, gerbang ini berfungsi sebagai pembatas akses ringan untuk keperluan internal latihan.
2. **Prinsip *Single-Module Isolation*:**
   - Setiap modul memiliki bank soal JSON mandiri (`public/data/bank_soal_<slug>.json`) dan kunci `localStorage` terpisah (`gb_mock_<slug>_seen_v1`), sehingga terminologi, batas aturan, dan progres belajar antar-modul tidak pernah tercampur.
3. **100% Materi Inti (Non-Pengayaan):**
   - Seluruh **1.120 soal unik** (`100–130` soal per modul) beserta pembahasan bersumber ketat dari materi inti masing-masing file `Ringkasan Materi - *.md` di folder `Materi/`.
   - Bagian **Pengayaan**, **Catatan Kritis Referensi**, dan **Daftar Referensi** dikecualikan sepenuhnya dan diaudit otomatis terhadap heading file `.md` sumber.
   - Khusus modul *Mengelola Akuntansi* sub-bab 3.3, hanya konsep jurnal transaksi perbankan umum yang diujikan (tanpa nama entitas atau kronologi kasus spesifik).
4. **Pembahasan Menyeluruh per Opsi (*Per-Option Rationale*):**
   - Setiap soal dilengkapi `explanation` (ringkasan konsep), `reference` (rujukan sub-bab `.md`), serta `option_explanations` untuk **seluruh 4 opsi (`A–D`)** yang tetap terikat saat opsi diacak.
5. **Dua Mode Pengerjaan:**
   - **Mode Ujian (Simulasi CBT):** Timer hitung mundur (`1 menit/soal`, `1,5 menit/soal`, atau tanpa batas waktu), grid navigasi nomor soal (Terjawab / Ragu-Ragu / Kosong), konfirmasi sebelum pengumpulan jika ada soal kosong, dan evaluasi di akhir sesi.
   - **Mode Latihan (*Instant Feedback*):** Mengunci pilihan begitu dipilih dan langsung menampilkan status benar/salah, ringkasan konsep, rujukan bab, serta analisis keempat opsi.
6. **Pengaturan Sesi Fleksibel & *Smart Non-Repeat*:**
   - Pilih jumlah soal (`10`, `20`, `30`, `50`, `100`, atau `Semua`), filter per Bab/Topik di dalam modul, atur *passing grade* (`65%–85%`, default `75%`), serta pengacakan soal dan opsi menggunakan *Fisher-Yates shuffle*.
   - ***Smart Non-Repeat*** memprioritaskan soal yang belum pernah dikerjakan dan otomatis melakukan *graceful fallback* jika seluruh soal telah habis, dilengkapi tombol **Reset Riwayat** per modul.
7. **Evaluasi Diagnostik, Remedial & Pintasan Keyboard:**
   - Menampilkan skor persentase, status kelulusan, statistik Benar/Salah/Kosong/Durasi, **Analisis Akurasi per Bab**, filter review (`Semua`, `Salah Saja`, `Benar Saja`, `Kosong`), serta tombol **Latih Ulang Soal yang Salah**.
   - Pintasan keyboard: `A`–`D` atau `1`–`4` untuk memilih opsi, `←` / `→` untuk berpindah soal, dan `F` untuk menandai Ragu-Ragu.

---

## Daftar 10 Modul & Bank Soal

| No | Kode SKKNI | Judul Modul | File Bank Soal | Jumlah Soal |
| :-: | :---: | :--- | :--- | :-: |
| 1 | `K.64GEB00.001.1` | Memproses Pembukaan dan Penutupan Rekening | `bank_soal_pembukaan-penutupan-rekening.json` | 110 |
| 2 | `K.64GEB00.002.2` | Memproses Transaksi Keuangan Tunai dan Non-Tunai | `bank_soal_transaksi-tunai-non-tunai.json` | 110 |
| 3 | `K.64GEB00.003.2` | Memproses Valuta Asing | `bank_soal_valuta-asing.json` | 110 |
| 4 | `K.64GEB00.007.1` | Memberikan Edukasi Nasabah dan Calon Nasabah | `bank_soal_edukasi-nasabah.json` | 100 |
| 5 | `K.64GEB00.009.1` | Melakukan Pelayanan Informasi Produk dan Jasa Perbankan | `bank_soal_pelayanan-informasi.json` | 100 |
| 6 | `K.64GEB00.010.1` | Menangani Pengaduan Nasabah | `bank_soal_pengaduan-nasabah.json` | 100 |
| 7 | `K.64GEB00.014.2` | Memproses Trade Service dan Trade Finance | `bank_soal_trade-service-finance.json` | 130 |
| 8 | `K.64GEB00.015.1` | Mengelola Administrasi Perbankan | `bank_soal_administrasi-perbankan.json` | 120 |
| 9 | `K.64GEB00.016.1` | Mengelola Akuntansi | `bank_soal_mengelola-akuntansi.json` | 110 |
| 10 | `K.64GEB00.017.1` | Mengelola Aspek Hukum | `bank_soal_aspek-hukum.json` | 130 |
| | | **Total** | **10 Bank Soal Terisolasi** | **1.120** |

---

## Struktur Proyek

```text
.
├── index.html                          # Entry HTML aplikasi Vite
├── package.json                        # Dependensi & skrip npm
├── tsconfig.json                       # Konfigurasi TypeScript (strict)
├── vite.config.ts                      # Konfigurasi bundler Vite
├── vercel.json                         # Konfigurasi SPA rewrite & build Vercel
├── Panduan_dan_Spesifikasi_Mock_Test_Per_Modul.md
├── public/
│   └── data/                           # 10 bank soal JSON terpisah per modul (1.120 soal)
│       ├── bank_soal_pembukaan-penutupan-rekening.json
│       ├── bank_soal_transaksi-tunai-non-tunai.json
│       ├── bank_soal_valuta-asing.json
│       ├── bank_soal_edukasi-nasabah.json
│       ├── bank_soal_pelayanan-informasi.json
│       ├── bank_soal_pengaduan-nasabah.json
│       ├── bank_soal_trade-service-finance.json
│       ├── bank_soal_administrasi-perbankan.json
│       ├── bank_soal_mengelola-akuntansi.json
│       └── bank_soal_aspek-hukum.json
├── scripts/
│   └── audit_questions.py              # Quality Gate otomatis (struktur, anti-bias, near-dup, Pengayaan)
└── src/
    ├── main.tsx                        # Bootstrap React
    ├── App.tsx                         # Routing SPA, access gate guard, fetch cache, state sesi
    ├── types.ts                        # Definisi tipe TypeScript
    ├── data/
    │   └── modules.ts                  # Metadata 10 modul & kunci localStorage
    ├── utils/
    │   ├── access.ts                   # Verifikasi hash SHA-256 kode akses & state kunci
    │   └── quiz.ts                     # Fisher-Yates shuffle, Smart Non-Repeat, statistik
    ├── styles/
    │   └── app.css                     # Desain responsif bergaya enterprise banking
    └── components/
        ├── AccessGate.tsx              # Halaman gerbang kode akses
        ├── PortalView.tsx              # Portal indeks 10 modul + pencarian & kategori
        ├── ModuleSetupView.tsx         # Pengaturan sesi, filter bab & progres SNR
        ├── QuizRunnerView.tsx          # Runner Mode Ujian CBT & Mode Latihan
        └── ResultReviewView.tsx        # Skor, analisis per bab, remedial & review opsi
```

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru (teruji pada Node.js v22)
- **npm** versi 9+
- **Python 3.10+** (opsional, untuk menjalankan skrip audit *Quality Gate*)

### Instalasi & Pengembangan

```bash
# Instal dependensi
npm install

# Jalankan development server (default: http://localhost:5173)
npm run dev
```

### Build Produksi & Preview

```bash
# Type-check TypeScript + build produksi ke folder dist/
npm run build

# Pratinjau hasil build produksi secara lokal
npm run preview
```

---

## Quality Gate (Audit Otomatis Bank Soal)

Untuk memverifikasi integritas seluruh bank soal (kelengkapan skema, ID berurutan, 0 duplikat & 0 *near-duplicate* Jaccard ≥ 0,80, rasio panjang opsi benar/pengecoh `0,90×–1,15×`, persentase opsi benar terpanjang tunggal `≤ 35%`, distribusi kunci, 0 sintaks LaTeX mentah, dan 0 kebocoran sub-bab Pengayaan):

```bash
npm run audit:questions
```

atau langsung dengan Python:

```bash
python scripts/audit_questions.py
```

---

## Panduan Hosting di Vercel

Proyek ini sudah menyertakan [vercel.json](./vercel.json) dengan konfigurasi *Single-Page Application (SPA) rewrite* agar rute langsung seperti `/modul/valuta-asing` bekerja mulus tanpa error 404.

### Opsi 1: Deploy via GitHub (Direkomendasikan)
1. Buka [vercel.com/new](https://vercel.com/new) dan impor repository `FajarMaulid/GB-Mock-Up-Test`.
2. Pastikan pengaturan build berikut terdeteksi otomatis oleh Vercel:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Klik **Deploy**.

### Opsi 2: Deploy via Vercel CLI
```bash
npm install -g vercel
vercel --prod
```

---

## Lisensi & Catatan Penggunaan

Aplikasi ini dibangun untuk keperluan pembelajaran mandiri dan persiapan ujian sertifikasi kompetensi *General Banking*. Seluruh data progres pengerjaan (*Smart Non-Repeat*) tersimpan lokal di browser masing-masing pengguna (`localStorage`) tanpa memerlukan server backend maupun basis data eksternal.
