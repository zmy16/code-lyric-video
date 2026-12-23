# Design, Cinematography & Sync Reference (`code-lyric-video`)

## 1. Visual Architecture Upgrades (V2 Engine)

Our V2 Remotion template in `resources/template/` includes everything from viral `multo.rs` / `riandotnet.tsx` edits plus 6 engineered cinema upgrades:

1. **Per-Character Laser Pop-In Physics (`CodeLine.tsx`)**
   - Each newly typed character flashes briefly for ~90ms with an elevated white-core bloom and `scale(1.10 -> 1.0)` settle, making typing feel alive like high-speed OLED macro photography.
2. **Multi-Band FFT Audio Reactivity (`AudioLayer.tsx`)**
   - `bass` (bins 0–2): drives organic micro zoom pulse (`+1.8%`) and ambient background halo breathing.
   - `vocal` (bins 3–7): brightens active syntax glow and caret light spill dynamically with the singer's voice.
   - `bars` (7 normalized spectrum bands): drives the subtle live mini equalizer inside the IDE Status Bar.
   - When `audioFile` is empty or `muteAudio` is true, `<AudioReactiveScene>` mounts `<FallbackPulseWrapper>` so `useAudioData` is **never** called on an empty string (preventing headless Chrome fetch errors).
3. **Anamorphic Flare & Chromatic Split (`CodeLyricVideo.tsx`)**
   - Lines tagged with `camera.flare: true` (e.g., `panic!()`, `throw new Error(...)`, `raise HeartbreakError`) trigger a thin horizontal neon anamorphic light streak across the active line plus subtle `±1.5px` chromatic aberration and micro-shake.
4. **Live VS Code Status Bar (`StatusBar.tsx`)**
   - Displays `main*` git branch, **live-incrementing error & warning counters** (`⊗ N`, `⚠ M` calculated dynamically from `appearAtSec`), live `Ln X, Col Y` caret telemetry, language mode (`Rust`, `TypeScript`, `Python`, `Go`), and the 7-bar FFT audio visualizer.
5. **Git Diff Gutter Indicators (`CodeLine.tsx`)**
   - Subtle vertical neon bar on the left gutter edge: emerald (`added`) for normal lines, amber (`modified`) for warning lines, crimson (`error`) for error/panic lines — fading in as each line starts typing.
6. **7 Curated OLED Themes + 3 Editor Chromes + 2 Bottom Drawers + 4 Languages + 5 Camera Angle Styles (`themes.ts`, `IdeChrome.tsx`, `TerminalPanel.tsx`, `gimbal.ts`)**
   - Themes: `midnight-neon`, `noir-glass` (A24 cold obsidian monochrome + surgical crimson), `arctic-minimal` (ice-blue frost), `cyber-violet`, `crimson-heartbreak`, `emerald-rain`, `amber-nostalgia`.
   - Editor Chromes (`editorStyle`): `vscode-classic` (macOS traffic lights + tabs + breadcrumbs), `zen-minimal` (borderless centered glass file pill + optional right-edge **Code Minimap**), `neovim-hud` (Neovim `INSERT` HUD).
   - Bottom Drawers (`panelMode`): `terminal` (live CLI prompt) or `problems` (structured VS Code `PROBLEMS` diagnostics list with file/line refs).
   - Languages: `rust` (`RS` / `cargo run`), `typescript` (`TS` / `npx tsx`), `python` (`PY` / `python`), `go` (`GO` / `go run`).
   - **Anti-Repetition Rule**: Never reuse the exact same syntax pattern (`pub async fn -> if -> assert! -> panic! -> return Err`) across different songs. Vary between declarative objects/union types (`const`, `new`, `throw Error`, `await`, `process.exit`, `export default null`), React hooks, Python `@dataclass` + `raise`, Rust `enum`/`match`/`impl Drop`, or Go `context`/`select`/`defer`.
   - Camera Angle Styles (`cameraStyle`):
     - `cinematic-tilt`: signature 3D right-tilt macro follow (`multo.rs`) + wide pull-back climax.
     - `reverse-tilt`: mirrored 3D left-tilt perspective.
     - `dynamic-dutch`: alternating left/right editorial angles across lines with tighter zoom.
     - `macro-front`: ultra-clean nearly straight-on minimalist focus.
     - `floating-orbit`: dreamy slow continuous orbital drift (`-13° -> +9°`) across the track.
   - Footer watermark (`songCredit`) defaults to `''` (empty) for a pure distraction-free OLED frame.

## 2. Lyrics-to-Code Storytelling Patterns

Translate each vocal phrase into natural, expressive code matching the chosen language:

