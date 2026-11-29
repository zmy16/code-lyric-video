# code-lyric-video (V7.1 — 10-Style Cinema Pack)

An AI Agent Skill for **Antigravity, Claude Code, Codex, and Remotion** that generates viral-grade vertical **`1080×1920`** 3D curved-OLED IDE code-typing lyric videos (`60fps` Universal Social-HD anti-compression or `120fps` Master + `60fps` TikTok HD, zero watermark) synced precisely to music.

![10-Style Preview Gallery](./references/style-gallery-10.jpg)

---

## Highlights

- **10 Distinct Signature Cinema Styles (`01`–`10`)** — each pairs its own IDE chrome (`vscode-classic`, `zen-minimal`, `neovim-hud`, `terminal-tty`, `cursor-ai`, `apple-xcode`), OLED color palette, bottom drawer (`terminal`, `problems`, or full-canvas `none`), surface FX (`crt-scanlines`, `film-grain`, `sakura-bokeh`), 3D camera profile, and dedicated code paradigm so no two songs ever look the same.
- **Auto-Style Detection (With Confirmation)** — `scripts/recommend_style.mjs` reads artist, title, genre cues, and lyrics to recommend the best-matching style + 3 contrasting alternatives before building.
- **Cinema Optics & Authentic Typing Physics**:
  - **Curved OLED Monitor** optical lens geometry (`lenscorrection` + safe wide-shot margins)
  - **`f/1.4` Shallow Depth-of-Field Blur** per line (active line & popups stay 100% sharp; stops down smoothly on wide zoom-out)
  - **`C³` Critically-Damped 600Hz Physics Gimbal** across 5 camera styles (`cinematic-tilt`, `dynamic-dutch`, `floating-orbit`, `macro-front`, `reverse-tilt`)
  - **Human Keystroke Cadence + VS Code Smooth Caret** (`omega = 56 rad/s`, zero scanning wipe)
  - **Pure Keyboard `Enter`/`Tab` IntelliSense Autocomplete** (prefix cyan highlight, optional Arrow Up/Down switch, instant completion, zero mouse cursor)
  - **OLED Wet-Glass Reflections**, GPU-safe wavy red/amber squiggles, Error Lens badges, hover diagnostic tooltips, word highlight boxes, right-edge Code Minimap, and live FFT Status Bar equalizer
