---
name: code-lyric-video
description: >-
  Creates cinematic 3D curved-OLED IDE code-typing lyric videos (1080x1920, 120fps
  master + 60fps TikTok/Reels/Shorts HD anti-compression, no watermark) with
  Remotion, featuring 10 selectable signature styles (Midnight Velvet, Noir Zen,
  Cyber Tokyo, Crimson Crash, CRT Hacker, Arctic Frost, Amber Vinyl, Neovim Ghost,
  Emerald Rain, Sakura Dream). Each style pairs a distinct IDE chrome, OLED
  palette, camera choreography on a C3 600Hz physics gimbal, bottom drawer,
  surface FX, and original code paradigm — plus curved monitor optics, f/1.4
  shallow DOF blur, human-cadence typing with VS Code smooth caret, keyboard
  Enter/Tab IntelliSense autocomplete, red/amber squiggles, Error Lens badges,
  hover tooltips, highlight boxes, and live FFT audio reactivity. Use whenever
  the user asks to create a coding lyric video, code-typing lyric reel/TikTok,
  Remotion lyric IDE animation, or video lirik coding / typography VS Code 3D
  for any song.
---

# Code Lyric Video — 10-Style Cinema Pack (V7.1)

Creates viral-grade vertical (`1080x1920`, `60fps` Universal Social-HD or `120fps` Master + `60fps` TikTok HD, zero watermark) 3D curved-monitor code-typing lyric videos in Remotion. Ships with **10 distinct, turnkey visual & coding styles**, **automatic mood-to-style detection (always confirmed with the user)**, and **3-tier audio + synced LRC intake** (local lossless library, official `yt-dlp` YouTube link extraction, and free LRCLIB synced lyrics).

## Quick Reference: The 10 Selectable Styles

Read [references/style-catalog.md](./references/style-catalog.md) for full visual specs and unique syntax blueprints before writing `src/song.ts`.

| # | `stylePreset` ID | Style Name | Mood / Genre Fit | UI Chrome + Panel + FX | Code Paradigm |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **01** | `midnight-velvet` | **Midnight Velvet** | Galau tengah malam, indie pop (`multo.rs` vibe) | macOS VS Code + `TERMINAL` + Git Gutter | Rust async lifecycle (`pub async fn`) |
| **02** | `noir-zen` | **Noir Zen** | Sunyi, patah hati dingin, A24 monochrome | Zen glass pill + `PROBLEMS` + Minimap + grain | TypeScript declarative (`const`, `throw Error`, `process.exit`, `export default null`) |
| **03** | `cyber-tokyo` | **Cyber Tokyo** | Synthwave, R&B malam, neon Shinjuku | AI Composer HUD + `TERMINAL` + Minimap | TypeScript React hooks (`useEffect`, `setState`, `return null`) |
| **04** | `crimson-crash` | **Crimson Crash** | Rock, emo, heartbreak agresif, klimaks keras | macOS VS Code + `PROBLEMS` + heavy flare | Rust pattern matching (`enum`, `match`, `panic!`, `drop`) |
| **05** | `crt-hacker` | **CRT Hacker** | Phonk, dark electronic, retro 1999 Matrix | Raw Linux TTY + `TERMINAL` + CRT scanlines | Python/Shell kernel script (`while True`, `os.kill`, `raise SystemExit`) |
| **06** | `arctic-frost` | **Arctic Frost** | Acoustic, ballad sedih, minimalis bersih | Zen glass pill + full-canvas (no drawer) + Minimap | Python `@dataclass` / `class` poetry |
| **07** | `amber-vinyl` | **Amber Vinyl** | Nostalgia, lo-fi, jazz, 90s indie hangat | Apple Xcode glass bar + full-canvas + 35mm grain | Go concurrency (`context`, `defer`, `select`) |
| **08** | `neovim-ghost` | **Neovim Ghost** | Indie alt, brooding purist dark developer | Neovim `INSERT` HUD + `TERMINAL` + TokyoNight | Rust trait / `impl Drop` |
| **09** | `emerald-rain` | **Emerald Rain** | Hujan malam, shoegaze, Indonesian indie | Apple Xcode bar + `PROBLEMS` + heavy wet glass | TypeScript EventEmitter / Promise chain |
| **10** | `sakura-dream` | **Sakura Dream** | J-Pop, anime OST, city-pop, bittersweet | AI Composer HUD + full-canvas + pastel bokeh orbs | TypeScript functional Promise (`.then` / `.catch`) |

