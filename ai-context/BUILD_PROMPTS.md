# BUILD PROMPTS — Membangun Aplikasi dari Nol dengan AI

> **Tujuan file ini:** Semua prompt untuk membangun aplikasi dari nol secara bertahap (Prompt 0, Tahap 1 sampai 9, prompt perbaikan P1 sampai P4).
>
> **Menghasilkan / mengatur:** Tidak dilampirkan ke AI; ini sumber prompt yang Anda SALIN dan kirim.
>
> **Dipakai di:** Bab 5 dan Bab 6 modul ini

Prompt berurutan untuk membangun ulang aplikasi ini **dari folder kosong** dengan bantuan AI
(Gemini, ChatGPT, Copilot, dll.). Dipakai bersama **Modul Membangun Aplikasi dengan Bantuan AI** (folder `docs/`).

## Aturan pakai
- Kerjakan tahap **berurutan**. Jangan lompat.
- **Satu tahap = satu percakapan baru.** Di awal setiap percakapan kirim **Prompt 0** dulu.
- Di setiap tahap, lampirkan file konteks yang disebut di bagian "Lampirkan".
- Lakukan **Titik Cek** sebelum lanjut ke tahap berikutnya. Kalau gagal, pakai **Prompt Perbaikan (P1)**.
- Salin prompt **persis**, cukup ganti bagian `[...]` bila ada.

---

## Prompt 0 — Pembuka (kirim di awal SETIAP percakapan)
Lampirkan: `PROJECT.md`, `TECH_STACK.md`, `CODING_RULES.md`, `ARCHITECTURE.md`

```
Kamu adalah asisten pemrograman. Saya pemula yang tidak paham pemrograman.
Kita akan membangun aplikasi web "Student Achievement & Portfolio System" tahap demi tahap.
Saya lampirkan dokumen proyek: PROJECT.md, TECH_STACK.md, CODING_RULES.md, ARCHITECTURE.md.

Aturan yang WAJIB kamu ikuti:
1. Ikuti CODING_RULES.md dengan ketat. Pengetahuan umummu tentang Express 4, sqlite3,
   atau MySQL TIDAK berlaku di proyek ini. Pakai Express 5 dan node:sqlite (sinkron).
2. Jangan menambah library di luar TECH_STACK.md.
3. Untuk setiap file, tulis judul "FILE: path/nama-file" lalu ISI FILE LENGKAP dari baris pertama
   sampai terakhir dalam satu blok kode. Jangan pernah menulis "...", "sisanya sama", atau memotong kode.
4. Kalau jawabanmu terlalu panjang, berhenti di akhir sebuah file dan tulis "BERSAMBUNG".
   Saya akan membalas "lanjut".
5. Komentar kode dalam bahasa Indonesia yang sederhana.
6. Jelaskan langkah untuk saya dengan bahasa awam, singkat.
7. Kalau ada yang tidak jelas, tanyakan dulu, jangan menebak.

Jawab hanya "SIAP" jika sudah paham. Tugas tahap ini akan saya kirim berikutnya.
```

---

## Tahap 1 — Pondasi: package.json, konstanta, database
Lampirkan tambahan: `DATABASE.md`

```
TAHAP 1. Buatkan 5 file berikut:
1. package.json — sesuai TECH_STACK.md (nama "student-portfolio", script "start":
   "node --no-warnings app.js" dan "seed": "node --no-warnings database/seed.js",
   engines node >=22.13.0, overrides uuid ^11.1.1).
2. config/constants.js — APP_NAME, FACULTY ('Fakultas Sains dan Teknologi'), PRODI (8 prodi FST),
   CATEGORIES, LEVELS, STATUSES, TRAINING_TYPES, PER_PAGE = 10. Isi daftar persis seperti DATABASE.md.
3. database/schema.sql — 9 tabel persis sesuai DATABASE.md, pakai CREATE TABLE IF NOT EXISTS.
4. config/paths.js — export ROOT, IS_VERCEL (!!process.env.VERCEL), DB_FILE dan UPLOAD_DIR.
   Lokal: DB_FILE = database/portfolio.db dan UPLOAD_DIR = uploads/ di folder proyek.
   Jika IS_VERCEL: keduanya di dalam /tmp/student-portfolio. Buat foldernya dengan fs.mkdirSync recursive.
5. database/db.js — buka DB_FILE (dari config/paths.js) dengan DatabaseSync dari node:sqlite,
   PRAGMA foreign_keys = ON, jalankan schema.sql, lalu jika belum ada user ber-role admin,
   buat admin "Admin Fakultas", admin@fst.ac.id, sandi admin123 (bcryptjs hashSync 10). Export db.
```
**Titik Cek 1:** jalankan `npm install` → muncul "added ... packages". Lalu jalankan
`node --no-warnings -e "require('./database/db'); console.log('DB OK')"` → muncul `DB OK`
dan file `database/portfolio.db` terbentuk.

