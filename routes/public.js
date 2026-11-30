// ============================================================
// routes/public.js
// Halaman yang bisa dibuka siapa saja (tanpa login):
// beranda, pencarian prestasi, ranking, portofolio digital,
// download PDF portofolio. Juga fitur bookmark (perlu login).
// ============================================================

const express = require('express');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const PDFDocument = require('../utils/pdf');
const db = require('../database/db');
const { requireLogin } = require('../middleware/auth');
const { paginate, pageUrl } = require('../utils/helpers');
const { UPLOAD_DIR } = require('../config/paths');
const cloud = require('../utils/cloud');

const router = express.Router();

// ---------- BERANDA ----------
router.get('/', (req, res) => {
  const stats = {
    students: db.prepare('SELECT COUNT(*) AS n FROM students').get().n,
    verified: db.prepare("SELECT COUNT(*) AS n FROM achievements WHERE status = 'verified'").get().n,
    organizations: db.prepare('SELECT COUNT(*) AS n FROM organizations').get().n,
    trainings: db.prepare('SELECT COUNT(*) AS n FROM trainings').get().n
  };
  const top = db.prepare(`
    SELECT s.nim, s.prodi, s.photo, u.name, COUNT(a.id) AS total
    FROM students s
    JOIN users u ON u.id = s.user_id
    JOIN achievements a ON a.student_id = s.id AND a.status = 'verified'
    GROUP BY s.id ORDER BY total DESC, u.name ASC LIMIT 5`).all();
  const latest = db.prepare(`
    SELECT a.*, u.name AS student_name, s.nim
    FROM achievements a
    JOIN students s ON s.id = a.student_id
    JOIN users u ON u.id = s.user_id
    WHERE a.status = 'verified'
    ORDER BY a.event_date DESC LIMIT 6`).all();
  res.render('public/home', { title: res.locals.t('menu.home'), stats, top, latest });
});

// ---------- PENCARIAN PRESTASI ----------
// Bisa dicari berdasarkan kata kunci (nama, NIM, judul, penyelenggara),
// kategori, tahun, program studi, dan tingkat.
router.get('/search', (req, res) => {
  const q = (req.query.q || '').trim();
  const { category, year, prodi, level } = req.query;

  let where = "WHERE a.status = 'verified'";
  const params = [];
  if (q) {
    where += ' AND (u.name LIKE ? OR s.nim LIKE ? OR a.title LIKE ? OR a.organizer LIKE ? OR a.description LIKE ?)';
    const like = '%' + q + '%';
    params.push(like, like, like, like, like);
  }
  if (category) { where += ' AND a.category = ?'; params.push(category); }
  if (year) { where += ' AND a.year = ?'; params.push(parseInt(year, 10)); }
  if (prodi) { where += ' AND s.prodi = ?'; params.push(prodi); }
  if (level) { where += ' AND a.level = ?'; params.push(level); }

  const from = `FROM achievements a JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id ${where}`;
  const total = db.prepare(`SELECT COUNT(*) AS n ${from}`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`SELECT a.*, u.name AS student_name, s.nim, s.prodi ${from}
    ORDER BY a.event_date DESC LIMIT ? OFFSET ?`).all(...params, pg.perPage, pg.offset);
  const years = db.prepare('SELECT DISTINCT year FROM achievements ORDER BY year DESC').all().map(r => r.year);

  res.render('public/search', {
    title: res.locals.t('menu.search'), rows, pg, years,
    pageUrl: (p) => pageUrl(req, p)
  });
});

