-- ============================================================
-- database/schema.sql
-- Struktur tabel database aplikasi (SQLite).
-- File ini dijalankan otomatis setiap aplikasi dinyalakan.
-- "IF NOT EXISTS" artinya tabel hanya dibuat kalau belum ada.
-- ============================================================

-- 1. Akun pengguna (admin & mahasiswa)
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL UNIQUE,
  password    TEXT    NOT NULL,                 -- disimpan dalam bentuk hash (bcrypt)
  role        TEXT    NOT NULL DEFAULT 'mahasiswa'
              CHECK (role IN ('admin', 'mahasiswa')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. Profil mahasiswa (satu akun mahasiswa = satu profil)
CREATE TABLE IF NOT EXISTS students (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nim         TEXT    NOT NULL UNIQUE,
  prodi       TEXT    NOT NULL,
  fakultas    TEXT    NOT NULL DEFAULT 'Fakultas Sains dan Teknologi',
  angkatan    INTEGER,
  gender      TEXT,
  birth_date  TEXT,
  phone       TEXT,
  address     TEXT,
  bio         TEXT,
  linkedin    TEXT,
  photo       TEXT,                             -- nama file foto profil
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 3. Data prestasi
CREATE TABLE IF NOT EXISTS achievements (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,                -- nama kegiatan / prestasi
  category     TEXT    NOT NULL,                -- akademik, kompetisi, dst.
  level        TEXT    NOT NULL,                -- internasional, nasional, dst.
  organizer    TEXT    NOT NULL,                -- penyelenggara
  event_date   TEXT    NOT NULL,                -- tanggal kegiatan (YYYY-MM-DD)
  year         INTEGER NOT NULL,                -- tahun (diambil dari tanggal)
  rank         TEXT,                            -- peringkat: Juara 1, Finalis, dll.
  description  TEXT,
  document     TEXT,                            -- file sertifikat / piagam
  status       TEXT    NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'verified', 'rejected')),
  admin_note   TEXT,                            -- catatan admin saat verifikasi
  verified_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  verified_at  TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 4. Foto dokumentasi kegiatan (satu prestasi bisa punya banyak foto)
CREATE TABLE IF NOT EXISTS achievement_photos (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  achievement_id  INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  file            TEXT    NOT NULL,
  created_at      TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 5. Pengalaman organisasi
CREATE TABLE IF NOT EXISTS organizations (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  name         TEXT    NOT NULL,                -- nama organisasi
  position     TEXT    NOT NULL,                -- jabatan
  start_date   TEXT    NOT NULL,
  end_date     TEXT,                            -- kosong = masih aktif
  description  TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 6. Pelatihan & seminar
CREATE TABLE IF NOT EXISTS trainings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  name         TEXT    NOT NULL,
  type         TEXT    NOT NULL,                -- pelatihan, seminar, workshop, webinar
  organizer    TEXT    NOT NULL,
  event_date   TEXT    NOT NULL,
  certificate  TEXT,                            -- file sertifikat keikutsertaan
  created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 7. Notifikasi untuk mahasiswa (misal: prestasi diverifikasi / ditolak)
CREATE TABLE IF NOT EXISTS notifications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT    NOT NULL,                 -- verified / rejected
  title       TEXT    NOT NULL,                 -- judul prestasi terkait
  note        TEXT,                             -- catatan dari admin
  link        TEXT,
  is_read     INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 8. Bookmark portofolio favorit
CREATE TABLE IF NOT EXISTS bookmarks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id  INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, student_id)
);

-- 9. Riwayat aktivitas (siapa melakukan apa dan kapan)
CREATE TABLE IF NOT EXISTS activity_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_name   TEXT,
  action      TEXT    NOT NULL,                 -- create / update / delete / verify / reject
  entity      TEXT    NOT NULL,                 -- achievement / organization / ...
  entity_id   INTEGER,
  detail      TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