---

## Tahap 2 — Fungsi bantu, middleware, bahasa
Lampirkan tambahan: `I18N.md`, dan isi file `config/constants.js` hasil tahap 1.

```
TAHAP 2. Buatkan file-file berikut:
1. utils/helpers.js — fungsi: logActivity(user, action, entity, entityId, detail),
   notify(userId, type, title, note, link), removeUpload(filename) (hapus file di folder uploads,
   abaikan error), paginate(pageQuery, total, perPage = PER_PAGE) yang mengembalikan
   { page, pages, total, perPage, offset }, pageUrl(req, page) (salin query, ganti page),
   getStudentByUser(userId), emptyToNull(v).
2. middleware/auth.js — requireLogin dan requireRole(role). Role salah → status 403 render 'error'
   dengan title '403' dan message t('error.forbidden'). Belum login → flash t('flash.loginFirst'),
   redirect /login.
3. middleware/upload.js — satu instance multer diskStorage ke UPLOAD_DIR (dari config/paths.js), nama file
   Date.now()-acak.ext, maks 5 MB. Field 'photo' dan 'photos' hanya .jpg .jpeg .png; field lain
   .pdf .jpg .jpeg .png. Tipe salah → error dengan code 'INVALID_FILE_TYPE'. Export instance-nya.
4. middleware/i18n.js — memuat lang/id.json dan lang/en.json, fungsi translate(lang, key, params)
   (kunci bertitik, {param} diganti), middleware i18n yang mengisi res.locals.lang dan res.locals.t
   dari req.session.lang (default 'id'). Export { i18n, translate }.
5. lang/id.json dan lang/en.json — buat kelompok kunci sesuai I18N.md, lengkap untuk SEMUA fitur
   di PROJECT.md (menu, auth, student, achievement, org, training, cat, level, status, verify, notif,
   bookmark, portfolio, dashboard, report, activity, ranking, search, form, common, flash, error).
   Kedua file harus punya kunci yang identik. Pesan dengan parameter memakai {nama}.
```
**Titik Cek 2:** jalankan
`node -e "const a=require('./lang/id.json'),b=require('./lang/en.json');console.log(Object.keys(a).length, Object.keys(b).length)"`
→ dua angka yang sama, tanpa error.

---

## Tahap 3 — File utama, kerangka tampilan, CSS
Lampirkan tambahan: `DESIGN.md`, isi `lang/id.json`.

```
TAHAP 3. Buatkan:
1. app.js — sesuai urutan middleware di ARCHITECTURE.md. Untuk SEMENTARA daftarkan hanya
   router './routes/auth' di '/'. Baris router lain (public, student /me, admin /admin) tulis
   sebagai komentar supaya nanti tinggal dibuka. Sertakan 404 handler dan error handler upload.
   Session memakai cookie-session (keys: [process.env.SESSION_SECRET atau teks acak]).
   Port: process.env.PORT || 3000. app.set('trust proxy', 1). Folder /uploads dilayani dari UPLOAD_DIR.
   app.listen hanya jika require.main === module, dan akhiri dengan module.exports = app
   (agar bisa di-deploy ke Vercel). Cetak alamat http://localhost:3000 saat menyala.
2. routes/auth.js — SEMENTARA hanya route GET /lang/:code dan GET / yang me-render 'error'
   dengan title 'OK' dan message 'Aplikasi menyala' (route GET / ini nanti dihapus di tahap 5).
3. views/partials/header.ejs dan views/partials/footer.ejs — navbar sesuai DESIGN.md: menu untuk
   tamu, mahasiswa, admin; tombol bahasa ID | EN; menu pengguna dengan tombol logout (form POST
   /logout); lonceng notifikasi dengan angka unread; pesan flash. Footer memanggil /js/app.js.
4. views/error.ejs — memakai header dan footer.
5. public/css/style.css — semua class di DESIGN.md, responsif, @media print.
6. public/js/app.js — konfirmasi form[data-confirm] dan menggambar grafik dari canvas[data-chart].
7. public/img/avatar.svg — ikon orang sederhana.
Gunakan kunci bahasa yang sudah ada di lang/id.json. Jika butuh kunci baru, berikan isi LENGKAP
lang/id.json dan lang/en.json yang sudah diperbarui.
```
**Titik Cek 3:** `npm start` → buka http://localhost:3000 → tampil navbar biru dan tulisan
"Aplikasi menyala". Klik EN → teks menu berubah bahasa Inggris.

