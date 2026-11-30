# AI Context — Student Achievement & Portfolio System

Folder ini berisi **konteks proyek untuk asisten AI** (ChatGPT, Gemini, Claude, Copilot, dll.).
Tujuannya: AI bisa membantu memperbaiki, menjelaskan, atau menambah fitur **tanpa menebak-nebak**
dan tanpa merusak struktur yang sudah ada.

Dokumen ditulis sangat eksplisit karena diasumsikan AI yang dipakai **tidak mengenal library versi
terbaru** (misalnya Express 5 atau modul `node:sqlite` bawaan Node.js 22). Aturan di sini
**mengalahkan** pengetahuan umum AI.

## Cara memakai

1. Buka percakapan baru dengan AI.
2. Pahami dulu **gunanya setiap file** di bawah ini. Lampirkan (upload / tempel) ke AI file yang diminta
   oleh prompt. Empat file pertama **wajib** di setiap percakapan.

   | No | File | Tujuan | Menghasilkan / mengatur file | Dipakai di |
   |----|------|--------|------------------------------|------------|
   | 1 | `PROJECT.md` | Memberi tahu AI aplikasi apa yang dibuat: daftar fitur wajib dan bonus dari soal UAS, peran pengguna, dan aturan bisnis (misalnya prestasi baru selalu menunggu verifikasi, hanya prestasi terverifikasi yang tampil di publik). | Tidak membuat satu file khusus, tetapi menentukan LOGIKA di semua file, terutama `routes/*.js` (alur verifikasi, ranking, hak akses). | Semua tahap (bagian dari Prompt 0) dan Tahap 9 |
   | 2 | `TECH_STACK.md` | Mengunci teknologi dan versinya: Node.js 22+, Express 5, EJS, SQLite bawaan Node, serta daftar library yang boleh dipakai. | `package.json` (daftar library dan perintah npm), dan baris `require(...)` di semua file `.js`. | Semua tahap (Prompt 0), terutama Tahap 1 |
   | 3 | `CODING_RULES.md` | Aturan menulis kode dan daftar kesalahan yang sering dibuat AI versi lama (Express 4, sqlite3, callback, res.redirect('back'), dll.). | Gaya penulisan SEMUA file `.js` dan `.ejs`: cara query database, cara upload, cara menampilkan pesan, cara menghapus data. | Semua tahap (Prompt 0) dan Prompt perbaikan P4 |
   | 4 | `ARCHITECTURE.md` | Menentukan nama folder, nama file, dan isi tiap folder, urutan middleware, serta alur sebuah request. | Struktur folder proyek, `app.js` (urutan pengaturan aplikasi), dan `config/paths.js` (lokasi data lokal vs Vercel). | Semua tahap (Prompt 0), terutama Tahap 3 |
   | 5 | `DATABASE.md` | Rancangan database: 9 tabel, nama dan tipe setiap kolom, relasi antar tabel, nilai yang diizinkan. | `database/schema.sql`, `database/db.js`, `database/demo.js`, `database/seed.js`, dan semua query SQL di `routes/*.js`. | Tahap 1, 6A, 8 |
   | 6 | `ROUTES.md` | Daftar semua alamat (URL) halaman, metode GET/POST, parameter filter, dan siapa yang boleh mengakses. | `routes/auth.js`, `routes/public.js`, `routes/student.js`, `routes/admin.js`, serta link dan `action` form di file `views/*.ejs`. | Tahap 4, 5, 6A, 7A |
   | 7 | `DESIGN.md` | Panduan tampilan: warna, font, nama class CSS untuk tombol, kartu, tabel, form, tampilan HP, dan tampilan cetak. | `public/css/style.css`, `public/js/app.js` (grafik), dan susunan HTML di semua `views/*.ejs`. | Tahap 3 (dan dirujuk saat membuat halaman lain) |
   | 8 | `I18N.md` | Aturan teks dua bahasa: semua teks lewat t('kunci'), kunci di file Indonesia dan Inggris harus sama. | `lang/id.json`, `lang/en.json`, `middleware/i18n.js`, dan pemakaian `t(...)` di semua `views/*.ejs`. | Tahap 2 (dan setiap kali menambah teks) |
   | 9 | `FEATURES.md` | Peta setiap fitur ke file yang mengerjakannya, plus akun demo. | Tidak membuat file. Dipakai agar AI tahu file mana yang harus dibuat atau diubah untuk suatu fitur. | Tahap 5, saat menambah atau mengubah fitur (Bab 8) |
   | 10 | `TESTING.md` | Daftar skenario uji manual beserta hasil yang benar. | Tidak membuat file. Menghasilkan daftar periksa apakah aplikasi sudah benar. | Tahap 9 dan setiap selesai mengubah kode |
   | 11 | `BUILD_PROMPTS.md` | Semua prompt untuk membangun aplikasi dari nol secara bertahap (Prompt 0, Tahap 1 sampai 9, prompt perbaikan P1 sampai P4). | Tidak dilampirkan ke AI; ini sumber prompt yang Anda SALIN dan kirim. | Bab 5 dan Bab 6 modul ini |
   | 12 | `PROMPTS.md` | Contoh prompt untuk menjelaskan kode, memperbaiki error, dan menambah atau mengubah fitur SETELAH aplikasi jadi. | Tidak dilampirkan ke AI; ini sumber prompt yang Anda salin. | Bab 8 modul ini |

3. Tempel juga **isi file kode** yang mau diubah (AI tidak bisa melihat komputer Anda).
4. Pakai salah satu prompt di `PROMPTS.md`, atau ikuti `BUILD_PROMPTS.md` untuk membangun dari nol
   (panduan lengkapnya: `docs/Modul_Membangun_dengan_AI.pdf`).

> Tips: kalau AI hanya bisa menerima sedikit teks, kirim `CODING_RULES.md` + file kode yang
> mau diubah saja. Itu yang paling mencegah kesalahan.