| Emotional Beat | Rust (`.rs`) | TypeScript (`.tsx`) | Python (`.py`) | Go (`.go`) |
| :--- | :--- | :--- | :--- | :--- |
| Opening signature | `pub async fn <title><'forever>() {` | `export async function <title>() {` | `async def <title>() -> None:` | `func <title>(ctx context.Context) error {` |
| Question / longing | `if do_you.think(i.have.forgotten()) {` | `if (await you.think(i.forgot())) {` | `if you.think(i.have_forgotten()):` | `if you.Think(i.Forgot()) {` |
| Denial / warning | `assert!(...);` + `warn: always false` | `console.assert(...);` + `ts(6133)` | `assert not i.forgot` + `UserWarning` | `_ = tryForget(you)` + `warn: unused` |
| Escalation loop | `while !heart.let_go() {` | `while (memory.stillAlive) {` | `while not heart.moved_on():` | `for memory.Alive() {` |
| Breaking point | `panic!("...");` (flare + shake) | `throw new HeartError("...");` | `raise MemoryError("...")` | `panic("...")` |
| Quiet surrender | `return Err("...");` + `☾ 02:22` | `return Promise.reject("...");` | `return None  # still here` | `return fmt.Errorf("...")` |
| Whisper outro | `// ...still thinking about you` | `// ...still thinking about you` | `# ...still thinking about you` | `// ...still thinking about you` |

## 3. LRC Sync & Pacing Rules

- **Lead-in**: Start `audioStartSec` about `1.5s–2.0s` before the first sung lyric so the intro fade-in and `pub async fn ...` signature breathe with the music.
- **Line typing span**: Start typing `0.04s` before the LRC timestamp and finish `0.3s–0.8s` before the next line's LRC timestamp, leaving natural visual breathing room for squiggles and Error Lens badges to land.
- **Keyboard Enter/Tab Autocomplete timing**: Always specify `anchorChar`, `prefixChars` (typically `3`, e.g. `for` in `forgotten`), `completeLength` (full word length, e.g. `9`), `showFromSec` (just as the prefix starts typing), and `acceptAtSec` (`~0.6s–0.85s` later). NEVER draw a mouse cursor pointer — real coders press `Enter`/`Tab`! Optionally set `initialSelectedIndex` + `selectSwitchAtSec` to animate an Arrow Up/Down selection switch before Enter. At `acceptAtSec`, the highlighted row gives a clean confirm flash, the remaining letters **auto-complete instantaneously** while the VS Code smooth caret glides straight to the end of the word, the popup fades away, and manual typing resumes for the suffix (`()) {`).
- **Clean outro cutoff**: Check the timestamp of the *next* lyric after your chosen section. Finish the closing comment/brace ~1.0s before that next lyric, and let `AudioLayer` fade out smoothly over the final `1.5s` so the next section never bleeds in awkwardly.

## 4. Known Remotion / Chromium Gotchas (Already Solved in Template)