---

## Tahap 4 — Login, Register, Logout
Lampirkan tambahan: `ROUTES.md`, isi `routes/auth.js`, `views/partials/header.ejs`.

```
TAHAP 4. Lengkapi routes/auth.js sesuai ROUTES.md bagian routes/auth.js:
GET/POST /login, GET/POST /register (khusus mahasiswa, membuat baris users dan students),
POST /logout. Validasi register: semua wajib, format email, sandi minimal 6, konfirmasi sama,
email dan NIM belum terdaftar. Login mengganti seluruh session: req.session = { lang, user, flash } (cookie-session, tanpa regenerate).
Admin diarahkan ke /admin, mahasiswa ke /me. HAPUS route GET / sementara dari tahap 3.
Buat juga views/auth/login.ejs (tampilkan info akun demo) dan views/auth/register.ejs.
Berikan file lengkap.
```
**Titik Cek 4:** restart (`Ctrl+C`, `npm start`). Buka /register → daftar → pesan sukses → login.
Login dengan email salah → pesan error. (Halaman sesudah login masih 404, itu normal.)

---

## Tahap 5 — Halaman umum & portofolio
Lampirkan tambahan: `ROUTES.md`, `FEATURES.md`, isi `app.js`.

```
TAHAP 5. Buat utils/pdf.js: require('pdfkit'), lalu PDFDocument.registerStdFonts dengan
require('pdfkit/standard-fonts/Helvetica'), HelveticaBold, HelveticaOblique, dan export PDFDocument
(supaya PDF tetap jalan di Vercel). Lalu buat routes/public.js sesuai ROUTES.md (PDF memakai utils/pdf.js): GET / (beranda: 4 statistik, top 5 ranking,
6 prestasi verified terbaru), GET /search (filter q, category, level, prodi, year + pagination,
hanya verified), GET /ranking (filter prodi, urutan jumlah verified lalu jumlah internasional,
nasional, nama), GET /portfolio/:nim (QR code dengan qrcode.toDataURL ke alamat portofolio,
prestasi verified dikelompokkan per kategori, organisasi, pelatihan, status bookmark),
GET /portfolio/:nim/pdf (pdfkit: foto, identitas, QR, daftar prestasi, organisasi, pelatihan),
POST /portfolio/:nim/bookmark (requireLogin, toggle), GET /bookmarks (requireLogin).
Buat views: public/home.ejs, public/search.ejs, public/ranking.ejs, public/portfolio.ejs,
public/bookmarks.ejs, partials/pagination.ejs, partials/status.ejs, partials/file_link.ejs.
Lalu tunjukkan perubahan app.js untuk mengaktifkan router public.
```
**Titik Cek 5:** beranda, /search, dan /ranking tampil tanpa error (masih kosong, belum ada data).

---

## Tahap 6A — Mahasiswa: dashboard, profil, prestasi
Lampirkan tambahan: `ROUTES.md`, `DATABASE.md`, isi `utils/helpers.js`, `middleware/upload.js`.

