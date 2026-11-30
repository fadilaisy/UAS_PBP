// ============================================================
// database/db.js
// Membuka koneksi ke database SQLite dan membuat tabel.
// Lokasi file database diatur di config/paths.js.
// SQLite = database dalam satu file (database/portfolio.db),
// tidak perlu install MySQL/XAMPP. Sudah bawaan Node.js.
// ============================================================

const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const { DB_FILE } = require('../config/paths');
const db = new DatabaseSync(DB_FILE);

// Aktifkan foreign key supaya data terkait ikut terhapus (ON DELETE CASCADE)
db.exec('PRAGMA foreign_keys = ON;');

// Jalankan schema.sql untuk membuat tabel (kalau belum ada)
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// Kalau belum ada akun admin sama sekali, buat akun admin bawaan
// supaya aplikasi langsung bisa dipakai.
const adminExists = db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get();
if (!adminExists) {
  const bcrypt = require('bcryptjs');
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')")
    .run('Admin Fakultas', 'admin@fst.ac.id', bcrypt.hashSync('admin123', 10));
  console.log('Akun admin bawaan dibuat: admin@fst.ac.id / admin123');
}

module.exports = db;
