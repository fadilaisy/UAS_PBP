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
| Session | express-session | `^1.19.0` | MemoryStore (cukup untuk tugas) |
| Hash password | bcryptjs | `^3.0.3` | `hashSync`, `compareSync` |
| Upload | multer | `^2.5.0` | disk storage ke `uploads/` |
| QR Code | qrcode | `^1.5.4` | `toDataURL`, `toBuffer` |
| PDF | pdfkit | `^0.21.0` | portofolio PDF & sertifikat contoh |
| Excel | exceljs | `^4.4.0` | ekspor `.xlsx` |
| Grafik | chart.js | `^4.6.2` | dilayani dari `node_modules` di `/vendor/chart.js` |
| CSS | CSS biasa | - | **tanpa** Bootstrap/Tailwind |

`package.json` memakai `"overrides": { "uuid": "^11.1.1" }` supaya `npm audit` bersih (exceljs memakai uuid lama).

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
- Vercel: tanpa konfigurasi (deteksi Express otomatis). Data di `/tmp` (sementara) + data contoh otomatis.
  Opsional env `SESSION_SECRET`. Lihat ARCHITECTURE.md bagian Deploy ke Vercel.

## Yang TIDAK dipakai (jangan ditambahkan tanpa alasan)
MySQL/XAMPP, Sequelize/Prisma/ORM, React/Vue, TypeScript, Bootstrap, jQuery, dotenv,
connect-flash, method-override, cookie-parser, nodemon.