```
TAHAP 6A. Buat routes/student.js (dipasang di /me) sesuai ROUTES.md, BAGIAN PERTAMA saja:
router.use(requireRole('mahasiswa')), middleware yang memuat req.student, fungsi findOwned dan
discardUploads, GET / (dashboard: jumlah per status, organisasi, pelatihan, grafik per tahun dan
per kategori, 5 prestasi terbaru), GET/POST /profile (upload 'photo'), POST /profile/photo/delete,
POST /password, dan CRUD prestasi lengkap (/achievements ... termasuk hapus foto).
Ikuti aturan bisnis di PROJECT.md: dokumen wajib saat tambah, edit mengembalikan status ke pending,
semua aksi dicatat logActivity. Tulis module.exports = router di akhir.
Buat views: student/dashboard.ejs, student/profile_form.ejs, student/achievements.ejs,
student/achievement_form.ejs (dipakai untuk tambah & edit), student/achievement_detail.ejs,
partials/history.ejs. Lalu tunjukkan baris app.js untuk mengaktifkan router /me.
```
**Titik Cek 6A:** login mahasiswa → dashboard tampil → tambah prestasi dengan PDF → status
"Menunggu Verifikasi" → edit → hapus. Upload file .docx → ditolak dengan pesan.

## Tahap 6B — Mahasiswa: organisasi, pelatihan, notifikasi, aktivitas
Lampirkan tambahan: isi `routes/student.js` hasil 6A.

```
TAHAP 6B. Tambahkan ke routes/student.js (SEBELUM module.exports): CRUD /organizations
(tanggal selesai boleh kosong, tidak boleh sebelum tanggal mulai), CRUD /trainings
(upload 'certificate' opsional), GET /notifications (tampilkan 50 terakhir lalu tandai dibaca),
GET /activity (pagination). Berikan isi LENGKAP routes/student.js yang baru.
Buat views: student/organizations.ejs, student/organization_form.ejs, student/trainings.ejs,
student/training_form.ejs, student/notifications.ejs, student/activity.ejs,
partials/activity_table.ejs.
```
**Titik Cek 6B:** tambah, edit, hapus organisasi dan pelatihan berhasil.

---

## Tahap 7A — Admin: dashboard & data mahasiswa
Lampirkan tambahan: `ROUTES.md`, isi `utils/helpers.js`.

```
TAHAP 7A. Buat routes/admin.js (dipasang di /admin) sesuai ROUTES.md, BAGIAN PERTAMA:
router.use(requireRole('admin')), GET / (5 statistik, grafik per kategori, per tahun,
mahasiswa per prodi, 5 prestasi pending terlama), CRUD /students (cari q, filter prodi,
pagination, tambah dengan sandi wajib, edit dengan sandi opsional, hapus akun beserta semua file).
Buat views: admin/dashboard.ejs, admin/students.ejs, admin/student_form.ejs.
Tunjukkan baris app.js untuk mengaktifkan router /admin.
```
**Titik Cek 7A:** login admin@fst.ac.id / admin123 → dashboard dengan grafik → tambah, edit,
hapus mahasiswa.

## Tahap 7B — Admin: verifikasi, laporan, Excel, aktivitas
Lampirkan tambahan: isi `routes/admin.js` hasil 7A.

```
TAHAP 7B. Tambahkan ke routes/admin.js: fungsi achievementFilter(query), GET /achievements
(status default pending — INGAT req.query read-only di Express 5, salin dulu), GET /achievements/:id,
POST /achievements/:id/verify (decision verified/rejected, catatan wajib jika rejected,
kirim notify ke mahasiswa, logActivity), POST /achievements/:id/delete, GET /report
(status default verified, filter prodi, kategori, from, to), GET /export/excel (exceljs, filter sama),
GET /activity (filter entity, pagination). Berikan isi LENGKAP routes/admin.js yang baru.
Buat views: admin/achievements.ejs (tab status), admin/achievement_detail.ejs (pratinjau dokumen,
tombol Verifikasi/Tolak), admin/report.ejs (bisa dicetak), admin/activity.ejs.
```
**Titik Cek 7B:** admin memverifikasi prestasi → login mahasiswa → lonceng 🔔 berangka →
prestasi tampil di /portfolio/NIM. Ekspor Excel terunduh.

---

## Tahap 8 — Data contoh
Lampirkan tambahan: `DATABASE.md`, isi `database/db.js`.

