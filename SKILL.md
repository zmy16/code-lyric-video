---
name: code-lyric-video
description: >-
  Creates cinematic 3D curved-OLED IDE code-typing lyric videos (1080x1920,
  Universal All-Device 30fps H.264 High@4.1 TikTok/Reels/Shorts Cinema-HD with
  optional 60/120fps, zero watermark) with Remotion, featuring 10 selectable
  signature styles (Midnight Velvet, Noir Zen, Cyber Tokyo, Crimson Crash,
  CRT Hacker, Arctic Frost, Amber Vinyl, Neovim Ghost, Emerald Rain, Sakura Dream).
  Cross-platform (Windows, macOS, Linux) with auto-style detection, zero-wait
  runtime caching, pre-render song auditor (audit_song.mjs), auto audio slicer
  with -14 LUFS loudness normalization, remix onset detector, one-command render
  CLI, curved monitor optics, f/1.4 shallow DOF blur, C3 600Hz physics gimbal,
  VS Code smooth caret, keyboard Enter/Tab IntelliSense autocomplete, Copilot/Cursor
  AI Ghost Text completion, Git Diff plot-twist strikethrough, Ctrl+/ comment-out,
  inline bilingual translation comments, live Terminal typing, mid-song IDE tab
  switches, word/phrase cadence cues, viral typo+backspace hooks, auto-closing
  brackets, optional mechanical keyboard SFX, 2x2 preview contact sheet with
  TikTok/Reels Safe-Zone HUD, auto-cover thumbnail PNG, native FFmpeg cinema
  color-grading & micro film-grain, auto-clamped tooltips/popups, red/amber
  squiggles, Error Lens badges, highlight boxes, and live FFT audio
  reactivity. Use whenever the user asks to create a coding lyric video,
  code-typing lyric reel/TikTok, Remotion lyric IDE animation, or video lirik
  coding / typography VS Code 3D for any song.
---

# Code Lyric Video v8.4.0

Creates viral-grade vertical (`1080x1920`, **1 Universal TikTok-Lite `30fps` `H.264 High@4.1` Curved-OLED Cinema-HD** default with **Velvet Steadicam center-biased line-to-line camera glides**, **continuous optical rack-focus DOF**, and **`crf=17 / 6M` low-entropy TikTok encoding** that plays silky-smooth with zero lag on every phone from iPhone flagship to budget Android; optional `--fps 60` / `--fps 120`; zero watermark) 3D curved-monitor code-typing lyric videos in Remotion — 100% cross-platform (**Windows, macOS, Linux** via pure Node.js `.mjs` scripts).

Ships with **10 distinct signature styles**, **auto-style detection (confirmed with user)**, **Zero-Wait runtime/browser caching**, **pre-render `audit_song.mjs` validator**, **auto audio slicer + `-14 LUFS` normalizer (`slice_audio.mjs`)**, **remix onset detector (`detect_onsets.mjs`)**, **one-command rendering + 2×2 Safe-Zone preview sheet + auto-cover PNG + native FFmpeg cinema color-grading & micro grain (`render_video.mjs`)**, **auto-clamped popups/tooltips**, **Copilot/Cursor AI Ghost Text (`ghostText`)**, **Git Diff Plot-Twist (`gitDiff`)**, **Ctrl+/ Comment-Out (`commentOut`)**, **Bilingual Micro-Comment (`translationComment`)**, **Live Terminal Typing**, **Mid-Song Tab Switch (`tabSwitches`)**, **Phrase Cadence Cues (`cadenceCues`)**, **Typo + Backspace (`typo`)**, **VS Code auto-closing brackets**, and **optional mechanical keyboard SFX**.

