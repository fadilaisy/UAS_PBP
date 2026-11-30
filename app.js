// ============================================================
// app.js  —  FILE UTAMA APLIKASI
// Jalankan dengan perintah:  npm start
// Lalu buka browser ke:      http://localhost:3000
// Bisa juga di-deploy ke Vercel (lihat bagian paling bawah).
// ============================================================

const express = require('express');
const cookieSession = require('cookie-session');
const path = require('path');
const crypto = require('crypto');

const db = require('./database/db');
const constants = require('./config/constants');
const { UPLOAD_DIR, IS_VERCEL } = require('./config/paths');
const cloud = require('./utils/cloud');
const { i18n } = require('./middleware/i18n');

const app = express();
const PORT = process.env.PORT || 3000;

// Di hosting (Vercel), aplikasi berada di belakang proxy HTTPS.
// Ini membuat alamat di QR Code memakai https:// yang benar.
app.set('trust proxy', 1);

// ---------- 1. Pengaturan tampilan (view engine EJS) ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------- 2. File statis (CSS, JS, gambar, file upload) ----------
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));
// Di Vercel: file upload yang belum ada di server ini diambil dari Vercel Blob
app.get('/uploads/:name', async (req, res, next) => {
  if (!cloud.ENABLED) return next();
  try {
    if (await cloud.fetchUpload(req.params.name)) return res.sendFile(path.join(UPLOAD_DIR, path.basename(req.params.name)));
  } catch (err) { console.error('Gagal mengambil file dari Blob:', err.message); }
  next();
});
// Library grafik Chart.js diambil langsung dari node_modules (bisa offline)
app.use('/vendor/chart.js', express.static(path.join(__dirname, 'node_modules/chart.js/dist/chart.umd.min.js')));

// ---------- 3. Membaca data dari form ----------
app.use(express.urlencoded({ extended: true }));

// ---------- 4. Session (untuk menyimpan status login & bahasa) ----------
// Data session disimpan di cookie browser yang DITANDATANGANI (tidak bisa
// dipalsukan). Dengan begitu login tetap berlaku walaupun hosting seperti
// Vercel menjalankan aplikasi di beberapa server sekaligus.
// SESSION_SECRET sebaiknya diisi di pengaturan hosting (Environment Variables).
let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  sessionSecret = IS_VERCEL ? 'student-portfolio-demo-secret' : crypto.randomBytes(32).toString('hex');
  if (IS_VERCEL) console.warn('PERINGATAN: SESSION_SECRET belum diisi di Environment Variables Vercel.');
}
app.use(cookieSession({
  name: 'session',
  keys: [sessionSecret],
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 1000 * 60 * 60 * 8 // 8 jam
}));

// ---------- 4b. Khusus Vercel: data bersama & data contoh ----------
// Di Vercel data disimpan di /tmp yang bisa kosong sewaktu-waktu dan tidak
// dibagi antar-server. Kalau Vercel Blob terpasang (BLOB_READ_WRITE_TOKEN),
// database & file upload disinkronkan lewat Blob (lihat utils/cloud.js).
// Kalau database masih kosong, diisi otomatis dengan data contoh.
let ready = Promise.resolve();
if (IS_VERCEL || cloud.ENABLED) {
  ready = (async () => {
    if (cloud.ENABLED && (await cloud.pull()) !== 'missing') return;
    if (db.prepare('SELECT COUNT(*) AS n FROM students').get().n === 0) {
      await require('./database/demo')(db);
      if (cloud.ENABLED) await cloud.push();
    }
  })().catch((err) => console.error('Gagal menyiapkan data:', err));
}
app.use((req, res, next) => { ready.then(() => next()); });

if (cloud.ENABLED) {
  app.use(async (req, res, next) => {
    // Satu request diproses satu per satu di server ini
    const release = await cloud.lock();
    let done = false;
    const finish = () => { if (!done) { done = true; release(); } };
    res.on('finish', finish);
    res.on('close', finish);
    // Ambil database terbaru sebelum memproses request
    try { await cloud.pull(); } catch (err) { console.error('Gagal mengambil data dari Blob:', err.message); }
    // Untuk request yang mengubah data (POST): simpan ke Blob SEBELUM jawaban dikirim
    if (req.method === 'POST') {
      for (const fn of ['redirect', 'render']) {
        const original = res[fn].bind(res);
        res[fn] = (...args) => {
          cloud.push()
            .catch((err) => console.error('Gagal menyimpan ke Blob:', err.message))
            .finally(() => original(...args));
        };
      }
    }
    next();
  });
}

// ---------- 5. Bahasa (Indonesia / Inggris) ----------
app.use(i18n);

// ---------- 6. Data yang selalu tersedia di semua halaman ----------
app.use((req, res, next) => {
  // Kalau akun di session sudah tidak ada di database (misalnya data di
  // Vercel ter-reset), anggap pengguna belum login.
  if (req.session.user && !db.prepare('SELECT 1 FROM users WHERE id = ?').get(req.session.user.id)) {
    delete req.session.user;
  }
  res.locals.user = req.session.user || null;
  res.locals.C = constants;
  res.locals.currentPath = req.path;
  res.locals.query = req.query;
  // pesan sukses/gagal yang muncul sekali (flash message)
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  // jumlah notifikasi yang belum dibaca
  res.locals.unread = 0;
  if (req.session.user) {
    const row = db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND is_read = 0')
      .get(req.session.user.id);
    res.locals.unread = row.n;
  }
  next();
});

// ---------- 7. Daftar route (alamat halaman) ----------
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/public'));
app.use('/me', require('./routes/student'));
app.use('/admin', require('./routes/admin'));

// ---------- 8. Halaman tidak ditemukan (404) ----------
app.use((req, res) => {
  res.status(404).render('error', { title: '404', message: res.locals.t('error.notFound') });
});

// ---------- 9. Penanganan error ----------
app.use((err, req, res, next) => {
  const t = res.locals.t || ((k) => k);
  // Error upload file (terlalu besar / tipe tidak diizinkan)
  if (err.code === 'LIMIT_FILE_SIZE' || err.code === 'INVALID_FILE_TYPE') {
    req.session.flash = {
      type: 'error',
      msg: err.code === 'LIMIT_FILE_SIZE' ? t('flash.fileTooBig') : t('flash.fileType')
    };
    return res.redirect(req.get('Referer') || '/');
  }
  console.error(err);
  res.status(500).render('error', { title: '500', message: t('error.server') });
});

// ---------- 10. Menyalakan server ----------
// Saat dijalankan dengan "npm start", server mendengarkan di port 3000.
// Saat di Vercel, Vercel sendiri yang menjalankan "app" (tidak perlu listen).
if (require.main === module) {
  app.listen(PORT, () => {
    console.log('==============================================');
    console.log(' Aplikasi berjalan di: http://localhost:' + PORT);
    console.log(' Tekan CTRL + C untuk menghentikan.');
    console.log('==============================================');
  });
}

module.exports = app;