```
TAHAP 8. Buat dua file:
A. database/demo.js — export async function fillDemo(db) yang membuat 5 mahasiswa
(sandi mahasiswa123, email nama@student.ac.id) beserta 15 prestasi dengan status campuran
(verified, pending, rejected + catatan), 5 organisasi, 5 pelatihan. Setiap prestasi dan pelatihan
diberi sertifikat PDF contoh yang dibuat dengan pdfkit. Buat juga notifikasi dan activity_logs
yang sesuai. Sertifikat disimpan di UPLOAD_DIR, PDF memakai utils/pdf.js.
B. database/seed.js — hapus DB_FILE dan semua isi UPLOAD_DIR (kecuali .gitkeep), lalu require('./db')
(admin dibuat otomatis), panggil fillDemo(db), lalu cetak akun demo.
C. Tunjukkan tambahan di app.js: jika IS_VERCEL dan tabel students kosong, jalankan fillDemo(db) dan buat
middleware yang menunggu sampai selesai sebelum melayani request.
```
**Titik Cek 8:** `npm run seed` lalu `npm start` → beranda berisi data, ranking terisi.

---

## Tahap 9 — Pemeriksaan akhir
Lampirkan: `PROJECT.md`, `TESTING.md`.

```
TAHAP 9. Saya sudah menyelesaikan semua tahap. Berdasarkan PROJECT.md, buatkan daftar periksa
semua fitur wajib (a–l) dan bonus (a–m), beserta cara saya mengujinya di browser satu per satu.
```
Lalu jalankan seluruh daftar di `TESTING.md`.

---

## Tahap 10 (opsional) — Online di Vercel
Lampirkan tambahan: `TECH_STACK.md` bagian Hosting, isi `app.js`, `database/db.js`, `utils/helpers.js`.

```
TAHAP 10. Siapkan aplikasi agar jalan di Vercel sesuai ARCHITECTURE.md bagian "Deploy ke Vercel":
1. vercel.json berisi {"framework": "express"}.
2. utils/cloud.js — export { ENABLED, pull, push, fetchUpload, removeUpload, lock }. ENABLED jika ada
   BLOB_READ_WRITE_TOKEN (atau FAKE_BLOB_DIR untuk uji). Simpan database sebagai blob privat
   'db/portfolio.db' dan file upload sebagai 'uploads/<nama>' memakai @vercel/blob (get, put, head, del)
   dengan access 'private'. pull(): get dengan ifNoneMatch ETag terakhir; jika berubah tulis ke DB_FILE lalu
   db.reopen(). push(): upload file baru di UPLOAD_DIR, lalu database jika isinya berubah, memakai ifMatch.
   Samakan format ETag (buang tanda kutip). lock(): antrean agar satu request diproses satu per satu.
3. database/db.js — export objek { prepare, exec, reopen } yang membungkus koneksi DatabaseSync.
4. Perubahan app.js: tunggu pull/isi data contoh sebelum melayani request; jika ENABLED, tiap request
   lock + pull, dan untuk POST bungkus res.redirect & res.render agar push selesai sebelum jawaban dikirim;
   route GET /uploads/:name mengambil file dari Blob jika belum ada lokal.
5. utils/helpers.js removeUpload juga menghapus file di Blob. Route PDF memanggil fetchUpload untuk foto.
```
**Titik Cek 10:** deploy ke Vercel (Bab 6.6 Modul Tutorial), buat Blob store privat, isi `SESSION_SECRET`,
redeploy. Tambah prestasi lalu muat ulang halaman beberapa kali → data tetap ada.

---

## Prompt perbaikan
**P1 — Ada error**
```
Saat [menjalankan npm start / membuka halaman ... / menekan tombol ...] muncul error ini:
[tempel SELURUH tulisan error dari terminal atau browser]
Ini isi file yang disebut dalam error: [tempel isi file]
Jelaskan penyebabnya dengan bahasa awam, lalu berikan isi LENGKAP file yang sudah diperbaiki.
Ingat CODING_RULES.md.
```
**P2 — Hasil tidak sesuai (tanpa error)**
```
Saya [langkah yang dilakukan]. Yang saya harapkan: [...]. Yang terjadi: [...].
File terkait: [tempel isi file]. Perbaiki dan berikan file lengkap.
```
**P3 — Jawaban AI terpotong**
```
Jawabanmu terpotong di file [nama file]. Tulis ulang file [nama file] secara LENGKAP dari baris
pertama sampai terakhir, tanpa "...".
```
**P4 — AI memakai cara yang salah**
```
Kode ini memakai [sqlite3 / db.all dengan callback / res.redirect('back') / import / library X].
Itu melanggar CODING_RULES.md. Tulis ulang memakai aturan di CODING_RULES.md.
```
