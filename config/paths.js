// ============================================================
// config/paths.js
// Lokasi penyimpanan database dan file upload.
// - Di komputer sendiri: database/portfolio.db dan folder uploads/
// - Di Vercel (online): folder proyek tidak boleh ditulisi, jadi
//   data disimpan di /tmp (sementara, bisa hilang sewaktu-waktu).
// ============================================================

const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = process.env.DATA_DIR || (IS_VERCEL ? '/tmp/student-portfolio' : ROOT);

const DB_FILE = path.join(DATA_DIR, 'database', 'portfolio.db');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

// Pastikan foldernya ada
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

module.exports = { ROOT, IS_VERCEL, DB_FILE, UPLOAD_DIR };
