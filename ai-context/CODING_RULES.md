# CODING RULES — Aturan Wajib & Jebakan Umum

> **Tujuan file ini:** Aturan menulis kode dan daftar kesalahan yang sering dibuat AI versi lama (Express 4, sqlite3, callback, res.redirect('back'), dll.).
>
> **Menghasilkan / mengatur:** Gaya penulisan SEMUA file `.js` dan `.ejs`: cara query database, cara upload, cara menampilkan pesan, cara menghapus data.
>
> **Dipakai di:** Semua tahap (Prompt 0) dan Prompt perbaikan P4
>
> **Kalau tidak dilampirkan:** Kode terlihat benar tetapi error saat dijalankan karena memakai cara lama.

> Baca ini sebelum menulis kode. Banyak AI dilatih dengan contoh Express 4 / sqlite3 dan akan
> menghasilkan kode yang **tidak jalan** di proyek ini.

## 1. Database: `node:sqlite` (sinkron)
```js
const db = require('../database/db');                         // selalu lewat file ini
const row  = db.prepare('SELECT * FROM users WHERE id = ?').get(id);    // 1 baris / undefined
const rows = db.prepare('SELECT * FROM users').all();                    // array
const r    = db.prepare('INSERT INTO ... VALUES (?, ?)').run(a, b);      // { changes, lastInsertRowid }
const newId = Number(r.lastInsertRowid);                                 // lastInsertRowid bisa BigInt -> Number()
```
- **Tidak ada callback, tidak ada `await`** untuk query. Jangan tulis `db.all(sql, cb)` atau `db.query()`.
- Selalu pakai placeholder `?`. **Jangan** menyambung string input pengguna ke SQL.
- Kosongkan teks opsional jadi `null` dengan `emptyToNull()` dari `utils/helpers.js`.
- Foreign key aktif (`PRAGMA foreign_keys = ON`), hapus `users` -> data mahasiswa ikut terhapus (CASCADE).
- Nilai `undefined` **tidak boleh** dikirim ke `.run()`/`.get()` — ubah ke `null`.

## 2. Express 5
- `req.query` **read-only** (getter). Jangan `req.query.status = 'x'`. Salin dulu: `const query = { ...req.query }`
  lalu kirim `query` ke `res.render`.
- `res.redirect('back')` sudah tidak ada. Pakai `res.redirect(req.get('Referer') || '/')`.
- Error di handler `async` otomatis diteruskan ke error handler (tidak perlu try/catch untuk itu).
- Route spesifik ditulis **sebelum** route ber-parameter: `/achievements/new` sebelum `/achievements/:id`.

## 3. Struktur & gaya
- CommonJS (`require` / `module.exports`), **bukan** `import`.
- Satu router per area: `routes/auth.js`, `routes/public.js`, `routes/student.js` (`/me`), `routes/admin.js` (`/admin`).
- Proteksi: `router.use(requireRole('mahasiswa'))` di student, `router.use(requireRole('admin'))` di admin.
- Data milik mahasiswa diambil dengan `findOwned(table, id, req.student.id)` — jangan hanya pakai `id`.
- Setelah POST berhasil: set `req.session.flash = { type: 'success'|'error', msg }` lalu **redirect** (pola PRG).
- Saat validasi gagal: render ulang form dengan `error` dan data lama (`item`), status 400, dan hapus file yang
  sudah ter-upload (`discardUploads(req)` / `removeUpload`).
- Setiap create/update/delete/verify dicatat: `logActivity(req.session.user, action, entity, id, detail)`.
- Komentar kode dalam **bahasa Indonesia**, sederhana (target pembaca pemula).

## 4. Upload (multer)
- Satu instance di `middleware/upload.js`. Input bernama `photo` / `photos` hanya gambar (jpg/jpeg/png);
  input lain (mis. `document`, `certificate`) boleh pdf/jpg/jpeg/png. Maks 5 MB.