// ---------- RANKING MAHASISWA ----------
// Diurutkan dari jumlah prestasi yang sudah TERVERIFIKASI.
router.get('/ranking', (req, res) => {
  const prodi = req.query.prodi || '';
  const params = prodi ? [prodi] : [];
  const filter = prodi ? 'WHERE s.prodi = ?' : '';

  const base = `
    FROM students s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN achievements a ON a.student_id = s.id AND a.status = 'verified'
    ${filter}
    GROUP BY s.id HAVING total > 0`;
  const total = db.prepare(`SELECT COUNT(*) AS n FROM (SELECT s.id, COUNT(a.id) AS total ${base})`).get(...params).n;
  const pg = paginate(req.query.page, total);
  const rows = db.prepare(`
    SELECT s.nim, s.prodi, s.photo, u.name, COUNT(a.id) AS total,
           SUM(CASE WHEN a.level = 'internasional' THEN 1 ELSE 0 END) AS intl,
           SUM(CASE WHEN a.level = 'nasional' THEN 1 ELSE 0 END) AS national
    ${base}
    ORDER BY total DESC, intl DESC, national DESC, u.name ASC
    LIMIT ? OFFSET ?`).all(...params, pg.perPage, pg.offset);

  res.render('public/ranking', {
    title: res.locals.t('menu.ranking'), rows, pg, prodi,
    pageUrl: (p) => pageUrl(req, p)
  });
});

// Ambil semua data portofolio seorang mahasiswa berdasarkan NIM
function loadPortfolio(nim) {
  const student = db.prepare(`
    SELECT s.*, u.name, u.email FROM students s JOIN users u ON u.id = s.user_id
    WHERE s.nim = ?`).get(nim);
  if (!student) return null;
  const achievements = db.prepare(`
    SELECT * FROM achievements WHERE student_id = ? AND status = 'verified'
    ORDER BY event_date DESC`).all(student.id);
  for (const a of achievements) {
    a.photos = db.prepare('SELECT * FROM achievement_photos WHERE achievement_id = ?').all(a.id);
  }
  const organizations = db.prepare(
    'SELECT * FROM organizations WHERE student_id = ? ORDER BY start_date DESC').all(student.id);
  const trainings = db.prepare(
    'SELECT * FROM trainings WHERE student_id = ? ORDER BY event_date DESC').all(student.id);
  return { student, achievements, organizations, trainings };
}

// Alamat lengkap halaman portofolio (dipakai untuk QR Code)
function portfolioUrl(req, nim) {
  return `${req.protocol}://${req.get('host')}/portfolio/${encodeURIComponent(nim)}`;
}

// ---------- HALAMAN PORTOFOLIO DIGITAL ----------
router.get('/portfolio/:nim', async (req, res) => {
  const data = loadPortfolio(req.params.nim);
  if (!data) return res.status(404).render('error', { title: '404', message: res.locals.t('error.notFound') });

  const url = portfolioUrl(req, data.student.nim);
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 180 });

  // Kelompokkan prestasi per kategori
  const grouped = {};
  for (const a of data.achievements) (grouped[a.category] = grouped[a.category] || []).push(a);

  let bookmarked = false;
  if (req.session.user) {
    bookmarked = !!db.prepare('SELECT 1 FROM bookmarks WHERE user_id = ? AND student_id = ?')
      .get(req.session.user.id, data.student.id);
  }
  res.render('public/portfolio', { title: data.student.name, ...data, grouped, qr, url, bookmarked });
});

