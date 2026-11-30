// ============================================================
// utils/helpers.js
// Fungsi-fungsi kecil yang dipakai di banyak tempat.
// ============================================================

const fs = require('fs');
const path = require('path');
const db = require('../database/db');
const { PER_PAGE } = require('../config/constants');
const { UPLOAD_DIR } = require('../config/paths');
const cloud = require('./cloud');

// Simpan riwayat aktivitas ke tabel activity_logs
function logActivity(user, action, entity, entityId, detail) {
  db.prepare(
    `INSERT INTO activity_logs (user_id, user_name, action, entity, entity_id, detail)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(user ? user.id : null, user ? user.name : null, action, entity, entityId || null, detail || null);
}

// Kirim notifikasi ke seorang pengguna
function notify(userId, type, title, note, link) {
  db.prepare(
    `INSERT INTO notifications (user_id, type, title, note, link) VALUES (?, ?, ?, ?, ?)`
  ).run(userId, type, title, note || null, link || null);
}

// Hapus file upload lama (dipanggil saat data dihapus / file diganti)
function removeUpload(filename) {
  if (!filename) return;
  const full = path.join(UPLOAD_DIR, path.basename(filename));
  fs.unlink(full, () => {}); // abaikan error kalau file sudah tidak ada
  if (cloud.ENABLED) cloud.removeUpload(filename); // hapus juga salinannya di Vercel Blob
}

// Hitung data pagination: halaman ke berapa, total halaman, offset SQL
function paginate(pageQuery, total, perPage = PER_PAGE) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  let page = parseInt(pageQuery, 10) || 1;
  if (page < 1) page = 1;
  if (page > pages) page = pages;
  return { page, pages, total, perPage, offset: (page - 1) * perPage };
}

// Membuat URL yang sama dengan query sekarang tapi nomor halamannya diganti
function pageUrl(req, page) {
  const params = new URLSearchParams(req.query);
  params.set('page', page);
  return req.path + '?' + params.toString();
}

// Ambil profil mahasiswa milik user yang sedang login
function getStudentByUser(userId) {
  return db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
}

// Ubah teks kosong ("") menjadi null supaya rapi di database
function emptyToNull(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

module.exports = { logActivity, notify, removeUpload, paginate, pageUrl, getStudentByUser, emptyToNull };