- **3-Tier Audio & Synced Lyrics Intake**:
  1. Local lossless music library scanner (`find_local_song.ps1`)
  2. Official YouTube URL metadata & `yt-dlp` audio extraction (`fetch_yt_audio.ps1`) + free automatic synced `.lrc` lookup via [LRCLIB](https://lrclib.net) (`fetch_lrc.mjs`)
  3. Clean silent LRC-synced render mode for native TikTok/Reels sound (ideal for FYP reach)
- **Zero-Watermark Anti-Compression Social-HD Output** — 2× Native Retina DOM (`R=2`, lossless PNG pipeline) encoded to mobile-safe H.264 High@4.2 (`bf=2`, `refs=3`, `bt709`, `320kbps 48kHz AAC`, `+faststart`).

---

## The 10 Signature Styles

| # | Style ID | Name | Mood / Genre Fit | UI Chrome + Panel + FX | Code Paradigm |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **01** | `midnight-velvet` | **Midnight Velvet** | Late-night indie pop (`multo.rs` vibe) | macOS VS Code + `TERMINAL` + Git Gutter | Rust `pub async fn<'forever>` |
| **02** | `noir-zen` | **Noir Zen** | A24 rain-noir, cold heartbreak | Zen glass pill + `PROBLEMS` + Minimap + grain | TypeScript `const`, `throw Error`, `process.exit(404)`, `export default null` |
| **03** | `cyber-tokyo` | **Cyber Tokyo** | Synthwave, late-night R&B, neon Shinjuku | AI `✦ COMPOSER` HUD + `TERMINAL` + Minimap | TypeScript React (`useEffect`, `useState`, `return null`) |
| **04** | `crimson-crash` | **Crimson Crash** | Rock, emo, aggressive heartbreak | macOS VS Code + `PROBLEMS` + heavy flare | Rust `enum` + `match` + `panic!` + `drop()` |
| **05** | `crt-hacker` | **CRT Hacker** | Phonk, dark electronic, Matrix 1999 | Raw Linux `TTY1` + `TERMINAL` + **CRT scanlines** | Python/Kernel (`while True`, `os.kill`, `raise SystemExit`) |
| **06** | `arctic-frost` | **Arctic Frost** | Acoustic, tearful piano ballad | Zen glass pill + **full-canvas** + Minimap | Python `@dataclass` / `class` |
| **07** | `amber-vinyl` | **Amber Vinyl** | Nostalgia, lo-fi, jazz, warm 90s indie | Apple Xcode bar (`▶`) + **full-canvas** + 35mm grain | Go concurrency (`context`, `defer`, `select`) |
| **08** | `neovim-ghost` | **Neovim Ghost** | Indie alt, brooding purist dark dev | Neovim `INSERT` HUD + `TERMINAL` + TokyoNight | Rust `impl Drop for Us` |
| **09** | `emerald-rain` | **Emerald Rain** | Rainy midnight, shoegaze, Indo indie | Apple Xcode bar + `PROBLEMS` + heavy wet glass | TypeScript EventEmitter (`rain.on`, `Promise.reject`) |
| **10** | `sakura-dream` | **Sakura Dream** | J-Pop, anime OST, city-pop, bittersweet | AI `✦ COMPOSER` HUD + **full-canvas** + pastel bokeh | TypeScript Promise chain (`.then` / `.catch`) |

See [references/style-catalog.md](./references/style-catalog.md) for complete blueprints and visual specs.

---

## Installation

### Option 1: Install via Skills CLI (Recommended)
```bash
npx skills add zmy16/code-lyric-video
```

### Option 2: Manual Install (Antigravity / Claude Code / Codex)
Clone directly into your agent's global skills folder:

```bash
# Antigravity (Windows PowerShell)
git clone https://github.com/zmy16/code-lyric-video.git "$env:USERPROFILE\.gemini\config\skills\code-lyric-video"

# Universal Agent Skills (macOS / Linux)
git clone https://github.com/zmy16/code-lyric-video.git ~/.agents/skills/code-lyric-video
```

### Option 3: Download `.skill` Bundle
Download `code-lyric-video.skill` directly from the [Latest GitHub Release](https://github.com/zmy16/code-lyric-video/releases/latest).

---

## Prerequisites

- **Node.js 20+** (for Remotion & helper `.mjs` scripts)
- **FFmpeg** (`winget install Gyan.FFmpeg` on Windows / `brew install ffmpeg` on macOS)
- **yt-dlp** *(optional — only needed for extracting audio directly from YouTube URLs; keep updated via `pip install -U yt-dlp`)*

---

## Usage

Once installed, simply prompt your AI agent with a song title, lyrics snippet, or YouTube link:

> *"Buat video lirik coding untuk Radiohead - Creep bagian outro chorus"*

The agent will automatically:
1. Check your local library & YouTube metadata,
2. Auto-detect the best matching style (`01`–`10`) and ask you to confirm,
3. Sync exact `.lrc` timestamps (local or via LRCLIB),
4. Scaffold & author original code matching your chosen style,
5. Verify keyframe stills before rendering your clean curved-OLED TikTok HD video.

---

## Repository Layout

```text
code-lyric-video/
├── SKILL.md                          # Core skill workflow & 10-style picker
├── README.md
├── LICENSE                           # MIT
├── references/
│   ├── style-catalog.md              # 10 styles + distinct code paradigm blueprints
│   ├── design-and-sync-guide.md      # Gimbal physics, caret cadence & FFmpeg HD specs
│   └── style-gallery-10.jpg          # Live-rendered 5×2 preview contact sheet
├── scripts/
│   ├── recommend_style.mjs           # Auto-style mood detector
│   ├── find_local_song.ps1           # Local lossless audio & LRC finder
│   ├── fetch_yt_audio.ps1            # Official yt-dlp metadata & MP3 extractor
│   ├── fetch_lrc.mjs                 # Free LRCLIB synced-lyrics fetcher
│   ├── parse_lrc.mjs                 # Relative lyric timing calculator
│   └── init_project.ps1              # Project scaffolder with -StylePreset
└── resources/
    └── template/                     # Full Remotion 4.0 V7.1 10-Style Cinema template
```

## License

MIT © 2026 [zmy16](https://github.com/zmy16)
