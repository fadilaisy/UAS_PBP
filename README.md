# Student Achievement & Portfolio System

Aplikasi web untuk mencatat, mengelola, memverifikasi, dan menampilkan prestasi mahasiswa
Fakultas Sains dan Teknologi. Proyek Akhir Mata Kuliah **Pemrograman Berbasis Platform**.

- **Backend:** Node.js + Express
- **Tampilan:** EJS + CSS (responsif, tanpa framework)
- **Database:** SQLite (bawaan Node.js, tidak perlu install XAMPP/MySQL)

## Cara menjalankan (singkat)

1. Install **Node.js versi 22 atau lebih baru** (pilih yang "LTS") dari https://nodejs.org
2. Buka folder ini di terminal, lalu jalankan:

   ```bash
   npm install      # mengunduh library (sekali saja)
   npm run seed     # mengisi data contoh (opsional, menghapus data lama)
   npm start        # menyalakan aplikasi
   ```

3. Buka browser ke **http://localhost:3000**

Panduan lengkap ada di folder `docs/` (format DOCX dan PDF):

- **Modul_Tutorial_Student_Portfolio** — membuat aplikasi dengan menyalin kode, langkah demi langkah dari nol.
- **Modul_Membangun_dengan_AI** — membangun aplikasi dengan bantuan AI (Gemini/ChatGPT) memakai prompt bertahap.

Mau dibantu AI (ChatGPT/Gemini/Claude) untuk mengubah atau menambah fitur? Lampirkan file-file di folder
`ai-context/` ke percakapan AI — mulai dari `ai-context/README.md`.

## Deploy ke Vercel

1. Login ke https://vercel.com dengan akun GitHub → **Add New… → Project** → pilih repo ini → **Deploy**.
   `vercel.json` sudah mengunci preset **Express**, jadi tidak perlu mengubah pengaturan build.
2. Buka project → **Storage** → **Create** → **Blob** → pilih akses **Private** → hubungkan ke project ini.
   Vercel otomatis menambahkan env `BLOB_READ_WRITE_TOKEN`.
3. Di **Settings → Environment Variables** tambahkan `SESSION_SECRET` berisi teks acak panjang.
4. **Deployments → Redeploy**. Saat pertama dibuka, data contoh otomatis dibuat.

> **Kenapa perlu Blob?** Vercel menjalankan aplikasi di beberapa server sementara yang hanya boleh menulis ke
> `/tmp` dan tidak berbagi isi `/tmp`. `utils/cloud.js` menyimpan file database dan file upload di Vercel Blob
> (privat) supaya semua server memakai data yang sama dan data tidak hilang. Tanpa Blob, aplikasi tetap jalan
> tetapi data baru bisa hilang sewaktu-waktu. Login disimpan di cookie bertanda tangan (`cookie-session`)
> sehingga tetap berlaku di semua server. Mode lokal (`npm start`) tidak memakai semua ini.

## Akun demo (setelah `npm run seed`)

| Peran     | Email                | Kata sandi     |
|-----------|----------------------|----------------|
| Admin     | admin@fst.ac.id      | admin123       |
| Mahasiswa | budi@student.ac.id   | mahasiswa123   |

Akun mahasiswa lain: siti, andi, dewi, rizky (`@student.ac.id`, sandi sama).

## Fitur

**Fitur utama:** login & register dengan hak akses Admin/Mahasiswa · CRUD profil mahasiswa (termasuk foto) ·
CRUD prestasi · upload sertifikat/piagam (PDF/JPG/PNG, maks. 5 MB) · 7 kategori prestasi ·
CRUD pengalaman organisasi · CRUD pelatihan & seminar + sertifikat · verifikasi prestasi oleh admin
(menunggu / terverifikasi / ditolak) · pencarian berdasarkan nama, NIM, kategori, tahun, kata kunci ·
halaman portofolio digital · language switcher Indonesia/Inggris.

**Fitur tambahan:** dashboard statistik · grafik prestasi per tahun & kategori · download portofolio PDF ·
QR Code portofolio · filter program studi/kategori/tahun · ranking mahasiswa · notifikasi verifikasi ·
bookmark portofolio · pagination · ekspor Excel · riwayat aktivitas · foto dokumentasi kegiatan ·
laporan cetak per program studi/periode.

## Struktur folder

```
student-portfolio/
├── app.js                 # file utama: pengaturan Express & daftar route
├── package.json           # daftar library & perintah npm
├── config/
│   ├── constants.js       # daftar prodi, kategori, tingkat, status
│   └── paths.js           # lokasi database & uploads (lokal vs Vercel)
├── database/
│   ├── schema.sql         # struktur tabel
│   ├── db.js              # koneksi SQLite
│   ├── demo.js            # isi data contoh (dipakai seed & Vercel)
│   └── seed.js            # npm run seed: reset + data contoh
├── middleware/            # auth (hak akses), upload (multer), i18n (bahasa)
├── routes/                # auth, public, student (/me), admin (/admin)
├── utils/
│   ├── helpers.js         # fungsi bantu: log aktivitas, notifikasi, pagination
│   ├── pdf.js             # pdfkit + font (agar PDF jalan di Vercel)
│   └── cloud.js           # sinkronisasi database & upload ke Vercel Blob (khusus Vercel)
├── lang/                  # teks bahasa Indonesia (id.json) & Inggris (en.json)
├── views/                 # halaman EJS
├── public/                # CSS, JavaScript, gambar
├── uploads/               # file yang di-upload pengguna
├── docs/                  # modul tutorial (DOCX & PDF)
└── ai-context/            # konteks proyek untuk asisten AI (lihat ai-context/README.md)
```
