---
title: "Panduan, Pertimbangan Desain & Spesifikasi Pembuatan Mock-Up Test Interaktif Per Modul"
subtitle: "Blueprint Reproduksi Best Practices untuk Seluruh Modul Materi ODP IT (Single-Module Isolation)"
date: "2026-12-11"
lang: id
---

# 1. Tujuan Dokumen & Prinsip *Single-Module Isolation*

Dokumen ini menjadi panduan dan spesifikasi standar untuk membangun **aplikasi *mock-up test* pilihan ganda interaktif** bagi setiap modul ringkasan `.md` yang ada di direktori `Materi ODP IT` (tidak terbatas pada *Risk Management Credit SME*, melainkan juga *Risk Management Credit Micro*, *Laporan Keuangan*, *Legal Awareness*, *Internal Control*, *Strategic Thinking*, *Wealth Solutions*, dan modul lainnya).

Prinsip arsitektur utamanya adalah ***Single-Module Isolation***: **satu aplikasi/katalog *mock-up test* hanya bersumber dari tepat satu file `.md` modul pembahasan** (tidak menggabungkan dua atau lebih modul `.md` ke dalam satu bank soal campuran).

---

# 2. Pertimbangan Desain: Mengapa Tidak Menggabungkan Lebih dari Satu Modul `.md`?

Sebelum membangun program, berikut adalah pertimbangan pedagogis, akurasi materi, dan teknis yang mendasari keputusan untuk **memisahkan *mock-up test* per satu modul `.md`**:

| Dimensi Pertimbangan | Risiko Jika Menggabungkan Banyak Modul `.md` | Keunggulan Isolasi 1 Modul `.md` = 1 *Mock Test* |
|---|---|---|
| **1. Benturan Terminologi & Angka Antar-Segmen** | Istilah yang sama bisa memiliki aturan berbeda antar-modul (mis. batas limit, kewenangan PKMK, atau unit pengelola *Kol 1–2* berbeda antara segmen **Mikro**, **SME**, dan **Wholesale**). Jika dicampur, kunci jawaban mudah rancu dan membingungkan peserta. | Setiap soal terikat pada konteks satu modul saja sehingga definisi, angka ambang batas, dan regulasinya 100% konsisten tanpa ambigu. |
| **2. Akurasi Verifikasi Faktual (*Grounding*)** | Memverifikasi ratusan soal lintas banyak file `.md` sekaligus rentan menimbulkan *hallucination* atau kesalahan rujukan bab. | Verifikasi 1-ke-1 antara bank soal (`bank_soal_<modul>.json`) dan satu file sumber (`Ringkasan_<modul>.md`) jauh lebih cepat, ketat, dan dapat diaudit otomatis. |
| **3. Fokus Belajar & Diagnostik Kelemahan** | Skor campuran menyulitkan identifikasi apakah kelemahan ada pada pemahaman konsep satu modul atau karena berpindah konteks terlalu cepat. | Analisis akurasi per bab (*topic breakdown*) langsung memetakan sub-bab mana dalam modul tersebut yang perlu dipelajari ulang. |
| **4. Isolasi Riwayat *Smart Non-Repeat*** | Satu `localStorage` gabungan membuat progres eksplorasi soal antar-modul saling tercampur. | Setiap modul memiliki kunci `localStorage` unik (mis. `odp_mock_<slug_modul>_v1`), sehingga progres latihan tiap modul tercatat mandiri. |
| **5. Skalabilitas & Pemeliharaan (*Maintainability*)** | Jika satu modul `.md` diperbarui (mis. perubahan POJK atau kebijakan internal), seluruh bank soal gabungan harus dibongkar dan dibangun ulang. | Pembaruan cukup dilakukan pada folder modul yang berubah tanpa mengganggu *mock-up test* modul lainnya. |
| **6. Ukuran & Performa File Mandiri (*Single-File HTML*)** | Menanamkan ribuan soal dari 15+ modul ke satu file HTML membuat ukuran file membengkak dan melambatkan pemuatan browser. | Satu file HTML per modul (~200–350 KB untuk 150–250 soal) tetap sangat ringan, instan dibuka via *double-click*, dan mudah dibagikan per folder modul. |

> **Catatan Arsitektur Opsional (Portal Indeks Tanpa Menggabungkan Bank Soal):** Jika kelak diinginkan akses satu pintu ke seluruh modul, cukup buat satu halaman `index.html` sederhana di root folder `Materi ODP IT` yang berisi **daftar tautan (*launcher*)** ke masing-masing file `Mock_Test_<Modul>.html` di foldernya. Dengan cara ini, kemudahan navigasi tercapai **tanpa** mencampuradukkan bank soal antar-modul.