---

## Workflow

### Step 1: Smart Intake, Auto-Style Detection & Mandatory Confirmation
NEVER scaffold or render blindly before confirming with the user! Run fast read-only discovery FIRST so your confirmation menu is smart and concrete:
1. If the user pasted a **YouTube link** (`youtube.com` / `youtu.be`), read its title & duration first:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "<skill-dir>/scripts/fetch_yt_audio.ps1" -Url "<yt-url>" -MetadataOnly
   ```
2. Scan the user's **local music library** (`<skill-dir>/scripts/find_local_song.ps1`) to see if lossless `.flac`/`.mp3` + `.lrc` already exists locally.
3. Run **Auto-Style Detection** (`recommend_style.mjs`, passing `--avoid "<last-style-id>"` if making multiple videos in one session so styles stay fresh):
   ```powershell
   node "<skill-dir>/scripts/recommend_style.mjs" --query "<artist - title>" --lyrics "<lyric snippet>"
   ```
4. Present a crisp `ask_question` confirmation (skipping anything already answered) that includes:
   - **Auto-Detected Style (Confirm!)**: Put the top auto-detected style first as `(Recommended) <num> · <Name> — <1-line reason>`, followed by the 3 contrasting alternatives returned by `recommend_style.mjs`, plus `"Choose another style (01–10)"` — **always wait for confirmation!**
   - **Song section & audio source**: Confirm the 20–45s section (chorus, bridge, outro) and audio mode (local lossless found / download from YouTube link via `yt-dlp` / silent LRC-synced render for native TikTok sound).
   - **Optics & Output**: Curved OLED Monitor (default) vs Flat 3D; **1 file TikTok/Reels/Shorts HD 60fps** (recommended, no watermark) vs **120fps Master + 60fps TikTok HD (2 files)**; save destination default `~/Downloads/Video` (NEVER save duplicate copies unless requested; keep `songCredit: ''` unless requested).

### Step 2: 3-Tier Audio & Exact LRC Sync Pipeline
1. **Tier 1 — Local Lossless Library (Preferred when available)**:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "<skill-dir>/scripts/find_local_song.ps1" -Query "<song keyword>"
   ```
   Convert local `.flac`/`.wav`/`.m4a` to `public/song.mp3` (`320kbps` via `ffmpeg`).
