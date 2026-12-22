import React from 'react';
import { interpolate, spring } from 'remotion';
import {
  computeAutoCloseSuffix,
  getEffectiveBadgeAppearSec,
  smootherstep,
} from '../gimbal';
import {
  CHAR_WIDTH_1X,
  FONT_SIZE_1X,
  GUTTER_WIDTH_1X,
  LINE_HEIGHT_1X,
  R,
  STAGE_WIDTH_1X,
} from '../layout';
import { makeTokenShadow, ThemePalette } from '../themes';
import { CodeToken, getLinePlainText, LanguageId, ScriptLine, TokenKind } from '../types';

export const FONT_SIZE = FONT_SIZE_1X * R;
export const CHAR_WIDTH = CHAR_WIDTH_1X * R;
export const LINE_HEIGHT = LINE_HEIGHT_1X * R;
export const GUTTER_WIDTH = GUTTER_WIDTH_1X * R;

interface CodeLineProps {
  line: ScriptLine;
  typedCount: number;
  keystrokeTimes: number[];
  caretPos: number;
  caretVel: number;
  isActive: boolean;
  /** Smooth 0..1 active cross-fade weight so highlight bar & caret glide without 1-frame snap */
  activeWeight: number;
  /** Optical shallow depth-of-field blur in 1x px (0 on active line & wide shot, smooth bokeh on outer lines) */
  dofBlurPx: number;
  hasStarted: boolean;
  timeSec: number;
  fps: number;
  palette: ThemePalette;
  glowIntensity: number;
  reflectionOpacity: number;
  vocalEnergy: number;
  bassEnergy: number;
  showGitGutter: boolean;
  chromaticBoost: number;
  clockBadge: string;
  /** Optional viral Typo + Backspace text override */
  overrideText?: string;
  wrongCharStart?: number;
  isBackspacing?: boolean;
  /** Render translucent VS Code auto-closing pairs (e.g. `")`, `))`) right of the caret */
  autoCloseBrackets?: boolean;
  /** Active language for language-aware commentOut prefix ('// ' vs '# ') */
  language?: LanguageId;
  /** Active camera X & zoom in 1x stage coords for automatic anti-clipping tooltip clamping */
  camX?: number;
  camZoom?: number;
  viewportWidth?: number;
}

interface CharItem {
  char: string;
  kind: TokenKind;
  index: number;
}

function flattenVisibleChars(tokens: CodeToken[], count: number): CharItem[] {
  const result: CharItem[] = [];
  let idx = 0;
  for (const tok of tokens) {
    for (let i = 0; i < tok.text.length && idx < count; i++) {
      result.push({ char: tok.text[i], kind: tok.kind, index: idx });
      idx++;
    }
    if (idx >= count) break;
  }
  return result;
}

function getTokenKindAtCount(tokens: CodeToken[], count: number): TokenKind {
  let cursor = 0;
  let lastKind: TokenKind = tokens[0]?.kind ?? 'ident';
  const targetIdx = Math.max(0, count - 1);
  for (const tok of tokens) {
    lastKind = tok.kind;
    if (targetIdx < cursor + tok.text.length) return tok.kind;
    cursor += tok.text.length;
  }
  return lastKind;
}

/**
 * Explicit SVG wavy squiggle path at native 2x Retina resolution (100% GPU-compositor safe).
 */
