import { LanguageId, ThemePresetId, TokenKind } from './types';

export interface LanguagePreset {
  id: LanguageId;
  badgeText: string;
  label: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  runCmdPrefix: string;
}

export const LANGUAGE_PRESETS: Record<LanguageId, LanguagePreset> = {
  rust: {
    id: 'rust',
    badgeText: 'RS',
    label: 'Rust',
    accent: '#fb923c',
    accentBg: 'rgba(249, 115, 22, 0.22)',
    accentBorder: 'rgba(249, 115, 22, 0.5)',
    runCmdPrefix: 'cargo run --',
  },
  typescript: {
    id: 'typescript',
    badgeText: 'TS',
    label: 'TypeScript',
    accent: '#38bdf8',
    accentBg: 'rgba(56, 189, 248, 0.2)',
    accentBorder: 'rgba(56, 189, 248, 0.48)',
    runCmdPrefix: 'npx tsx',
  },
  python: {
    id: 'python',
    badgeText: 'PY',
    label: 'Python 3.13',
    accent: '#facc15',
    accentBg: 'rgba(250, 204, 21, 0.2)',
    accentBorder: 'rgba(250, 204, 21, 0.48)',
    runCmdPrefix: 'python',
  },
  go: {
    id: 'go',
    badgeText: 'GO',
    label: 'Go',
    accent: '#22d3ee',
    accentBg: 'rgba(34, 211, 238, 0.2)',
    accentBorder: 'rgba(34, 211, 238, 0.48)',
    runCmdPrefix: 'go run',
  },
};

export interface ThemePalette {
  id: ThemePresetId;
  bg: string;
  editorBg: string;
  chromeBg: string;
  chromeBorder: string;
  tabActiveBg: string;
  tabInactiveText: string;
  tabActiveText: string;
  breadcrumbText: string;
  lineNumDim: string;
  lineNumActive: string;
  activeLineBg: string;
  activeLineBorder: string;
  indentGuide: string;
  ambientNormal: [string, string];
  ambientError: [string, string];
  flareColor: string;
  errorRed: string;
  errorBg: string;
  errorBorder: string;
  warnAmber: string;
  warnBg: string;
  warnBorder: string;
  clockViolet: string;
  clockBg: string;
  clockBorder: string;
  tokens: Record<TokenKind, { color: string; glow: string }>;
}

const BASE_CHROME = {
  bg: '#030306',
  editorBg: '#07080f',
  chromeBg: '#0a0b14',
  chromeBorder: 'rgba(138, 152, 214, 0.13)',
  tabActiveBg: '#0d0f1b',
  tabInactiveText: 'rgba(148, 158, 196, 0.38)',
  tabActiveText: '#eef1ff',
  breadcrumbText: 'rgba(148, 158, 196, 0.58)',
  lineNumDim: 'rgba(116, 128, 170, 0.34)',
  lineNumActive: 'rgba(218, 226, 255, 0.9)',
  activeLineBg: 'rgba(72, 112, 255, 0.068)',
  activeLineBorder: 'rgba(110, 148, 255, 0.15)',
  indentGuide: 'rgba(130, 146, 200, 0.09)',
  errorRed: '#ff3b5c',
  errorBg: 'rgba(255, 42, 85, 0.16)',
  errorBorder: 'rgba(255, 59, 92, 0.44)',
  warnAmber: '#fbbf24',
  warnBg: 'rgba(251, 191, 36, 0.13)',
  warnBorder: 'rgba(251, 191, 36, 0.38)',
  clockViolet: '#c084fc',
  clockBg: 'rgba(168, 85, 247, 0.16)',
  clockBorder: 'rgba(192, 132, 252, 0.44)',
};