2. **Tier 2 — YouTube URL Download (`fetch_yt_audio.ps1`, official `yt-dlp` + `ffmpeg`)**:
   When no local audio exists and the user gave a YouTube link:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "<skill-dir>/scripts/fetch_yt_audio.ps1" -Url "<yt-url>" -OutMp3 "<project>/public/song.mp3"
   ```
   *(Uses official `yt-dlp --no-playlist --js-runtimes node`. If `yt-dlp` hits HTTP 403 or needs updating, report cleanly — suggest `pip install -U yt-dlp`, a local `.mp3`/`.flac`, or Tier 3 silent render. NEVER try to bypass CAPTCHAs or bot gates!)*
3. **Synced `.lrc` Lyrics (Local `.lrc` → Auto LRCLIB API fallback)**:
   If no local `.lrc` exists, fetch millisecond-synced lyrics from the free public LRCLIB API:
   ```powershell
   node "<skill-dir>/scripts/fetch_lrc.mjs" --query "<artist title>" --out "<scratch>/song.lrc" --duration <sec>
   ```
   Then parse exact relative timestamps (`t = 0` at `audioStartSec`, rounded to a multiple of `0.05` for Zod):
   ```powershell
   node "<skill-dir>/scripts/parse_lrc.mjs" "<path-to.lrc>" --from "<MM:SS>" --to "<MM:SS>" --lead 1.8
   ```
4. **Verify Audio Clip Directly**: When audio exists, slice the target clip into scratch and listen directly with `read_file` to verify vocal onsets and clean outro fade-out before the next unintended lyric.
5. **Tier 3 — Clean Silent LRC-Synced Render**: If the user prefers native TikTok/Reels audio (best for FYP reach & avoiding copyright muting) or YouTube blocks downloads, keep `audioFile: ''` and sync all keystrokes tightly to the LRCLIB timestamps.

### Step 3: Scaffold Project With Chosen Style Preset
Run [init_project.ps1](./scripts/init_project.ps1) with `-StylePreset <id>` (from the 10 IDs above):
```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>/scripts/init_project.ps1" -TargetDir "<workspace>/<song-slug>-remotion" -StylePreset "<style-id>"
```
Then run `npm install --no-audit --no-fund` (keep `"zod": "4.6.7"` exact).

### Step 4: Author Original Song Choreography (`src/song.ts`)
Read [references/style-catalog.md](./references/style-catalog.md) and [references/design-and-sync-guide.md](./references/design-and-sync-guide.md).
- **Follow the chosen style's unique Code Paradigm** — never recycle `pub async fn -> if -> assert! -> panic! -> return Err` across different styles!
- **Real VS Code Keyboard Enter/Tab Autocomplete**: set `anchorChar`, `prefixChars` (2–3 chars), `completeLength`, `showFromSec`, optional `initialSelectedIndex` + `selectSwitchAtSec` (Arrow Up/Down switch), and `acceptAtSec` — NO mouse cursor pointer.
- **Keep lines within safe stage width (`STAGE_WIDTH_1X = 1380px`, `CHAR_WIDTH_1X = 18px`)** and anchor `hoverTooltip.anchorChar` near the visible end of long lines so nothing clips during close-up angles or Curved OLED crop.
- Set `defaultStylePreset` in `src/song.ts` and `audioFile` + `clockBadge` + `songCredit: ''` in `src/Root.tsx`.

### Step 5: Mandatory Visual Verification Before Full Render
1. Run `npx tsc --noEmit` (must exit 0).
2. Render 4 keyframe PNG stills (`npx remotion still MainComposition <scratch>/check_*.png --frame=<f>`) covering: (a) autocomplete popup, (b) warning/highlight line, (c) climax/flare + hover tooltip, (d) wide zoom-out (also pass the wide still through FFmpeg `lenscorrection` to check Curved OLED margins). Confirm zero Zod schema warnings.
3. Inspect all 4 stills via `read_file`. Fix any clipped badge, tooltip, or popup before full render.

### Step 6: Render Universal Social-HD (60fps) or 120fps Master + 60fps TikTok HD
```powershell
# Option A (Default — 1 single 60fps Universal Social-HD file):
npx remotion render MainComposition "out/<song-slug>-raw.mp4" --codec=h264 --audio-codec=aac --audio-bitrate=320k --crf=12 --pixel-format=yuv420p --color-space=bt709 --concurrency=8

# Curved OLED Monitor Optics + Anti-Compression Social-HD (omit lenscorrection..crop if Flat 3D):
ffmpeg -y -i "out/<song-slug>-raw.mp4" -vf "lenscorrection=cx=0.5:cy=0.5:k1=-0.075:k2=-0.015:i=bilinear,scale=1124:1998:flags=lanczos,crop=1080:1920,unsharp=3:3:0.25:3:3:0.0,format=yuv420p" -c:v libx264 -preset slow -profile:v high -level:v 4.2 -bf 2 -refs 3 -crf 14 -maxrate 12M -bufsize 24M -g 120 -keyint_min 60 -sc_threshold 0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "out/<song-slug>-tiktok-hd.mp4"

# Option B (120fps Master + 60fps TikTok HD pair — set `const FPS = 120;` in src/Root.tsx):
# 1. Render out/<song-slug>-raw-120.mp4 -> apply Curved OLED at -level:v 5.1 -crf 13 -maxrate 14M -bufsize 28M -g 240 -> out/<song-slug>-120fps-master.mp4
# 2. Derive 60fps TikTok HD via `-r 60 -level:v 4.2 -crf 14 -maxrate 12M -g 120 -c:a copy` -> out/<song-slug>-tiktok-hd.mp4
```
Verify streams via `ffprobe`, **watch & listen to the final `.mp4` with `read_file`**, copy ONLY the final requested `.mp4` file(s) to the user's chosen destination folder (default `~/Downloads/Video/`), and deliver clickable links.