function buildWavePath(widthPx: number, period = 11 * R, amplitude = 2.6 * R): string {
  const midY = 4.5 * R;
  const half = period / 2;
  let d = `M 0 ${midY}`;
  let x = 0;
  let dir = -1;
  while (x < widthPx) {
    const cx = x + half * 0.5;
    const nx = Math.min(widthPx, x + half);
    const cy = midY + dir * amplitude * 1.45;
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)}, ${nx.toFixed(1)} ${midY}`;
    x += half;
    dir *= -1;
  }
  return d;
}

export const CodeLine: React.FC<CodeLineProps> = ({
  line,
  typedCount,
  keystrokeTimes,
  caretPos,
  caretVel,
  isActive,
  activeWeight,
  dofBlurPx,
  hasStarted,
  timeSec,
  fps,
  palette,
  glowIntensity,
  reflectionOpacity,
  vocalEnergy,
  bassEnergy,
  showGitGutter,
  chromaticBoost,
  clockBadge,
  overrideText,
  wrongCharStart = -1,
  isBackspacing = false,
  autoCloseBrackets = true,
  language = 'typescript',
  camX = STAGE_WIDTH_1X * 0.5,
  camZoom = 1,
  viewportWidth = 1080,
}) => {
  if (!hasStarted && !line.preTyped && activeWeight <= 0.01) {
    return (
      <div
        style={{
          height: LINE_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
        }}
      />
    );
  }

  const fullText = getLinePlainText(line);
  const maxWidthPx = Math.max(fullText.length, overrideText?.length ?? 0) * CHAR_WIDTH;
  const fullWidthPx = fullText.length * CHAR_WIDTH;
  const indentPx = line.indent * CHAR_WIDTH;

  const isLineComplete = line.preTyped || (typedCount >= fullText.length && overrideText === undefined);
  // Fast token-grouped path for settled lines (10 of 11 lines!): cuts ~900 per-char <span>s down to ~65!
  const isSettledLine =
    line.preTyped || (isLineComplete && timeSec > line.endSec + 0.08);

  const visibleChars: Array<CharItem & { isWrong?: boolean }> = isSettledLine
    ? []
    : overrideText !== undefined && wrongCharStart >= 0
    ? [
        ...flattenVisibleChars(line.tokens, Math.min(wrongCharStart, overrideText.length)),
        ...overrideText
          .slice(wrongCharStart)
          .split('')
          .map((ch, idx) => ({
            char: ch,
            kind: 'errorText' as TokenKind,
            index: wrongCharStart + idx,
            isWrong: true,
          })),
      ]
    : flattenVisibleChars(line.tokens, typedCount);

  const activeTypedText = isSettledLine ? fullText : visibleChars.map((c) => c.char).join('');
  const gt = line.ghostText;
  const showGhostText =
    Boolean(gt && gt.text.length > 0) &&
    !isSettledLine &&
    overrideText === undefined &&
    timeSec >= gt!.showFromSec &&
    timeSec < gt!.acceptAtSec &&
    typedCount >= Math.max(0, gt!.atChar - 1);
  const ghostOpacity = showGhostText
    ? smootherstep((timeSec - gt!.showFromSec) / 0.16) * Math.max(0.55, activeWeight)
    : 0;

  const autoCloseSuffix =
    !isSettledLine && !showGhostText && autoCloseBrackets && !line.preTyped && activeWeight > 0.15
      ? computeAutoCloseSuffix(fullText, activeTypedText, overrideText !== undefined)
      : '';

  const gitDiffAt = line.gitDiff?.activateAtSec ?? line.startSec;
  const gitDiffProgress = line.gitDiff
    ? interpolate(timeSec, [gitDiffAt, gitDiffAt + 0.24], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const isDiffRemoved = line.gitDiff?.kind === 'removed' && gitDiffProgress > 0.02;
  const isDiffAdded = line.gitDiff?.kind === 'added' && gitDiffProgress > 0.02;

  // Optional VS Code Ctrl+/ block-select -> comment-out choreography
  const co = line.commentOut;
  const isCommentSelecting = Boolean(co && timeSec >= co.selectAtSec && timeSec < co.commentAtSec);
  const commentSelectOpacity = isCommentSelecting
    ? interpolate(timeSec, [co!.selectAtSec, co!.selectAtSec + 0.14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const commentOutProgress = co
    ? interpolate(timeSec, [co.commentAtSec, co.commentAtSec + 0.22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const isCommentedOut = commentOutProgress > 0.02;
  const commentPrefix = co?.prefix ?? (language === 'python' ? '# ' : '// ');
  const commentKeycapOpacity =
    co && timeSec >= co.commentAtSec - 0.18 && timeSec <= co.commentAtSec + 0.55
      ? interpolate(
          timeSec,
          [co.commentAtSec - 0.18, co.commentAtSec - 0.02, co.commentAtSec + 0.34, co.commentAtSec + 0.55],
          [0, 1, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  // Optional subtle inline bilingual translation micro-comment (fades in after line finishes typing)
  const transCommentStart = line.preTyped ? 0.2 : line.endSec + 0.08;
  const transCommentOpacity =
    line.translationComment && isLineComplete && timeSec >= transCommentStart
      ? interpolate(timeSec, [transCommentStart, transCommentStart + 0.28], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const commentShiftPx = isCommentedOut ? commentPrefix.length * CHAR_WIDTH * commentOutProgress : 0;

  const activeKind =
    overrideText !== undefined && wrongCharStart >= 0 && overrideText.length > wrongCharStart
      ? 'errorText'
      : getTokenKindAtCount(line.tokens, typedCount);
  const caretColor = palette.tokens[activeKind]?.color ?? '#ffc857';
  const caretGlow = palette.tokens[activeKind]?.glow ?? 'rgba(255, 200, 87, 0.85)';

  // VS Code Smooth Caret position (crisp ~70ms critically-damped glide per keystroke, then clean rest!)
  const caretLocalPx = Math.max(0, Math.min(maxWidthPx, caretPos * CHAR_WIDTH));

  const isRecentlyTyping =
    !line.preTyped && timeSec >= line.startSec && timeSec <= line.endSec + 0.15;
  const caretOpacity =
    activeWeight *
    (isRecentlyTyping
      ? 1
      : 0.5 + 0.5 * Math.abs(Math.sin(timeSec * Math.PI * 1.8)));

  // Subtle motion-blur ghost behind caret ONLY during the ~70ms keystroke dart (matches multo.rs!)
  const dartNorm = Math.min(1, caretVel / 18);
  const trailWidthPx = dartNorm > 0.06 ? Math.round((8 + dartNorm * 24) * R) : 0;

  const effectiveGlow = glowIntensity * (1 + bassEnergy * 0.16 + vocalEnergy * 0.18);

  const squiggleVisibleChars = line.squiggle
    ? Math.max(0, Math.min(line.squiggle.endChar, typedCount) - line.squiggle.startChar)
    : 0;
  const squiggleProgress =
    line.squiggle && squiggleVisibleChars > 0
      ? interpolate(
          timeSec,
          [line.squiggle.appearAtSec, line.squiggle.appearAtSec + 0.24],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  const squiggleFullWidth = line.squiggle
    ? Math.max(0, squiggleVisibleChars * CHAR_WIDTH)
    : 0;

  const effectiveBadgeAppearSec = getEffectiveBadgeAppearSec(line);
  const badgeEnter =
    line.inlineBadge && isLineComplete && timeSec >= effectiveBadgeAppearSec
      ? spring({
          frame: Math.max(0, Math.round((timeSec - effectiveBadgeAppearSec) * fps)),
          fps,
          config: { damping: 20, stiffness: 170, mass: 0.9 },
        })
      : 0;

  const badgeText =
    line.inlineBadge?.text === '__CLOCK__'
      ? `☾ ${clockBadge || '02:22'}`
      : line.inlineBadge?.text ?? '';

  const lineReflectionOpacity =
    reflectionOpacity * (0.6 + activeWeight * (0.68 + bassEnergy * 0.16));

  const gitOpacity =
    showGitGutter && line.gitStatus
      ? interpolate(timeSec, [line.startSec, line.startSec + 0.35], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const gitColor =
    line.gitStatus === 'error'
      ? palette.errorRed
      : line.gitStatus === 'modified'
      ? palette.warnAmber
      : '#4ade80';

  const flareStrength =
    isActive && line.camera.flare && chromaticBoost > 0.05
      ? interpolate(
          timeSec,
          [line.startSec, line.startSec + 0.45, line.endSec + 0.3, line.endSec + 1.1],
          [0, 1, 0.85, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        ) * Math.min(1.5, chromaticBoost)
      : 0;

  const guideCount = Math.floor(line.indent / 2);
  const textLineHeight = Math.round(FONT_SIZE * 1.24);

  // Per-character soft 48ms keystroke emergence (whole glyph appears softly — real human typing!)
  const keystrokeFadeSec = 0.048;

  const dofOpacity = dofBlurPx > 0.1 ? Math.max(0.54, 1 - dofBlurPx * 0.1) : 1;
  const useSinglePassGlow = !isActive;

  return (
    <div
      style={{
        height: LINE_HEIGHT,
        display: 'flex',
        alignItems: 'flex-start',
        paddingTop: 10 * R,
        position: 'relative',
        boxSizing: 'border-box',
        filter: dofBlurPx > 0.08 ? `blur(${(dofBlurPx * R).toFixed(2)}px)` : 'none',
        opacity: dofOpacity,
      }}
    >
      {/* Smooth Cross-Fading Active Line Highlight Bar */}
      {activeWeight > 0.01 && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: palette.activeLineBg,
            borderTop: `${R}px solid ${palette.activeLineBorder}`,
            borderBottom: `${R}px solid ${palette.activeLineBorder}`,
            opacity: activeWeight,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Optional Git Diff Plot-Twist Row Wash ('removed' crimson / 'added' emerald) */}
      {gitDiffProgress > 0.01 && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: isDiffRemoved
              ? 'rgba(248, 81, 73, 0.14)'
              : 'rgba(63, 185, 80, 0.13)',
            borderLeft: `${3 * R}px solid ${
              isDiffRemoved ? 'rgba(248, 81, 73, 0.85)' : 'rgba(63, 185, 80, 0.85)'
            }`,
            opacity: gitDiffProgress,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Glowing Git Diff Gutter Bar */}
      {gitOpacity > 0.01 && (
        <span
          style={{
            position: 'absolute',
            left: 8 * R,
            top: 12 * R,
            width: 3.5 * R,
            height: textLineHeight - 4 * R,
            borderRadius: 2 * R,
            backgroundColor: gitColor,
            opacity: (0.5 + activeWeight * 0.45) * gitOpacity,
            boxShadow: `0 0 ${Math.round(10 * R * effectiveGlow)}px ${gitColor}`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Horizontal Anamorphic Lens Flare Streak on Climax Lines */}
      {flareStrength > 0.02 && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 26 * R,
            height: 4 * R,
            background: `linear-gradient(90deg, transparent 5%, ${palette.flareColor} 45%, #ffffff 50%, ${palette.flareColor} 55%, transparent 95%)`,
            opacity: flareStrength * (0.4 + bassEnergy * 0.22),
            filter: `blur(${3 * R}px)`,
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />
      )}

      {/* Line number gutter */}
      <div
        style={{
          width: GUTTER_WIDTH,
          paddingRight: 26 * R,
          boxSizing: 'border-box',
          textAlign: 'right',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 20 * R,
          lineHeight: `${textLineHeight}px`,
          color: isDiffRemoved
            ? 'rgba(248, 81, 73, 0.92)'
            : isDiffAdded
            ? 'rgba(74, 222, 128, 0.92)'
            : activeWeight > 0.5
            ? palette.lineNumActive
            : palette.lineNumDim,
          textShadow:
            activeWeight > 0.05
              ? `0 0 ${Math.round(10 * R * effectiveGlow)}px rgba(180, 200, 255, ${(
                  0.55 * activeWeight
                ).toFixed(2)})`
              : 'none',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        {isDiffRemoved ? `- ${String(line.lineNumber).padStart(2, '0')}` : isDiffAdded ? `+ ${String(line.lineNumber).padStart(2, '0')}` : String(line.lineNumber).padStart(2, '0')}
      </div>

      {/* Code Content + Real Human Keystrokes + VS Code Smooth Caret + Reflection */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          height: LINE_HEIGHT - 10 * R,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: FONT_SIZE,
          lineHeight: `${textLineHeight}px`,
          fontWeight: 500,
          whiteSpace: 'pre',
        }}
      >
        {/* Subtle vertical indent guides */}
        {Array.from({ length: guideCount }).map((_, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              left: idx * 2 * CHAR_WIDTH + 2 * R,
              top: -10 * R,
              height: LINE_HEIGHT,
              width: R,
              backgroundColor: palette.indentGuide,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Optional VS Code Block Selection Highlight right before Ctrl+/ Comment-Out */}
        {commentSelectOpacity > 0.01 && (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx - 4 * R,
              top: -2 * R,
              width: fullWidthPx + 10 * R,
              height: textLineHeight + 4 * R,
              borderRadius: 5 * R,
              backgroundColor: 'rgba(56, 189, 248, 0.22)',
              border: `${R}px solid rgba(56, 189, 248, 0.52)`,
              opacity: commentSelectOpacity,
              pointerEvents: 'none',
              zIndex: 2,
            }}
          />
        )}

        {/* Optional VS Code Word Selection / Occurrence Highlight Boxes (NEVER draws over untyped air!) */}
        {line.highlightSpans &&
          overrideText === undefined &&
          line.highlightSpans.map((span, sIdx) => {
            const spanLastIdx = Math.max(0, Math.min(fullText.length - 1, span.endChar - 1));
            const effectiveHlStart = line.preTyped
              ? span.appearAtSec
              : Math.max(span.appearAtSec, (keystrokeTimes[spanLastIdx] ?? line.endSec) + 0.03);
            const hlEnter =
              typedCount >= span.endChar && timeSec >= effectiveHlStart
                ? spring({
                    frame: Math.max(0, Math.round((timeSec - effectiveHlStart) * fps)),
                    fps,
                    config: { damping: 20, stiffness: 190, mass: 0.8 },
                  })
                : 0;
            if (hlEnter <= 0.01) return null;
            const bg =
              span.tone === 'amber'
                ? 'rgba(251, 191, 36, 0.2)'
                : span.tone === 'crimson'
                ? 'rgba(255, 59, 92, 0.22)'
                : 'rgba(56, 189, 248, 0.2)';
            const border =
              span.tone === 'amber'
                ? 'rgba(251, 191, 36, 0.58)'
                : span.tone === 'crimson'
                ? 'rgba(255, 59, 92, 0.62)'
                : 'rgba(56, 189, 248, 0.56)';
            return (
              <span
                key={`hl-${sIdx}`}
                aria-hidden
                style={{
                  position: 'absolute',
                  left: indentPx + span.startChar * CHAR_WIDTH - 3 * R,
                  top: -2 * R,
                  width: (span.endChar - span.startChar) * CHAR_WIDTH + 6 * R,
                  height: textLineHeight + 4 * R,
                  borderRadius: 5 * R,
                  backgroundColor: bg,
                  border: `${R}px solid ${border}`,
                  opacity: hlEnter,
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
            );
          })}

        {/* Main Code Row: token-grouped fast path for settled lines (13x fewer DOM nodes!), per-char emergence ONLY on actively typing line */}
        {(isSettledLine || visibleChars.length > 0) && (
          <div
            style={{
              position: 'absolute',
              left: indentPx,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              zIndex: 3,
              opacity: isCommentedOut
                ? 1 - 0.44 * commentOutProgress
                : isDiffRemoved
                ? 1 - 0.28 * gitDiffProgress
                : 1,
              fontStyle: isCommentedOut ? 'italic' : 'normal',
              textDecoration: isDiffRemoved ? 'line-through' : 'none',
              textDecorationColor: isDiffRemoved ? 'rgba(248, 81, 73, 0.72)' : undefined,
              textDecorationThickness: isDiffRemoved ? `${2 * R}px` : undefined,
            }}
          >
            {isCommentedOut && (
              <span
                style={{
                  color: palette.tokens.comment.color,
                  opacity: commentOutProgress,
                  fontStyle: 'italic',
                }}
              >
                {commentPrefix}
              </span>
            )}
            {isSettledLine
              ? line.tokens.map((tok, tIdx) => (
                  <span
                    key={`t-${tIdx}`}
                    style={{
                      color: isCommentedOut
                        ? palette.tokens.comment.color
                        : palette.tokens[tok.kind].color,
                      textShadow: isCommentedOut
                        ? 'none'
                        : makeTokenShadow(
                            palette,
                            tok.kind,
                            effectiveGlow * (0.72 + activeWeight * 0.46),
                            R,
                            useSinglePassGlow
                          ),
                      fontStyle: tok.kind === 'comment' || isCommentedOut ? 'italic' : 'normal',
                    }}
                  >
                    {tok.text}
                  </span>
                ))
              : visibleChars.map((item) => {
                  const tokColor = palette.tokens[item.kind].color;
                  const baseShadow = makeTokenShadow(
                    palette,
                    item.kind,
                    effectiveGlow * (0.72 + activeWeight * 0.46),
                    R,
                    useSinglePassGlow
                  );

                  const age = Math.max(0, timeSec - (keystrokeTimes[item.index] ?? 0));
                  const appear =
                    age >= keystrokeFadeSec ? 1 : smootherstep(age / keystrokeFadeSec);
                  // Subtle brief phosphor illumination right as the smooth caret darts across this letter
                  const sheen = age < 0.065 ? Math.pow(1 - age / 0.065, 2) : 0;

                  return (
                    <span
                      key={item.index}
                      style={{
                        color: tokColor,
                        opacity: item.isWrong
                          ? isBackspacing
                            ? 0.72
                            : 0.92
                          : 0.25 + 0.75 * appear,
                        textDecoration: item.isWrong ? 'line-through' : 'none',
                        textDecorationColor: item.isWrong ? 'rgba(255, 59, 92, 0.55)' : undefined,
                        textShadow:
                          sheen > 0.05
                            ? `${baseShadow}, 0 0 ${Math.round(
                                14 * R * sheen
                              )}px rgba(255, 255, 255, ${(0.55 * sheen).toFixed(2)})`
                            : baseShadow,
                        fontStyle: item.kind === 'comment' ? 'italic' : 'normal',
                      }}
                    >
                      {item.char}
                    </span>
                  );
                })}
          </div>
        )}

        {/* Copilot / Cursor Inline AI Ghost Text Completion (press Tab to accept) */}
        {showGhostText && ghostOpacity > 0.01 && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx + Math.max(caretLocalPx, visibleChars.length * CHAR_WIDTH) + 8 * R,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10 * R,
              color: 'rgba(176, 194, 224, 0.46)',
              fontStyle: 'italic',
              opacity: ghostOpacity,
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            <span>{gt!.text}</span>
            <span
              style={{
                fontStyle: 'normal',
                fontFamily: "'Inter', sans-serif",
                fontSize: 13 * R,
                fontWeight: 700,
                letterSpacing: '0.03em',
                padding: `${2 * R}px ${7 * R}px`,
                borderRadius: 5 * R,
                color: 'rgba(203, 213, 225, 0.72)',
                backgroundColor: 'rgba(148, 163, 184, 0.14)',
                border: `${R}px solid rgba(148, 163, 184, 0.28)`,
              }}
            >
              Tab ↹
            </span>
          </div>
        )}

        {/* Authentic VS Code Auto-Closing Bracket / Quote Ghost Pairs right after the Caret */}
        {autoCloseSuffix.length > 0 && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx + Math.max(caretLocalPx, visibleChars.length * CHAR_WIDTH) + 9 * R,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              color: palette.tokens.punct.color,
              opacity: 0.44 * activeWeight,
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            {autoCloseSuffix}
          </div>
        )}

        {/* Authentic VS Code Smooth Caret (darts smoothly in ~70ms on each keystroke, rests cleanly between) */}
        {caretOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx + caretLocalPx,
              top: 0,
              height: textLineHeight,
              display: 'flex',
              alignItems: 'center',
              opacity: caretOpacity,
              pointerEvents: 'none',
              zIndex: 6,
            }}
          >
            {/* Subtle motion-blur ghost trail visible ONLY while the caret darts across a newly typed letter */}
            {trailWidthPx > 0 && (
              <span
                style={{
                  position: 'absolute',
                  right: 2 * R,
                  top: 3 * R,
                  width: trailWidthPx,
                  height: textLineHeight - 6 * R,
                  background: `linear-gradient(to left, rgba(255, 255, 255, 0.36) 0%, ${caretGlow} 42%, transparent 100%)`,
                  filter: `blur(${2.5 * R}px)`,
                  opacity: 0.55 * dartNorm,
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Incandescent White-Core Caret Bar */}
            <span
              style={{
                display: 'inline-block',
                position: 'relative',
                width: 5 * R,
                height: Math.round(FONT_SIZE * 1.24),
                borderRadius: 2.5 * R,
                backgroundColor: '#ffffff',
                boxShadow: `0 0 ${Math.round(9 * R * effectiveGlow)}px #ffffff, 0 0 ${Math.round(
                  20 * R * effectiveGlow
                )}px ${caretColor}, 0 0 ${Math.round(42 * R * effectiveGlow)}px ${caretGlow}`,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: -80 * R,
                  top: -48 * R,
                  width: 164 * R,
                  height: 144 * R,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${caretGlow} 0%, transparent 68%)`,
                  opacity: 0.36 * Math.min(1.45, effectiveGlow),
                  pointerEvents: 'none',
                }}
              />
            </span>
          </div>
        )}

        {/* Brief Ctrl + / Keycap Pill during Comment-Out */}
        {commentKeycapOpacity > 0.01 && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx + fullWidthPx + commentShiftPx + 18 * R,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              opacity: commentKeycapOpacity,
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 13 * R,
                fontWeight: 700,
                letterSpacing: '0.03em',
                padding: `${3 * R}px ${9 * R}px`,
                borderRadius: 6 * R,
                color: 'rgba(226, 232, 240, 0.88)',
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                border: `${R}px solid rgba(56, 189, 248, 0.42)`,
              }}
            >
              Ctrl + /
            </span>
          </div>
        )}

        {/* Optional Subtle Inline Bilingual Translation Micro-Comment */}
        {line.translationComment && transCommentOpacity > 0.01 && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left:
                indentPx +
                fullWidthPx +
                commentShiftPx +
                (line.inlineBadge && badgeEnter > 0.01
                  ? (badgeText.length * 10.5 + 56) * R
                  : 24 * R),
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 18 * R,
              fontStyle: 'italic',
              color: palette.tokens.comment.color,
              opacity: transCommentOpacity * (isCommentedOut ? 0.48 : 0.72),
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            {language === 'python' ? `# ${line.translationComment}` : `// ${line.translationComment}`}
          </div>
        )}

        {/* Inline Error Lens / Clock Pill Badge */}
        {line.inlineBadge && badgeEnter > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx + fullWidthPx + commentShiftPx + 20 * R,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              zIndex: 4,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: `${3 * R}px ${13 * R}px`,
                borderRadius: 7 * R,
                fontSize: 16 * R,
                fontWeight: 600,
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: '0.01em',
                opacity: badgeEnter,
                transform: `translateX(${interpolate(badgeEnter, [0, 1], [-12 * R, 0])}px)`,
                backgroundColor:
                  line.inlineBadge.severity === 'error'
                    ? palette.errorBg
                    : line.inlineBadge.severity === 'warn'
                    ? palette.warnBg
                    : palette.clockBg,
                color:
                  line.inlineBadge.severity === 'error'
                    ? '#ff6b86'
                    : line.inlineBadge.severity === 'warn'
                    ? '#fcd34d'
                    : '#d8b4fe',
                border: `${R}px solid ${
                  line.inlineBadge.severity === 'error'
                    ? palette.errorBorder
                    : line.inlineBadge.severity === 'warn'
                    ? palette.warnBorder
                    : palette.clockBorder
                }`,
                boxShadow:
                  line.inlineBadge.severity === 'error'
                    ? `0 0 ${Math.round(18 * R * effectiveGlow)}px rgba(255, 59, 92, 0.42)`
                    : line.inlineBadge.severity === 'clock'
                    ? `0 0 ${Math.round(18 * R * effectiveGlow)}px rgba(192, 132, 252, 0.46)`
                    : `0 0 ${Math.round(14 * R * effectiveGlow)}px rgba(251, 191, 36, 0.28)`,
              }}
            >
              {badgeText}
            </span>
          </div>
        )}

        {/* Wavy Diagnostic Squiggle Underline (strictly clamped to typed chars — NEVER extends past caret!) */}
        {line.squiggle && squiggleProgress > 0.01 && squiggleFullWidth > 0 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx + commentShiftPx + line.squiggle.startChar * CHAR_WIDTH,
              top: textLineHeight - R,
              width: squiggleFullWidth * squiggleProgress,
              height: 10 * R,
              overflow: 'hidden',
              opacity: isCommentedOut ? 1 - commentOutProgress : 1,
              zIndex: 4,
              pointerEvents: 'none',
              filter: `drop-shadow(0 0 ${Math.round(6 * R * effectiveGlow)}px ${
                line.squiggle.severity === 'error'
                  ? 'rgba(255, 59, 92, 0.95)'
                  : 'rgba(251, 191, 36, 0.85)'
              })`,
            }}
          >
            <svg
              width={squiggleFullWidth}
              height={10 * R}
              viewBox={`0 0 ${squiggleFullWidth} ${10 * R}`}
              style={{ display: 'block' }}
            >
              <path
                d={buildWavePath(squiggleFullWidth)}
                fill="none"
                stroke={
                  line.squiggle.severity === 'error'
                    ? palette.errorRed
                    : palette.warnAmber
                }
                strokeWidth={2.4 * R}
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {/* Signature Glossy Wet-Screen Reflection (token-grouped + zero redundant nested blur!) */}
        {lineReflectionOpacity > 0.01 && (isSettledLine || visibleChars.length > 0) && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx,
              top: textLineHeight - 4 * R,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              transform: 'scaleY(-0.76)',
              transformOrigin: 'center center',
              opacity: lineReflectionOpacity * (isCommentedOut ? 1 - 0.55 * commentOutProgress : 1),
              // Blur reflection on the active crisp line only (skip redundant double-blur on already-DOF-blurred background lines!)
              filter:
                dofBlurPx <= 0.22 && activeWeight > 0.05
                  ? `blur(${0.95 * R}px)`
                  : 'none',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0) 92%)',
              maskImage:
                'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0) 92%)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            {isCommentedOut && (
              <span style={{ color: palette.tokens.comment.color, fontStyle: 'italic' }}>
                {commentPrefix}
              </span>
            )}
            {isSettledLine
              ? line.tokens.map((tok, tIdx) => (
                  <span
                    key={`rt-${tIdx}`}
                    style={{
                      color: isCommentedOut
                        ? palette.tokens.comment.color
                        : palette.tokens[tok.kind].color,
                      fontStyle: tok.kind === 'comment' || isCommentedOut ? 'italic' : 'normal',
                    }}
                  >
                    {tok.text}
                  </span>
                ))
              : visibleChars.map((item) => {
                  const age = line.preTyped
                    ? 1
                    : Math.max(0, timeSec - (keystrokeTimes[item.index] ?? 0));
                  const appear =
                    age >= keystrokeFadeSec ? 1 : smootherstep(age / keystrokeFadeSec);
                  return (
                    <span
                      key={item.index}
                      style={{
                        color: palette.tokens[item.kind].color,
                        opacity: 0.25 + 0.75 * appear,
                        fontStyle: item.kind === 'comment' ? 'italic' : 'normal',
                      }}
                    >
                      {item.char}
                    </span>
                  );
                })}
          </div>
        )}
      </div>
    </div>
  );
};
