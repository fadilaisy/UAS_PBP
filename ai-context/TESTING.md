# TESTING — Uji Manual

> **Tujuan file ini:** Daftar skenario uji manual beserta hasil yang benar.
>
> **Menghasilkan / mengatur:** Tidak membuat file. Menghasilkan daftar periksa apakah aplikasi sudah benar.
>
> **Dipakai di:** Tahap 9 dan setiap selesai mengubah kode
>
> **Kalau tidak dilampirkan:** Kesalahan baru ketahuan saat demo di depan dosen.

Jalankan `npm run seed` lalu `npm start`, buka http://localhost:3000. Setelah mengubah kode, ulangi daftar ini.

| No | Skenario | Langkah | Hasil yang benar |
|---|---|---|---|
| 1 | Register | /register, isi semua, sandi ≥ 6 | pesan sukses, diarahkan ke /login |
| 2 | Register gagal | pakai email/NIM yang sudah ada | pesan "sudah terdaftar", isian tetap |
| 3 | Login salah | sandi salah | "Email atau kata sandi salah" |
| 4 | Hak akses | login mahasiswa, buka /admin | halaman 403 |
| 5 | Tambah prestasi | /me/achievements/new + PDF | status "Menunggu Verifikasi" |
| 6 | Tipe file salah | upload .docx / .svg | "Tipe file tidak diizinkan" |
| 7 | File > 5 MB | upload file besar | "Ukuran file terlalu besar" |
| 8 | Edit prestasi terverifikasi | ubah peringkat | status kembali menunggu |
| 9 | Tolak tanpa catatan | admin klik Tolak, catatan kosong | pesan catatan wajib |
| 10 | Verifikasi | admin klik Verifikasi | mahasiswa dapat notifikasi 🔔, prestasi muncul di portofolio |
| 11 | Organisasi | tanggal selesai < mulai | pesan tanggal salah |
| 12 | Pencarian | /search?q=budi, filter kategori | hanya prestasi terverifikasi |
| 13 | Bahasa | klik EN | semua menu & label berbahasa Inggris |
| 14 | PDF | tombol Download PDF di portofolio | file PDF terunduh, ada QR |
| 15 | Excel | admin → Laporan → Ekspor Excel | file .xlsx terbuka di Excel |
| 16 | Pagination | daftar > 10 data | tombol 1, 2, … muncul |
| 17 | Hapus mahasiswa | admin hapus | akun + semua datanya hilang |
| 18 | HP | perkecil jendela browser | menu jadi ☰, tata letak 1 kolom |
