# PROJECT — Ringkasan Proyek

> **Tujuan file ini:** Memberi tahu AI aplikasi apa yang dibuat: daftar fitur wajib dan bonus dari soal UAS, peran pengguna, dan aturan bisnis (misalnya prestasi baru selalu menunggu verifikasi, hanya prestasi terverifikasi yang tampil di publik).
>
> **Menghasilkan / mengatur:** Tidak membuat satu file khusus, tetapi menentukan LOGIKA di semua file, terutama `routes/*.js` (alur verifikasi, ranking, hak akses).
>
> **Dipakai di:** Semua tahap (bagian dari Prompt 0) dan Tahap 9
>
> **Kalau tidak dilampirkan:** AI menebak sendiri fitur yang dibuat. Ada fitur soal yang terlewat atau aturan verifikasi yang salah.

## Identitas
- **Nama aplikasi:** Student Achievement & Portfolio System (judul tampilan: "Portofolio Prestasi Mahasiswa")
- **Konteks:** Proyek Akhir (UAS) Mata Kuliah Pemrograman Berbasis Platform, Fakultas Sains dan Teknologi
- **Jenis:** Aplikasi web server-side rendering (bukan SPA, bukan REST API + React)
- **Pengguna:** 2 peran (role): `admin` dan `mahasiswa`, ditambah tamu (belum login)

## Tujuan
Mahasiswa mencatat prestasi (akademik/nonakademik), organisasi, dan pelatihan beserta dokumen bukti.
Admin memverifikasi prestasi. Prestasi yang **terverifikasi** tampil di portofolio digital publik.

## Fitur wajib (spesifikasi UAS) — SEMUA SUDAH ADA
| Kode | Fitur |
|---|---|
| a | Login & Register sesuai hak akses |
| b | CRUD profil mahasiswa (identitas, prodi, foto, info pribadi) |
| c | CRUD prestasi (nama, kategori, tingkat, penyelenggara, tahun, peringkat) |
| d | Upload sertifikat/piagam PDF/JPG/PNG |
| e | 7 kategori: akademik, nonakademik, penelitian, kompetisi, organisasi, pelatihan, pengabdian |
| f | Pengalaman organisasi (nama, jabatan, periode, deskripsi) |
| g | Pelatihan & seminar (nama, penyelenggara, tanggal, sertifikat) |
| h | Verifikasi admin: menunggu / terverifikasi / ditolak |
| i | Pencarian berdasarkan nama, NIM, kategori, tahun, kata kunci |
| j | Halaman portofolio digital |
| k | Hak akses minimal Admin & Mahasiswa |
| l | Language switcher Indonesia/Inggris |

## Fitur tambahan (bonus) — SEMUA SUDAH ADA
Dashboard statistik · grafik per tahun · download/cetak portofolio PDF · QR Code portofolio ·
filter prodi/kategori/tahun · ranking berdasarkan prestasi terverifikasi · notifikasi verifikasi ·
bookmark portofolio · pagination · ekspor Excel · riwayat aktivitas · foto dokumentasi kegiatan ·
laporan cetak per prodi/periode.

## Aturan bisnis penting
1. Prestasi baru selalu berstatus `pending`.
2. Hanya admin yang bisa mengubah status ke `verified` / `rejected`. Menolak **wajib** memberi catatan.
3. Jika mahasiswa **mengedit** prestasi, status kembali ke `pending` dan catatan admin dihapus.
4. Halaman publik (beranda, pencarian, ranking, portofolio) **hanya** menampilkan prestasi `verified`.
5. Ranking = jumlah prestasi `verified`; seri diurutkan: jumlah internasional, nasional, lalu nama.
6. Mahasiswa hanya boleh melihat/mengubah data **miliknya sendiri** (cek `student_id`).
7. Register publik hanya untuk mahasiswa. Akun admin dibuat otomatis (`admin@fst.ac.id` / `admin123`).
