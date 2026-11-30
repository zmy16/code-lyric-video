---
name: code-lyric-video
description: >-
  Creates cinematic 3D curved-OLED IDE code-typing lyric videos (1080x1920, 120fps
  master + 60fps TikTok/Reels/Shorts HD anti-compression, no watermark) with
  Remotion, featuring 10 selectable signature styles (Midnight Velvet, Noir Zen,
  Cyber Tokyo, Crimson Crash, CRT Hacker, Arctic Frost, Amber Vinyl, Neovim Ghost,
  Emerald Rain, Sakura Dream). Cross-platform (Windows, macOS, Linux) with
  auto-style detection, zero-wait runtime caching, one-command render CLI,
  curved monitor optics, f/1.4 shallow DOF blur, C3 600Hz physics gimbal,
  human-cadence typing with VS Code smooth caret, keyboard Enter/Tab IntelliSense
  autocomplete, viral typo+backspace hooks, auto-closing brackets, optional
  mechanical keyboard SFX, auto-clamped tooltips/popups, red/amber squiggles,
  Error Lens badges, highlight boxes, and live FFT audio reactivity. Use whenever
  the user asks to create a coding lyric video, code-typing lyric reel/TikTok,
  Remotion lyric IDE animation, or video lirik coding / typography VS Code 3D
  for any song.
---

# Code Lyric Video v8.0.0

Creates viral-grade vertical (`1080x1920`, `60fps` Universal Social-HD or `120fps` Master + `60fps` TikTok HD, zero watermark) 3D curved-monitor code-typing lyric videos in Remotion — 100% cross-platform (**Windows, macOS, Linux** via pure Node.js `.mjs` scripts). Ships with **10 distinct signature styles**, **auto-style detection (confirmed with user)**, **Zero-Wait runtime/browser caching**, **one-command rendering (`render_video.mjs`)**, **auto-clamped popups/tooltips**, **Typo + Backspace hooks**, **VS Code auto-closing brackets**, and **optional mechanical keyboard SFX**.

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
| **09** | `emerald-rain` | **Emerald Rain** | Hujan malam, shoegaze, Indonesian indie | Apple Xcode glass bar + `PROBLEMS` + heavy wet glass | TypeScript EventEmitter / Promise chain |
| **10** | `sakura-dream` | **Sakura Dream** | J-Pop, anime OST, city-pop, bittersweet | AI Composer HUD + full-canvas + pastel bokeh orbs | TypeScript functional Promise (`.then` / `.catch`) |

---

## Workflow (Cross-Platform Node.js `.mjs`)

### Step 1: Smart Intake, Auto-Style Detection & Mandatory Confirmation
NEVER scaffold or render blindly before confirming with the user! Run fast read-only discovery FIRST:
1. If the user pasted a **YouTube URL**, read its title & duration first:
   ```bash
   node "<skill-dir>/scripts/fetch_yt_audio.mjs" --url "<yt-url>" --metadata-only
   ```
2. Scan the user's **local music library** (`~/Music`, `~/Downloads`) for lossless `.flac`/`.mp3` + `.lrc`:
   ```bash
   node "<skill-dir>/scripts/find_local_song.mjs" --query "<song keyword>"
   ```
3. Run **Auto-Style Detection** (passing `--avoid "<last-style-id>"` when creating consecutive songs):
   ```bash
   node "<skill-dir>/scripts/recommend_style.mjs" --query "<artist - title>" --lyrics "<lyric snippet>"
   ```
4. Confirm preferences via `ask_question` (skip anything already specified):
   - **Auto-Detected Style (Confirm!)**: Top recommended style first as `(Recommended) <num> · <Name> — <reason>`, plus 3 contrasting alternatives, plus option to pick any of `01–10`.
   - **Song section & audio source**: 20–45s highlight + local lossless / YouTube `yt-dlp` download / silent LRCLIB-synced render for native TikTok sound.
   - **Optics, SFX & Output**: Curved OLED Monitor (default) vs Flat 3D; subtle mechanical keyboard SFX (`typingSfxVolume: 0.12` default, or `0` off); **1 file TikTok/Reels/Shorts HD 60fps** (recommended, no watermark) vs **120fps Master + 60fps TikTok HD (2 files)**; destination folder (default `~/Downloads/Video`, zero duplicate copies, `songCredit: ''`).

### Step 2: 3-Tier Audio & Exact LRC Sync Pipeline
1. **Tier 1 — Local Lossless Library**: Convert local `.flac`/`.wav`/`.m4a` to `<project>/public/song.mp3` (`ffmpeg -y -i "<in>" -codec:a libmp3lame -b:a 320k public/song.mp3`).
2. **Tier 2 — Official YouTube Download (`fetch_yt_audio.mjs`)**:
   ```bash
   node "<skill-dir>/scripts/fetch_yt_audio.mjs" --url "<yt-url>" --out "<project>/public/song.mp3"
   ```
   *(If `yt-dlp` hits HTTP 403 or is outdated, report cleanly — suggest `pip install -U yt-dlp`, a local audio file, or Tier 3 silent render. NEVER bypass CAPTCHAs or bot gates!)*