const MIDNIGHT_TOKENS: Record<TokenKind, { color: string; glow: string }> = {
  keyword: { color: '#ff3d7f', glow: 'rgba(255, 61, 127, 0.74)' },
  fn: { color: '#38e8ff', glow: 'rgba(56, 232, 255, 0.74)' },
  macro: { color: '#ff4f79', glow: 'rgba(255, 79, 121, 0.85)' },
  string: { color: '#ffc857', glow: 'rgba(255, 200, 87, 0.74)' },
  ident: { color: '#d0daff', glow: 'rgba(165, 180, 252, 0.56)' },
  lifetime: { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.8)' },
  type: { color: '#4ade80', glow: 'rgba(74, 222, 128, 0.68)' },
  punct: { color: '#8e9cc8', glow: 'rgba(142, 156, 200, 0.35)' },
  operator: { color: '#ff6b9d', glow: 'rgba(255, 107, 157, 0.68)' },
  comment: { color: '#a78bfa', glow: 'rgba(167, 139, 250, 0.7)' },
  errorText: { color: '#ff4d6d', glow: 'rgba(255, 59, 92, 0.88)' },
  warnText: { color: '#fcd34d', glow: 'rgba(252, 211, 77, 0.75)' },
};

export const THEME_PALETTES: Record<ThemePresetId, ThemePalette> = {
  'midnight-neon': {
    ...BASE_CHROME,
    id: 'midnight-neon',
    ambientNormal: ['56, 189, 248', '168, 85, 247'],
    ambientError: ['255, 52, 96', '192, 132, 252'],
    flareColor: 'rgba(255, 68, 118, 0.85)',
    tokens: MIDNIGHT_TOKENS,
  },
  'cyber-violet': {
    ...BASE_CHROME,
    id: 'cyber-violet',
    bg: '#04020a',
    editorBg: '#080514',
    chromeBg: '#0c081c',
    tabActiveBg: '#120c26',
    activeLineBg: 'rgba(168, 85, 247, 0.08)',
    activeLineBorder: 'rgba(192, 132, 252, 0.2)',
    ambientNormal: ['192, 132, 252', '56, 232, 255'],
    ambientError: ['244, 63, 94', '192, 132, 252'],
    flareColor: 'rgba(192, 132, 252, 0.9)',
    tokens: {
      ...MIDNIGHT_TOKENS,
      keyword: { color: '#e879f9', glow: 'rgba(232, 121, 249, 0.8)' },
      fn: { color: '#67e8f9', glow: 'rgba(103, 232, 249, 0.75)' },
      string: { color: '#fde047', glow: 'rgba(253, 224, 71, 0.72)' },
      ident: { color: '#e2d9ff', glow: 'rgba(196, 181, 253, 0.6)' },
    },
  },
  'crimson-heartbreak': {
    ...BASE_CHROME,
    id: 'crimson-heartbreak',
    bg: '#060204',
    editorBg: '#0c0508',
    chromeBg: '#12070c',
    tabActiveBg: '#190a11',
    activeLineBg: 'rgba(244, 63, 94, 0.08)',
    activeLineBorder: 'rgba(251, 113, 133, 0.2)',
    ambientNormal: ['244, 63, 94', '251, 146, 60'],
    ambientError: ['255, 32, 78', '244, 63, 94'],
    flareColor: 'rgba(255, 45, 85, 0.92)',
    tokens: {
      ...MIDNIGHT_TOKENS,
      keyword: { color: '#fb7185', glow: 'rgba(251, 113, 133, 0.8)' },
      fn: { color: '#fda4af', glow: 'rgba(253, 164, 175, 0.72)' },
      string: { color: '#fdba74', glow: 'rgba(253, 186, 116, 0.75)' },
      lifetime: { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.85)' },
      comment: { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.68)' },
    },
  },
  'emerald-rain': {
    ...BASE_CHROME,
    id: 'emerald-rain',
    bg: '#020606',
    editorBg: '#050c0e',
    chromeBg: '#071215',
    tabActiveBg: '#0a181c',
    activeLineBg: 'rgba(45, 212, 191, 0.07)',
    activeLineBorder: 'rgba(45, 212, 191, 0.18)',
    ambientNormal: ['45, 212, 191', '56, 189, 248'],
    ambientError: ['251, 113, 133', '45, 212, 191'],
    flareColor: 'rgba(45, 212, 191, 0.85)',
    tokens: {
      ...MIDNIGHT_TOKENS,
      keyword: { color: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.78)' },
      fn: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.74)' },
      string: { color: '#a7f3d0', glow: 'rgba(167, 243, 208, 0.7)' },
      lifetime: { color: '#818cf8', glow: 'rgba(129, 140, 248, 0.75)' },
      comment: { color: '#64748b', glow: 'rgba(100, 116, 139, 0.55)' },
    },
  },
  'amber-nostalgia': {
    ...BASE_CHROME,
    id: 'amber-nostalgia',
    bg: '#070503',
    editorBg: '#0e0a06',
    chromeBg: '#140f09',
    tabActiveBg: '#1b140d',
    activeLineBg: 'rgba(245, 158, 11, 0.075)',
    activeLineBorder: 'rgba(251, 191, 36, 0.19)',
    ambientNormal: ['251, 191, 36', '249, 115, 22'],
    ambientError: ['239, 68, 68', '245, 158, 11'],
    flareColor: 'rgba(251, 191, 36, 0.88)',
    tokens: {
      ...MIDNIGHT_TOKENS,
      keyword: { color: '#fb923c', glow: 'rgba(251, 146, 60, 0.8)' },
      fn: { color: '#fde047', glow: 'rgba(253, 224, 71, 0.74)' },
      string: { color: '#fed7aa', glow: 'rgba(254, 215, 170, 0.7)' },
      ident: { color: '#fef3c7', glow: 'rgba(253, 230, 138, 0.5)' },
      lifetime: { color: '#f472b6', glow: 'rgba(244, 114, 182, 0.75)' },
      comment: { color: '#d97706', glow: 'rgba(217, 119, 6, 0.6)' },
    },
  },
  'noir-glass': {
    ...BASE_CHROME,
    id: 'noir-glass',
    bg: '#030406',
    editorBg: '#06070a',
    chromeBg: '#080a0e',
    chromeBorder: 'rgba(203, 213, 225, 0.11)',
    tabActiveBg: '#0d1016',
    tabInactiveText: 'rgba(148, 163, 184, 0.36)',
    tabActiveText: '#f1f5f9',
    breadcrumbText: 'rgba(148, 163, 184, 0.52)',
    lineNumDim: 'rgba(100, 116, 139, 0.34)',
    lineNumActive: 'rgba(241, 245, 249, 0.92)',
    activeLineBg: 'rgba(148, 163, 184, 0.055)',
    activeLineBorder: 'rgba(203, 213, 225, 0.14)',
    indentGuide: 'rgba(148, 163, 184, 0.08)',
    ambientNormal: ['125, 211, 252', '148, 163, 184'],
    ambientError: ['255, 42, 75', '125, 211, 252'],
    flareColor: 'rgba(255, 42, 75, 0.92)',
    errorRed: '#ff2a4b',
    errorBg: 'rgba(255, 42, 75, 0.14)',
    errorBorder: 'rgba(255, 42, 75, 0.45)',
    warnAmber: '#e2c275',
    warnBg: 'rgba(226, 194, 117, 0.11)',
    warnBorder: 'rgba(226, 194, 117, 0.36)',
    tokens: {
      keyword: { color: '#94a3b8', glow: 'rgba(148, 163, 184, 0.45)' },
      fn: { color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.68)' },
      macro: { color: '#ff3b5c', glow: 'rgba(255, 59, 92, 0.88)' },
      string: { color: '#e2e8f0', glow: 'rgba(226, 232, 240, 0.62)' },
      ident: { color: '#f8fafc', glow: 'rgba(248, 250, 252, 0.48)' },
      lifetime: { color: '#a5b4fc', glow: 'rgba(165, 180, 252, 0.62)' },
      type: { color: '#6ee7b7', glow: 'rgba(110, 231, 183, 0.62)' },
      punct: { color: '#64748b', glow: 'rgba(100, 116, 139, 0.25)' },
      operator: { color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.5)' },
      comment: { color: '#64748b', glow: 'rgba(148, 163, 184, 0.42)' },
      errorText: { color: '#ff3b5c', glow: 'rgba(255, 42, 75, 0.9)' },
      warnText: { color: '#e2c275', glow: 'rgba(226, 194, 117, 0.65)' },
    },
  },
  'arctic-minimal': {
    ...BASE_CHROME,
    id: 'arctic-minimal',
    bg: '#03060c',
    editorBg: '#060a14',
    chromeBg: '#080e1a',
    chromeBorder: 'rgba(147, 197, 253, 0.14)',
    tabActiveBg: '#0c1526',
    activeLineBg: 'rgba(56, 189, 248, 0.06)',
    activeLineBorder: 'rgba(125, 211, 252, 0.18)',
    ambientNormal: ['56, 189, 248', '147, 197, 253'],
    ambientError: ['251, 113, 133', '56, 189, 248'],
    flareColor: 'rgba(125, 211, 252, 0.9)',
    tokens: {
      ...MIDNIGHT_TOKENS,
      keyword: { color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.72)' },
      fn: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)' },
      string: { color: '#e0f2fe', glow: 'rgba(224, 242, 254, 0.65)' },
      ident: { color: '#f1f5f9', glow: 'rgba(241, 245, 249, 0.45)' },
      type: { color: '#5eead4', glow: 'rgba(94, 234, 212, 0.68)' },
      comment: { color: '#64748b', glow: 'rgba(100, 116, 139, 0.45)' },
    },
  },
  'crt-matrix': {
    ...BASE_CHROME,
    id: 'crt-matrix',
    bg: '#010402',
    editorBg: '#020804',
    chromeBg: '#030d06',
    chromeBorder: 'rgba(74, 222, 128, 0.22)',
    tabActiveBg: '#05150a',
    tabInactiveText: 'rgba(74, 222, 128, 0.35)',
    tabActiveText: '#86efac',
    breadcrumbText: 'rgba(74, 222, 128, 0.56)',
    lineNumDim: 'rgba(74, 222, 128, 0.28)',
    lineNumActive: '#4ade80',
    activeLineBg: 'rgba(34, 197, 94, 0.08)',
    activeLineBorder: 'rgba(74, 222, 128, 0.24)',
    indentGuide: 'rgba(74, 222, 128, 0.1)',
    ambientNormal: ['34, 197, 94', '16, 185, 129'],
    ambientError: ['251, 191, 36', '239, 68, 68'],
    flareColor: 'rgba(74, 222, 128, 0.92)',
    errorRed: '#ff4444',
    errorBg: 'rgba(239, 68, 68, 0.16)',
    errorBorder: 'rgba(239, 68, 68, 0.52)',
    warnAmber: '#facc15',
    warnBg: 'rgba(250, 204, 21, 0.13)',
    warnBorder: 'rgba(250, 204, 21, 0.44)',
    tokens: {
      keyword: { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)' },
      fn: { color: '#86efac', glow: 'rgba(134, 239, 172, 0.8)' },
      macro: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.88)' },
      string: { color: '#bbf7d0', glow: 'rgba(187, 247, 208, 0.78)' },
      ident: { color: '#4ade80', glow: 'rgba(74, 222, 128, 0.72)' },
      lifetime: { color: '#34d399', glow: 'rgba(52, 211, 153, 0.78)' },
      type: { color: '#a3e635', glow: 'rgba(163, 230, 53, 0.8)' },
      punct: { color: '#16a34a', glow: 'rgba(22, 163, 74, 0.45)' },
      operator: { color: '#86efac', glow: 'rgba(134, 239, 172, 0.7)' },
      comment: { color: '#15803d', glow: 'rgba(21, 128, 61, 0.55)' },
      errorText: { color: '#ff5555', glow: 'rgba(255, 68, 68, 0.92)' },
      warnText: { color: '#fde047', glow: 'rgba(253, 224, 71, 0.8)' },
    },
  },
  'neovim-tokyo': {
    ...BASE_CHROME,
    id: 'neovim-tokyo',
    bg: '#06070c',
    editorBg: '#0b0d16',
    chromeBg: '#101320',
    chromeBorder: 'rgba(122, 162, 247, 0.16)',
    tabActiveBg: '#161a2b',
    activeLineBg: 'rgba(122, 162, 247, 0.075)',
    activeLineBorder: 'rgba(122, 162, 247, 0.2)',
    ambientNormal: ['122, 162, 247', '115, 218, 202'],
    ambientError: ['247, 118, 142', '187, 154, 247'],
    flareColor: 'rgba(122, 162, 247, 0.9)',
    errorRed: '#f7768e',
    errorBg: 'rgba(247, 118, 142, 0.14)',
    errorBorder: 'rgba(247, 118, 142, 0.42)',
    warnAmber: '#e0af68',
    warnBg: 'rgba(224, 175, 104, 0.12)',
    warnBorder: 'rgba(224, 175, 104, 0.36)',
    tokens: {
      keyword: { color: '#bb9af7', glow: 'rgba(187, 154, 247, 0.7)' },
      fn: { color: '#7aa2f7', glow: 'rgba(122, 162, 247, 0.72)' },
      macro: { color: '#f7768e', glow: 'rgba(247, 118, 142, 0.82)' },
      string: { color: '#9ece6a', glow: 'rgba(158, 206, 106, 0.65)' },
      ident: { color: '#c0caf5', glow: 'rgba(192, 202, 245, 0.48)' },
      lifetime: { color: '#ff9e64', glow: 'rgba(255, 158, 100, 0.72)' },
      type: { color: '#2ac3de', glow: 'rgba(42, 195, 222, 0.7)' },
      punct: { color: '#565f89', glow: 'rgba(86, 95, 137, 0.28)' },
      operator: { color: '#89ddff', glow: 'rgba(137, 221, 255, 0.58)' },
      comment: { color: '#565f89', glow: 'rgba(86, 95, 137, 0.42)' },
      errorText: { color: '#f7768e', glow: 'rgba(247, 118, 142, 0.88)' },
      warnText: { color: '#e0af68', glow: 'rgba(224, 175, 104, 0.68)' },
    },
  },
  'sakura-dream': {
    ...BASE_CHROME,
    id: 'sakura-dream',
    bg: '#08040d',
    editorBg: '#0f0818',
    chromeBg: '#160c22',
    chromeBorder: 'rgba(249, 168, 212, 0.18)',
    tabActiveBg: '#1d102c',
    activeLineBg: 'rgba(249, 168, 212, 0.08)',
    activeLineBorder: 'rgba(249, 168, 212, 0.24)',
    ambientNormal: ['249, 168, 212', '196, 181, 253'],
    ambientError: ['251, 113, 133', '244, 114, 182'],
    flareColor: 'rgba(249, 168, 212, 0.92)',
    errorRed: '#fb7185',
    errorBg: 'rgba(251, 113, 133, 0.16)',
    errorBorder: 'rgba(251, 113, 133, 0.45)',
    warnAmber: '#fde68a',
    warnBg: 'rgba(253, 230, 138, 0.13)',
    warnBorder: 'rgba(253, 230, 138, 0.38)',
    tokens: {
      keyword: { color: '#f472b6', glow: 'rgba(244, 114, 182, 0.8)' },
      fn: { color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.72)' },
      macro: { color: '#fb7185', glow: 'rgba(251, 113, 133, 0.85)' },
      string: { color: '#fef08a', glow: 'rgba(254, 240, 138, 0.72)' },
      ident: { color: '#fce7f3', glow: 'rgba(252, 231, 243, 0.55)' },
      lifetime: { color: '#c4b5fd', glow: 'rgba(196, 181, 253, 0.78)' },
      type: { color: '#f9a8d4', glow: 'rgba(249, 168, 212, 0.76)' },
      punct: { color: '#a78bfa', glow: 'rgba(167, 139, 250, 0.35)' },
      operator: { color: '#f9a8d4', glow: 'rgba(249, 168, 212, 0.65)' },
      comment: { color: '#c4b5fd', glow: 'rgba(196, 181, 253, 0.58)' },
      errorText: { color: '#fda4af', glow: 'rgba(251, 113, 133, 0.88)' },
      warnText: { color: '#fde68a', glow: 'rgba(253, 230, 138, 0.75)' },
    },
  },
};

export function makeTokenShadow(
  palette: ThemePalette,
  kind: TokenKind,
  intensity: number,
  scaleFactor = 1,
  singlePass = false
): string {
  const { glow } = palette.tokens[kind];
  const r1 = Math.round(8 * intensity * scaleFactor);
  if (intensity <= 0.01) return 'none';
  if (singlePass) return `0 0 ${r1}px ${glow}`;
  const r2 = Math.round(22 * intensity * scaleFactor);
  return `0 0 ${r1}px ${glow}, 0 0 ${r2}px ${glow}`;
}
