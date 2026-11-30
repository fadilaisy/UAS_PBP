// ============================================================
// config/constants.js
// Daftar pilihan (dropdown) yang dipakai di seluruh aplikasi.
// Kalau ingin menambah program studi / kategori, cukup ubah di sini.
// ============================================================

module.exports = {
  APP_NAME: 'Student Achievement & Portfolio System',
  FACULTY: 'Fakultas Sains dan Teknologi',

  // Program studi di Fakultas Sains dan Teknologi
  PRODI: [
    'Teknik Informatika',
    'Sistem Informasi',
    'Matematika',
    'Fisika',
    'Kimia',
    'Biologi',
    'Agribisnis',
    'Teknik Pertambangan'
  ],

  // Kategori prestasi (kode disimpan di database, labelnya diterjemahkan)
  CATEGORIES: [
    'akademik',
    'nonakademik',
    'penelitian',
    'kompetisi',
    'organisasi',
    'pelatihan',
    'pengabdian'
  ],

  // Tingkat kompetisi / kegiatan
  LEVELS: ['internasional', 'nasional', 'provinsi', 'kabupaten', 'universitas', 'fakultas'],

  // Status verifikasi prestasi
  STATUSES: ['pending', 'verified', 'rejected'],

  // Jenis kegiatan pelatihan
  TRAINING_TYPES: ['pelatihan', 'seminar', 'workshop', 'webinar'],

  // Jumlah data per halaman (pagination)
  PER_PAGE: 10
};