## 2.1 Evaluasi *Trade-Off* & Mitigasi Isolasi Per Modul
Meskipun *Single-Module Isolation* sangat unggul untuk ketepatan materi dan kemudahan verifikasi, terdapat dua keterbatasan yang perlu disadari dan dimitigasi sejak awal:
1. **Duplikasi Kode UI di Banyak Folder:** Karena tiap modul memiliki file `Mock_Test_<Modul>.html` mandiri, perbaikan bug atau pembaruan tampilan UI di kemudian hari perlu disinkronkan ke tiap file. **Mitigasi:** Pisahkan data mentah (`bank_soal_<slug>.json`) dari *template* HTML dan gunakan satu skrip *builder* terpusat untuk menghasilkan ulang seluruh file HTML secara serentak bila *template* diperbarui.
2. **Latihan *Context-Switching* Menjelang Ujian Komprehensif:** Isolasi 1 modul sangat ideal untuk penguasaan mendalam per topik, namun pada ujian akhir yang mencampur banyak topik, peserta tetap perlu terbiasa berpindah konteks. **Mitigasi:** Lakukan rotasi sesi singkat (mis. 10–15 soal per modul secara bergantian melalui portal `index.html`) tanpa harus menggabungkan teks `.md`-nya ke satu bank soal campuran.

---

# 3. Praktik Terbaik (*Best Practices*) yang Wajib Direproduksi

Seluruh kelebihan yang telah terbukti efektif pada *mock-up test* *Credit Risk Management Segmen SME* wajib direproduksi pada modul lainnya:

## 3.1 Standar Kualitas Soal (Anti *Length Bias* & Anti *Specificity Bias*)
1. **Keseimbangan Panjang Opsi (*Anti Length-Bias*):**
   - Rata-rata panjang karakter opsi benar harus setara dengan rata-rata panjang opsi pengecoh (**target rasio `0,90× – 1,10×`**).
   - Opsi benar **tidak boleh secara sistematis menjadi opsi terpanjang tunggal** (target **≤ 35%** dari total soal; idealnya mendekati peluang alami 25%).
2. **Kesetaraan Gaya Bahasa & Spesifisitas (*Anti Specificity-Bias*):**
   - Hindari memberi keterangan tambahan dalam tanda kurung hanya pada opsi benar sementara pengecoh polos.
   - Pastikan struktur gramatikal keempat opsi paralel (sama-sama berupa frasa benda, sama-sama klausa sebab-akibat, atau sama-sama pasangan perbandingan).
3. **Pengecoh (*Distractor*) yang Realistis (*Plausible*):**
   - Pengecoh harus berasal dari **domain materi modul yang sama** (mis. menukar angka batas, membalik dua konsep yang berpasangan, atau memakai istilah dari sub-bab tetangga)—**bukan** opsi konyol/absurd yang langsung dapat ditebak tanpa membaca materi.
4. **Anti *Cue* Lainnya (Kata Absolut, Negasi, & Simbol Matematika):**
   - Hindari menumpuk kata absolut (*"selalu"*, *"tidak pernah"*, *"semua"*, *"hanya"*) secara eksklusif pada opsi salah karena mudah ditebak.
   - Untuk pertanyaan bentuk negatif, tegaskan kata kunci dengan huruf kapital (`BUKAN`, `KECUALI`, `TIDAK`) agar tidak menjebak secara redaksional.
   - Konversi seluruh notasi LaTeX dari `.md` (seperti `\dfrac`, `\ge`, `\le`, `\times`, `\sum`) menjadi teks bersih atau simbol Unicode (`÷`, `≥`, `≤`, `×`, `Σ`, `→`) agar tidak muncul sintaks LaTeX mentah di layar HTML.
5. **Distribusi Kognitif & Bab yang Proporsional:**
   - Campurkan soal hafalan/definisi (*Mudah*), pemahaman & perbandingan (*Sedang*), serta aplikasi konsep & hitungan numerik (*Sulit*).
   - Jumlah soal minimal **100–220 soal unik** per modul (tergantung kepadatan `.md`) agar peserta bisa menjalankan **5–11 sesi penuh (20 soal/sesi) tanpa pengulangan**.
