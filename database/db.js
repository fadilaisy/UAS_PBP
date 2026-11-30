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
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

// Membuka file database
function open() {
  const conn = new DatabaseSync(DB_FILE);
  // Aktifkan foreign key supaya data terkait ikut terhapus (ON DELETE CASCADE)
  conn.exec('PRAGMA foreign_keys = ON;');
  // Jalankan schema.sql untuk membuat tabel (kalau belum ada)
  conn.exec(schema);
  return conn;
}
let conn = open();

// Objek "db" yang dipakai di seluruh aplikasi.
// reopen() dipakai utils/cloud.js setelah file database diganti versi terbaru.
const db = {
  prepare: (sql) => conn.prepare(sql),
  exec: (sql) => conn.exec(sql),
  reopen() { conn.close(); conn = open(); }
};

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
