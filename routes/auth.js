// ============================================================
// routes/auth.js
// Login, Register, Logout, dan ganti bahasa.
// ============================================================

const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { FACULTY } = require('../config/constants');
const { logActivity } = require('../utils/helpers');

const router = express.Router();

// Halaman ke mana pengguna dibawa setelah login
function homeFor(user) {
  return user.role === 'admin' ? '/admin' : '/me';
}

// ---------- GANTI BAHASA: /lang/id atau /lang/en ----------
router.get('/lang/:code', (req, res) => {
  if (['id', 'en'].includes(req.params.code)) req.session.lang = req.params.code;
  res.redirect(req.get('Referer') || '/');
});

// ---------- LOGIN ----------
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect(homeFor(req.session.user));
  res.render('auth/login', { title: res.locals.t('auth.login'), old: {} });
});

router.post('/login', (req, res) => {
  const t = res.locals.t;
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).render('auth/login', {
      title: t('auth.login'), old: { email }, error: t('auth.invalid')
    });
  }

  // Buat session baru supaya aman, tapi tetap simpan bahasa yang dipilih
  const lang = req.session.lang;
  req.session.regenerate(() => {
    req.session.lang = lang;
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    req.session.flash = { type: 'success', msg: t('auth.welcome', { name: user.name }) };
    res.redirect(homeFor(user));
  });
});

// ---------- REGISTER (khusus mahasiswa) ----------
router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect(homeFor(req.session.user));
  res.render('auth/register', { title: res.locals.t('auth.register'), old: {} });
});

router.post('/register', (req, res) => {
  const t = res.locals.t;
  const b = req.body;
  const old = {
    name: (b.name || '').trim(),
    email: (b.email || '').trim().toLowerCase(),
    nim: (b.nim || '').trim(),
    prodi: b.prodi || '',
    angkatan: b.angkatan || ''
  };

  // Validasi sederhana
  let error = null;
  if (!old.name || !old.email || !old.nim || !old.prodi || !b.password) error = t('form.required');
  else if (!/^\S+@\S+\.\S+$/.test(old.email)) error = t('auth.emailInvalid');
  else if (b.password.length < 6) error = t('auth.passwordShort');
  else if (b.password !== b.password_confirm) error = t('auth.passwordMismatch');
  else if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(old.email)) error = t('auth.emailTaken');
  else if (db.prepare('SELECT 1 FROM students WHERE nim = ?').get(old.nim)) error = t('auth.nimTaken');

  if (error) return res.status(400).render('auth/register', { title: t('auth.register'), old, error });

  // Simpan akun + profil mahasiswa
  const hash = bcrypt.hashSync(b.password, 10);
  const result = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
    .run(old.name, old.email, hash, 'mahasiswa');
  const userId = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO students (user_id, nim, prodi, fakultas, angkatan) VALUES (?, ?, ?, ?, ?)')
    .run(userId, old.nim, old.prodi, FACULTY, parseInt(old.angkatan, 10) || null);

  logActivity({ id: userId, name: old.name }, 'create', 'account', userId, old.nim);
  req.session.flash = { type: 'success', msg: t('auth.registered') };
  res.redirect('/login');
});

// ---------- LOGOUT ----------
router.post('/logout', (req, res) => {
  const lang = req.session.lang;
  req.session.regenerate(() => {
    req.session.lang = lang;
    res.redirect('/login');
  });
});

module.exports = router;
