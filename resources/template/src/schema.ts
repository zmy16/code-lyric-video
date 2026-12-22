import { z } from 'zod';

export const CodeLyricPropsSchema = z.object({
  compositionKey: z.enum(['main', 'alt']).describe('Pilih skrip komposisi lagu (main / alt)'),
  stylePreset: z
    .enum([
      'midnight-velvet',
      'noir-zen',
      'cyber-tokyo',
      'crimson-crash',
      'crt-hacker',
      'arctic-frost',
      'amber-vinyl',
      'neovim-ghost',
      'emerald-rain',
      'sakura-dream',
    ])
    .describe('Pilih 1 dari 10 Signature Cinema Style (otomatis atur tema, IDE chrome, panel, kamera & FX)'),
  usePresetVisuals: z
    .boolean()
    .describe('True = otomatis pakai semua visual dari stylePreset; False = pakai kustomisasi manual di bawah'),
  language: z
    .enum(['rust', 'typescript', 'python', 'go'])
    .describe('Badge bahasa & ikon IDE'),
  theme: z
    .enum([
      'midnight-neon',
      'noir-glass',
      'cyber-violet',
      'crimson-heartbreak',
      'crt-matrix',
      'arctic-minimal',
      'amber-nostalgia',
      'neovim-tokyo',
      'emerald-rain',
      'sakura-dream',
    ])
    .describe('Override tema warna OLED (aktif jika usePresetVisuals = false)'),
  editorStyle: z
    .enum([
      'vscode-classic',
      'zen-minimal',
      'neovim-hud',
      'terminal-tty',
      'cursor-ai',
      'apple-xcode',
    ])
    .describe('Override gaya window IDE (aktif jika usePresetVisuals = false)'),
  panelMode: z
    .enum(['terminal', 'problems', 'none'])
    .describe('Override mode panel bawah (terminal, problems, atau none)'),
  surfaceFx: z
    .enum(['none', 'crt-scanlines', 'film-grain', 'sakura-bokeh'])
    .describe('Override efek permukaan layar (none, crt-scanlines, film-grain, sakura-bokeh)'),
  cameraStyle: z
    .enum([
      'cinematic-tilt',
      'reverse-tilt',
      'dynamic-dutch',
      'macro-front',
      'floating-orbit',
    ])
    .describe('Override style angle kamera 3D'),
  showMinimap: z.boolean().describe('Tampilkan Code Minimap di tepi kanan'),
  showStatusBar: z.boolean().describe('Tampilkan Status Bar dengan error counter & live FFT equalizer'),
  showGitGutter: z.boolean().describe('Tampilkan indikator garis git diff di sisi kiri'),
  username: z.string().min(1).max(24).describe('Nama kreator / handle di header & terminal'),
  fileName: z.string().min(1).max(32).describe('Nama file tab aktif (contoh: creep.ts)'),
  secondaryTab: z.string().min(1).max(32).describe('Nama tab kedua yang tidak aktif'),
  songCredit: z.string().max(48).describe('Teks credit kecil di bawah frame (kosongkan agar bersih tanpa watermark)'),
  audioFile: z.string().describe('Nama file audio di folder public/ (kosongkan jika tanpa audio)'),
  audioStartSec: z.number().min(0).max(600).step(0.05).describe('Detik mulai potongan lagu pada file audio'),
  timingOffsetSec: z.number().min(-5).max(5).step(0.05).describe('Geser timing semua ketikan (+/- detik)'),
  muteAudio: z.boolean().describe('Matikan audio (berguna jika ingin tempel sound langsung di TikTok/Reels)'),
  audioVolume: z.number().min(0).max(1).step(0.05).describe('Volume audio (0.0 - 1.0)'),
  glowIntensity: z.number().min(0.2).max(2.0).step(0.05).describe('Intensitas neon bloom'),
  reflectionOpacity: z.number().min(0).max(0.7).step(0.02).describe('Opasitas refleksi kaca di bawah kode'),
  cameraTilt: z.number().min(0).max(1.6).step(0.05).describe('Intensitas sudut 3D kamera'),
  dofStrength: z.number().min(0).max(2.0).step(0.05).describe('Intensitas blur sinematik f/1.4 (0 = tajam semua)'),
  chromaticBoost: z.number().min(0).max(2.0).step(0.05).describe('Intensitas anamorphic flare saat klimaks'),
  targetFps: z.enum(['30', '60', '120']).describe('Frame rate render: 30 (Universal Anti-Lag TikTok/Reels HD, default), 60, atau 120'),
  autoCloseBrackets: z.boolean().describe('Auto-closing brackets & quotes seperti VS Code asli'),
  typingSfxVolume: z.number().min(0).max(0.5).step(0.02).describe('Volume klik keyboard mekanikal (0 = off, 0.12 = lembut)'),
  showSubtitles: z.boolean().describe('Tampilkan bisikan lirik kecil di bawah frame'),
  showSafeZone: z.boolean().default(false).describe('Overlay garis bantu Safe-Zone TikTok/Reels/Shorts (khusus preview, matikan saat render final!)'),
  clockBadge: z.string().max(12).describe('Jam tengah malam (contoh: 03:26, kosongkan jika tidak perlu)'),
});

export type CodeLyricProps = z.infer<typeof CodeLyricPropsSchema>;