6. **Cakupan Materi Inti Saja (*Exclude* Bagian Pengayaan Referensi):**
   - **Dilarang** membuat soal—baik pada batang soal (*question*), opsi jawaban (*options*), maupun kunci/penjelasan inti—yang bersumber dari blok **`Pengayaan Referensi`**, **`Catatan Kritis Referensi`**, atau **`Daftar Referensi`** pada file `.md`.
   - Seluruh soal wajib 100% bersumber dari **materi inti presentasi/modul** (bab pembahasan utama, tabel, rumus inti, serta glosarium istilah teknis yang digunakan pada materi inti). Bagian pengayaan hanya berfungsi sebagai bacaan pendalaman tambahan di luar ruang lingkup uji.
7. **Larangan Soal Studi Kasus (*Exclude* Bagian Studi Kasus / *Case Study* / *Use Case*):**
   - **Dilarang** membuat soal yang berhubungan dengan bagian **Studi Kasus**, ***Study Case***, ***Case Study***, ***Use Case***, contoh kasus insiden nyata, maupun **Kasus Terpadu** pada file `.md` (termasuk pertanyaan mengenai nama pihak/entitas dalam kasus, kronologi insiden spesifik, angka simulasi kasus tertentu, maupun soal yang merujuk sub-bab studi kasus).
   - Bank soal difokuskan sepenuhnya pada **penguasaan konsep inti, definisi, prinsip, prosedur, parameter/limit kewenangan, rumus, serta glosarium istilah teknis** dari materi inti modul.
   - Label topik (`topic`) pada bank soal dan deskripsi kartu modul pada portal launcher juga tidak boleh mencantumkan bagian studi kasus.

## 3.2 Pembahasan Menyeluruh per Opsi (*Per-Option Rationale*)
Setiap soal wajib memuat dua lapis umpan balik:
1. **`explanation`:** Ringkasan inti konsep yang menjawab pertanyaan (1–2 kalimat padat) + **`reference`** yang menunjuk tepat ke sub-bab pada `.md` sumber.
2. **`option_explanations` (Array 4 Elemen):** Penjelasan 1-ke-1 untuk **seluruh 4 opsi (`A`, `B`, `C`, `D`)**:
   - **Opsi benar** diawali `"Benar. ..."` menjelaskan mengapa pernyataan tersebut tepat sesuai `.md`.
   - **Ketiga opsi salah** diawali `"Salah. ..."` menjelaskan secara spesifik **apa kekeliruannya** (mis. konsep tertukar dengan istilah lain, angka ambang salah, atau berada di tahap proses yang berbeda).
   - Saat opsi diacak (*shuffled*) di *runtime*, setiap `option_explanations[i]` **wajib ikut terikat** bersama `options[i]`.

## 3.3 Fitur Interaktif Program (*Standalone Single-File HTML*)
Agar langsung bisa dipakai di Windows/macOS tanpa instalasi server atau kendala CORS `file://`, program dibangun sebagai **satu file HTML mandiri** (dengan data JSON tertanam di `<script>`, plus file `.json` terpisah sebagai sumber data mentah):

| Kelompok Fitur | Spesifikasi Wajib |
|---|---|
| **Pengaturan Sesi** | Pilihan jumlah soal (`10`, `20`, `30`, `50`, `100`, `Semua`), filter Bab/Topik di dalam modul tersebut, pilihan mode pengerjaan, dan pilihan timer (`1 menit/soal`, `1,5 menit/soal`, `Tanpa Batas Waktu`). |
| **Smart Non-Repeat** | Aktif *default* menggunakan `localStorage` dengan kunci unik per modul (`STORAGE_KEY`). Memprioritaskan soal yang belum pernah dikerjakan; jika seluruh bank soal sudah habis dikerjakan, otomatis jatuh kembali (*graceful fallback*) ke *pool* teracak tanpa error. Dilengkapi *progress bar* dan tombol **Reset Riwayat Soal**. |
| **Keamanan & Ketahanan DOM** | Wajib memakai fungsi sanitasi (`escapeHtml`) saat merender teks soal, opsi, dan pembahasan ke DOM agar karakter khusus (`<`, `>`, `&`, `"`)—seperti `> Rp5 M` atau `≤ 3 bulan`—tidak merusak struktur HTML. |
| **Pengacakan Dinamis** | Menggunakan *Fisher-Yates shuffle* untuk mengacak urutan soal **dan** urutan 4 opsi jawaban (`A`–`D`) di setiap sesi baru. |
| **Dua Mode Pengerjaan** | **(1) Mode Ujian (Simulasi CBT):** timer hitung mundur, grid navigasi soal (status Terjawab / Ragu-Ragu / Kosong), konfirmasi jika masih ada soal kosong, skor & pembahasan tampil di akhir. **(2) Mode Latihan (*Instant Feedback*):** langsung menampilkan benar/salah + analisis 4 opsi + rujukan `.md` begitu peserta memilih jawaban. |
| **Ergonomi & Pintasan** | Pintasan keyboard: `A`/`B`/`C`/`D` atau `1`–`4` untuk memilih jawaban; panah `←`/`→` untuk berpindah soal; desain responsif dan bersih (*high readability*). |
| **Evaluasi & Remedial** | Skor persentase + status kelulusan (*passing grade* dapat dikonfigurasi, *default* 75%), statistik Benar/Salah/Kosong/Durasi, **Analisis Akurasi per Bab**, filter review (`Semua`, `Salah Saja`, `Benar Saja`), serta tombol **Latih Ulang Soal yang Salah**. |

