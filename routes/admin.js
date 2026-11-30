// ============================================================
// routes/admin.js  (alamat diawali /admin)
// Semua fitur untuk ADMIN:
// dashboard statistik, kelola data mahasiswa (CRUD),
// verifikasi prestasi, laporan, ekspor Excel, riwayat aktivitas.
// ============================================================

const express = require('express');
const bcrypt = require('bcryptjs');
const ExcelJS = require('exceljs');
const db = require('../database/db');
const upload = require('../middleware/upload');
const { requireRole } = require('../middleware/auth');
const { PRODI, FACULTY, CATEGORIES, STATUSES } = require('../config/constants');
const { translate } = require('../middleware/i18n');
const { logActivity, notify, removeUpload, paginate, pageUrl, emptyToNull } = require('../utils/helpers');

const router = express.Router();
router.use(requireRole('admin')); // semua halaman di sini khusus admin

function done(req, res, type, msgKey, url) {
  req.session.flash = { type, msg: res.locals.t(msgKey) };
  res.redirect(url);
}

// ============================================================
// DASHBOARD STATISTIK
// ============================================================
router.get('/', (req, res) => {
  const one = (sql, ...p) => db.prepare(sql).get(...p).n;
  const stats = {
    students: one('SELECT COUNT(*) AS n FROM students'),
    achievements: one('SELECT COUNT(*) AS n FROM achievements'),
    pending: one("SELECT COUNT(*) AS n FROM achievements WHERE status = 'pending'"),
    verified: one("SELECT COUNT(*) AS n FROM achievements WHERE status = 'verified'"),
    rejected: one("SELECT COUNT(*) AS n FROM achievements WHERE status = 'rejected'")
  };
  const byCategory = db.prepare(`SELECT category, COUNT(*) AS total FROM achievements
    WHERE status = 'verified' GROUP BY category ORDER BY total DESC`).all();
  const byYear = db.prepare(`SELECT year, COUNT(*) AS total FROM achievements
    WHERE status = 'verified' GROUP BY year ORDER BY year`).all();
  const byProdi = db.prepare(`SELECT prodi, COUNT(*) AS total FROM students GROUP BY prodi ORDER BY total DESC`).all();
  const pendingList = db.prepare(`SELECT a.*, u.name AS student_name, s.nim FROM achievements a
    JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id
    WHERE a.status = 'pending' ORDER BY a.created_at ASC LIMIT 5`).all();
  res.render('admin/dashboard', {
    title: res.locals.t('menu.dashboard'), stats, byCategory, byYear, byProdi, pendingList
  });
});

