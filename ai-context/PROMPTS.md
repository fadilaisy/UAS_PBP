# PROMPTS — Contoh Prompt Siap Pakai

> **Tujuan file ini:** Contoh prompt untuk menjelaskan kode, memperbaiki error, dan menambah atau mengubah fitur SETELAH aplikasi jadi.
>
> **Menghasilkan / mengatur:** Tidak dilampirkan ke AI; ini sumber prompt yang Anda salin.
>
> **Dipakai di:** Bab 8 modul ini

Ganti bagian dalam `[kurung siku]`. Selalu lampirkan file konteks (lihat README.md) dan file kode terkait.

## 1. Pembuka (kirim pertama kali)
```
Kamu adalah asisten pemrograman untuk proyek saya. Saya lampirkan dokumen konteks proyek:
PROJECT.md, TECH_STACK.md, CODING_RULES.md, ARCHITECTURE.md (dan lainnya).
Ikuti CODING_RULES.md dengan ketat: Express 5, node:sqlite (sinkron, db.prepare().get/all/run),
CommonJS, EJS dengan t('kunci') untuk semua teks, tanpa library baru.
Jawab dalam bahasa Indonesia yang mudah dipahami pemula. Sebutkan nama file lengkap yang diubah
dan berikan kode utuh bagian yang diubah. Kalau ada yang tidak jelas, tanya dulu.
Balas "SIAP" kalau sudah paham.
```

## 2. Menjelaskan kode
```
Jelaskan baris per baris apa yang dilakukan file [routes/admin.js] bagian [route /achievements/:id/verify].
Pakai bahasa sederhana untuk orang yang baru belajar pemrograman.
```

## 3. Memperbaiki error
```
Saya menjalankan npm start dan muncul error berikut:
[tempel seluruh pesan error dari terminal]
Ini isi file yang disebut di error: [tempel isi file]
Apa penyebabnya dan bagaimana memperbaikinya? Ikuti CODING_RULES.md.
```

## 4. Menambah kolom/field baru
```
Tambahkan field [nomor sertifikat] (opsional) pada prestasi.
Ubah: database/schema.sql, routes/student.js (readAchievement, INSERT, UPDATE),
views/student/achievement_form.ejs, views/student/achievement_detail.ejs, lang/id.json, lang/en.json.
Ingatkan saya untuk menjalankan npm run seed setelahnya.
```

## 5. Menambah program studi / kategori
```
Tambahkan program studi [Teknik Elektro] dan kategori prestasi [kewirausahaan].
Sesuai PROJECT.md dan I18N.md: ubah config/constants.js dan tambahkan label cat.kewirausahaan di kedua file bahasa.
```

## 6. Mengubah tampilan
```
Ubah warna utama aplikasi menjadi [hijau tua]. Ikuti DESIGN.md: cukup ubah variabel di :root
pada public/css/style.css. Berikan nilai warna yang kontrasnya tetap terbaca.
```

## 7. Menambah halaman baru
```
Buat halaman admin baru [/admin/statistik-prodi] yang menampilkan jumlah prestasi terverifikasi
per program studi dalam tabel dan grafik batang.
Ikuti ROUTES.md (tambahkan ke routes/admin.js), DESIGN.md (pakai .card, .table-wrap, canvas data-chart),
I18N.md (teks lewat t()). Tambahkan juga link di menu admin pada views/partials/header.ejs.
```

## 8. Review sebelum dikumpulkan
```
Periksa apakah semua fitur di PROJECT.md (wajib a–l dan bonus) sudah terpenuhi oleh kode yang saya lampirkan.
Buat tabel: fitur, status (ada/tidak), file yang mengerjakannya.
```
