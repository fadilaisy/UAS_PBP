# Skills untuk Claude Code

Skill di folder ini otomatis tersedia di setiap sesi Claude Code yang membuka repo ini. Panggil dengan `/nama-skill`, atau biarkan Claude memakainya sendiri saat tugasnya cocok. Skill dimuat saat sesi dimulai, jadi setelah menambah atau memperbarui skill, mulai sesi baru.

| Perintah | Kegunaan | Sumber |
|---|---|---|
| `/antislop` | Aturan inti anti-slop (40 aturan, Delivery Gate). Pakai untuk membuat atau mengaudit UI. | antislop 4.0.1 |
| `/antislop-ui` | Detail UI: warna, layout, komponen, dekorasi, dashboard, animasi. | antislop 4.0.1 |
| `/antislop-human` | Aksesibilitas: kontras, keyboard, fokus, label, `contrast-check.py`. | antislop 4.0.1 |
| `/antislop-layoutmobile` | Layout HP: breakpoint, overflow, area sentuh, navigasi mobile. | antislop 4.0.1 |
| `/antislop-copywriting` | Teks tampilan: em dash, buzzword, CTA generik. | antislop 4.0.1 |
| `/antislop-code` | Kode: komentar dan gaya kode khas AI. | antislop 4.0.1 |
| `/antislop-pixel` | Perbandingan piksel dengan desain acuan (butuh Python, lihat `requirements.txt`). | antislop 4.0.1 |
| `/concentric-radius` | Menghitung border radius elemen bertingkat (tombol di dalam kartu, dan sejenisnya). | dibuat untuk repo ini |

## Contoh

```
/antislop audit tampilan web, mode after
/antislop-human cek kontras halaman login
/concentric-radius tombol di dalam .card yang radius-nya 12px, border 1px, padding 4px
```

## Sumber dan lisensi

Skill `antislop*` disalin tanpa perubahan dari [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) (versi 4.0.1, lisensi MIT, salinan lisensinya ada di `LICENSE-antislop` dalam setiap folder). Untuk memperbarui, salin ulang folder `skills/` dari repo tersebut ke sini.

## Memakai di semua proyek (di komputer sendiri)

Supaya skill bisa dipanggil di proyek mana pun, salin foldernya ke folder skill pribadi Claude Code:

- macOS / Linux: `~/.claude/skills/`
- Windows: `%USERPROFILE%\.claude\skills\`

Contoh (macOS / Linux, dari folder repo ini): `cp -r .claude/skills/concentric-radius ~/.claude/skills/`
