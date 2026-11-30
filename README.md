# code-lyric-video v8.0.0

AI Agent Skill cross-platform (**Windows, macOS, Linux**) untuk **Antigravity, Claude Code, Codex, Cursor, dan Remotion** guna membuat video lirik coding vertikal **`1080×1920`** bergaya 3D Curved-OLED IDE (`60fps` Universal Social-HD anti-compression atau `120fps` Master + `60fps` TikTok HD, tanpa watermark) yang sinkron presisi dengan suara penyanyi.

![Galeri Preview 10 Style](./references/style-gallery-10.jpg)

---

## Fitur Utama

- **10 Signature Cinema Styles (`01`–`10`)** — masing-masing memadukan IDE chrome (`vscode-classic`, `zen-minimal`, `neovim-hud`, `terminal-tty`, `cursor-ai`, `apple-xcode`), OLED color palette, bottom drawer (`terminal`, `problems`, atau full-canvas `none`), surface FX (`crt-scanlines`, `film-grain`, `sakura-bokeh`), profil kamera 3D, serta code paradigm berbeda total agar setiap lagu punya identitas visual sendiri.
- **Auto-Style Detection (Tetap Konfirmasi)** — `scripts/recommend_style.mjs` otomatis menganalisis artis, judul, nuansa genre, dan potongan lirik untuk merekomendasikan 1 style paling cocok beserta 3 opsi kontras sebelum proses render dimulai.
- **100% Cross-Platform Node.js (`.mjs`) & Zero-Wait Scaffold**:
  - Seluruh CLI (`init_project.mjs`, `find_local_song.mjs`, `fetch_yt_audio.mjs`, `fetch_lrc.mjs`, `parse_lrc.mjs`, `recommend_style.mjs`, `render_video.mjs`) ditulis dalam Node.js ESM murni tanpa ketergantungan PowerShell — jalan mulus di **Windows, macOS, dan Linux**.
  - **Zero-Wait Runtime Cache**: otomatis mendeteksi & menautkan cache `node_modules` + Chrome Headless Shell yang sudah ada sehingga proyek lagu berikutnya siap dalam `< 2 detik` tanpa download ulang 131 MB.
  - **One-Command Render CLI**: cukup `npm run render:tiktok`, `npm run render:120fps`, `npm run render:flat`, atau `npm run render:silent` (otomatis Remotion → FFmpeg Curved OLED → anti-compression Social-HD → `ffprobe` verify).
- **Cinema Optics, Auto-Clamp & Viral Editor Effects**:
  - **Curved OLED Monitor** dengan optik lensa melengkung (`lenscorrection` + margin wide-shot aman)
  - **`f/1.4` Shallow Depth-of-Field Blur** per baris (baris aktif & popup tetap tajam 100%, otomatis fokus penuh saat wide zoom-out)
  - **Auto-Clamped Popups & Hover Tooltips** — popup IntelliSense dan kartu diagnostic otomatis dikalkulasi terhadap viewport kamera aktif agar tidak pernah terpotong di angle mana pun
  - **Typo + Backspace Hook (`typo`)** — animasi mengetik kata yang salah/emosional → jeda ragu → backspace cepat dengan smooth caret mundur → mengetik lirik aslinya
  - **Auto-Closing Brackets (`autoCloseBrackets`)** — pasangan penutup `()`, `""`, `{}` otomatis muncul transparan di kanan kursor seperti VS Code asli
  - **Mechanical Keyboard SFX (`typingSfxVolume`)** — 4 sampel audio PBT keyboard thock, Enter, dan Backspace 48kHz bawaan yang sinkron persis ke setiap keystroke (opsional, bisa diatur volumenya atau dimatikan)
  - **`C³` Critically-Damped 600Hz Physics Gimbal** (5 camera style: `cinematic-tilt`, `dynamic-dutch`, `floating-orbit`, `macro-front`, `reverse-tilt`), **VS Code Smooth Caret**, **Pure Keyboard `Enter`/`Tab` Autocomplete**, **OLED Wet-Glass Reflections**, wavy red/amber squiggles, Error Lens badges, highlight boxes, Code Minimap, dan live FFT Status Bar equalizer