- **Inline `<svg>` baseline drop**: Always keep `style={{ display: 'block' }}` on squiggle `<svg>` elements inside high `line-height` code lines, and render explicit `<path>` polylines (not `<pattern>` URLs which drop under GPU 3D `perspective`).
- **Flipped reflection mask direction**: Inside `transform: 'scaleY(-0.76)'`, CSS masks flip too; use `linear-gradient(to top, ...)` with `transformOrigin: 'center center'` positioned at `top: textLineHeight - 4`.
- **Zod version pinning**: Remotion 4.0.290+ requires exact `zod@4.6.7`. Keep `"zod": "4.6.7"` exact in `package.json` so Studio has zero schema warnings.
- **Anti-Jitter & 4K Retina Sharpness (V3 Liquid Silk Engine)**:
  - **NEVER feed raw per-frame `visualizeAudio()` directly into `cam.zoom` or `cam.x`/`cam.y`** — raw single-frame FFT fluctuates wildly at 60Hz and makes the camera vibrate violently. Smooth audio metrics with a 9-frame Gaussian temporal kernel and apply them ONLY to ambient glow & the status bar equalizer.
  - **C³ Critically-Damped 600Hz Physics Gimbal (`src/gimbal.ts`)**: Never use a truncated finite Gaussian sample window over a step-discontinuous line switcher (window truncation & sample aliasing create visible hitches when moving downward between lyrics). Instead, precompute `simulateGimbalTrack()` once in `useMemo`: a `C²` quintic pre-transition glide between consecutive camera-owning lines (skipping brief `}` brace lines via `cameraIgnore: true`) fed into an analytical 600Hz critically-damped 2nd-order spring (`zeta = 1.0`, zero overshoot, bit-for-bit deterministic across all parallel Remotion workers).
  - **V5 Authentic VS Code Smooth Caret & Human Keystroke Cadence (`gimbal.ts` + `CodeLine.tsx`)**: NEVER use a linear horizontal wipe mask (looks like a scanner uncovering text, not typing) AND NEVER teleport the caret inline in 1 frame. Instead, match `multo.rs` frame-for-frame:
    1. Fire each **whole character** on a deterministic human-cadence keystroke schedule (`getKeystrokeSchedule`) with a soft `48ms` (`~3-frame`) emergence fade (`opacity: 0.25 -> 1`) + subtle white phosphor sheen (exact same emergence on its reflection!).
    2. Drive the vertical caret with real VS Code `editor.cursorSmoothCaretAnimation` physics (`omega = 56 rad/s` critically-damped spring -> brisk, zero-overshoot `~70ms` / 4–5 frame glide across the newly typed letter with a subtle motion-blur ghost, then **clean rest** until the next keystroke!).
    3. Meanwhile, keep the 3D camera gliding smoothly on its separate `C³` 600Hz physics gimbal so the frame feels liquid while the keystrokes feel unmistakably human!
  - **Universal TikTok-Lite Mobile Hardware-Decoder Safe H.264 (`v8.4.0+`)**: Default output is **`1080×1920 @ 30fps` `H.264 High@4.1` (`-bf 2 -refs 2 -g 60 -crf 17 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -vf setsar=1 -movflags +faststart`, `AAC 192k 48kHz`)** — strictly inside the hardware decoder spec of 100% of phones since 2014, ~40% lighter than `crf=14/8M` with zero `unsharp` ringing or default temporal grain bloat (so TikTok re-encodes cleanly with zero stutter/blockiness), keeps **≥600Hz C³ Velvet Steadicam physics**, and renders **~3.8× faster** on PC. Optional `--fps 60` (`High@4.2`), `--fps 120`, and `--grain` remain available via CLI.
  - **Smooth Active-Line Cross-Fade**: Cross-fade the active-line highlight bar and caret opacity over `0.28s` (`activeWeight`) so moving downward between lyrics never snaps on 1 frame.
  - **2× Native Retina DOM (`R = 2` in `src/layout.ts`) + `textRendering: 'geometricPrecision'`** — builds typography at `60px` native vectors and scales via `cam.zoom / R` so Chromium never upscales a blurry 1× bitmap or grid-snaps glyphs during slow pans.
  - **Lossless PNG frame pipeline (`Config.setVideoImageFormat('png')`) + `--pixel-format=yuv420p --color-space=bt709 --crf=12`** eliminates JPEG mosquito shimmer and dark-gradient banding.
  - **V6 Cinema Optics (Curved OLED Monitor + `f/1.4` Shallow DOF Blur + Selection Highlights + 120fps Master)**:
    - **Curved OLED Monitor (`lenscorrection`)**: Post-process with `lenscorrection=cx=0.5:cy=0.5:k1=-0.075:k2=-0.015:i=bilinear,scale=1124:1998:flags=lanczos,crop=1080:1920` (paired with `widePose.zoom = 0.72` in `gimbal.ts`) to create genuine curved ultrawide OLED monitor optical geometry with zero corner gaps and generous margin for line numbers, Terminal, and right-hand badges.
    - **Per-Line Optical `f/1.4` DOF Blur (`dofStrength: 0.85`)**: Applied per outer `<CodeLine>` (never on the whole stage container!) based on distance from `activeLineIdx`, leaving the active line + autocomplete + hover tooltip 100% razor-sharp while softly blurring distant lines, and automatically stopping down to `0px` crisp focus during the wide Terminal zoom-out (`wideZoomOutSec`).
    - **Emotional Word Selection Boxes (`highlightSpans`)**: Optional VS Code occurrence-highlight boxes (`cyan`, `amber`, or `crimson`) that spring around key repeated words (e.g. `you`) synced to vocal emphasis.
    - **120fps Master + 60fps TikTok HD Workflow**: Native `calculateMetadata` driven by `targetFps: '60' | '120'` and automated via `scripts/render.mjs --mode tiktok|120fps` (zero manual file edits!).
  - **v8.0.0 Creative & Anti-Clipping Upgrades**:
    - **Auto-Clamped Popups & Tooltips**: Both `AutocompletePopup` (`CodeLyricVideo.tsx`) and `HoverTooltip` (`CodeLine.tsx`) clamp horizontally into `[cam.x - halfVis1x, cam.x + halfVis1x - boxWidth]` so they never clip on any camera angle or Curved OLED crop.
    - **Typo + Backspace (`line.typo`)**: Deterministic multi-phase keystroke & reverse-spring smooth caret animation (`prefix -> wrongText -> hesitation pause -> rapid backspace -> real suffix`) — 100% seek-safe across parallel render workers.
    - **Auto-Closing Brackets (`autoCloseBrackets`)**: Translucent VS Code ghost closing pairs (`")`, `))`, `}`) rendered right of the caret via `computeAutoCloseSuffix()` whenever unclosed pairs exist later in the line.
    - **Procedural Mechanical Keyboard SFX (`typingSfxVolume`)**: Bundled 48kHz PBT thock/Enter/Backspace WAV samples (`public/sfx/`) mixed cleanly via `<Sequence><Audio>` synced to exact `keystrokeTimes`.
    - **Zero-Wait Runtime Cache (`init_project.mjs` + `render_video.mjs`)**: Automatically links compatible warm `node_modules` and reuses cached Chrome Headless Shell (`--browser-executable`) for `< 2s` project setup on Windows, macOS, and Linux.
  - **v8.2.0 Creative & Anti-Bug Upgrades**:
    - **Pre-Render Song Auditor (`scripts/audit_song.mjs`)**: Validates `src/song.ts` in `<1s` for UTF-8 mojibake, timing overlaps, out-of-bounds `anchorChar`/`startChar`/`endChar`, premature tooltips/squiggles, conflicting typing modifiers, and Curved-OLED line width risks before rendering.
    - **Copilot/Cursor AI Ghost Text (`line.ghostText`)**: Translucent italic inline suggestion + `Tab ↹` badge ahead of caret, accepted instantaneously at `acceptAtSec` with Tab SFX and exact O(1) gimbal tracking.
    - **Git Diff Plot-Twist (`line.gitDiff`)**: Smooth crimson `-` strikethrough (`removed`) and emerald `+` (`added`) diff row wash for dramatic lyric rewrites.
    - **Mid-Song Tab Switch (`script.tabSwitches`)**: Dynamically switches active file tab, secondary tab, breadcrumb, and language at beat drops/choruses (e.g. `2023.ts` → `2026.ts`).
    - **Word/Phrase Cadence Cues (`line.cadenceCues`)**: Piecewise vocal-timestamp anchors inside a line for songs with dramatic mid-line pauses or rapid rap/remix bursts.
    - **Auto Audio Slicer + `-14 LUFS` Normalizer (`scripts/slice_audio.mjs`) & Remix Onset Helper (`scripts/detect_onsets.mjs`)**: Cuts Remotion `useAudioData()` RAM by ~8× while matching TikTok loudness standards and giving instant phrase timestamps for non-LRCLIB remixes.
  - **v8.3.0 Preview, Cover, Cinema Grade & Creative Upgrades**:
    - **2×2 Preview Contact Sheet + TikTok/Reels Safe-Zone HUD (`--preview --safe-zone`)**: Automatically selects 4 key moments from `src/song.ts`, renders 4 Curved-OLED frames with dashed Safe-Zone guides (top 130px, right Likes/Share 148px, bottom Caption 340px), tiles them into 1 `1080×1920` review PNG, and cleans up all temp files (`showSafeZone` is force-disabled in final renders!).
    - **Auto-Cover Thumbnail PNG (`--thumb`)**: Extracts 1 sharp climax cover PNG (`*-cover.png`) directly from the final Curved OLED MP4 via FFmpeg (<0.3s, zero extra browser RAM).
    - **Native FFmpeg Style Color-Grading & Micro Film-Grain (`--grade auto|warm|cold|neon|noir|none`, `--grain`)**: Applies subtle cinema color tone & 35mm micro grain (`noise=alls=3:allf=t`) in native FFmpeg C speed instead of heavy per-frame Chromium DOM radial gradients.
    - **Ctrl+/ Block-Select Comment-Out (`line.commentOut`)**, **Bilingual Inline Micro-Comment (`line.translationComment`)**, and **Live Typing in `TERMINAL` Panel** with blinking block cursor.
  - **v8.4.0 Velvet Steadicam & TikTok-Lite Upgrades**:
    - **Center-Biased Lazy Horizontal Follow (`gimbal.ts`)**: Blends caret tracking with the active line's visual center (`56% caret + 44% lineCenter`) and caps close-up zoom at `1.62×`, cutting diagonal whip-pan travel between lines by ~55% so horizontal motion stays well below the 30fps judder threshold on phones.
    - **Silky Line-to-Line Carriage Return**: Harmonized critically-damped springs (`omegaX=4.9, omegaY=4.4, omegaZoom=3.2, omegaTilt=2.8`), generous `>=0.52s` quintic glide window, and a subtle `-7.5%` Steadicam breathing zoom dip at transition midpoint so both the ending of the old line and the start of the new line flow seamlessly together.
    - **Continuous Optical Rack-Focus DOF (`CodeLyricVideo.tsx`)**: Computes `focusLineFloat` continuously from `cam.y` instead of integer `activeLineIdx`, plus `0.42s` active-line crossfade & smooth error-mood RGB blending — completely eliminating 1-frame DOF blur pops or ambient flashes on line switches!
  - **No stage-level CSS `filter`** on the 3D-transformed IDE container (keeps hardware vector text sharpness intact; per-line DOF blur is strictly scoped to inactive lines only).
