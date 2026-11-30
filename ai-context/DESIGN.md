# DESIGN — Panduan Tampilan

> **Tujuan file ini:** Panduan tampilan: warna, font, nama class CSS untuk tombol, kartu, tabel, form, tampilan HP, dan tampilan cetak.
>
> **Menghasilkan / mengatur:** `public/css/style.css`, `public/js/app.js` (grafik), dan susunan HTML di semua `views/*.ejs`.
>
> **Dipakai di:** Tahap 3 (dan dirujuk saat membuat halaman lain)
>
> **Kalau tidak dilampirkan:** Setiap halaman tampil dengan gaya berbeda, atau memakai class yang tidak ada di CSS sehingga tampil polos.

Semua gaya ada di **satu file**: `public/css/style.css`. Tidak memakai framework CSS.
Kalau membuat halaman baru, **pakai class yang sudah ada** di bawah ini, jangan membuat gaya baru kecuali perlu.

## Warna (CSS variable di `:root`)
| Variabel | Nilai | Dipakai untuk |
|---|---|---|
| `--primary` | `#1d4ed8` | tombol, link, aksen |
| `--primary-dark` | `#1e3a8a` | navbar, hover |
| `--bg` | `#f1f5f9` | latar halaman |
| `--card` | `#ffffff` | kartu |
| `--text` | `#0f172a` | teks utama |
| `--muted` | `#64748b` | teks keterangan |
| `--border` | `#e2e8f0` | garis |
| `--ok` / `--warn` / `--danger` | `#16a34a` / `#d97706` / `#dc2626` | status & tombol |

Font: `"Segoe UI", Roboto, Arial, sans-serif`. Sudut membulat `--radius: 10px`. Ikon memakai emoji (🎓 🏆 👥 📚 🔔 ⭐).

## Tata letak
- Halaman = `partials/header` → konten di `<main class="container">` (maks 1180px) → `partials/footer`.
- Judul halaman `<h1>`; judul + tombol di kanan: `<div class="page-head"><h1>..</h1><a class="btn">..</a></div>`.
- Grid: `.grid-2` (2 kolom, jadi 1 kolom di HP), `.grid-profile` (280px + sisa), `.cards` (kartu otomatis).

## Komponen
| Class | Fungsi |
|---|---|
| `.card` | kotak putih berbayang (wadah utama konten) |
| `.btn` · `.btn-sm` · `.btn-outline` · `.btn-danger` · `.btn-success` · `.btn-block` | tombol |
| `.actions` | baris tombol (flex, ada jarak, form di dalamnya tanpa margin) |
| `.alert .alert-success/.alert-error/.alert-info` | pesan |
| `.status .status-pending/.status-verified/.status-rejected` | label status (pakai `partials/status`) |
| `.stats` > `.stat` (+ `.stat-ok/.stat-warn/.stat-danger`) | kotak angka statistik; angka di `<span>` |
| `.filter-bar.card` | baris filter (input/select sejajar) |
| `.table-wrap` > `table` | tabel (bisa digeser di HP); `table.detail` untuk tabel label-nilai |
| `.pill`, `.tag` | label kecil |
| `.avatar` (38px) · `.avatar-lg` (90px) · `.avatar-xl` (140px) | foto bulat; default `/img/avatar.svg` |
| `.thumb`, `.photo-row`, `.photo-box` | gambar kecil berjajar |
| `.timeline` > `.timeline-item` | daftar bergaris kiri dengan titik (portofolio) |
| `.tabs` | tab filter status (verifikasi admin) |
| `.pagination` | navigasi halaman (pakai `partials/pagination`) |
| `.muted`, `.small`, `.center`, `.grow` | utilitas |
| `.no-print` | disembunyikan saat dicetak |

## Form
- Setiap input dibungkus `<label>Teks * <input ...></label>` (label = block, input lebar penuh).
- Tanda `*` = wajib, dan input diberi atribut `required`.
- Dua kolom: bungkus label dengan `<div class="grid-2">`.
- Form tambah & edit memakai **file view yang sama** (`isEdit = !!item.id`).

## Responsif
- `<= 1400px`: teks logo disembunyikan (ikon saja) agar menu muat 1 baris.
- `<= 1050px`: menu jadi tombol ☰ (`body.nav-open` menampilkan menu), grid jadi 1 kolom, header portofolio vertikal.

## Cetak
`@media print` menyembunyikan navbar, footer, tombol, filter, pagination. Dipakai untuk "Cetak" portofolio
dan "Cetak Laporan" (browser → Simpan sebagai PDF).

## Grafik
Chart.js lewat atribut data di `<canvas>` (lihat CODING_RULES §5). Warna urut:
`#1d4ed8 #16a34a #d97706 #dc2626 #7c3aed #0891b2 #db2777 #65a30d`.