- Form upload **wajib** `enctype="multipart/form-data"`.
- Error `LIMIT_FILE_SIZE` / `INVALID_FILE_TYPE` ditangani di error handler `app.js` (flash + redirect balik).
- Yang disimpan di DB hanya **nama file**; file ada di `uploads/` dan dilayani di `/uploads/<nama>`.
- Saat data dihapus/diganti, hapus juga filenya dengan `removeUpload(nama)`.
- Lokasi folder upload **selalu** `UPLOAD_DIR` dari `config/paths.js`, jangan `path.join(__dirname, '..', 'uploads')`
  (di Vercel hanya `/tmp` yang boleh ditulisi).

## 4c. Session
- `cookie-session`: tulis/baca `req.session.x` biasa. Login/logout: `req.session = { ... }`. **Tidak ada** `req.session.regenerate`.

## 4b. PDF
- Pakai `const PDFDocument = require('../utils/pdf')`, **bukan** `require('pdfkit')` langsung, dan hanya font
  Helvetica / Helvetica-Bold / Helvetica-Oblique (font lain harus didaftarkan dulu di `utils/pdf.js`).

## 5. Tampilan (EJS)
- `<%= %>` untuk teks (otomatis aman/escape). `<%- %>` **hanya** untuk `include(...)`.
- Setiap halaman: `<%- include('../partials/header') %>` ... `<%- include('../partials/footer') %>`.
- Semua teks lewat `t('kunci')` (lihat I18N.md). Jangan menulis teks bahasa Indonesia langsung di view.
- Variabel global yang selalu ada di view: `user`, `lang`, `t`, `C` (constants), `currentPath`, `query`, `flash`, `unread`.
- Link eksternal dari input pengguna hanya ditampilkan kalau diawali `http://` atau `https://`.
- Grafik: jangan menulis `<script>` inline. Pakai `<canvas data-chart="bar|line|doughnut" data-labels="<%= JSON.stringify(..) %>" data-values="...">`
  lalu `<script src="/vendor/chart.js"></script>` sebelum footer; `public/js/app.js` yang menggambar.
- Hapus data selalu lewat `<form method="POST" ... data-confirm="<%= t('common.confirmDelete') %>">`, bukan link GET.

## 6. Hal yang sering salah dibuat AI
| Salah | Benar |
|---|---|
| `const sqlite3 = require('sqlite3')` | `const { DatabaseSync } = require('node:sqlite')` (hanya di `database/db.js`) |
| `db.all(sql, (err, rows) => ...)` | `db.prepare(sql).all(...params)` |
| `app.use(express.bodyParser())` | `app.use(express.urlencoded({ extended: true }))` (sudah ada) |
| `res.redirect('back')` | `res.redirect(req.get('Referer') || '/')` |
| `req.query.page = 1` | `const query = { ...req.query }` |
| `router.get('*', ...)` | 404 handler `app.use((req, res) => ...)` di akhir `app.js` (sudah ada) |
| `import express from 'express'` | `const express = require('express')` |
| `new DatabaseSync('database/portfolio.db')` di file lain | selalu `require('../database/db')` (lokasi file dari `config/paths.js`) |
| `app.listen(...)` tanpa syarat | `if (require.main === module) app.listen(...)` + `module.exports = app` |
| Menambah library baru untuk hal kecil | Pakai yang sudah ada di TECH_STACK.md |
| Teks langsung di view | `t('bagian.kunci')` + tambah di `lang/id.json` **dan** `lang/en.json` |

## 7. Saat menjawab, AI harus
1. Menyebut **nama file lengkap** yang diubah (mis. `routes/student.js`).
2. Memberi kode **utuh** untuk bagian yang diubah (fungsi/route lengkap), bukan potongan "...".
3. Kalau menambah tabel/kolom: ubah `database/schema.sql` dan jelaskan bahwa database lama harus
   di-reset dengan `npm run seed` (atau hapus `database/portfolio.db`), karena `CREATE TABLE IF NOT EXISTS`
   tidak menambah kolom ke tabel yang sudah ada.
4. Kalau menambah teks: beri tambahan untuk **kedua** file bahasa.
