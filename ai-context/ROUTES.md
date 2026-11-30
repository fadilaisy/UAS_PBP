# ROUTES — Daftar URL

> **Tujuan file ini:** Daftar semua alamat (URL) halaman, metode GET/POST, parameter filter, dan siapa yang boleh mengakses.
>
> **Menghasilkan / mengatur:** `routes/auth.js`, `routes/public.js`, `routes/student.js`, `routes/admin.js`, serta link dan `action` form di file `views/*.ejs`.
>
> **Dipakai di:** Tahap 4, 5, 6A, 7A
>
> **Kalau tidak dilampirkan:** Link di halaman tidak cocok dengan alamat di server sehingga muncul halaman 404.

Keterangan akses: **Publik** = tanpa login · **Login** = semua role · **Mhs** = role mahasiswa · **Admin** = role admin.
Semua aksi yang mengubah data memakai **POST** (form HTML tidak mendukung PUT/DELETE).

## routes/auth.js (dipasang di `/`)
| Method | URL | Akses | Fungsi |
|---|---|---|---|
| GET | /lang/:code | Publik | `id` / `en`, simpan di session, kembali ke halaman sebelumnya |
| GET/POST | /login | Publik | login; admin → `/admin`, mahasiswa → `/me` |
| GET/POST | /register | Publik | daftar akun mahasiswa (+profil students) |
| POST | /logout | Login | `req.session = { lang }` (hapus login, bahasa tetap disimpan) |

## routes/public.js (dipasang di `/`)
| Method | URL | Akses | Fungsi |
|---|---|---|---|
| GET | / | Publik | beranda: statistik, top 5 ranking, 6 prestasi terbaru |
| GET | /search | Publik | `?q=&category=&level=&prodi=&year=&page=` hanya verified |
| GET | /ranking | Publik | `?prodi=&page=` |
| GET | /portfolio/:nim | Publik | portofolio + QR Code (data URL) |
| GET | /portfolio/:nim/pdf | Publik | download PDF (pdfkit) |
| POST | /portfolio/:nim/bookmark | Login | toggle bookmark |
| GET | /bookmarks | Login | daftar bookmark |

## routes/student.js (dipasang di `/me`, semua **Mhs**)
| Method | URL | Fungsi |
|---|---|---|
| GET | /me | dashboard + grafik |
| GET/POST | /me/profile | lihat/simpan profil (input file `photo`) |
| POST | /me/profile/photo/delete | hapus foto |
| POST | /me/password | ganti sandi (`old_password`, `new_password`, `new_password_confirm`) |
| GET | /me/achievements | daftar `?status=&category=&page=` |
| GET | /me/achievements/new | form tambah |
| POST | /me/achievements | simpan (file `document` wajib, `photos` maks 5) |
| GET | /me/achievements/:id | detail + riwayat |
| GET | /me/achievements/:id/edit | form edit |
| POST | /me/achievements/:id | simpan edit → status kembali `pending` |
| POST | /me/achievements/:id/delete | hapus + file |
| POST | /me/achievements/:id/photos/:photoId/delete | hapus 1 foto |
| GET, GET new, POST, GET :id/edit, POST :id, POST :id/delete | /me/organizations… | CRUD organisasi |
| GET, GET new, POST, GET :id/edit, POST :id, POST :id/delete | /me/trainings… | CRUD pelatihan (file `certificate`) |
| GET | /me/notifications | daftar & tandai dibaca |
| GET | /me/activity | riwayat aktivitas sendiri |

## routes/admin.js (dipasang di `/admin`, semua **Admin**)
| Method | URL | Fungsi |
|---|---|---|
| GET | /admin | dashboard statistik + 3 grafik |
| GET | /admin/students | `?q=&prodi=&page=` |
| GET/POST | /admin/students/new, /admin/students | tambah mahasiswa (sandi wajib ≥ 6) |
| GET/POST | /admin/students/:id/edit, /admin/students/:id | edit (sandi kosong = tidak diganti) |
| POST | /admin/students/:id/delete | hapus akun + semua data + file |
| GET | /admin/achievements | `?status=` (default `pending`; `status=` kosong = semua) `&q=&category=&prodi=&year=&page=` |
| GET | /admin/achievements/:id | detail + pratinjau dokumen + form keputusan |
| POST | /admin/achievements/:id/verify | `decision=verified|rejected`, `note` |
| POST | /admin/achievements/:id/delete | hapus |
| GET | /admin/report | `?prodi=&category=&status=(default verified)&from=&to=` |
| GET | /admin/export/excel | filter sama dengan report → `data-prestasi.xlsx` |
| GET | /admin/activity | `?entity=&page=` |

Filter bersama report/excel/daftar verifikasi ada di fungsi `achievementFilter(query)` (admin.js).
