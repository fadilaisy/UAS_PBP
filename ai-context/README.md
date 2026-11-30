# AI Context — Student Achievement & Portfolio System

Folder ini berisi **konteks proyek untuk asisten AI** (ChatGPT, Gemini, Claude, Copilot, dll.).
Tujuannya: AI bisa membantu memperbaiki, menjelaskan, atau menambah fitur **tanpa menebak-nebak**
dan tanpa merusak struktur yang sudah ada.

Dokumen ditulis sangat eksplisit karena diasumsikan AI yang dipakai **tidak mengenal library versi
terbaru** (misalnya Express 5 atau modul `node:sqlite` bawaan Node.js 22). Aturan di sini
**mengalahkan** pengetahuan umum AI.

## Cara memakai

1. Buka percakapan baru dengan AI.
2. Upload / tempel file-file berikut **sesuai urutan** (minimal nomor 1–4):

   | No | File | Isi |
   |----|------|-----|
   | 1 | `PROJECT.md` | Tujuan proyek, spesifikasi UAS, daftar fitur |
   | 2 | `TECH_STACK.md` | Teknologi & versi persis, perintah npm |
   | 3 | `CODING_RULES.md` | **Aturan wajib & jebakan umum** (paling penting) |
   | 4 | `ARCHITECTURE.md` | Struktur folder & alur request |
   | 5 | `DATABASE.md` | Skema tabel, relasi, aturan data |
   | 6 | `ROUTES.md` | Semua alamat (URL) halaman dan hak aksesnya |
   | 7 | `DESIGN.md` | Desain tampilan: warna, komponen, class CSS |
   | 8 | `I18N.md` | Aturan teks dua bahasa (ID/EN) |
   | 9 | `FEATURES.md` | Peta fitur → file yang mengerjakannya |
   | 10 | `TESTING.md` | Daftar uji manual |
   | 11 | `PROMPTS.md` | Contoh prompt siap pakai (mengubah/menambah fitur) |
   | 12 | `BUILD_PROMPTS.md` | Prompt bertahap untuk membangun aplikasi dari nol |

3. Tempel juga **isi file kode** yang mau diubah (AI tidak bisa melihat komputer Anda).
4. Pakai salah satu prompt di `PROMPTS.md`, atau ikuti `BUILD_PROMPTS.md` untuk membangun dari nol
   (panduan lengkapnya: `docs/Modul_Membangun_dengan_AI.pdf`).

> Tips: kalau AI hanya bisa menerima sedikit teks, kirim `CODING_RULES.md` + file kode yang
> mau diubah saja. Itu yang paling mencegah kesalahan.