// ============================================================
// KELOLA MAHASISWA (CRUD)
// ============================================================
router.get('/students', (req, res) => {
  const q = (req.query.q || '').trim();
  const prodi = req.query.prodi || '';
  let where = 'WHERE 1=1';
  const params = [];
  if (q) { where += ' AND (u.name LIKE ? OR s.nim LIKE ? OR u.email LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (prodi) { where += ' AND s.prodi = ?'; params.push(prodi); }
  const from = `FROM students s JOIN users u ON u.id = s.user_id ${where}`;
  const total = db.prepare(`SELECT COUNT(*) AS n ${from}`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`SELECT s.*, u.name, u.email,
      (SELECT COUNT(*) FROM achievements a WHERE a.student_id = s.id AND a.status = 'verified') AS verified
    ${from} ORDER BY u.name LIMIT ? OFFSET ?`).all(...params, pg.perPage, pg.offset);
  res.render('admin/students', { title: res.locals.t('menu.students'), rows, pg, pageUrl: (p) => pageUrl(req, p) });
});

// Baca & cek isi form mahasiswa. "existing" diisi kalau sedang edit.
function readStudentForm(b, t, existing) {
  const data = {
    name: (b.name || '').trim(),
    email: (b.email || '').trim().toLowerCase(),
    nim: (b.nim || '').trim(),
    prodi: b.prodi,
    angkatan: parseInt(b.angkatan, 10) || null,
    gender: emptyToNull(b.gender),
    birth_date: emptyToNull(b.birth_date),
    phone: emptyToNull(b.phone),
    address: emptyToNull(b.address),
    bio: emptyToNull(b.bio),
    linkedin: emptyToNull(b.linkedin),
    password: b.password || ''
  };
  const userId = existing ? existing.user_id : 0;
  const studentId = existing ? existing.id : 0;
  let error = null;
  if (!data.name || !data.email || !data.nim || !PRODI.includes(data.prodi)) error = t('form.required');
  else if (!/^\S+@\S+\.\S+$/.test(data.email)) error = t('auth.emailInvalid');
  else if (!existing && data.password.length < 6) error = t('auth.passwordShort');
  else if (existing && data.password && data.password.length < 6) error = t('auth.passwordShort');
  else if (db.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').get(data.email, userId)) error = t('auth.emailTaken');
  else if (db.prepare('SELECT 1 FROM students WHERE nim = ? AND id != ?').get(data.nim, studentId)) error = t('auth.nimTaken');
  return { data, error };
}

router.get('/students/new', (req, res) => {
  res.render('admin/student_form', { title: res.locals.t('student.add'), item: {} });
});

router.post('/students', upload.single('photo'), (req, res) => {
  const t = res.locals.t;
  const { data, error } = readStudentForm(req.body, t, null);
  if (error) {
    if (req.file) removeUpload(req.file.filename);
    return res.status(400).render('admin/student_form', { title: t('student.add'), item: data, error });
  }
  const u = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'mahasiswa')")
    .run(data.name, data.email, bcrypt.hashSync(data.password, 10));
  const s = db.prepare(`INSERT INTO students (user_id, nim, prodi, fakultas, angkatan, gender, birth_date, phone,
      address, bio, linkedin, photo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    Number(u.lastInsertRowid), data.nim, data.prodi, FACULTY, data.angkatan, data.gender, data.birth_date,
    data.phone, data.address, data.bio, data.linkedin, req.file ? req.file.filename : null);
  logActivity(req.session.user, 'create', 'student', Number(s.lastInsertRowid), `${data.nim} - ${data.name}`);
  done(req, res, 'success', 'flash.saved', '/admin/students');
});

function findStudent(id) {
  return db.prepare('SELECT s.*, u.name, u.email FROM students s JOIN users u ON u.id = s.user_id WHERE s.id = ?').get(id);
}

router.get('/students/:id/edit', (req, res) => {
  const item = findStudent(req.params.id);
  if (!item) return res.redirect('/admin/students');
  res.render('admin/student_form', { title: res.locals.t('student.edit'), item });
});

router.post('/students/:id', upload.single('photo'), (req, res) => {
  const t = res.locals.t;
  const existing = findStudent(req.params.id);
  if (!existing) { if (req.file) removeUpload(req.file.filename); return res.redirect('/admin/students'); }
  const { data, error } = readStudentForm(req.body, t, existing);
  if (error) {
    if (req.file) removeUpload(req.file.filename);
    return res.status(400).render('admin/student_form', { title: t('student.edit'), item: { ...existing, ...data }, error });
  }
  let photo = existing.photo;
  if (req.file) { removeUpload(photo); photo = req.file.filename; }
  db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(data.name, data.email, existing.user_id);
  if (data.password) {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(bcrypt.hashSync(data.password, 10), existing.user_id);
  }
  db.prepare(`UPDATE students SET nim = ?, prodi = ?, angkatan = ?, gender = ?, birth_date = ?, phone = ?,
      address = ?, bio = ?, linkedin = ?, photo = ?, updated_at = datetime('now','localtime') WHERE id = ?`).run(
    data.nim, data.prodi, data.angkatan, data.gender, data.birth_date, data.phone,
    data.address, data.bio, data.linkedin, photo, existing.id);
  logActivity(req.session.user, 'update', 'student', existing.id, `${data.nim} - ${data.name}`);
  done(req, res, 'success', 'flash.saved', '/admin/students');
});

// Hapus mahasiswa: akun + semua data & file-nya ikut terhapus
router.post('/students/:id/delete', (req, res) => {
  const s = findStudent(req.params.id);
  if (s) {
    removeUpload(s.photo);
    db.prepare('SELECT document FROM achievements WHERE student_id = ?').all(s.id).forEach((a) => removeUpload(a.document));
    db.prepare(`SELECT p.file FROM achievement_photos p JOIN achievements a ON a.id = p.achievement_id
      WHERE a.student_id = ?`).all(s.id).forEach((p) => removeUpload(p.file));
    db.prepare('SELECT certificate FROM trainings WHERE student_id = ?').all(s.id).forEach((tr) => removeUpload(tr.certificate));
    db.prepare('DELETE FROM users WHERE id = ?').run(s.user_id); // students & data lain ikut terhapus (CASCADE)
    logActivity(req.session.user, 'delete', 'student', s.id, `${s.nim} - ${s.name}`);
  }
  done(req, res, 'success', 'flash.deleted', '/admin/students');
});

// ============================================================
// VERIFIKASI PRESTASI
// ============================================================

// Filter yang dipakai bersama oleh daftar prestasi, laporan, dan ekspor Excel
function achievementFilter(query) {
  let where = 'WHERE 1=1';
  const params = [];
  const q = (query.q || '').trim();
  if (q) {
    where += ' AND (u.name LIKE ? OR s.nim LIKE ? OR a.title LIKE ? OR a.organizer LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (STATUSES.includes(query.status)) { where += ' AND a.status = ?'; params.push(query.status); }
  if (CATEGORIES.includes(query.category)) { where += ' AND a.category = ?'; params.push(query.category); }
  if (query.prodi) { where += ' AND s.prodi = ?'; params.push(query.prodi); }
  if (query.year) { where += ' AND a.year = ?'; params.push(parseInt(query.year, 10)); }
  if (query.from) { where += ' AND a.event_date >= ?'; params.push(query.from); }
  if (query.to) { where += ' AND a.event_date <= ?'; params.push(query.to); }
  const from = `FROM achievements a JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id ${where}`;
  return { from, params };
}

router.get('/achievements', (req, res) => {
  // salin query (di Express 5 req.query tidak bisa diubah langsung)
  const query = { ...req.query };
  // default: tampilkan yang menunggu verifikasi
  if (query.status === undefined) query.status = 'pending';
  const { from, params } = achievementFilter(query);
  const total = db.prepare(`SELECT COUNT(*) AS n ${from}`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`SELECT a.*, u.name AS student_name, s.nim, s.prodi ${from}
    ORDER BY a.created_at DESC LIMIT ? OFFSET ?`).all(...params, pg.perPage, pg.offset);
  const years = db.prepare('SELECT DISTINCT year FROM achievements ORDER BY year DESC').all().map((r) => r.year);
  res.render('admin/achievements', {
    title: res.locals.t('menu.verification'), rows, pg, years, query, pageUrl: (p) => pageUrl(req, p)
  });
});

router.get('/achievements/:id', (req, res) => {
  const item = db.prepare(`SELECT a.*, u.name AS student_name, u.id AS student_user_id, s.nim, s.prodi,
      v.name AS verifier_name
    FROM achievements a JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id
    LEFT JOIN users v ON v.id = a.verified_by WHERE a.id = ?`).get(req.params.id);
  if (!item) return res.redirect('/admin/achievements');
  const photos = db.prepare('SELECT * FROM achievement_photos WHERE achievement_id = ?').all(item.id);
  const history = db.prepare(`SELECT * FROM activity_logs WHERE entity = 'achievement' AND entity_id = ? ORDER BY id DESC`)
    .all(item.id);
  res.render('admin/achievement_detail', { title: item.title, item, photos, history });
});

// Admin memilih "Verifikasi" atau "Tolak"
router.post('/achievements/:id/verify', (req, res) => {
  const t = res.locals.t;
  const decision = req.body.decision;                // 'verified' atau 'rejected'
  const note = emptyToNull(req.body.note);
  const item = db.prepare(`SELECT a.*, s.user_id FROM achievements a JOIN students s ON s.id = a.student_id
    WHERE a.id = ?`).get(req.params.id);
  if (!item || !['verified', 'rejected'].includes(decision)) return res.redirect('/admin/achievements');
  if (decision === 'rejected' && !note) {
    return done(req, res, 'error', 'verify.noteRequired', '/admin/achievements/' + item.id);
  }

  db.prepare(`UPDATE achievements SET status = ?, admin_note = ?, verified_by = ?,
      verified_at = datetime('now','localtime') WHERE id = ?`).run(decision, note, req.session.user.id, item.id);
  // kirim notifikasi ke mahasiswa pemilik prestasi
  notify(item.user_id, decision, item.title, note, '/me/achievements/' + item.id);
  logActivity(req.session.user, decision === 'verified' ? 'verify' : 'reject', 'achievement', item.id, item.title);
  req.session.flash = { type: 'success', msg: t(decision === 'verified' ? 'verify.verifiedOk' : 'verify.rejectedOk') };
  res.redirect('/admin/achievements');
});

router.post('/achievements/:id/delete', (req, res) => {
  const item = db.prepare('SELECT * FROM achievements WHERE id = ?').get(req.params.id);
  if (item) {
    db.prepare('SELECT file FROM achievement_photos WHERE achievement_id = ?').all(item.id).forEach((p) => removeUpload(p.file));
    removeUpload(item.document);
    db.prepare('DELETE FROM achievements WHERE id = ?').run(item.id);
    logActivity(req.session.user, 'delete', 'achievement', item.id, item.title);
  }
  done(req, res, 'success', 'flash.deleted', '/admin/achievements');
});

// ============================================================
// LAPORAN (bisa dicetak) per program studi / periode
// ============================================================
router.get('/report', (req, res) => {
  const query = { ...req.query };
  if (query.status === undefined) query.status = 'verified';
  const { from, params } = achievementFilter(query);
  const rows = db.prepare(`SELECT a.*, u.name AS student_name, s.nim, s.prodi ${from}
    ORDER BY s.prodi, u.name, a.event_date`).all(...params);
  const summary = db.prepare(`SELECT a.category, COUNT(*) AS total ${from} GROUP BY a.category ORDER BY total DESC`)
    .all(...params);
  const exportUrl = '/admin/export/excel?' + new URLSearchParams(query).toString();
  res.render('admin/report', { title: res.locals.t('menu.report'), rows, summary, exportUrl, query });
});

// ============================================================
// EKSPOR EXCEL (memakai filter yang sama dengan laporan)
// ============================================================
router.get('/export/excel', async (req, res) => {
  const lang = res.locals.lang;
  const t = (k) => translate(lang, k);
  const { from, params } = achievementFilter(req.query);
  const rows = db.prepare(`SELECT a.*, u.name AS student_name, s.nim, s.prodi ${from}
    ORDER BY s.prodi, u.name, a.event_date`).all(...params);

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(t('menu.achievements'));
  ws.columns = [
    { header: 'No', key: 'no', width: 5 },
    { header: t('student.nim'), key: 'nim', width: 14 },
    { header: t('student.name'), key: 'student_name', width: 26 },
    { header: t('student.prodi'), key: 'prodi', width: 22 },
    { header: t('achievement.title'), key: 'title', width: 40 },
    { header: t('achievement.category'), key: 'category', width: 16 },
    { header: t('achievement.level'), key: 'level', width: 16 },
    { header: t('achievement.organizer'), key: 'organizer', width: 28 },
    { header: t('achievement.date'), key: 'event_date', width: 13 },
    { header: t('achievement.rank'), key: 'rank', width: 16 },
    { header: t('common.status'), key: 'status', width: 16 }
  ];
  rows.forEach((r, i) => ws.addRow({
    ...r, no: i + 1,
    category: t('cat.' + r.category), level: t('level.' + r.level), status: t('status.' + r.status)
  }));
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
  ws.autoFilter = { from: 'A1', to: 'K1' };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="data-prestasi.xlsx"');
  await wb.xlsx.write(res);
  res.end();
});

// ============================================================
// RIWAYAT AKTIVITAS SEMUA PENGGUNA
// ============================================================
router.get('/activity', (req, res) => {
  const entity = req.query.entity || '';
  const where = entity ? 'WHERE entity = ?' : '';
  const params = entity ? [entity] : [];
  const total = db.prepare(`SELECT COUNT(*) AS n FROM activity_logs ${where}`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`SELECT * FROM activity_logs ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...params, pg.perPage, pg.offset);
  res.render('admin/activity', { title: res.locals.t('menu.activity'), rows, pg, pageUrl: (p) => pageUrl(req, p) });
});

module.exports = router;