---

# 4. Skema Data Standar (`bank_soal_<modul>.json`)

Setiap modul menggunakan skema JSON seragam agar *template* HTML dapat langsung dipakai ulang tanpa mengubah kode logika UI:

```json
[
  {
    "id": 1,
    "topic": "Bab 1: Judul Bab Modul",
    "difficulty": "Mudah | Sedang | Sulit",
    "question": "Teks pertanyaan yang jelas, spesifik, dan tidak ambigu...",
    "options": [
      "Teks opsi A (panjang dan struktur paralel dengan opsi lain)",
      "Teks opsi B (pengecoh realistis dari domain modul yang sama)",
      "Teks opsi C (pengecoh realistis dari domain modul yang sama)",
      "Teks opsi D (pengecoh realistis dari domain modul yang sama)"
    ],
    "option_explanations": [
      "Benar. Alasan singkat mengapa opsi A sesuai dengan ringkasan modul.",
      "Salah. Alasan spesifik mengapa opsi B keliru menurut modul.",
      "Salah. Alasan spesifik mengapa opsi C keliru menurut modul.",
      "Salah. Alasan spesifik mengapa opsi D keliru menurut modul."
    ],
    "answer_index": 0,
    "explanation": "Ringkasan inti jawaban (1–2 kalimat) untuk memperkuat pemahaman.",
    "reference": "Bab X.Y — Judul Sub-Bab pada File Ringkasan .md"
  }
]
```

**Konvensi Penamaan File per Folder Modul:**
- Sumber materi: `Ringkasan_<Nama_Modul>.md`
- Bank soal mentah: `bank_soal_<slug_modul>.json`
- Aplikasi tes mandiri: `Mock_Test_<Nama_Modul>.html`
- Kunci `localStorage` di HTML: `odp_mock_<slug_modul>_seen_v1` *(wajib unik per modul agar riwayat tidak saling menimpa!)*

---

# 5. Alur Kerja Produksi & Gerbang Verifikasi Otomatis (*Quality Gate*)

## 5.1 Alur Kerja Produksi Modular (Mencegah Penurunan Kualitas Soal)
Untuk bank soal berukuran besar (150–220+ soal × 4 `option_explanations` = 600–880 penjelasan opsi), **hindari** menulis seluruh soal dalam satu blok raksasa sekaligus karena rawan terpotong dan menurunkan ketajaman pengecoh di soal-soal akhir. Gunakan pola modular:
1. **Pisahkan penyusunan per bab** (mis. `part1_bab1.py`, `part2_bab2.py`, dst., masing-masing 40–60 soal) sambil membaca langsung sub-bab `.md` terkait.
2. **Gabungkan lewat skrip *builder*** dengan *deterministic shuffle* (mengacak `options` dan `option_explanations` secara berpasangan menggunakan *seed* tetap) menjadi `bank_soal_<slug>.json`, lalu tanamkan ke `Mock_Test_<Nama_Modul>.html`.
3. **Jalankan skrip audit otomatis** di bawah ini sebelum aplikasi digunakan.

## 5.2 Checklist & Gerbang Verifikasi Otomatis (*Quality Gate*)
Sebelum sebuah *mock-up test* modul dinyatakan selesai, **wajib** lulus seluruh pemeriksaan berikut (dapat dijalankan lewat skrip Python + `node --check`):

