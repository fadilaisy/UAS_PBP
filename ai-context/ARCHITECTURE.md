# ARCHITECTURE — Struktur Folder & Alur

> **Tujuan file ini:** Menentukan nama folder, nama file, dan isi tiap folder, urutan middleware, serta alur sebuah request.
>
> **Menghasilkan / mengatur:** Struktur folder proyek, `app.js` (urutan pengaturan aplikasi), dan `config/paths.js` (lokasi data lokal vs Vercel).
>
> **Dipakai di:** Semua tahap (Prompt 0), terutama Tahap 3
>
> **Kalau tidak dilampirkan:** File ditaruh di folder atau nama yang berbeda sehingga muncul error "Cannot find module".

## Struktur folder
```
student-portfolio/
├── app.js                  # entry point: middleware, route, 404, error handler, listen(3000)
├── package.json
├── config/
│   ├── constants.js        # PRODI, CATEGORIES, LEVELS, STATUSES, TRAINING_TYPES, PER_PAGE (=10), FACULTY
│   └── paths.js            # DB_FILE, UPLOAD_DIR, IS_VERCEL (lokal: folder proyek; Vercel: /tmp/student-portfolio)
├── database/
│   ├── schema.sql          # CREATE TABLE IF NOT EXISTS (9 tabel)
│   ├── db.js               # buka DB_FILE, jalankan schema, buat admin bawaan
│   ├── demo.js             # fillDemo(db): isi data contoh (async, membuat sertifikat PDF)
│   ├── seed.js             # npm run seed: hapus DB & uploads, lalu fillDemo
│   └── portfolio.db        # file database (dibuat otomatis, tidak di-commit)
├── middleware/
│   ├── auth.js             # requireLogin, requireRole(role)
│   ├── upload.js           # multer (export default: instance upload)
│   └── i18n.js             # { i18n (middleware), translate(lang, key, params) }
├── utils/helpers.js        # logActivity, notify, removeUpload, paginate, pageUrl, getStudentByUser, emptyToNull
├── utils/pdf.js            # export PDFDocument (pdfkit) yang font Helvetica-nya sudah didaftarkan
├── lang/id.json, en.json   # teks dua bahasa (struktur kunci identik)
├── routes/
│   ├── auth.js             # /login /register /logout /lang/:code
│   ├── public.js           # / /search /ranking /portfolio/:nim(/pdf, /bookmark) /bookmarks
│   ├── student.js          # dipasang di /me  (role mahasiswa)
│   └── admin.js            # dipasang di /admin (role admin)
├── views/
│   ├── partials/           # header, footer, pagination, status, file_link, history, activity_table
│   ├── auth/ public/ student/ admin/
│   └── error.ejs
├── public/                 # css/style.css, js/app.js, img/avatar.svg  (dilayani di /)
├── uploads/                # file upload (dilayani di /uploads)
└── ai-context/             # dokumen ini
```

## Urutan middleware di `app.js`
1. `view engine` = ejs, folder `views`
0. `app.set('trust proxy', 1)` (agar req.protocol = https di hosting)
2. static: `public/` di `/`, `UPLOAD_DIR` di `/uploads`, Chart.js di `/vendor/chart.js`
3. `express.urlencoded`
4. `express-session` (cookie httpOnly, sameSite lax, 8 jam; secret acak tiap start → login hilang saat restart)
4b. (khusus Vercel) jika tabel students kosong → `fillDemo(db)`; semua request menunggu sampai selesai
5. `i18n` → `res.locals.t`, `res.locals.lang`
6. locals umum: `user`, `C`, `currentPath`, `query`, `flash` (dibaca lalu dihapus), `unread` (jumlah notifikasi)
7. router: auth (`/`), public (`/`), student (`/me`), admin (`/admin`)
8. 404 → `views/error.ejs`
9. error handler → error upload jadi flash, error lain jadi halaman 500
10. `app.listen` HANYA jika `require.main === module` (npm start); `module.exports = app` untuk Vercel

## Alur sebuah request (contoh: mahasiswa menambah prestasi)
```
Browser POST /me/achievements (multipart)
 → session & i18n
 → routes/student.js: requireRole('mahasiswa') → muat req.student
 → achievementUpload (multer: document + photos)
 → readAchievement() validasi → gagal? render form + hapus file
 → INSERT achievements (status pending) + INSERT achievement_photos
 → logActivity → flash sukses → redirect /me/achievements
```

## Alur verifikasi
```
Mahasiswa tambah/edit ─► status = pending
Admin buka /admin/achievements/:id ─► klik Verifikasi / Tolak (+catatan)
 → UPDATE status, admin_note, verified_by, verified_at
 → notify(user_id mahasiswa, 'verified'|'rejected', judul, catatan, link)
 → logActivity(...)
Mahasiswa melihat lonceng 🔔 (angka merah) → /me/notifications (otomatis tandai dibaca)
```

## Deploy ke Vercel
- Vercel mendeteksi Express otomatis dari `app.js` (yang meng-export `app`). Tidak ada `vercel.json`.
- Sistem file Vercel **read-only** kecuali `/tmp` → semua tulis-file lewat `config/paths.js` (`DB_FILE`, `UPLOAD_DIR`).
- `/tmp` tidak permanen dan tidak dibagi antar-instance → data bisa hilang; karena itu data contoh diisi otomatis.
- Library yang memuat file secara dinamis bisa tidak ikut terbawa ke bundle Vercel. Contoh: font pdfkit →
  diselesaikan di `utils/pdf.js` dengan `PDFDocument.registerStdFonts(require('pdfkit/standard-fonts/...'))`.