3. **Synced `.lrc` Lyrics (Local → Free Public LRCLIB Fallback)**:
   ```bash
   node "<skill-dir>/scripts/fetch_lrc.mjs" --query "<artist title>" --out "<scratch>/song.lrc" --duration <sec>
   node "<skill-dir>/scripts/parse_lrc.mjs" "<path-to.lrc>" --from "<MM:SS>" --to "<MM:SS>" --lead 1.8
   ```
4. **Verify Audio Directly**: Slice target clip into scratch and listen with `read_file` to verify vocal onsets and clean fade-out before any unintended lyric.
5. **Tier 3 — Silent LRC-Synced Render**: Keep `audioFile: ''` (and `--silent`) so the user can attach official TikTok/Reels sound directly in-app.

### Step 3: Zero-Wait Scaffold With Chosen Style Preset
```bash
node "<skill-dir>/scripts/init_project.mjs" --target "<workspace>/<song-slug>-remotion" --style "<style-id>"
```
- Automatically detects and links an existing compatible `node_modules` cache (Zero-Wait `< 1s` scaffold — zero redundant `npm install` or 131 MB Chrome re-download!). If no warm cache exists yet, run `npm install --no-audit --no-fund` once (`zod` stays pinned at `4.6.7`).

### Step 4: Author Original Song Choreography (`src/song.ts`)
Read [references/style-catalog.md](./references/style-catalog.md) and [references/design-and-sync-guide.md](./references/design-and-sync-guide.md).
- **Follow the chosen style's unique Code Paradigm** — never recycle `pub async fn -> if -> assert! -> panic! -> return Err` across styles!
- **Pure Keyboard `Enter`/`Tab` Autocomplete**: set `anchorChar`, `prefixChars` (2–3 chars), `completeLength`, `showFromSec`, optional `initialSelectedIndex` + `selectSwitchAtSec`, and `acceptAtSec` — NO mouse cursor pointer.
- **Viral Creative Hooks (use tastefully!)**:
  - **Typo + Backspace (`typo`)**: add `typo: { atChar, wrongText, pauseSec: 0.34, backspaceSec: 0.45 }` on 1 emotionally charged line (e.g., types `"forgot you"` → brief pause → rapid backspace → types real confession `"still think about you"`).
  - **Auto-Closing Brackets (`autoCloseBrackets: true`)**: active automatically for unclosed `(`, `[`, `{`, `"` pairs.
  - **Mechanical Keyboard SFX (`typingSfxVolume: 0.12`)**: crisp procedural PBT thock + Enter + Backspace WAVs bundled in `public/sfx/` (set `0` to turn off).
- **Auto-Clamped Popups & Tooltips**: both `AutocompletePopup` and `HoverTooltip` automatically clamp inside the active camera viewport so they never clip off-screen.
- Keep `defaultAudioStartSec` rounded to a multiple of `0.05` and `songCredit: ''`.

### Step 5: Mandatory Visual Verification Before Full Render
1. Run `npm run typecheck` (`npx tsc --noEmit` — must exit 0).
2. Render 4 keyframe PNG stills (`npx remotion still MainComposition <scratch>/check_*.png --frame=<f>`) covering: (a) autocomplete popup, (b) typo/warning/auto-close moment, (c) climax flare + hover tooltip, (d) wide zoom-out (plus Curved OLED check). Confirm zero Zod schema warnings.
3. Inspect all 4 stills via `read_file`.

### Step 6: One-Command Smart Render (`render_video.mjs` / `npm run render:*`)
Use the built-in cross-platform render CLI (automatically reuses cached Chrome Headless Shell, applies Curved OLED `lenscorrection`, encodes anti-compression H.264 High@4.2 `bf=2` `bt709` AAC `320k 48kHz` `+faststart`, verifies with `ffprobe`, and copies cleanly to destination):
```bash
# Default — 1 single 60fps Curved OLED TikTok/Reels/Shorts HD file:
node scripts/render.mjs --mode tiktok --name "<song-slug>" --copy-to "~/Downloads/Video"

# Native 120fps Master + 60fps TikTok HD (2 files, uses calculateMetadata automatically):
node scripts/render.mjs --mode 120fps --name "<song-slug>" --copy-to "~/Downloads/Video"

# Flat 3D (no curved lens) or Silent LRC-synced render:
node scripts/render.mjs --mode tiktok --flat --name "<song-slug>" --copy-to "~/Downloads/Video"
node scripts/render.mjs --mode tiktok --silent --name "<song-slug>" --copy-to "~/Downloads/Video"
```
**Watch & listen to the final `.mp4` directly with `read_file`** to verify audio sync, clean bottom margin, and pacing, then share clickable links.
