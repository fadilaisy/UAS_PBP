// ============================================================
// database/seed.js — Mengisi database dengan DATA CONTOH
// Jalankan:  npm run seed
// PERHATIAN: perintah ini MENGHAPUS semua data lama lalu
// membuat ulang data contoh (akun admin + beberapa mahasiswa).
// ============================================================

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const PDFDocument = require('pdfkit');

// 1. Hapus database & file upload lama
const DB_FILE = path.join(__dirname, 'portfolio.db');
for (const f of [DB_FILE, DB_FILE + '-wal', DB_FILE + '-shm']) if (fs.existsSync(f)) fs.unlinkSync(f);
const UPLOADS = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });
for (const f of fs.readdirSync(UPLOADS)) if (f !== '.gitkeep') fs.unlinkSync(path.join(UPLOADS, f));

// 2. Buka database baru (tabel otomatis dibuat oleh db.js)
const db = require('./db');
const { FACULTY } = require('../config/constants');

// Membuat file sertifikat PDF contoh
function makeCertificate(name, title) {
  return new Promise((resolve) => {
    const file = 'sample-' + Math.random().toString(36).slice(2, 10) + '.pdf';
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 60 });
    const out = fs.createWriteStream(path.join(UPLOADS, file));
    doc.pipe(out);
    doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(4).stroke('#1d4ed8');
    doc.moveDown(3).font('Helvetica-Bold').fontSize(34).fillColor('#1d4ed8').text('SERTIFIKAT', { align: 'center' });
    doc.moveDown().font('Helvetica').fontSize(14).fillColor('#000').text('Diberikan kepada', { align: 'center' });
    doc.moveDown(0.5).font('Helvetica-Bold').fontSize(26).text(name, { align: 'center' });
    doc.moveDown().font('Helvetica').fontSize(14).text('atas partisipasi / prestasi dalam', { align: 'center' });
    doc.moveDown(0.5).font('Helvetica-Bold').fontSize(18).text(title, { align: 'center' });
    doc.moveDown(2).font('Helvetica-Oblique').fontSize(10).fillColor('#888').text('(Dokumen contoh untuk demo aplikasi)', { align: 'center' });
    doc.end();
    out.on('finish', () => resolve(file));
  });
}

