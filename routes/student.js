// ============================================================
// routes/student.js  (alamat diawali /me)
// Semua fitur untuk MAHASISWA yang sudah login:
// dashboard, profil, prestasi, organisasi, pelatihan,
// notifikasi, dan riwayat aktivitas.
// ============================================================

const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const upload = require('../middleware/upload');
const { requireRole } = require('../middleware/auth');
const { CATEGORIES, LEVELS, TRAINING_TYPES, PRODI } = require('../config/constants');
const {
  logActivity, removeUpload, paginate, pageUrl, getStudentByUser, emptyToNull
} = require('../utils/helpers');

const router = express.Router();

// Semua halaman di file ini khusus mahasiswa
router.use(requireRole('mahasiswa'));

// Ambil profil mahasiswa yang sedang login, simpan di req.student
router.use((req, res, next) => {
  req.student = getStudentByUser(req.session.user.id);
  if (!req.student) return res.status(404).render('error', { title: '404', message: res.locals.t('error.notFound') });
  res.locals.student = req.student;
  next();
});

// Fungsi bantu: tampilkan pesan lalu pindah halaman
function done(req, res, type, msgKey, url) {
  req.session.flash = { type, msg: res.locals.t(msgKey) };
  res.redirect(url);
}

// Fungsi bantu: ambil 1 data milik mahasiswa ini saja (keamanan)
function findOwned(table, id, studentId) {
  return db.prepare(`SELECT * FROM ${table} WHERE id = ? AND student_id = ?`).get(id, studentId);
}

// Fungsi bantu: hapus semua file yang baru di-upload (kalau form gagal disimpan)
function discardUploads(req) {
  if (req.file) removeUpload(req.file.filename);
  if (req.files) Object.values(req.files).flat().forEach((f) => removeUpload(f.filename));
}

// Cek tanggal format YYYY-MM-DD
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s));

// ============================================================
// DASHBOARD
// ============================================================
router.get('/', (req, res) => {
  const sid = req.student.id;
  const count = (status) =>
    db.prepare('SELECT COUNT(*) AS n FROM achievements WHERE student_id = ? AND status = ?').get(sid, status).n;
  const stats = {
    pending: count('pending'),
    verified: count('verified'),
    rejected: count('rejected'),
    organizations: db.prepare('SELECT COUNT(*) AS n FROM organizations WHERE student_id = ?').get(sid).n,
    trainings: db.prepare('SELECT COUNT(*) AS n FROM trainings WHERE student_id = ?').get(sid).n
  };
  const byYear = db.prepare(`SELECT year, COUNT(*) AS total FROM achievements
    WHERE student_id = ? AND status = 'verified' GROUP BY year ORDER BY year`).all(sid);
  const byCategory = db.prepare(`SELECT category, COUNT(*) AS total FROM achievements
    WHERE student_id = ? AND status = 'verified' GROUP BY category`).all(sid);
  const recent = db.prepare(`SELECT * FROM achievements WHERE student_id = ?
    ORDER BY updated_at DESC LIMIT 5`).all(sid);
  res.render('student/dashboard', { title: res.locals.t('menu.dashboard'), stats, byYear, byCategory, recent });
});

// ============================================================
// PROFIL MAHASISWA
// ============================================================
router.get('/profile', (req, res) => {
  res.render('student/profile_form', { title: res.locals.t('menu.profile'), item: req.student });
});