## Prerequisites
- **Node.js 20+** (required for Remotion and all cross-platform `.mjs` scripts)
- **FFmpeg** (required for audio slicing, `-14 LUFS` loudness normalization, Curved OLED lens optics, and H.264 High@4.1 encoding)
- **Remotion & Chrome Headless Shell**: **NO manual install required** — automatically installed once on the first project (`npm install`), then cached and reused in `< 2s` for every subsequent song.
- **Optional**: `yt-dlp` (only for direct YouTube URL audio downloads) and local `whisper` CLI (optional auto-transcription for non-LRCLIB remixes).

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
2. Scan the user's **local music library** (`~/Music`, `~/Downloads`) for lossless `.flac`/`.mp3`/`.m4a` + `.lrc`:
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
   - **Optics, SFX & Output**: Curved OLED Monitor (default) vs Flat 3D; subtle mechanical keyboard SFX (`typingSfxVolume: 0.12` default, or `0` off); **1 Universal All-Device TikTok/Reels/Shorts Cinema-HD (`30fps` `H.264 High@4.1`, zero lag on all phones, no watermark)** (recommended) or optional `60fps` / `120fps`; destination folder (default `~/Downloads/Video`, zero duplicate copies, `songCredit: ''`).

### Step 2: 3-Tier Audio, Smart Slice (`-14 LUFS`) & Exact Sync Pipeline
1. **Tier 1 — Local Audio Library (Auto-Slice + Loudness Normalize)**:
   Always slice to the target section (+2s pad) and normalize to TikTok's `-14 LUFS` standard — cuts Remotion `useAudioData()` RAM by ~8× and keeps volume punchy:
   ```bash
   node "<skill-dir>/scripts/slice_audio.mjs" --in "<local-audio>" --out "<project>/public/song.mp3" --from "<MM:SS>" --to "<MM:SS>"
   ```
   *(When sliced from `--from`, set `defaultAudioStartSec: 0` in `src/song.ts`!)*
2. **Tier 2 — Official YouTube Download (`fetch_yt_audio.mjs`)**:
   ```bash
   node "<skill-dir>/scripts/fetch_yt_audio.mjs" --url "<yt-url>" --out "<scratch>/raw.mp3"
   ```
   Then slice & normalize with `slice_audio.mjs` into `<project>/public/song.mp3`.
   *(If `yt-dlp` hits HTTP 403/429 or bot check, report cleanly — suggest `pip install -U yt-dlp`, a local audio file, or Tier 3 silent render. NEVER bypass CAPTCHAs or bot gates!)*
3. **Synced `.lrc` Lyrics (Local → Free Public LRCLIB Fallback → Remix Onset Detector)**:
   ```bash
   node "<skill-dir>/scripts/fetch_lrc.mjs" --query "<artist title>" --out "<scratch>/song.lrc" --duration <sec>
   node "<skill-dir>/scripts/parse_lrc.mjs" "<path-to.lrc>" --from "<MM:SS>" --to "<MM:SS>" --lead 1.8
   ```
   For remixes / TikTok jedag-jedug tracks not in LRCLIB, detect vocal/phrase boundaries automatically (plus optional local `--whisper` if installed):
   ```bash
   node "<skill-dir>/scripts/detect_onsets.mjs" --in "<project>/public/song.mp3"
   ```
4. **Verify Audio Directly**: Listen to `<project>/public/song.mp3` with `read_file` to verify vocal onsets and clean fade-out before any unintended lyric.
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
- **Viral Creative Hooks (pick 1–3 tastefully per song — never stack conflicting typing modifiers on the same line!)**:
  - **Copilot/Cursor AI Ghost Text (`ghostText`)**: `{ atChar, text, showFromSec, acceptAtSec }` renders translucent italic AI completion + `Tab ↹` badge ahead of caret, then snaps it in instantaneously at `acceptAtSec` with a crisp Tab SFX.
  - **Git Diff Plot-Twist (`gitDiff`)**: `{ kind: 'removed' | 'added', activateAtSec }` turns an old promise line crimson with `-` gutter & strikethrough (`removed`), followed by an emerald `+` rewrite line (`added`).
  - **Ctrl+/ Comment-Out (`commentOut`)**: `{ selectAtSec, commentAtSec, prefix? }` highlights the line with a blue VS Code block selection, flashes a `Ctrl + /` keycap pill, and dims it into an italic `// ` (or `# ` for Python) comment — ideal for *letting go* moments.
  - **Bilingual Micro-Comment (`translationComment`)**: subtle italic trailing comment (`// "terjemahan singkat"`) that fades in right after a foreign/regional lyric finishes typing.
  - **Live Terminal Typing (`terminalLogs`)**: `cmd`, `warn`, `error`, and `dim` lines in `TERMINAL` mode now type out live with a blinking block cursor during the wide zoom-out.
  - **Mid-Song Tab Switch (`tabSwitches` on `SongScript`)**: `[{ atSec, fileName, secondaryTab?, functionBreadcrumb?, language? }]` switches the active IDE tab, Terminal prompt, and StatusBar at the chorus/beat drop (e.g. `2023.ts` → `2026.ts`).
  - **Word/Phrase Cadence Cues (`cadenceCues`)**: `[{ atChar, atSec }, ...]` pins exact words inside a line to exact vocal seconds (ideal for dramatic pauses or fast rap/jedag-jedug bursts).
  - **Typo + Backspace (`typo`)**: `{ atChar, wrongText, pauseSec: 0.34, backspaceSec: 0.45 }` types an emotional mistake → pauses → rapidly backspaces → types the real confession.
  - **Auto-Closing Brackets (`autoCloseBrackets: true`)** & **Mechanical Keyboard SFX (`typingSfxVolume: 0.12`)**.