async function main() {
  // 3. Akun admin
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')")
    .run('Admin Fakultas', 'admin@fst.ac.id', bcrypt.hashSync('admin123', 10));
  const adminId = 1;

  // 4. Mahasiswa contoh
  const students = [
    ['Budi Santoso', 'budi@student.ac.id', '2021010001', 'Teknik Informatika', 2021, 'L',
      'Mahasiswa Teknik Informatika yang tertarik pada pengembangan web dan kecerdasan buatan.'],
    ['Siti Rahmawati', 'siti@student.ac.id', '2021020002', 'Sistem Informasi', 2021, 'P',
      'Aktif di organisasi dan senang meneliti sistem informasi kesehatan.'],
    ['Andi Pratama', 'andi@student.ac.id', '2022030003', 'Matematika', 2022, 'L',
      'Peminat olimpiade matematika dan data science.'],
    ['Dewi Lestari', 'dewi@student.ac.id', '2022060004', 'Biologi', 2022, 'P',
      'Relawan lingkungan dan peneliti keanekaragaman hayati.'],
    ['Rizky Hidayat', 'rizky@student.ac.id', '2023050005', 'Kimia', 2023, 'L', null]
  ];
  const sid = {};
  for (const [name, email, nim, prodi, angkatan, gender, bio] of students) {
    const u = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'mahasiswa')")
      .run(name, email, bcrypt.hashSync('mahasiswa123', 10));
    const s = db.prepare(`INSERT INTO students (user_id, nim, prodi, fakultas, angkatan, gender, bio, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(Number(u.lastInsertRowid), nim, prodi, FACULTY, angkatan, gender, bio, '08123456789');
    sid[email] = { id: Number(s.lastInsertRowid), userId: Number(u.lastInsertRowid), name };
  }

  // 5. Prestasi contoh: [email, judul, kategori, tingkat, penyelenggara, tanggal, peringkat, status]
  const achievements = [
    ['budi', 'Gemastik - Pengembangan Perangkat Lunak', 'kompetisi', 'nasional', 'Puspresnas Kemendikbud', '2023-10-20', 'Juara 2', 'verified'],
    ['budi', 'Hackathon Smart City', 'kompetisi', 'provinsi', 'Dinas Kominfo Provinsi', '2024-03-15', 'Juara 1', 'verified'],
    ['budi', 'Publikasi Jurnal: Deteksi Hoaks dengan NLP', 'penelitian', 'nasional', 'Jurnal Teknologi Informasi (SINTA 3)', '2024-07-01', 'Penulis Utama', 'verified'],
    ['budi', 'ICPC Asia Regional', 'kompetisi', 'internasional', 'ICPC Foundation', '2024-11-10', 'Finalis', 'pending'],
    ['budi', 'Mahasiswa Berprestasi Fakultas', 'akademik', 'fakultas', 'Fakultas Sains dan Teknologi', '2022-12-05', 'Peringkat 1', 'verified'],
    ['siti', 'Program Kreativitas Mahasiswa (PKM-PI)', 'penelitian', 'nasional', 'Kemendikbudristek', '2023-08-25', 'Didanai', 'verified'],
    ['siti', 'Lomba Business Plan', 'kompetisi', 'universitas', 'BEM Universitas', '2024-05-12', 'Juara 3', 'verified'],
    ['siti', 'KKN Tematik Literasi Digital', 'pengabdian', 'universitas', 'LPPM Universitas', '2024-08-01', 'Koordinator Desa', 'verified'],
    ['siti', 'Lomba Poster Ilmiah', 'kompetisi', 'nasional', 'Universitas Lain', '2024-09-09', 'Peserta', 'rejected'],
    ['andi', 'Olimpiade Nasional Matematika (ONMIPA)', 'akademik', 'nasional', 'Puspresnas', '2023-06-14', 'Medali Perak', 'verified'],
    ['andi', 'Data Science Competition', 'kompetisi', 'internasional', 'Kaggle Community Asia', '2024-02-20', 'Top 10', 'verified'],
    ['andi', 'Turnamen Catur Antar Kampus', 'nonakademik', 'provinsi', 'PERCASI Provinsi', '2024-10-02', 'Juara 1', 'pending'],
    ['dewi', 'Penelitian Keanekaragaman Kupu-kupu', 'penelitian', 'universitas', 'LPPM Universitas', '2023-11-11', 'Ketua Tim', 'verified'],
    ['dewi', 'Aksi Bersih Pantai', 'pengabdian', 'kabupaten', 'Komunitas Peduli Lingkungan', '2024-04-22', 'Relawan', 'verified'],
    ['rizky', 'Lomba Esai Kimia Hijau', 'kompetisi', 'nasional', 'Himpunan Kimia Indonesia', '2024-09-30', 'Juara Harapan 1', 'pending']
  ];
  for (const [who, title, cat, level, org, date, rank, status] of achievements) {
    const st = sid[who + '@student.ac.id'];
    const doc = await makeCertificate(st.name, title);
    const r = db.prepare(`INSERT INTO achievements (student_id, title, category, level, organizer, event_date, year, rank,
        description, document, status, admin_note, verified_by, verified_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      st.id, title, cat, level, org, date, parseInt(date.slice(0, 4), 10), rank,
      'Deskripsi singkat kegiatan ' + title + '.', doc, status,
      status === 'rejected' ? 'Sertifikat tidak mencantumkan nama mahasiswa. Mohon upload ulang.' : null,
      status === 'pending' ? null : adminId, status === 'pending' ? null : date + ' 10:00:00');
    const id = Number(r.lastInsertRowid);
    db.prepare("INSERT INTO activity_logs (user_id, user_name, action, entity, entity_id, detail) VALUES (?, ?, 'create', 'achievement', ?, ?)")
      .run(st.userId, st.name, id, title);
    if (status !== 'pending') {
      db.prepare('INSERT INTO activity_logs (user_id, user_name, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)')
        .run(adminId, 'Admin Fakultas', status === 'verified' ? 'verify' : 'reject', 'achievement', id, title);
      db.prepare('INSERT INTO notifications (user_id, type, title, note, link) VALUES (?, ?, ?, ?, ?)')
        .run(st.userId, status, title, status === 'rejected' ? 'Sertifikat tidak mencantumkan nama mahasiswa. Mohon upload ulang.' : null,
          '/me/achievements/' + id);
    }
  }

  // 6. Organisasi & pelatihan contoh
  const orgs = [
    ['budi', 'Himpunan Mahasiswa Informatika', 'Ketua Divisi Riset', '2022-03-01', '2023-03-01', 'Mengelola kelompok studi pemrograman.'],
    ['budi', 'Google Developer Student Club', 'Core Team', '2023-08-01', null, 'Mengadakan workshop web development.'],
    ['siti', 'BEM Fakultas Sains dan Teknologi', 'Sekretaris Umum', '2023-01-15', '2024-01-15', 'Administrasi dan surat-menyurat BEM.'],
    ['andi', 'Klub Matematika', 'Ketua', '2023-02-01', null, 'Membina persiapan olimpiade.'],
    ['dewi', 'Mapala Universitas', 'Anggota', '2022-09-01', null, 'Kegiatan konservasi alam.']
  ];
  for (const [who, name, pos, start, end, desc] of orgs) {
    db.prepare('INSERT INTO organizations (student_id, name, position, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)')
      .run(sid[who + '@student.ac.id'].id, name, pos, start, end, desc);
  }
  const trainings = [
    ['budi', 'Bootcamp Fullstack JavaScript', 'pelatihan', 'Dicoding Indonesia', '2023-07-10'],
    ['budi', 'Seminar Nasional AI untuk Pendidikan', 'seminar', 'Fakultas Sains dan Teknologi', '2024-05-20'],
    ['siti', 'Workshop UI/UX Design', 'workshop', 'Himpunan Sistem Informasi', '2023-09-16'],
    ['andi', 'Webinar Karier Data Scientist', 'webinar', 'Komunitas Data Indonesia', '2024-01-27'],
    ['dewi', 'Pelatihan Identifikasi Spesies', 'pelatihan', 'BRIN', '2023-10-05']
  ];
  for (const [who, name, type, org, date] of trainings) {
    const st = sid[who + '@student.ac.id'];
    const cert = await makeCertificate(st.name, name);
    db.prepare('INSERT INTO trainings (student_id, name, type, organizer, event_date, certificate) VALUES (?, ?, ?, ?, ?, ?)')
      .run(st.id, name, type, org, date, cert);
  }

  console.log('Data contoh berhasil dibuat!');
  console.log('  Admin     : admin@fst.ac.id     / admin123');
  console.log('  Mahasiswa : budi@student.ac.id  / mahasiswa123  (juga siti, andi, dewi, rizky)');
}

main();
