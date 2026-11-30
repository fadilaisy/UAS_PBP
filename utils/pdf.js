// ============================================================
// utils/pdf.js
// Memuat library pdfkit beserta font yang dipakai (Helvetica).
// File font di-require secara langsung supaya ikut terbawa saat
// aplikasi di-deploy ke Vercel (tanpa ini, membuat PDF gagal).
// Catatan: pdfkit dikunci di versi 0.20.2 karena versi 0.21 memakai
// library fontkit versi ESM yang tidak bisa dimuat di Vercel.
// ============================================================

const PDFDocument = require('pdfkit');

const fonts = [
  require('pdfkit/standard-fonts/Helvetica'),
  require('pdfkit/standard-fonts/HelveticaBold'),
  require('pdfkit/standard-fonts/HelveticaOblique')
];
// pdfkit versi baru perlu font didaftarkan; versi 0.20 memuatnya sendiri
if (typeof PDFDocument.registerStdFonts === 'function') PDFDocument.registerStdFonts(...fonts);

module.exports = PDFDocument;