- **Auto-Clamped Popups & Tooltips**: both `AutocompletePopup` and `HoverTooltip` automatically clamp inside the active Curved-OLED camera viewport.
- Keep `defaultAudioStartSec` rounded to a multiple of `0.05` and `songCredit: ''`.

### Step 5: Mandatory Pre-Render Audit & 2×2 Safe-Zone Contact-Sheet Check
1. **Run Pre-Render Song Auditor (<1s)** — catches UTF-8 mojibake, timing overlaps, out-of-bounds `anchorChar`, premature tooltips, invalid `commentOut`, and Curved-OLED width risks BEFORE rendering:
   ```bash
   node "<skill-dir>/scripts/audit_song.mjs" --song "<project>/src/song.ts"
   ```
2. Run `npm run typecheck` (`npx tsc --noEmit` — must exit 0).
3. **Render 1 single 2×2 Contact-Sheet PNG with TikTok/Reels Safe-Zone HUD** (automatically picks autocomplete/ghostText, special effect, climax flare/tooltip, and wide zoom-out frames, applies Curved OLED preview, and cleans up all temp stills):
   ```bash
   node scripts/render.mjs --preview --safe-zone --name "<song-slug>"
   ```
   Inspect `out/<song-slug>-preview-sheet-safe.png` via `read_file` to verify zero Zod schema warnings, clean typography, and zero overlap with TikTok's right buttons or bottom caption bar!

### Step 6: One-Command Universal TikTok-Lite Render (`render_video.mjs` / `npm run render`)
Uses hardware-adaptive RAM/CPU concurrency (safe on 4–8 GB laptops), reuses cached Chrome Headless Shell, applies Curved OLED `lenscorrection` + native FFmpeg style color-grading (`--grade auto`; `--grain` opt-in so default stays clean & bitrate-light), encodes **Universal TikTok-Lite `1080×1920 @ 30fps` `H.264 High@4.1` `bf=2` `refs=2` `yuv420p` `setsar=1` `bt709` `crf=17` `maxrate=6M` `bufsize=12M` `g=60` `AAC 192k 48kHz` `+faststart`** (~40% lighter with zero TikTok re-compression stutter), removes raw intermediate automatically, optionally extracts a razor-sharp **Cover Thumbnail PNG (`--thumb`)**, verifies with `ffprobe`, and copies cleanly to destination:
```bash
# Default — 1 Universal All-Device 30fps Curved OLED Cinema-HD file + Cover PNG:
node scripts/render.mjs --name "<song-slug>" --thumb --copy-to "~/Downloads/Video"

# Optional higher frame rates, Flat 3D, custom grade, or Silent LRC-synced render:
node scripts/render.mjs --fps 60 --name "<song-slug>" --copy-to "~/Downloads/Video"
node scripts/render.mjs --fps 120 --name "<song-slug>" --copy-to "~/Downloads/Video"
node scripts/render.mjs --flat --grade none --name "<song-slug>" --copy-to "~/Downloads/Video"
node scripts/render.mjs --silent --name "<song-slug>" --copy-to "~/Downloads/Video"
```
**Watch & listen to the final `.mp4` directly with `read_file`** to verify audio sync, clean bottom margin, and pacing, then share clickable links.
