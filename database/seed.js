// ============================================================
// database/seed.js — Mengisi database dengan DATA CONTOH
// Jalankan:  npm run seed
// PERHATIAN: perintah ini MENGHAPUS semua data lama lalu
// membuat ulang data contoh (akun admin + beberapa mahasiswa).
// ============================================================

const fs = require('fs');
const path = require('path');
const { DB_FILE, UPLOAD_DIR } = require('../config/paths');

// 1. Hapus database & file upload lama
for (const f of [DB_FILE, DB_FILE + '-wal', DB_FILE + '-shm']) if (fs.existsSync(f)) fs.unlinkSync(f);
for (const f of fs.readdirSync(UPLOAD_DIR)) if (f !== '.gitkeep') fs.unlinkSync(path.join(UPLOAD_DIR, f));

// 2. Buka database baru (tabel & akun admin otomatis dibuat oleh db.js)
const db = require('./db');
const fillDemo = require('./demo');

// 3. Isi data contoh
fillDemo(db).then(() => {
  console.log('Data contoh berhasil dibuat!');
  console.log('  Admin     : admin@fst.ac.id     / admin123');
  console.log('  Mahasiswa : budi@student.ac.id  / mahasiswa123  (juga siti, andi, dewi, rizky)');
});
