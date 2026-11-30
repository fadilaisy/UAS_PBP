# DATABASE — Skema & Aturan Data

> **Tujuan file ini:** Rancangan database: 9 tabel, nama dan tipe setiap kolom, relasi antar tabel, nilai yang diizinkan.
>
> **Menghasilkan / mengatur:** `database/schema.sql`, `database/db.js`, `database/demo.js`, `database/seed.js`, dan semua query SQL di `routes/*.js`.
>
> **Dipakai di:** Tahap 1, 6A, 8
>
> **Kalau tidak dilampirkan:** Nama kolom berbeda-beda antar file sehingga muncul error "no such column".

- Mesin: SQLite, dibuka di `database/db.js` dengan `node:sqlite`. Lokasi file dari `config/paths.js`:
  lokal `database/portfolio.db`, di Vercel `/tmp/student-portfolio/database/portfolio.db`.
- Skema sumber kebenaran: `database/schema.sql` (dijalankan setiap start, `CREATE TABLE IF NOT EXISTS`).
- Tanggal disimpan sebagai **teks** `YYYY-MM-DD`; waktu `datetime('now','localtime')` → `YYYY-MM-DD HH:MM:SS`.
- Nilai kode (kategori, tingkat, status) disimpan dalam bahasa Indonesia huruf kecil; label tampil lewat `t()`.

## Relasi
```
users 1──1 students 1──N achievements 1──N achievement_photos
                    1──N organizations
                    1──N trainings
users 1──N notifications
users 1──N bookmarks N──1 students
users 1──N activity_logs
achievements.verified_by ──► users.id (admin)
```

## Tabel
### users
| Kolom | Tipe | Aturan |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| name | TEXT NOT NULL | nama tampil (juga dipakai mahasiswa) |
| email | TEXT NOT NULL UNIQUE | disimpan huruf kecil |
| password | TEXT NOT NULL | hash bcrypt (10 rounds) |
| role | TEXT | `admin` / `mahasiswa` (CHECK) |
| created_at | TEXT | default sekarang |

### students (profil, 1 per akun mahasiswa)
`id`, `user_id` (UNIQUE, FK users CASCADE), `nim` (UNIQUE), `prodi` (harus ada di `C.PRODI`),
`fakultas` (default "Fakultas Sains dan Teknologi"), `angkatan` INTEGER, `gender` (`L`/`P`/null),
`birth_date`, `phone`, `address`, `bio`, `linkedin`, `photo` (nama file), `updated_at`.

### achievements
| Kolom | Aturan |
|---|---|
| student_id | FK students CASCADE |
| title, organizer | wajib |
| category | salah satu `C.CATEGORIES`: akademik, nonakademik, penelitian, kompetisi, organisasi, pelatihan, pengabdian |
| level | salah satu `C.LEVELS`: internasional, nasional, provinsi, kabupaten, universitas, fakultas |
| event_date | wajib, YYYY-MM-DD |
| year | INTEGER, **selalu diambil dari** `event_date` (4 karakter pertama) |
| rank, description | opsional |
| document | nama file bukti, **wajib saat tambah** |
| status | `pending` (default) / `verified` / `rejected` (CHECK) |
| admin_note | wajib diisi bila `rejected` |
| verified_by, verified_at | diisi saat admin memutuskan; di-null-kan saat mahasiswa mengedit |
| created_at, updated_at | |

### achievement_photos
`id`, `achievement_id` (FK CASCADE), `file`, `created_at`. Maks 5 foto per upload.

### organizations
`id`, `student_id`, `name`, `position`, `start_date` (wajib), `end_date` (null = masih aktif,
tidak boleh sebelum start_date), `description`, `created_at`.

### trainings
`id`, `student_id`, `name`, `type` (salah satu `C.TRAINING_TYPES`: pelatihan, seminar, workshop, webinar),
`organizer`, `event_date`, `certificate` (opsional), `created_at`.

### notifications
`id`, `user_id`, `type` (`verified`/`rejected`), `title` (judul prestasi), `note`, `link`, `is_read` (0/1), `created_at`.
Teks ditampilkan dengan `t('notif.' + type, { title })` supaya ikut bahasa.

### bookmarks
`id`, `user_id`, `student_id`, `created_at`, UNIQUE(user_id, student_id). Toggle: ada → hapus, tidak ada → tambah.

### activity_logs
`id`, `user_id` (SET NULL), `user_name` (disalin agar tetap terbaca bila user dihapus), `action`
(`create`/`update`/`delete`/`verify`/`reject`), `entity` (`achievement`/`organization`/`training`/`profile`/
`student`/`account`/`password`), `entity_id`, `detail`, `created_at`.
Label tampil: `t('activity.' + action)`, `t('activity.' + entity)` → kunci baru wajib ditambah di lang.

## Mengubah skema
`CREATE TABLE IF NOT EXISTS` **tidak** menambah kolom pada tabel lama. Setelah mengubah `schema.sql`:
jalankan `npm run seed` (hapus semua data) **atau** tulis `ALTER TABLE` sendiri.