- **3-Tier Audio & Synced Lyrics Intake**:
  1. Pemindai library musik lokal lossless (`find_local_song.mjs`)
  2. Ekstraktor metadata & audio YouTube URL resmi via `yt-dlp` (`fetch_yt_audio.mjs`) + pencarian lirik `.lrc` sinkron gratis via [LRCLIB](https://lrclib.net) (`fetch_lrc.mjs`)
  3. Mode silent LRC-synced render agar bisa langsung ditempel sound resmi di TikTok/Reels

---

## Daftar 10 Signature Styles

| # | Style ID | Nama Style | Cocok Untuk Mood / Genre | UI Chrome + Panel + FX | Code Paradigm |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **01** | `midnight-velvet` | **Midnight Velvet** | Galau tengah malam, indie pop (`multo.rs` vibe) | macOS VS Code + `TERMINAL` + Git Gutter | Rust `pub async fn<'forever>` |
| **02** | `noir-zen` | **Noir Zen** | A24 rain-noir, patah hati sunyi & dingin | Zen glass pill + `PROBLEMS` + Minimap + grain | TypeScript `const`, `throw Error`, `process.exit(404)`, `export default null` |
| **03** | `cyber-tokyo` | **Cyber Tokyo** | Synthwave, R&B malam, neon Shinjuku | AI `✦ COMPOSER` HUD + `TERMINAL` + Minimap | TypeScript React (`useEffect`, `useState`, `return null`) |
| **04** | `crimson-crash` | **Crimson Crash** | Rock, emo, heartbreak agresif | macOS VS Code + `PROBLEMS` + heavy flare | Rust `enum` + `match` + `panic!` + `drop()` |
| **05** | `crt-hacker` | **CRT Hacker** | Phonk, dark electronic, retro Matrix 1999 | Raw Linux `TTY1` + `TERMINAL` + **CRT scanlines** | Python/Kernel (`while True`, `os.kill`, `raise SystemExit`) |
| **06** | `arctic-frost` | **Arctic Frost** | Acoustic, ballad piano sedih, minimalis | Zen glass pill + **full-canvas** + Minimap | Python `@dataclass` / `class` |
| **07** | `amber-vinyl` | **Amber Vinyl** | Nostalgia, lo-fi, jazz, 90s indie hangat | Apple Xcode bar (`▶`) + **full-canvas** + 35mm grain | Go concurrency (`context`, `defer`, `select`) |
| **08** | `neovim-ghost` | **Neovim Ghost** | Indie alt, brooding purist dark dev | Neovim `INSERT` HUD + `TERMINAL` + TokyoNight | Rust `impl Drop for Us` |
| **09** | `emerald-rain` | **Emerald Rain** | Hujan malam, shoegaze, indie Indonesia | Apple Xcode bar + `PROBLEMS` + heavy wet glass | TypeScript EventEmitter (`rain.on`, `Promise.reject`) |
| **10** | `sakura-dream` | **Sakura Dream** | J-Pop, anime OST, city-pop, bittersweet | AI `✦ COMPOSER` HUD + **full-canvas** + pastel bokeh | TypeScript Promise chain (`.then` / `.catch`) |

Lihat [references/style-catalog.md](./references/style-catalog.md) untuk blueprint kode dan spesifikasi visual lengkap setiap style.

---

## Cara Install ke Coding Agent

### Opsi 1: 1 Perintah Universal via Skills CLI (Recommended)
Otomatis mendeteksi dan memasang skill ke **Antigravity, Claude Code, Codex, Cursor, Windsurf, Gemini CLI**, dan coding agent lain yang kompatibel:

```bash
npx skills add zmy16/code-lyric-video
```

### Opsi 2: Install Manual per Coding Agent

#### 1. Google Antigravity
- **Global (aktif di semua workspace)**:
  ```powershell
  # Windows (PowerShell)
  git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.gemini\config\skills\code-lyric-video"
  ```
  ```bash
  # macOS / Linux
  git clone https://github.com/zmy16/code-lyric-video.git ~/.gemini/config/skills/code-lyric-video
  ```
- **Per-Project**: clone ke `.agents/skills/code-lyric-video` di root repository proyekmu.

#### 2. Claude Code
- **Global**:
  ```powershell
  # Windows (PowerShell)
  git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.claude\skills\code-lyric-video"
  ```
  ```bash
  # macOS / Linux
  git clone https://github.com/zmy16/code-lyric-video.git ~/.claude/skills/code-lyric-video
  ```
- **Per-Project**: clone ke `.claude/skills/code-lyric-video` di root proyek.

#### 3. OpenAI Codex CLI / Universal Agent Skills (`.agents`)
```powershell
# Windows (PowerShell)
git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.agents\skills\code-lyric-video"
```
```bash
# macOS / Linux
git clone https://github.com/zmy16/code-lyric-video.git ~/.agents/skills/code-lyric-video
```

#### 4. Cursor / Gemini CLI / Agent Lainnya
- **Cursor**: clone ke `~/.cursor/skills/code-lyric-video` (atau `.cursor/skills/code-lyric-video` di proyek).
- **Gemini CLI**: clone ke `~/.gemini/skills/code-lyric-video`.
- Setelah selesai, restart sesi chat agent agar `SKILL.md` langsung terbaca otomatis.

### Opsi 3: Download Paket `.skill`
Unduh file `code-lyric-video.skill` dari halaman [GitHub Releases](https://github.com/zmy16/code-lyric-video/releases/latest), lalu import lewat menu Skills Manager (jika tersedia) atau ekstrak isi foldernya ke salah satu path `skills/` di atas.

---

## Prasyarat (Prerequisites)

- **Node.js 20+** (untuk Remotion dan seluruh CLI `.mjs` cross-platform)
- **FFmpeg** (`winget install Gyan.FFmpeg` di Windows / `brew install ffmpeg` di macOS / `sudo apt install ffmpeg` di Linux)
- **yt-dlp** *(opsional — hanya diperlukan jika ingin mengekstrak audio langsung dari YouTube URL; pastikan selalu terbaru lewat `pip install -U yt-dlp`)*

---

## Cara Penggunaan

Setelah terpasang, cukup kirim judul lagu, potongan lirik, atau link YouTube ke AI agent kamu:

> *"Buat video lirik coding untuk Radiohead - Creep bagian outro chorus"*

Agent akan otomatis menjalankan alur berikut:
1. Memeriksa library musik lokal & metadata YouTube URL,
2. Mendeteksi style paling cocok (`01`–`10`) dan meminta konfirmasi pilihanmu,
3. Menarik timestamp lirik `.lrc` presisi (lokal atau otomatis via LRCLIB),
4. Melakukan Zero-Wait scaffold proyek & menulis kode orisinal sesuai code paradigm style pilihanmu (termasuk Typo+Backspace, Auto-Closing Brackets, dan Mechanical SFX jika cocok),
5. Memverifikasi keyframe stills sebelum merender video Curved-OLED Social-HD (`60fps` / `120fps`) lewat 1 perintah `npm run render:tiktok`.

---

## Lisensi

MIT © 2026 [zmy16](https://github.com/zmy16)