// ---------- DOWNLOAD PORTOFOLIO PDF ----------
router.get('/portfolio/:nim/pdf', async (req, res) => {
  const t = res.locals.t;
  const data = loadPortfolio(req.params.nim);
  if (!data) return res.status(404).render('error', { title: '404', message: t('error.notFound') });
  const { student, achievements, organizations, trainings } = data;

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="portfolio-${student.nim}.pdf"`);
  doc.pipe(res);

  // Kepala dokumen: foto + identitas + QR Code
  if (student.photo && cloud.ENABLED) await cloud.fetchUpload(student.photo);
  const photoPath = student.photo ? path.join(UPLOAD_DIR, student.photo) : null;
  if (photoPath && fs.existsSync(photoPath)) {
    try { doc.image(photoPath, 50, 50, { fit: [80, 100] }); } catch (e) { /* abaikan foto rusak */ }
  }
  const qrBuffer = await QRCode.toBuffer(portfolioUrl(req, student.nim), { margin: 1, width: 200 });
  doc.image(qrBuffer, 465, 50, { width: 80 });

  doc.font('Helvetica-Bold').fontSize(18).text(student.name, 145, 55, { width: 310 });
  doc.font('Helvetica').fontSize(10).fillColor('#333')
    .text(`${t('student.nim')}: ${student.nim}`, 145)
    .text(`${student.prodi} - ${student.fakultas}`, 145)
    .text(student.email, 145);
  if (student.angkatan) doc.text(`${t('student.angkatan')}: ${student.angkatan}`, 145);
  doc.fillColor('#000');
  doc.y = Math.max(doc.y, 160);
  doc.x = 50;

  if (student.bio) {
    doc.moveDown().font('Helvetica-Oblique').fontSize(10).text(student.bio, { width: 495 });
  }

  // Judul bagian (dengan garis bawah)
  const section = (label) => {
    doc.moveDown(1.2).font('Helvetica-Bold').fontSize(13).fillColor('#1d4ed8').text(label, 50);
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).strokeColor('#1d4ed8').stroke();
    doc.moveDown(0.5).fillColor('#000');
  };

  section(t('menu.achievements'));
  if (!achievements.length) doc.font('Helvetica').fontSize(10).text(t('common.noData'));
  achievements.forEach((a, i) => {
    doc.font('Helvetica-Bold').fontSize(10.5).text(`${i + 1}. ${a.title}${a.rank ? ' - ' + a.rank : ''}`);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444').text(
      `${t('cat.' + a.category)} | ${t('level.' + a.level)} | ${a.organizer} | ${a.event_date}`, { indent: 14 });
    doc.fillColor('#000').moveDown(0.3);
  });

  section(t('menu.organizations'));
  if (!organizations.length) doc.font('Helvetica').fontSize(10).text(t('common.noData'));
  organizations.forEach((o) => {
    doc.font('Helvetica-Bold').fontSize(10.5).text(`${o.position} - ${o.name}`);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444')
      .text(`${o.start_date} s/d ${o.end_date || t('org.present')}`, { indent: 14 });
    if (o.description) doc.text(o.description, { indent: 14 });
    doc.fillColor('#000').moveDown(0.3);
  });

  section(t('menu.trainings'));
  if (!trainings.length) doc.font('Helvetica').fontSize(10).text(t('common.noData'));
  trainings.forEach((tr) => {
    doc.font('Helvetica-Bold').fontSize(10.5).text(tr.name);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444')
      .text(`${t('training.' + tr.type)} | ${tr.organizer} | ${tr.event_date}`, { indent: 14 });
    doc.fillColor('#000').moveDown(0.3);
  });

  doc.moveDown(2).font('Helvetica').fontSize(8).fillColor('#888')
    .text(`${t('portfolio.generated')} ${new Date().toLocaleString(res.locals.lang === 'en' ? 'en-GB' : 'id-ID')}`,
      50, undefined, { align: 'center', width: 495 });
  doc.end();
});

// ---------- BOOKMARK (simpan portofolio favorit) ----------
router.post('/portfolio/:nim/bookmark', requireLogin, (req, res) => {
  const t = res.locals.t;
  const student = db.prepare('SELECT id FROM students WHERE nim = ?').get(req.params.nim);
  if (!student) return res.redirect('/');
  const userId = req.session.user.id;
  const exists = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND student_id = ?').get(userId, student.id);
  if (exists) {
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(exists.id);
    req.session.flash = { type: 'success', msg: t('bookmark.removed') };
  } else {
    db.prepare('INSERT INTO bookmarks (user_id, student_id) VALUES (?, ?)').run(userId, student.id);
    req.session.flash = { type: 'success', msg: t('bookmark.added') };
  }
  res.redirect(req.get('Referer') || '/portfolio/' + encodeURIComponent(req.params.nim));
});

router.get('/bookmarks', requireLogin, (req, res) => {
  const rows = db.prepare(`
    SELECT s.nim, s.prodi, s.photo, u.name, b.created_at,
           (SELECT COUNT(*) FROM achievements a WHERE a.student_id = s.id AND a.status = 'verified') AS total
    FROM bookmarks b
    JOIN students s ON s.id = b.student_id
    JOIN users u ON u.id = s.user_id
    WHERE b.user_id = ? ORDER BY b.created_at DESC`).all(req.session.user.id);
  res.render('public/bookmarks', { title: res.locals.t('menu.bookmarks'), rows });
});

module.exports = router;
