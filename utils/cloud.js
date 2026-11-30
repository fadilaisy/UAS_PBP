// ============================================================
// utils/cloud.js
// Sinkronisasi data ke Vercel Blob — HANYA dipakai saat online di Vercel.
//
// Masalahnya: Vercel bisa menjalankan aplikasi di beberapa server
// sekaligus, dan masing-masing hanya punya folder sementara /tmp.
// Supaya semua server melihat data yang sama, file database dan file
// upload disimpan juga di Vercel Blob (penyimpanan file milik Vercel):
//  - pull(): sebelum melayani request, ambil database terbaru dari Blob
//  - push(): setelah ada perubahan data, kirim database & file baru ke Blob
//
// Di komputer sendiri (npm start) modul ini tidak aktif sama sekali.
// ============================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DB_FILE, UPLOAD_DIR } = require('../config/paths');

const ENABLED = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.FAKE_BLOB_DIR);
const DB_KEY = 'db/portfolio.db';

// ---------- Driver penyimpanan ----------
// FAKE_BLOB_DIR = folder lokal yang meniru Vercel Blob (khusus pengujian)
function fakeDriver(dir) {
  const file = (key) => path.join(dir, key.replace(/\//g, '__'));
  const etagOf = (buf) => crypto.createHash('md5').update(buf).digest('hex');
  return {
    async get(key, { ifNoneMatch } = {}) {
      if (!fs.existsSync(file(key))) return null;
      const buffer = fs.readFileSync(file(key));
      const etag = etagOf(buffer);
      if (ifNoneMatch && ifNoneMatch === etag) return { notModified: true };
      return { buffer, etag };
    },
    async put(key, buffer, { ifMatch } = {}) {
      fs.mkdirSync(dir, { recursive: true });
      if (ifMatch && fs.existsSync(file(key)) && etagOf(fs.readFileSync(file(key))) !== ifMatch) {
        const err = new Error('precondition failed'); err.conflict = true; throw err;
      }
      fs.writeFileSync(file(key), buffer);
      return { etag: etagOf(buffer) };
    },
    async del(key) { fs.rmSync(file(key), { force: true }); }
  };
}

function blobDriver() {
  const blob = require('@vercel/blob');
  // ETag bisa datang dengan atau tanpa tanda kutip; samakan formatnya
  const norm = (e) => String(e || '').replace(/^W\//, '').replace(/^"|"$/g, '');
  return {
    async get(key, { ifNoneMatch } = {}) {
      const r = await blob.get(key, {
        access: 'private', useCache: false, ifNoneMatch: ifNoneMatch ? '"' + ifNoneMatch + '"' : undefined
      });
      if (!r) return null;
      if (r.statusCode === 304) return { notModified: true };
      const buffer = Buffer.from(await new Response(r.stream).arrayBuffer());
      return { buffer, etag: norm(r.blob.etag) };
    },
    async put(key, buffer, { ifMatch } = {}) {
      let current = null;
      if (ifMatch) {
        // Cek dulu apakah server lain sudah menyimpan versi yang lebih baru
        current = await blob.head(key).catch((err) => {
          if (err instanceof blob.BlobNotFoundError) return null;
          throw err;
        });
        if (current && norm(current.etag) !== ifMatch) {
          const err = new Error('precondition failed'); err.conflict = true;
          console.error('Versi berbeda:', ifMatch, '!=', norm(current.etag));
          throw err;
        }
      }
      try {
        const r = await blob.put(key, buffer, {
          access: 'private', addRandomSuffix: false, allowOverwrite: true,
          ifMatch: current ? current.etag : undefined, contentType: 'application/octet-stream'
        });
        return { etag: norm(r.etag) };
      } catch (err) {
        if (err instanceof blob.BlobPreconditionFailedError) err.conflict = true;
        throw err;
      }
    },
    async del(key) {
      try { await blob.del(key); } catch (err) { if (!(err instanceof blob.BlobNotFoundError)) throw err; }
    }
  };
}

const driver = !ENABLED ? null
  : process.env.FAKE_BLOB_DIR ? fakeDriver(process.env.FAKE_BLOB_DIR) : blobDriver();

// ---------- Status sinkronisasi ----------
let dbEtag = null;          // versi database di Blob yang sedang dipakai di sini
let dbHash = null;          // isi database terakhir yang sama dengan Blob
const syncedFiles = new Set(); // file upload yang sudah ada di Blob

const hashOf = (buf) => crypto.createHash('sha1').update(buf).digest('hex');

// Ambil database terbaru dari Blob. Hasil: 'missing', 'same', atau 'updated'
async function pull() {
  const r = await driver.get(DB_KEY, { ifNoneMatch: dbEtag || undefined });
  if (!r) return 'missing';
  if (r.notModified) return 'same';
  fs.writeFileSync(DB_FILE, r.buffer);
  require('../database/db').reopen();
  dbEtag = r.etag;
  dbHash = hashOf(r.buffer);
  return 'updated';
}

// Kirim database (kalau berubah) dan file upload baru ke Blob
async function push() {
  for (const name of fs.readdirSync(UPLOAD_DIR)) {
    if (name === '.gitkeep' || syncedFiles.has(name)) continue;
    await driver.put('uploads/' + name, fs.readFileSync(path.join(UPLOAD_DIR, name)));
    syncedFiles.add(name);
  }
  const buf = fs.readFileSync(DB_FILE);
  const h = hashOf(buf);
  if (h === dbHash) return;
  try {
    const r = await driver.put(DB_KEY, buf, { ifMatch: dbEtag || undefined });
    dbEtag = r.etag;
    dbHash = h;
  } catch (err) {
    if (!err.conflict) throw err;
    // Server lain menyimpan perubahan lebih dulu: pakai versi mereka.
    console.error('Konflik penyimpanan: perubahan ini tidak tersimpan, memuat data terbaru.');
    await pull();
  }
}

// Pastikan sebuah file upload ada di /tmp (unduh dari Blob kalau belum)
async function fetchUpload(name) {
  const safe = path.basename(name || '');
  if (!safe) return false;
  const local = path.join(UPLOAD_DIR, safe);
  if (fs.existsSync(local)) return true;
  const r = await driver.get('uploads/' + safe);
  if (!r || r.notModified) return false;
  fs.writeFileSync(local, r.buffer);
  syncedFiles.add(safe);
  return true;
}

// Hapus file upload dari Blob (tidak perlu ditunggu)
function removeUpload(name) {
  const safe = path.basename(name || '');
  syncedFiles.delete(safe);
  driver.del('uploads/' + safe).catch((err) => console.error('Gagal menghapus file di Blob:', err.message));
}

// Kunci sederhana: satu server memproses satu request pada satu waktu,
// supaya database tidak diganti di tengah-tengah sebuah request.
let chain = Promise.resolve();
function lock() {
  let release;
  const mine = new Promise((r) => (release = r));
  const before = chain;
  chain = chain.then(() => mine);
  return before.then(() => release);
}

module.exports = { ENABLED, pull, push, fetchUpload, removeUpload, lock };
