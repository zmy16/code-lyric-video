# code-lyric-video v7.1.0

AI Agent Skill untuk **Antigravity, Claude Code, Codex, dan Remotion** guna membuat video lirik coding vertikal **`1080×1920`** bergaya 3D Curved-OLED IDE (`60fps` Universal Social-HD anti-compression atau `120fps` Master + `60fps` TikTok HD, tanpa watermark) yang sinkron presisi dengan suara penyanyi.

![Galeri Preview 10 Style](./references/style-gallery-10.jpg)

---

## Fitur Utama

- **10 Signature Cinema Styles (`01`–`10`)** — masing-masing memadukan IDE chrome (`vscode-classic`, `zen-minimal`, `neovim-hud`, `terminal-tty`, `cursor-ai`, `apple-xcode`), OLED color palette, bottom drawer (`terminal`, `problems`, atau full-canvas `none`), surface FX (`crt-scanlines`, `film-grain`, `sakura-bokeh`), profil kamera 3D, serta code paradigm yang berbeda total agar setiap lagu punya identitas visual sendiri.
- **Auto-Style Detection (Tetap Konfirmasi)** — `scripts/recommend_style.mjs` otomatis menganalisis artis, judul, nuansa genre, dan potongan lirik untuk merekomendasikan 1 style paling cocok beserta 3 opsi kontras sebelum proses render dimulai.
- **Cinema Optics & Authentic Typing Physics**:
  - **Curved OLED Monitor** dengan distorsi lensa optik (`lenscorrection` + margin wide-shot aman)
  - **`f/1.4` Shallow Depth-of-Field Blur** per baris (baris aktif & popup tetap tajam 100%, lalu otomatis fokus penuh saat wide zoom-out)
  - **`C³` Critically-Damped 600Hz Physics Gimbal** dengan 5 camera style (`cinematic-tilt`, `dynamic-dutch`, `floating-orbit`, `macro-front`, `reverse-tilt`)
  - **Human Keystroke Cadence + VS Code Smooth Caret** (`omega = 56 rad/s`, mengetik alami huruf per huruf, bukan efek wipe)
  - **Pure Keyboard `Enter`/`Tab` IntelliSense Autocomplete** (highlight prefix cyan, opsional pindah baris Arrow Up/Down, melengkapi kata instan tanpa kursor mouse)
  - **OLED Wet-Glass Reflections**, GPU-safe wavy red/amber squiggles, Error Lens badges, hover diagnostic tooltips, word highlight boxes, right-edge Code Minimap, dan live FFT Status Bar equalizer
- **3-Tier Audio & Synced Lyrics Intake**:
  1. Pemindai library musik lokal lossless (`find_local_song.ps1`)
  2. Ekstraktor metadata & audio YouTube URL resmi via `yt-dlp` (`fetch_yt_audio.ps1`) + pencarian lirik `.lrc` sinkron gratis via [LRCLIB](https://lrclib.net) (`fetch_lrc.mjs`)
  3. Mode silent LRC-synced render agar bisa langsung ditempel sound resmi di TikTok/Reels (lebih aman dari copyright mute & optimal untuk FYP)
- **Zero-Watermark Anti-Compression Social-HD Output** — 2× Native Retina DOM (`R=2`, lossless PNG pipeline) di-encode ke H.264 High@4.2 (`bf=2`, `refs=3`, `bt709`, `320kbps 48kHz AAC`, `+faststart`) agar tetap tajam dan tidak pecah saat di-upload ke TikTok, Reels, maupun Shorts.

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

## Cara Install

### Opsi 1: Install lewat Skills CLI (Recommended)
```bash
npx skills add zmy16/code-lyric-video
```

### Opsi 2: Install Manual (Antigravity / Claude Code / Codex)
Clone langsung ke folder global skills di perangkatmu:

```bash
# Antigravity (Windows PowerShell)
git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.gemini\config\skills\code-lyric-video"

# Universal Agent Skills (macOS / Linux)
git clone https://github.com/zmy16/code-lyric-video.git ~/.agents/skills/code-lyric-video
```

### Opsi 3: Download Paket `.skill`
Unduh file `code-lyric-video.skill` langsung dari halaman [GitHub Releases](https://github.com/zmy16/code-lyric-video/releases/latest).

---

## Prasyarat (Prerequisites)

- **Node.js 20+** (untuk Remotion dan helper script `.mjs`)
- **FFmpeg** (`winget install Gyan.FFmpeg` di Windows / `brew install ffmpeg` di macOS)
- **yt-dlp** *(opsional — hanya diperlukan jika ingin mengekstrak audio langsung dari YouTube URL; pastikan selalu terbaru lewat `pip install -U yt-dlp`)*

---

## Cara Penggunaan

Setelah terpasang, cukup kirim judul lagu, potongan lirik, atau link YouTube ke AI agent kamu:

> *"Buat video lirik coding untuk Radiohead - Creep bagian outro chorus"*

Agent akan otomatis menjalankan alur berikut:
1. Memeriksa library musik lokal & metadata YouTube URL,
2. Mendeteksi style paling cocok (`01`–`10`) dan meminta konfirmasi pilihanmu,
3. Menarik timestamp lirik `.lrc` presisi (lokal atau otomatis via LRCLIB),
4. Melakukan scaffold proyek & menulis kode orisinal sesuai code paradigm style pilihanmu,
5. Memverifikasi keyframe stills sebelum merender video Curved-OLED Social-HD bersih tanpa watermark.

---

## Struktur Repository

```text
code-lyric-video/
├── SKILL.md                          # Workflow utama skill & menu 10 style
├── README.md
├── LICENSE                           # MIT
├── references/
│   ├── style-catalog.md              # Katalog 10 style + code paradigm blueprints
│   ├── design-and-sync-guide.md      # Gimbal physics, caret cadence & FFmpeg HD specs
│   └── style-gallery-10.jpg          # Galeri preview 5×2 hasil render live
├── scripts/
│   ├── recommend_style.mjs           # Auto-style mood detector
│   ├── find_local_song.ps1           # Scanner audio lossless & file .lrc lokal
│   ├── fetch_yt_audio.ps1            # Ekstraktor metadata & MP3 resmi via yt-dlp
│   ├── fetch_lrc.mjs                 # Pengambil synced lyrics gratis via LRCLIB
│   ├── parse_lrc.mjs                 # Kalkulator relative lyric timestamps
│   └── init_project.ps1              # Project scaffolder dengan opsi -StylePreset
└── resources/
    └── template/                     # Template lengkap Remotion 4.0 v7.1.0
```

## Lisensi

MIT © 2026 [zmy16](https://github.com/zmy16)
