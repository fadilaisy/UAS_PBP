# FEATURES — Peta Fitur ke File

> **Tujuan file ini:** Peta setiap fitur ke file yang mengerjakannya, plus akun demo.
>
> **Menghasilkan / mengatur:** Tidak membuat file. Dipakai agar AI tahu file mana yang harus dibuat atau diubah untuk suatu fitur.
>
> **Dipakai di:** Tahap 5, saat menambah atau mengubah fitur (Bab 8)
>
> **Kalau tidak dilampirkan:** AI mengubah file yang salah atau membuat file baru yang sebenarnya sudah ada.

| Fitur | Route / file utama | View |
|---|---|---|
| Login, register, logout | `routes/auth.js` | `views/auth/*` |
| Hak akses admin/mahasiswa | `middleware/auth.js` (`requireRole`) | menu di `partials/header.ejs` |
| Profil mahasiswa (+foto, ganti sandi) | `routes/student.js` `/me/profile`, `/me/password` | `student/profile_form.ejs` |
| CRUD mahasiswa oleh admin | `routes/admin.js` `/admin/students*` | `admin/students.ejs`, `admin/student_form.ejs` |
| CRUD prestasi + upload dokumen & foto | `routes/student.js` `/me/achievements*`, `middleware/upload.js` | `student/achievement_*.ejs`, `student/achievements.ejs` |
| Kategori prestasi | `config/constants.js` `CATEGORIES`, `lang/*` `cat.*` | dropdown di form |
| Organisasi | `routes/student.js` `/me/organizations*` | `student/organization*.ejs` |
| Pelatihan & seminar | `routes/student.js` `/me/trainings*` | `student/training*.ejs` |
| Verifikasi admin | `routes/admin.js` `/admin/achievements*` | `admin/achievements.ejs`, `admin/achievement_detail.ejs` |
| Notifikasi | `utils/helpers.js` `notify`, `/me/notifications` | `student/notifications.ejs`, lonceng di header |
| Pencarian & filter | `routes/public.js` `/search` | `public/search.ejs` |
| Portofolio digital + QR | `routes/public.js` `/portfolio/:nim` (`qrcode`) | `public/portfolio.ejs` |
| Download PDF portofolio | `routes/public.js` `/portfolio/:nim/pdf` (`pdfkit`) | - |
| Cetak portofolio / laporan | `@media print` di `style.css`, `window.print()` | `public/portfolio.ejs`, `admin/report.ejs` |
| Language switcher | `middleware/i18n.js`, `/lang/:code`, `lang/*.json` | header |
| Dashboard statistik & grafik | `/admin`, `/me`, `public/js/app.js`, Chart.js | `admin/dashboard.ejs`, `student/dashboard.ejs` |
| Ranking | `routes/public.js` `/ranking` | `public/ranking.ejs` |
| Bookmark | `routes/public.js` `/portfolio/:nim/bookmark`, `/bookmarks` | `public/bookmarks.ejs` |
| Pagination | `utils/helpers.js` `paginate`, `pageUrl` | `partials/pagination.ejs` |
| Ekspor Excel | `routes/admin.js` `/admin/export/excel` (`exceljs`) | tombol di `admin/report.ejs` |
| Laporan per prodi/periode | `routes/admin.js` `/admin/report` | `admin/report.ejs` |
| Riwayat aktivitas | `utils/helpers.js` `logActivity`, `/admin/activity`, `/me/activity` | `partials/activity_table.ejs`, `partials/history.ejs` |
| Data contoh | `database/demo.js` (isi), `database/seed.js` (perintah reset) | - |
| Jalan di Vercel | `vercel.json`, `config/paths.js`, `utils/pdf.js`, `utils/cloud.js` (Blob), bagian 4b & akhir `app.js` | - |

## Akun demo (setelah `npm run seed`)
Admin `admin@fst.ac.id` / `admin123` · Mahasiswa `budi|siti|andi|dewi|rizky@student.ac.id` / `mahasiswa123`.
