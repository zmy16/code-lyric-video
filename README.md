<h1 align="center">code-lyric-video</h1>

<p align="center">
  Skill AI Agent untuk membuat video lirik coding 3D vertikal (TikTok, Reels, Shorts) secara otomatis — cukup kirim judul lagu, lirik, atau link YouTube.
</p>

<p align="center">
  <a href="https://github.com/zmy16/code-lyric-video/releases/latest">
    <img alt="Latest Release" src="https://img.shields.io/github/v/release/zmy16/code-lyric-video?color=blue&label=release">
  </a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-black">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
</p>

![Preview 10 Style Video Lirik Coding](./references/style-gallery-10.jpg)

---

## Apa yang Bisa Dilakukan?

- **Tinggal minta lewat chat** — kirim judul lagu, potongan lirik, file musik di laptop, atau link YouTube, lalu AI agent mengerjakan semuanya sampai jadi video `.mp4`.
- **10 pilihan gaya visual siap pakai** — otomatis menyesuaikan mood lagu (galau, neon malam, retro hacker, estetik minimalis, anime, dll.) dan tetap bisa kamu pilih sendiri.
- **Efek mengetik seperti editor asli** — teks muncul sinkron dengan suara penyanyi lengkap dengan autocomplete, AI ghost text, efek typo lalu dihapus, coret perubahan lirik, pindah tab saat chorus, dan suara ketikan keyboard (opsional).
- **Siap upload TikTok, Reels & Shorts** — format vertikal HD tanpa watermark, perpindahan kamera halus per baris, dan ringan diputar di semua jenis HP.
- **Praktis tanpa ribet** — jalan di Windows, macOS, dan Linux; tidak perlu install Remotion secara manual.

---

## Yang Perlu Disiapkan

Sebelum memakai skill ini, cukup pastikan dua aplikasi ini sudah ada di komputer kamu:

1. **[Node.js 20+](https://nodejs.org/)**
2. **FFmpeg**
   - Windows: `winget install Gyan.FFmpeg`
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`

> **Remotion tidak perlu di-install manual.** Saat pertama kali membuat video, AI agent akan memasangnya otomatis sekali saja, lalu dipakai ulang dengan cepat untuk video-video berikutnya.
>
> *(Opsional: pasang [yt-dlp](https://github.com/yt-dlp/yt-dlp) jika ingin mengunduh audio langsung dari link YouTube.)*

---

## Cara Pasang

### Cara Tercepat (Disarankan)

Jalankan 1 perintah ini di terminal — otomatis memasang ke **Antigravity, Claude Code, Codex, Cursor, Windsurf, Gemini CLI**, dan AI agent lain yang kompatibel:

```bash
npx skills add zmy16/code-lyric-video
```

Setelah selesai, mulai chat baru di AI agent kamu agar skill langsung aktif.

<details>
<summary><b>Cara pasang manual atau lewat file <code>.skill</code></b></summary>

#### 1. Download file `.skill`
Unduh `code-lyric-video.skill` di halaman [Releases terbaru](https://github.com/zmy16/code-lyric-video/releases/latest), lalu import lewat menu Skills Manager di AI agent kamu (atau ekstrak ke folder skills di bawah).

#### 2. Clone manual lewat Git

- **Antigravity**
  - Windows: `git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.gemini\config\skills\code-lyric-video"`
  - macOS / Linux: `git clone https://github.com/zmy16/code-lyric-video.git ~/.gemini/config/skills/code-lyric-video`
- **Claude Code**
  - Windows: `git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.claude\skills\code-lyric-video"`
  - macOS / Linux: `git clone https://github.com/zmy16/code-lyric-video.git ~/.claude/skills/code-lyric-video`
- **Codex / Universal (`.agents`)**
  - Windows: `git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.agents\skills\code-lyric-video"`
  - macOS / Linux: `git clone https://github.com/zmy16/code-lyric-video.git ~/.agents/skills/code-lyric-video`
- **Cursor**: clone ke `~/.cursor/skills/code-lyric-video`
- **Gemini CLI**: clone ke `~/.gemini/skills/code-lyric-video`

</details>

---

## Cara Pakai

Cukup tulis permintaan santai ke AI agent kamu, misalnya:

> *"Buatkan video lirik coding untuk The 1975 - About You bagian chorus"*

> *"Bikin video lirik coding dari lagu di folder Download saya, pakai style Cyber Tokyo"*

> *"Buatkan video lirik coding untuk Radiohead - Creep, tanpa suara biar saya pakai sound asli TikTok"*

AI agent akan memandu secara otomatis:
1. Mencari audio & lirik yang sinkron,
2. Merekomendasikan style yang paling cocok untuk kamu konfirmasi,
3. Menampilkan preview tampilan sebelum render,
4. Merender video HD vertikal (plus cover thumbnail jika diminta) ke folder tujuan.

> **Tips upload TikTok:** Aktifkan **"Izinkan unggahan berkualitas tinggi"** di menu *Opsi lainnya* sebelum posting agar hasil video tetap tajam.

---

## Pilihan 10 Style

| # | Nama Style | Cocok Untuk Lagu / Nuansa |
| :-: | :--- | :--- |
| **01** | **Midnight Velvet** | Galau tengah malam, indie pop klasik |
| **02** | **Noir Zen** | Patah hati sunyi, minimalis monokrom ala film A24 |
| **03** | **Cyber Tokyo** | Synthwave, R&B malam, nuansa neon kota |
| **04** | **Crimson Crash** | Rock, emo, patah hati intens & dramatis |
| **05** | **CRT Hacker** | Phonk, remix gelap, elektronik, retro Matrix |
| **06** | **Arctic Frost** | Akustik, ballad piano sedih, bersih & tenang |
| **07** | **Amber Vinyl** | Nostalgia hangat, lo-fi, jazz, indie 90-an |
| **08** | **Neovim Ghost** | Indie alternatif gelap, clean & tajam |
| **09** | **Emerald Rain** | Hujan malam, shoegaze, indie Indonesia |
| **10** | **Sakura Dream** | J-Pop, OST anime, city-pop, manis-pahit |

<details>
<summary><b>Untuk developer (detail teknis & katalog lengkap)</b></summary>

- Blueprint bahasa pemrograman & spesifikasi visual tiap style: [references/style-catalog.md](./references/style-catalog.md)
- Panduan teknis sinkronisasi, kamera, & encoding: [references/design-and-sync-guide.md](./references/design-and-sync-guide.md)
- Instruksi alur kerja agent: [SKILL.md](./SKILL.md)

</details>

---

## Lisensi

MIT © 2026 [zmy16](https://github.com/zmy16)
