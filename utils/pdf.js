// ============================================================
// utils/pdf.js
// Memuat library pdfkit beserta font yang dipakai (Helvetica).
// Font didaftarkan secara eksplisit supaya ikut terbawa saat
// aplikasi di-deploy ke Vercel (tanpa ini, membuat PDF gagal).
// ============================================================

const PDFDocument = require('pdfkit');

PDFDocument.registerStdFonts(
  require('pdfkit/standard-fonts/Helvetica'),
  require('pdfkit/standard-fonts/HelveticaBold'),
  require('pdfkit/standard-fonts/HelveticaOblique')
);

module.exports = PDFDocument;