router.post('/profile', upload.single('photo'), (req, res) => {
  const b = req.body;
  const t = res.locals.t;
  const name = (b.name || '').trim();
  if (!name || !PRODI.includes(b.prodi)) {
    discardUploads(req);
    return done(req, res, 'error', 'form.required', '/me/profile');
  }

  let photo = req.student.photo;
  if (req.file) { removeUpload(photo); photo = req.file.filename; }

  db.prepare(`UPDATE students SET prodi = ?, angkatan = ?, gender = ?, birth_date = ?, phone = ?,
      address = ?, bio = ?, linkedin = ?, photo = ?, updated_at = datetime('now','localtime')
    WHERE id = ?`).run(
    b.prodi, parseInt(b.angkatan, 10) || null, emptyToNull(b.gender), emptyToNull(b.birth_date),
    emptyToNull(b.phone), emptyToNull(b.address), emptyToNull(b.bio), emptyToNull(b.linkedin), photo,
    req.student.id
  );
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, req.session.user.id);
  req.session.user.name = name;
  logActivity(req.session.user, 'update', 'profile', req.student.id, req.student.nim);
  req.session.flash = { type: 'success', msg: t('flash.saved') };
  res.redirect('/me/profile');
});

router.post('/profile/photo/delete', (req, res) => {
  removeUpload(req.student.photo);
  db.prepare('UPDATE students SET photo = NULL WHERE id = ?').run(req.student.id);
  done(req, res, 'success', 'flash.deleted', '/me/profile');
});

// Ganti password
router.post('/password', (req, res) => {
  const b = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.user.id);
  if (!bcrypt.compareSync(b.old_password || '', user.password)) return done(req, res, 'error', 'auth.oldWrong', '/me/profile');
  if ((b.new_password || '').length < 6) return done(req, res, 'error', 'auth.passwordShort', '/me/profile');
  if (b.new_password !== b.new_password_confirm) return done(req, res, 'error', 'auth.passwordMismatch', '/me/profile');
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(bcrypt.hashSync(b.new_password, 10), user.id);
  logActivity(req.session.user, 'update', 'password', user.id);
  done(req, res, 'success', 'auth.passwordChanged', '/me/profile');
});

// ============================================================
// PRESTASI (CRUD)
// ============================================================

// Baca isi form prestasi & cek apakah sudah benar
function readAchievement(b, t) {
  const data = {
    title: (b.title || '').trim(),
    category: b.category,
    level: b.level,
    organizer: (b.organizer || '').trim(),
    event_date: b.event_date,
    rank: emptyToNull(b.rank),
    description: emptyToNull(b.description)
  };
  let error = null;
  if (!data.title || !data.organizer || !CATEGORIES.includes(data.category) || !LEVELS.includes(data.level)) {
    error = t('form.required');
  } else if (!isDate(data.event_date)) {
    error = t('form.dateInvalid');
  }
  data.year = error ? null : parseInt(data.event_date.slice(0, 4), 10);
  return { data, error };
}

const achievementUpload = upload.fields([{ name: 'document', maxCount: 1 }, { name: 'photos', maxCount: 5 }]);

// Daftar prestasi saya
router.get('/achievements', (req, res) => {
  const { status, category } = req.query;
  let where = 'WHERE student_id = ?';
  const params = [req.student.id];
  if (status) { where += ' AND status = ?'; params.push(status); }
  if (category) { where += ' AND category = ?'; params.push(category); }
  const total = db.prepare(`SELECT COUNT(*) AS n FROM achievements ${where}`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`SELECT * FROM achievements ${where} ORDER BY event_date DESC LIMIT ? OFFSET ?`)
    .all(...params, pg.perPage, pg.offset);
  res.render('student/achievements', {
    title: res.locals.t('menu.achievements'), rows, pg, pageUrl: (p) => pageUrl(req, p)
  });
});

// Form tambah prestasi
router.get('/achievements/new', (req, res) => {
  res.render('student/achievement_form', { title: res.locals.t('achievement.add'), item: {}, photos: [] });
});

