// ============================================================
// middleware/upload.js
// Pengaturan upload file memakai library "multer".
// - Dokumen bukti (sertifikat/piagam): PDF, JPG, JPEG, PNG
// - Foto (profil & dokumentasi kegiatan): JPG, JPEG, PNG
// - Ukuran maksimal 5 MB per file
// - File disimpan di folder /uploads dengan nama acak
// ============================================================

const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { UPLOAD_DIR } = require('../config/paths');

const DOC_EXT = ['.pdf', '.jpg', '.jpeg', '.png'];
const IMAGE_EXT = ['.jpg', '.jpeg', '.png'];
const IMAGE_FIELDS = ['photo', 'photos']; // nama input yang khusus gambar

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const random = crypto.randomBytes(8).toString('hex');
    cb(null, Date.now() + '-' + random + ext);
  }
});

// Penyaring tipe file berdasarkan nama input
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowed = IMAGE_FIELDS.includes(file.fieldname) ? IMAGE_EXT : DOC_EXT;
  if (allowed.includes(ext)) return cb(null, true);
  const err = new Error('INVALID_FILE_TYPE');
  err.code = 'INVALID_FILE_TYPE';
  cb(err);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});

module.exports = upload;
