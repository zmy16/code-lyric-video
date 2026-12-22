export type TokenKind =
  | 'keyword'
  | 'fn'
  | 'macro'
  | 'string'
  | 'ident'
  | 'lifetime'
  | 'type'
  | 'punct'
  | 'operator'
  | 'comment'
  | 'errorText'
  | 'warnText';

export type StylePresetId =
  | 'midnight-velvet'
  | 'noir-zen'
  | 'cyber-tokyo'
  | 'crimson-crash'
  | 'crt-hacker'
  | 'arctic-frost'
  | 'amber-vinyl'
  | 'neovim-ghost'
  | 'emerald-rain'
  | 'sakura-dream';

export type ThemePresetId =
  | 'midnight-neon'
  | 'noir-glass'
  | 'cyber-violet'
  | 'crimson-heartbreak'
  | 'crt-matrix'
  | 'arctic-minimal'
  | 'amber-nostalgia'
  | 'neovim-tokyo'
  | 'emerald-rain'
  | 'sakura-dream';

export type LanguageId = 'rust' | 'typescript' | 'python' | 'go';

export type EditorStyleId =
  | 'vscode-classic'
  | 'zen-minimal'
  | 'neovim-hud'
  | 'terminal-tty'
  | 'cursor-ai'
  | 'apple-xcode';

export type PanelModeId = 'terminal' | 'problems' | 'none';

export type SurfaceFxId = 'none' | 'crt-scanlines' | 'film-grain' | 'sakura-bokeh';

export type CameraStyleId =
  | 'cinematic-tilt'
  | 'reverse-tilt'
  | 'dynamic-dutch'
  | 'macro-front'
  | 'floating-orbit';

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

export interface SquiggleSpec {
  startChar: number;
  endChar: number;
  severity: 'error' | 'warn';
  appearAtSec: number;
}

export interface InlineBadgeSpec {
  text: string;
  severity: 'error' | 'warn' | 'clock';
  appearAtSec: number;
}

export interface AutocompleteItem {
  badge: 'm' | 'f' | 't';
  label: string;
  detail: string;
}

export interface AutocompleteSpec {
  /** Character index inside the line where the completed word begins */
  anchorChar: number;
  /** Characters typed manually before Enter/Tab (e.g. 3 for "for" in "forgotten") */
  prefixChars?: number;
  /** Total character length of the full completed word (e.g. 9 for "forgotten") */
  completeLength?: number;
  showFromSec: number;
  /** Optional initial highlighted row before switching with keyboard Up/Down arrow */
  initialSelectedIndex?: number;
  /** Optional second when keyboard arrow switches selection to selectedIndex */
  selectSwitchAtSec?: number;
  /** Exact second when Enter/Tab completes the rest of the word instantaneously */
  acceptAtSec?: number;
  hideAtSec: number;
  selectedIndex: number;
  items: AutocompleteItem[];
}

export interface HoverTooltipSpec {
  anchorChar: number;
  showFromSec: number;
  hideAtSec: number;
  title: string;
  body: string;
  severity: 'error' | 'warn' | 'info';
}

export interface CameraHint {
  zoom: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  shake?: number;
  /** Enables horizontal neon anamorphic flare & subtle RGB split on climax lines */
  flare?: boolean;
  mode?: 'caret' | 'wide';
}

export interface HighlightSpanSpec {
  startChar: number;
  endChar: number;
  tone?: 'blue' | 'amber' | 'crimson';
  appearAtSec: number;
}

export interface TypoSpec {
  /** Character index inside the final line where temporary wrong text begins */
  atChar: number;
  /** Emotional or mistaken text typed first before hesitating and backspacing (e.g. "forgot you") */
  wrongText: string;
  /** Hesitation pause (sec) after finishing wrongText before hitting Backspace (default 0.34s) */
  pauseSec?: number;
  /** Duration (sec) to rapidly backspace wrongText (default 0.46s) */
  backspaceSec?: number;
}

export interface GhostTextSpec {
  /** Character index where AI inline ghost text begins (matches final line text from atChar) */
  atChar: number;
  /** Translucent Copilot/Cursor-style suggestion text accepted on Tab */
  text: string;
  /** Second when inline ghost text fades in ahead of caret */
  showFromSec: number;
  /** Exact second when Tab accepts the ghost text instantaneously */
  acceptAtSec: number;
}