// Simpan prestasi baru
router.post('/achievements', achievementUpload, (req, res) => {
  const t = res.locals.t;
  const { data, error } = readAchievement(req.body, t);
  const docFile = req.files && req.files.document ? req.files.document[0] : null;
  const err = error || (!docFile ? t('achievement.documentRequired') : null);
  if (err) {
    discardUploads(req);
    return res.status(400).render('student/achievement_form', {
      title: t('achievement.add'), item: data, photos: [], error: err
    });
  }

  const result = db.prepare(`INSERT INTO achievements
      (student_id, title, category, level, organizer, event_date, year, rank, description, document)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    req.student.id, data.title, data.category, data.level, data.organizer,
    data.event_date, data.year, data.rank, data.description, docFile.filename
  );
  const id = Number(result.lastInsertRowid);
  for (const p of (req.files.photos || [])) {
    db.prepare('INSERT INTO achievement_photos (achievement_id, file) VALUES (?, ?)').run(id, p.filename);
  }
  logActivity(req.session.user, 'create', 'achievement', id, data.title);
  done(req, res, 'success', 'achievement.submitted', '/me/achievements');
});

// Detail prestasi
router.get('/achievements/:id', (req, res) => {
  const item = findOwned('achievements', req.params.id, req.student.id);
  if (!item) return res.status(404).render('error', { title: '404', message: res.locals.t('error.notFound') });
  const photos = db.prepare('SELECT * FROM achievement_photos WHERE achievement_id = ?').all(item.id);
  const history = db.prepare(`SELECT * FROM activity_logs WHERE entity = 'achievement' AND entity_id = ?
    ORDER BY id DESC`).all(item.id);
  res.render('student/achievement_detail', { title: item.title, item, photos, history });
});

// Form edit prestasi
router.get('/achievements/:id/edit', (req, res) => {
  const item = findOwned('achievements', req.params.id, req.student.id);
  if (!item) return res.status(404).render('error', { title: '404', message: res.locals.t('error.notFound') });
  const photos = db.prepare('SELECT * FROM achievement_photos WHERE achievement_id = ?').all(item.id);
  res.render('student/achievement_form', { title: res.locals.t('achievement.edit'), item, photos });
});

// Simpan perubahan prestasi.
// Setelah diedit, status kembali "menunggu verifikasi" agar dicek ulang admin.
router.post('/achievements/:id', achievementUpload, (req, res) => {
  const t = res.locals.t;
  const item = findOwned('achievements', req.params.id, req.student.id);
  if (!item) { discardUploads(req); return res.redirect('/me/achievements'); }

  const { data, error } = readAchievement(req.body, t);
  if (error) {
    discardUploads(req);
    const photos = db.prepare('SELECT * FROM achievement_photos WHERE achievement_id = ?').all(item.id);
    return res.status(400).render('student/achievement_form', {
      title: t('achievement.edit'), item: { ...item, ...data }, photos, error
    });
  }

  let documentFile = item.document;
  if (req.files.document) { removeUpload(item.document); documentFile = req.files.document[0].filename; }

  db.prepare(`UPDATE achievements SET title = ?, category = ?, level = ?, organizer = ?, event_date = ?,
      year = ?, rank = ?, description = ?, document = ?, status = 'pending', admin_note = NULL,
      verified_by = NULL, verified_at = NULL, updated_at = datetime('now','localtime')
    WHERE id = ?`).run(
    data.title, data.category, data.level, data.organizer, data.event_date,
    data.year, data.rank, data.description, documentFile, item.id
  );
  for (const p of (req.files.photos || [])) {
    db.prepare('INSERT INTO achievement_photos (achievement_id, file) VALUES (?, ?)').run(item.id, p.filename);
  }
  logActivity(req.session.user, 'update', 'achievement', item.id, data.title);
  done(req, res, 'success', 'achievement.resubmitted', '/me/achievements/' + item.id);
});

// Hapus prestasi (beserta file-filenya)
router.post('/achievements/:id/delete', (req, res) => {
  const item = findOwned('achievements', req.params.id, req.student.id);
  if (item) {
    const photos = db.prepare('SELECT file FROM achievement_photos WHERE achievement_id = ?').all(item.id);
    photos.forEach((p) => removeUpload(p.file));
    removeUpload(item.document);
    db.prepare('DELETE FROM achievements WHERE id = ?').run(item.id);
    logActivity(req.session.user, 'delete', 'achievement', item.id, item.title);
  }
  done(req, res, 'success', 'flash.deleted', '/me/achievements');
});

// Hapus satu foto dokumentasi
router.post('/achievements/:id/photos/:photoId/delete', (req, res) => {
  const item = findOwned('achievements', req.params.id, req.student.id);
  if (item) {
    const photo = db.prepare('SELECT * FROM achievement_photos WHERE id = ? AND achievement_id = ?')
      .get(req.params.photoId, item.id);
    if (photo) {
      removeUpload(photo.file);
      db.prepare('DELETE FROM achievement_photos WHERE id = ?').run(photo.id);
    }
  }
  done(req, res, 'success', 'flash.deleted', '/me/achievements/' + req.params.id + '/edit');
});

// ============================================================
// PENGALAMAN ORGANISASI (CRUD)
// ============================================================
function readOrganization(b, t) {
  const data = {
    name: (b.name || '').trim(),
    position: (b.position || '').trim(),
    start_date: b.start_date,
    end_date: emptyToNull(b.end_date),
    description: emptyToNull(b.description)
  };
  let error = null;
  if (!data.name || !data.position) error = t('form.required');
  else if (!isDate(data.start_date) || (data.end_date && !isDate(data.end_date))) error = t('form.dateInvalid');
  else if (data.end_date && data.end_date < data.start_date) error = t('form.dateOrder');
  return { data, error };
}

router.get('/organizations', (req, res) => {
  const rows = db.prepare('SELECT * FROM organizations WHERE student_id = ? ORDER BY start_date DESC')
    .all(req.student.id);
  res.render('student/organizations', { title: res.locals.t('menu.organizations'), rows });
});

router.get('/organizations/new', (req, res) => {
  res.render('student/organization_form', { title: res.locals.t('org.add'), item: {} });
});

router.post('/organizations', (req, res) => {
  const t = res.locals.t;
  const { data, error } = readOrganization(req.body, t);
  if (error) return res.status(400).render('student/organization_form', { title: t('org.add'), item: data, error });
  const r = db.prepare(`INSERT INTO organizations (student_id, name, position, start_date, end_date, description)
    VALUES (?, ?, ?, ?, ?, ?)`).run(req.student.id, data.name, data.position, data.start_date, data.end_date, data.description);
  logActivity(req.session.user, 'create', 'organization', Number(r.lastInsertRowid), data.name);
  done(req, res, 'success', 'flash.saved', '/me/organizations');
});

router.get('/organizations/:id/edit', (req, res) => {
  const item = findOwned('organizations', req.params.id, req.student.id);
  if (!item) return res.redirect('/me/organizations');
  res.render('student/organization_form', { title: res.locals.t('org.edit'), item });
});

router.post('/organizations/:id', (req, res) => {
  const t = res.locals.t;
  const item = findOwned('organizations', req.params.id, req.student.id);
  if (!item) return res.redirect('/me/organizations');
  const { data, error } = readOrganization(req.body, t);
  if (error) return res.status(400).render('student/organization_form', { title: t('org.edit'), item: { ...item, ...data }, error });
  db.prepare(`UPDATE organizations SET name = ?, position = ?, start_date = ?, end_date = ?, description = ?
    WHERE id = ?`).run(data.name, data.position, data.start_date, data.end_date, data.description, item.id);
  logActivity(req.session.user, 'update', 'organization', item.id, data.name);
  done(req, res, 'success', 'flash.saved', '/me/organizations');
});

router.post('/organizations/:id/delete', (req, res) => {
  const item = findOwned('organizations', req.params.id, req.student.id);
  if (item) {
    db.prepare('DELETE FROM organizations WHERE id = ?').run(item.id);
    logActivity(req.session.user, 'delete', 'organization', item.id, item.name);
  }
  done(req, res, 'success', 'flash.deleted', '/me/organizations');
});

// ============================================================
// PELATIHAN & SEMINAR (CRUD)
// ============================================================
function readTraining(b, t) {
  const data = {
    name: (b.name || '').trim(),
    type: b.type,
    organizer: (b.organizer || '').trim(),
    event_date: b.event_date
  };
  let error = null;
  if (!data.name || !data.organizer || !TRAINING_TYPES.includes(data.type)) error = t('form.required');
  else if (!isDate(data.event_date)) error = t('form.dateInvalid');
  return { data, error };
}

router.get('/trainings', (req, res) => {
  const rows = db.prepare('SELECT * FROM trainings WHERE student_id = ? ORDER BY event_date DESC').all(req.student.id);
  res.render('student/trainings', { title: res.locals.t('menu.trainings'), rows });
});

router.get('/trainings/new', (req, res) => {
  res.render('student/training_form', { title: res.locals.t('training.add'), item: {} });
});

router.post('/trainings', upload.single('certificate'), (req, res) => {
  const t = res.locals.t;
  const { data, error } = readTraining(req.body, t);
  if (error) {
    discardUploads(req);
    return res.status(400).render('student/training_form', { title: t('training.add'), item: data, error });
  }
  const r = db.prepare(`INSERT INTO trainings (student_id, name, type, organizer, event_date, certificate)
    VALUES (?, ?, ?, ?, ?, ?)`).run(req.student.id, data.name, data.type, data.organizer, data.event_date,
    req.file ? req.file.filename : null);
  logActivity(req.session.user, 'create', 'training', Number(r.lastInsertRowid), data.name);
  done(req, res, 'success', 'flash.saved', '/me/trainings');
});

router.get('/trainings/:id/edit', (req, res) => {
  const item = findOwned('trainings', req.params.id, req.student.id);
  if (!item) return res.redirect('/me/trainings');
  res.render('student/training_form', { title: res.locals.t('training.edit'), item });
});

router.post('/trainings/:id', upload.single('certificate'), (req, res) => {
  const t = res.locals.t;
  const item = findOwned('trainings', req.params.id, req.student.id);
  if (!item) { discardUploads(req); return res.redirect('/me/trainings'); }
  const { data, error } = readTraining(req.body, t);
  if (error) {
    discardUploads(req);
    return res.status(400).render('student/training_form', { title: t('training.edit'), item: { ...item, ...data }, error });
  }
  let cert = item.certificate;
  if (req.file) { removeUpload(cert); cert = req.file.filename; }
  db.prepare(`UPDATE trainings SET name = ?, type = ?, organizer = ?, event_date = ?, certificate = ? WHERE id = ?`)
    .run(data.name, data.type, data.organizer, data.event_date, cert, item.id);
  logActivity(req.session.user, 'update', 'training', item.id, data.name);
  done(req, res, 'success', 'flash.saved', '/me/trainings');
});

router.post('/trainings/:id/delete', (req, res) => {
  const item = findOwned('trainings', req.params.id, req.student.id);
  if (item) {
    removeUpload(item.certificate);
    db.prepare('DELETE FROM trainings WHERE id = ?').run(item.id);
    logActivity(req.session.user, 'delete', 'training', item.id, item.name);
  }
  done(req, res, 'success', 'flash.deleted', '/me/trainings');
});

// ============================================================
// NOTIFIKASI
// ============================================================
router.get('/notifications', (req, res) => {
  const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50')
    .all(req.session.user.id);
  // tandai semua sudah dibaca
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.session.user.id);
  res.locals.unread = 0;
  res.render('student/notifications', { title: res.locals.t('menu.notifications'), rows });
});

// ============================================================
// RIWAYAT AKTIVITAS SAYA
// ============================================================
router.get('/activity', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS n FROM activity_logs WHERE user_id = ?').get(req.session.user.id).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare('SELECT * FROM activity_logs WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?')
    .all(req.session.user.id, pg.perPage, pg.offset);
  res.render('student/activity', { title: res.locals.t('menu.activity'), rows, pg, pageUrl: (p) => pageUrl(req, p) });
});

module.exports = router;
