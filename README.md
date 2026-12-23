# code-lyric-video v8.4.0

AI Agent Skill cross-platform (**Windows, macOS, Linux**) untuk **Antigravity, Claude Code, Codex, Cursor, dan Remotion** guna membuat video lirik coding vertikal **`1080×1920`** bergaya 3D Curved-OLED IDE (**Velvet Steadicam Smooth Line-Glides + TikTok-Lite `30fps` `H.264 High@4.1` Cinema-HD** anti-lag & ringan di semua HP hingga Android kentang + opsi `60fps`/`120fps`, tanpa watermark) yang sinkron presisi dengan suara penyanyi.

![Galeri Preview 10 Style](./references/style-gallery-10.jpg)

---

## Fitur Utama

- **Velvet Steadicam & TikTok-Lite Universal Engine (`30fps` `H.264 High@4.1` Curved-OLED Cinema-HD)**:
  - **Perpindahan Kamera Per Baris Benar-Benar Halus & Enak Dilihat** — *center-biased lazy horizontal follow* mengurangi tarik-ulur/whip-pan hingga ~55%, dipadukan pegas Steadicam critically-damped lembut (`omegaX=4.9, omegaY=4.4`), *breathing zoom dip* halus saat pindah baris, serta **continuous optical rack-focus DOF** dari `cam.y` (tanpa 1-frame blur snap atau flash warna latar!).
  - **Ringan & 0% Lag di TikTok (iPhone Flagship hingga Android Kentang)** — encoding khusus TikTok-Lite (`H.264 High@4.1`, `crf=17`, `maxrate=6M`, `bufsize=12M`, `bf=2`, `refs=2`, `yuv420p`, `setsar=1`, `bt709`, `AAC 192k 48kHz`, `+faststart`, tanpa `unsharp` halo & tanpa grain bloat default) menghasilkan file ~40% lebih ringan agar tidak dihancurkan ulang oleh kompresi TikTok dan lancar total di semua HP.
  - **Render ~3.8× Lebih Cepat & Aman di Laptop 4–8 GB RAM** — token-grouped DOM fast path (13× lebih sedikit `<span>`), off-screen culling lebih awal, hardware-aware RAM/CPU concurrency, dan opsi `--fps 60` / `--fps 120` / `--grain` tetap tersedia bila dibutuhkan.
- **10 Signature Cinema Styles (`01`–`10`)** — masing-masing memadukan IDE chrome (`vscode-classic`, `zen-minimal`, `neovim-hud`, `terminal-tty`, `cursor-ai`, `apple-xcode`), OLED color palette, bottom drawer (`terminal`, `problems`, atau full-canvas `none`), surface FX (`crt-scanlines`, `film-grain`, `sakura-bokeh`), profil kamera 3D, serta code paradigm berbeda total agar setiap lagu punya identitas visual sendiri.
- **Auto-Style Detection (Tetap Konfirmasi)** — `scripts/recommend_style.mjs` otomatis menganalisis artis, judul, nuansa genre, dan potongan lirik untuk merekomendasikan 1 style paling cocok beserta 3 opsi kontras sebelum proses render dimulai.
- **Pre-Render Song Auditor (`scripts/audit_song.mjs`) & 2×2 Safe-Zone Contact Sheet (`--preview --safe-zone`)** — validasi `src/song.ts` dalam `< 1 detik` (UTF-8 mojibake, tabrakan waktu, `anchorChar`, premature tooltip, konflik efek), lalu 1 perintah `npm run preview:safe` langsung menghasilkan **1 grid preview 2×2** lengkap dengan garis bantu Safe-Zone UI TikTok/Reels/Shorts (otomatis mati di video final) + opsi `--thumb` untuk mengekspor **cover PNG** tajam otomatis.
- **Efek Viral Baru & Cinema Optics**:
  - **Copilot / Cursor AI Ghost Text (`ghostText`)** — teks saran AI abu-abu transparan + badge `Tab ↹` muncul di depan kursor, lalu langsung menyala saat ditekan `Tab`.
  - **Git Diff Plot-Twist (`gitDiff`)** — baris lama berubah merah tercoret (`-` strikethrough) diikuti baris baru hijau (`+`) untuk lirik kontras/plot-twist.
  - **Ctrl+/ Block-Select Comment-Out (`commentOut`)** — baris kenangan ter-select biru sejenak + flash badge `Ctrl + /`, lalu berubah menjadi komentar redup `// ...` (atau `# ...` di Python).
  - **Bilingual Micro-Comment (`translationComment`)** — komentar terjemahan singkat miring di sisi kanan baris untuk lirik lagu asing/daerah.
  - **Live Typing di Panel `TERMINAL`** — perintah & pesan error akhir ikut diketik karakter per karakter lengkap dengan kursor blok berkedip saat wide zoom-out.
  - **Native FFmpeg Cinema Color Grading & Micro Film-Grain (`--grade auto`, `--grain`)** — karakter warna & grain 35mm halus per style diproses langsung di FFmpeg tanpa membebani CPU/RAM browser Chromium.
  - **Mid-Song IDE Tab Switch (`tabSwitches`)** — pindah tab file, prompt terminal, dan status bar otomatis saat beat drop/chorus (misal `2023.ts` → `2026.ts`).
  - **Word/Phrase Cadence Cues (`cadenceCues`)** — jangkar timing per kata/frasa agar pengetikan 100% nempel pada jeda vokal panjang atau rap/jedag-jedug cepat.
  - **Typo + Backspace Hook (`typo`)** — mengetik kata yang salah/emosional → jeda ragu → backspace cepat dengan smooth caret mundur → mengetik lirik aslinya.
  - **Auto-Closing Brackets (`autoCloseBrackets`)**, **Mechanical Keyboard SFX (`typingSfxVolume`)**, **Curved OLED Monitor**, **`f/1.4` Shallow DOF Blur**, **Auto-Clamped Popups & Hover Tooltips**, **`C³` 600Hz Physics Gimbal**, **VS Code Smooth Caret**, **Pure Keyboard `Enter`/`Tab` Autocomplete**, dan live FFT Status Bar equalizer.