export interface GitDiffSpec {
  /** 'removed' adds crimson diff wash, '-' gutter sign & strikethrough; 'added' adds emerald wash & '+' gutter */
  kind: 'removed' | 'added';
  /** Second when diff state activates (defaults to line.startSec) */
  activateAtSec?: number;
}

export interface CommentOutSpec {
  /** Second when VS Code blue block selection highlights the line before commenting it out */
  selectAtSec: number;
  /** Exact second when Ctrl+/ comments out the line into dimmed italic comment style */
  commentAtSec: number;
  /** Optional comment prefix override (defaults to '// ' for Rust/TS/Go, '# ' for Python) */
  prefix?: string;
}

export interface CadenceCueSpec {
  /** Character index inside the line's plain text */
  atChar: number;
  /** Exact vocal second when typing reaches atChar */
  atSec: number;
}

export interface TabSwitchSpec {
  /** Exact second (e.g. chorus / beat drop) when the IDE switches active file tab */
  atSec: number;
  fileName: string;
  secondaryTab?: string;
  functionBreadcrumb?: string;
  language?: LanguageId;
}

export interface SfxEvent {
  timeSec: number;
  kind: 'key1' | 'key2' | 'enter' | 'backspace';
}

export interface ScriptLine {
  id: string;
  lineNumber: number;
  indent: number;
  tokens: CodeToken[];
  startSec: number;
  endSec: number;
  preTyped?: boolean;
  /** If true, line types cleanly without hijacking camera pan/zoom (ideal for brief `}` lines) */
  cameraIgnore?: boolean;
  gitStatus?: 'added' | 'modified' | 'error';
  lyricSubtitle?: string;
  squiggle?: SquiggleSpec;
  inlineBadge?: InlineBadgeSpec;
  autocomplete?: AutocompleteSpec;
  hoverTooltip?: HoverTooltipSpec;
  /** Optional VS Code word selection / occurrence highlight boxes */
  highlightSpans?: HighlightSpanSpec[];
  /** Optional viral Typo -> Hesitation Pause -> Backspace -> Real Lyric choreography */
  typo?: TypoSpec;
  /** Optional Copilot/Cursor inline AI ghost text -> Tab accept */
  ghostText?: GhostTextSpec;
  /** Optional Git Diff plot-twist highlight ('removed' strikethrough or 'added' emerald) */
  gitDiff?: GitDiffSpec;
  /** Optional VS Code Ctrl+/ block-select -> comment-out moment (ideal for letting-go lines) */
  commentOut?: CommentOutSpec;
  /** Optional subtle inline bilingual translation micro-comment (e.g. 'kau pikir aku sudah lupa?') */
  translationComment?: string;
  /** Optional word/phrase-level timing anchors for exact vocal cadence sync */
  cadenceCues?: CadenceCueSpec[];
  camera: CameraHint;
}

export interface TerminalLogLine {
  appearAtSec: number;
  kind: 'cmd' | 'warn' | 'error' | 'note' | 'dim';
  prefix?: string;
  text: string;
  /** Optional file/line location for VS Code PROBLEMS drawer mode */
  location?: string;
}

export interface SongScript {
  id: string;
  title: string;
  songCredit: string;
  defaultStylePreset?: StylePresetId;
  defaultLanguage: LanguageId;
  defaultTheme: ThemePresetId;
  defaultEditorStyle?: EditorStyleId;
  defaultPanelMode?: PanelModeId;
  defaultFileName: string;
  defaultSecondaryTab: string;
  functionBreadcrumb: string;
  durationSec: number;
  defaultAudioStartSec: number;
  terminalRevealSec: number;
  wideZoomOutSec: number;
  lines: ScriptLine[];
  terminalLogs: TerminalLogLine[];
  /** Optional mid-song IDE tab switches (e.g. 2023.ts -> 2026.ts on beat drop) */
  tabSwitches?: TabSwitchSpec[];
}

const plainTextCache = new WeakMap<ScriptLine, string>();

export function getLinePlainText(line: ScriptLine): string {
  const cached = plainTextCache.get(line);
  if (cached !== undefined) return cached;
  const text = line.tokens.map((t) => t.text).join('');
  plainTextCache.set(line, text);
  return text;
}
