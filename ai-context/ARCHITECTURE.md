# ARCHITECTURE — Struktur Folder & Alur

> **Tujuan file ini:** Menentukan nama folder, nama file, dan isi tiap folder, urutan middleware, serta alur sebuah request.
>
> **Menghasilkan / mengatur:** Struktur folder proyek dan `app.js` (urutan pengaturan aplikasi).
>
> **Dipakai di:** Semua tahap (Prompt 0), terutama Tahap 3
>
> **Kalau tidak dilampirkan:** File ditaruh di folder atau nama yang berbeda sehingga muncul error "Cannot find module".

## Struktur folder
```
student-portfolio/
├── app.js                  # entry point: middleware, route, 404, error handler, listen(3000)
├── package.json
├── config/constants.js     # PRODI, CATEGORIES, LEVELS, STATUSES, TRAINING_TYPES, PER_PAGE (=10), FACULTY
├── database/
│   ├── schema.sql          # CREATE TABLE IF NOT EXISTS (9 tabel)
│   ├── db.js               # buka portfolio.db, jalankan schema, buat admin bawaan
│   ├── seed.js             # reset + data contoh (npm run seed)
│   └── portfolio.db        # file database (dibuat otomatis, tidak di-commit)
├── middleware/
│   ├── auth.js             # requireLogin, requireRole(role)
│   ├── upload.js           # multer (export default: instance upload)
│   └── i18n.js             # { i18n (middleware), translate(lang, key, params) }
├── utils/helpers.js        # logActivity, notify, removeUpload, paginate, pageUrl, getStudentByUser, emptyToNull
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
2. static: `public/` di `/`, `uploads/` di `/uploads`, Chart.js di `/vendor/chart.js`
3. `express.urlencoded`
4. `express-session` (cookie httpOnly, sameSite lax, 8 jam; secret acak tiap start → login hilang saat restart)
5. `i18n` → `res.locals.t`, `res.locals.lang`
6. locals umum: `user`, `C`, `currentPath`, `query`, `flash` (dibaca lalu dihapus), `unread` (jumlah notifikasi)
7. router: auth (`/`), public (`/`), student (`/me`), admin (`/admin`)
8. 404 → `views/error.ejs`
9. error handler → error upload jadi flash, error lain jadi halaman 500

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