- **100% Cross-Platform Node.js (`.mjs`), Audio Slicer (`-14 LUFS`) & Zero-Wait Scaffold**:
  - Seluruh CLI ditulis dalam Node.js ESM murni — jalan mulus di **Windows, macOS, dan Linux**.
  - **Auto Audio Slicer + Loudness Normalizer (`slice_audio.mjs`)** — potong klip sesuai durasi + normalisasi `-14 LUFS` standar TikTok/Reels (hemat RAM `useAudioData` hingga ~8×).
  - **Remix / Non-LRCLIB Onset Detector (`detect_onsets.mjs`)** — deteksi jeda/frasa vokal otomatis via FFmpeg (atau `whisper` lokal opsional) untuk lagu remix yang tidak ada di LRCLIB.
  - **Zero-Wait Runtime Cache** — menautkan cache `node_modules` & Chrome Headless Shell yang sudah ada sehingga proyek baru siap dalam `< 2 detik`.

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

- **Wajib**:
  - **Node.js 20+** — untuk menjalankan Remotion dan seluruh CLI `.mjs` cross-platform.
  - **FFmpeg** — untuk potong audio, normalisasi `-14 LUFS`, optik Curved OLED, dan encoding H.264 High@4.1 (`winget install Gyan.FFmpeg` di Windows / `brew install ffmpeg` di macOS / `sudo apt install ffmpeg` di Linux).
- **Otomatis (Tidak Perlu Install Manual)**:
  - **Remotion & Chrome Headless Shell (~131 MB)** — otomatis terpasang sekali oleh AI agent pada pembuatan video pertama, lalu otomatis di-cache dan dipakai ulang dalam `< 2 detik` untuk lagu-lagu berikutnya.
- **Opsional**:
  - **yt-dlp** — hanya dibutuhkan jika ingin mengunduh audio langsung dari YouTube URL (`pip install -U yt-dlp`).
  - **Whisper CLI lokal** — opsional untuk auto-transcribe timestamp lagu remix yang tidak ada di LRCLIB (`detect_onsets.mjs --whisper`).

---

## Cara Penggunaan

Setelah terpasang, cukup kirim judul lagu, potongan lirik, atau link YouTube ke AI agent kamu:

> *"Buat video lirik coding untuk Radiohead - Creep bagian outro chorus"*

Agent akan otomatis menjalankan alur berikut:
1. Memeriksa library musik lokal & metadata YouTube URL,
2. Mendeteksi style paling cocok (`01`–`10`) dan meminta konfirmasi pilihanmu,
3. Memotong audio + normalisasi `-14 LUFS` (`slice_audio.mjs`) dan menarik timestamp lirik `.lrc` (lokal / LRCLIB / `detect_onsets.mjs` untuk remix),
4. Melakukan Zero-Wait scaffold proyek & menulis kode orisinal sesuai code paradigm style pilihanmu (termasuk AI Ghost Text, Git Diff Plot-Twist, Tab Switch, Cadence Cues, Typo+Backspace, Auto-Closing Brackets, dan Mechanical SFX jika cocok),
5. Menjalankan `audit_song.mjs` (<1s) + 2×2 Safe-Zone preview sheet (`npm run preview:safe`) sebelum merender 1 file **Universal All-Device 30fps Curved-OLED Cinema-HD** + cover PNG lewat 1 perintah `npm run render:thumb`.

---

## Lisensi

MIT © 2026 [zmy16](https://github.com/zmy16)
