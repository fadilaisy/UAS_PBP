# TECH STACK — Teknologi & Versi

> **Tujuan file ini:** Mengunci teknologi dan versinya: Node.js 22+, Express 5, EJS, SQLite bawaan Node, serta daftar library yang boleh dipakai.
>
> **Menghasilkan / mengatur:** `package.json` (daftar library dan perintah npm), dan baris `require(...)` di semua file `.js`.
>
> **Dipakai di:** Semua tahap (Prompt 0), terutama Tahap 1
>
> **Kalau tidak dilampirkan:** AI memilih teknologi lain (PHP, MySQL, React, library lain) sehingga tahap-tahap berikutnya tidak cocok.

| Bagian | Teknologi | Versi | Catatan |
|---|---|---|---|
| Runtime | Node.js | **>= 22.13** (disarankan LTS 22 atau 24) | wajib, karena memakai `node:sqlite` |
| Web framework | Express | **5.x** (`^5.3.0`) | BUKAN Express 4, lihat CODING_RULES |
| Template | EJS | `^7.0.2` | file `.ejs` di `views/` |
| Database | SQLite via **`node:sqlite`** (bawaan Node) | - | BUKAN `sqlite3`, BUKAN `better-sqlite3`, BUKAN MySQL |
| Session | cookie-session | `^2.1.1` | session di cookie bertanda tangan (jalan di banyak server) |
| Hash password | bcryptjs | `^3.0.3` | `hashSync`, `compareSync` |
| Upload | multer | `^2.5.0` | disk storage ke `uploads/` |
| QR Code | qrcode | `^1.5.4` | `toDataURL`, `toBuffer` |
| PDF | pdfkit | `0.20.2` (dikunci) | portofolio PDF & sertifikat contoh; 0.21 memakai fontkit ESM yang gagal di Vercel |
| Excel | exceljs | `^4.4.0` | ekspor `.xlsx` |
| Penyimpanan online | @vercel/blob | `^2.9.0` | hanya dipakai di Vercel (utils/cloud.js) |
| Grafik | chart.js | `^4.6.2` | dilayani dari `node_modules` di `/vendor/chart.js` |
| CSS | CSS biasa | - | **tanpa** Bootstrap/Tailwind |

`package.json` memakai `"overrides": { "uuid": "^11.1.1", "zod": "^4.6.6" }` supaya `npm audit` bersih.

## Perintah
```bash
npm install     # pasang library
npm run seed    # HAPUS semua data lalu isi data contoh
npm start       # jalankan di http://localhost:3000  (node --no-warnings app.js)
```
`--no-warnings` dipakai untuk menyembunyikan "ExperimentalWarning: SQLite is an experimental feature".
Port bisa diganti: `PORT=4000 npm start` (Mac/Linux) atau `set PORT=4000&& npm start` (CMD Windows, tanpa spasi sebelum &&).

## Hosting
- Lokal: `npm start` (data permanen di `database/portfolio.db` dan `uploads/`).
- Vercel: `vercel.json` (preset express) + Blob store privat (`BLOB_READ_WRITE_TOKEN`) + env `SESSION_SECRET`.
  Data contoh dibuat otomatis saat Blob masih kosong. Lihat ARCHITECTURE.md bagian Deploy ke Vercel.

## Yang TIDAK dipakai (jangan ditambahkan tanpa alasan)
MySQL/XAMPP, Sequelize/Prisma/ORM, React/Vue, TypeScript, Bootstrap, jQuery, dotenv,
connect-flash, method-override, cookie-parser, nodemon, express-session.