1. **Integritas Struktur:**
   - Jumlah soal sesuai target; ID berurutan `1..N` tanpa lompatan.
   - **0 duplikat pertanyaan** (dicek *case-insensitive*).
   - Setiap soal memiliki tepat **4 opsi unik** dan tepat **4 `option_explanations`** (panjang minimal 20 karakter per penjelasan).
   - `option_explanations[answer_index]` diawali `"Benar"` dan 3 indeks lainnya diawali `"Salah"`.
2. **Audit Anti-Bias Opsi:**
   - Rasio rata-rata panjang karakter opsi benar dibanding opsi pengecoh berada di rentang **`0,90× – 1,15×`**.
   - Persentase soal di mana opsi benar adalah opsi terpanjang tunggal **≤ 35%** (tidak mendominasi).
   - Distribusi `answer_index` (`0/1/2/3`) di file JSON merata (~20%–30% per huruf).
3. **Verifikasi Faktual & Cakupan Materi Inti terhadap `.md` Sumber:**
   - Seluruh angka kritis (batas plafon, persentase, durasi hari/bulan/tahun, rumus, dan nomor regulasi inti) diverifikasi keberadaannya pada materi inti file `.md` modul sumber.
   - Soal hitungan numerik diverifikasi ulang aritmatikanya.
   - **0 soal bersumber dari bagian Pengayaan** (tidak ada pertanyaan, jawaban, ataupun rujukan yang mengambil materi dari blok `Pengayaan Referensi`, `Catatan Kritis Referensi`, maupun `Daftar Referensi`).
   - **0 soal berhubungan dengan Studi Kasus** (tidak ada pertanyaan, jawaban, rujukan, ataupun label topik yang mengambil bagian `Studi Kasus`, `Study Case`, `Case Study`, `Use Case`, atau `Kasus Terpadu`).
4. **Verifikasi Teknis Aplikasi HTML:**
   - Array `QUESTION_BANK` yang tertanam di HTML **identik 100%** dengan file `.json`.
   - Tidak ada sisa sintaks LaTeX mentah (`\dfrac`, `\text{`, `\ge`, `\le`) di dalam `question`, `options`, maupun `option_explanations`.
   - `STORAGE_KEY` unik untuk modul tersebut (tidak memakai kunci milik modul lain).
   - Blok `<script>` diekstrak dan lolos `node --check` dengan exit code `0`.

---

# 6. Template Prompt Siap Pakai untuk Modul Lain

Salin dan gunakan *prompt* berikut setiap kali Anda ingin membuat *mock-up test* untuk modul `.md` baru di workspace ini:

```text
Buatkan mock-up test pilihan ganda interaktif KHUSUS untuk satu modul berikut:
- File sumber: [isi path lengkap file Ringkasan_XXX.md]
- Folder output: [isi path folder modul tersebut]

Ikuti seluruh aturan di `Panduan_dan_Spesifikasi_Mock_Test_Per_Modul.md`:
1. Jangan mencampur materi dari modul .md lain (single-module isolation), JANGAN mengambil soal atau jawaban dari bagian Pengayaan Referensi / Catatan Kritis Referensi / Daftar Referensi, dan JANGAN membuat soal yang berhubungan dengan Studi Kasus / Study Case / Case Study / Use Case (hanya gunakan materi konseptual inti modul).
2. Buat minimal [120 / 180 / 220] soal unik dalam `bank_soal_<slug>.json` dan tanamkan ke `Mock_Test_<Nama_Modul>.html` (single-file standalone HTML, dengan STORAGE_KEY unik per modul).
3. Pastikan keempat opsi per soal seimbang panjang & gaya bahasanya (rasio panjang benar/pengecoh ~0,90x–1,15x, opsi benar terpanjang tunggal <= 35%) dengan pengecoh yang realistis.
4. Sertakan `option_explanations` (4 alasan: mengapa opsi benar tepat dan mengapa 3 opsi salah keliru) yang tampil pada Mode Latihan maupun Halaman Review.
5. Reproduksi seluruh fitur positif: Smart Non-Repeat, acak soal & opsi, Mode Ujian (CBT + timer + grid navigasi + ragu-ragu) & Mode Latihan, analisis akurasi per bab, dan Latih Ulang Soal yang Salah.
6. Jalankan verifikasi otomatis (struktur, anti-bias panjang, kesesuaian faktual dengan .md, dan `node --check` pada JS) lalu laporkan metrik verifikasinya.
```
