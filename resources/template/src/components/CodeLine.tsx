import React from 'react';
import { interpolate, spring } from 'remotion';
import { computeAutoCloseSuffix, smootherstep } from '../gimbal';
import {
  CHAR_WIDTH_1X,
  FONT_SIZE_1X,
  GUTTER_WIDTH_1X,
  LINE_HEIGHT_1X,
  R,
  STAGE_WIDTH_1X,
} from '../layout';
import { makeTokenShadow, ThemePalette } from '../themes';
import { CodeToken, getLinePlainText, ScriptLine, TokenKind } from '../types';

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

  const baseVisibleChars = flattenVisibleChars(line.tokens, typedCount);
  const visibleChars: Array<CharItem & { isWrong?: boolean }> =
    overrideText !== undefined && wrongCharStart >= 0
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
      : baseVisibleChars;

  const activeTypedText = visibleChars.map((c) => c.char).join('');
  const autoCloseSuffix =
    autoCloseBrackets && !line.preTyped && activeWeight > 0.15 && !overrideText
      ? computeAutoCloseSuffix(fullText, activeTypedText)
      : '';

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

  const squiggleProgress = line.squiggle
    ? interpolate(
        timeSec,
        [line.squiggle.appearAtSec, line.squiggle.appearAtSec + 0.35],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  const squiggleFullWidth = line.squiggle
    ? Math.max(18 * R, (line.squiggle.endChar - line.squiggle.startChar) * CHAR_WIDTH)
    : 0;

  const badgeEnter = line.inlineBadge
    ? timeSec >= line.inlineBadge.appearAtSec
      ? spring({
          frame: Math.max(0, Math.round((timeSec - line.inlineBadge.appearAtSec) * fps)),
          fps,
          config: { damping: 20, stiffness: 170, mass: 0.9 },
        })
      : 0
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

  const tooltipSpec = line.hoverTooltip;
  const showTooltip =
    tooltipSpec &&
    timeSec >= tooltipSpec.showFromSec &&
    timeSec <= tooltipSpec.hideAtSec + 0.28;
  const tooltipEnter =
    tooltipSpec && showTooltip
      ? spring({
          frame: Math.max(0, Math.round((timeSec - tooltipSpec.showFromSec) * fps)),
          fps,
          config: { damping: 20, stiffness: 185, mass: 0.85 },
        }) *
        interpolate(
          timeSec,
          [tooltipSpec.hideAtSec, tooltipSpec.hideAtSec + 0.22],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  // Per-character soft 48ms keystroke emergence (whole glyph appears softly — real human typing!)
  const keystrokeFadeSec = 0.048;

  const dofOpacity = dofBlurPx > 0.1 ? Math.max(0.54, 1 - dofBlurPx * 0.1) : 1;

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
          color: activeWeight > 0.5 ? palette.lineNumActive : palette.lineNumDim,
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
        {String(line.lineNumber).padStart(2, '0')}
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

        {/* Optional VS Code Word Selection / Occurrence Highlight Boxes (e.g. highlighting `you`) */}
        {line.highlightSpans &&
          line.highlightSpans.map((span, sIdx) => {
            const hlEnter =
              timeSec >= span.appearAtSec
                ? spring({
                    frame: Math.max(0, Math.round((timeSec - span.appearAtSec) * fps)),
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

        {/* Main Code Row: each whole character types in on its human keystroke with soft 3-frame fade */}
        {visibleChars.length > 0 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx,
              top: 0,
              height: textLineHeight,
              display: 'inline-flex',
              alignItems: 'center',
              zIndex: 3,
            }}
          >
            {visibleChars.map((item) => {
              const tokColor = palette.tokens[item.kind].color;
              const baseShadow = makeTokenShadow(
                palette,
                item.kind,
                effectiveGlow * (0.72 + activeWeight * 0.46),
                R
              );

              if (line.preTyped) {
                return (
                  <span
                    key={item.index}
                    style={{
                      color: tokColor,
                      textShadow: baseShadow,
                      fontStyle: item.kind === 'comment' ? 'italic' : 'normal',
                    }}
                  >
                    {item.char}
                  </span>
                );
              }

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

        {/* Authentic VS Code Auto-Closing Bracket / Quote Ghost Pairs right after the Caret */}
        {autoCloseSuffix.length > 0 && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: indentPx + Math.max(caretLocalPx, visibleChars.length * CHAR_WIDTH) + 5 * R,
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

        {/* Inline Error Lens / Clock Pill Badge */}
        {line.inlineBadge && badgeEnter > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx + fullWidthPx + 20 * R,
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

        {/* Wavy Diagnostic Squiggle Underline */}
        {line.squiggle && squiggleProgress > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: indentPx + line.squiggle.startChar * CHAR_WIDTH,
              top: textLineHeight - R,
              width: squiggleFullWidth * squiggleProgress,
              height: 10 * R,
              overflow: 'hidden',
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

        {/* Floating Hover Diagnostic Card (Auto-Clamped inside active camera viewport — NEVER clips!) */}
        {tooltipSpec && tooltipEnter > 0.02 && (() => {
          const tooltipBoxWidth1x = 420;
          const halfVis1x = (viewportWidth * 0.43) / Math.max(0.65, camZoom);
          const minStageX = camX - halfVis1x;
          const maxStageX = Math.max(minStageX, camX + halfVis1x - tooltipBoxWidth1x);
          const rawStageX =
            GUTTER_WIDTH_1X +
            (line.indent + tooltipSpec.anchorChar) * CHAR_WIDTH_1X +
            40;
          const clampedStageX = Math.max(
            24,
            Math.min(
              STAGE_WIDTH_1X - tooltipBoxWidth1x - 20,
              Math.max(minStageX, Math.min(maxStageX, rawStageX))
            )
          );
          const clampedLocalLeftPx = (clampedStageX - GUTTER_WIDTH_1X) * R;
          return (
            <div
              style={{
                position: 'absolute',
                left: clampedLocalLeftPx,
                top: textLineHeight + 14 * R,
              padding: `${10 * R}px ${16 * R}px`,
              borderRadius: 10 * R,
              backgroundColor: 'rgba(14, 14, 26, 0.96)',
              border: `${R}px solid ${
                tooltipSpec.severity === 'error'
                  ? palette.errorBorder
                  : tooltipSpec.severity === 'warn'
                  ? palette.warnBorder
                  : 'rgba(56, 189, 248, 0.45)'
              }`,
              boxShadow: `0 ${16 * R}px ${40 * R}px rgba(0, 0, 0, 0.82), 0 0 ${Math.round(
                20 * R * effectiveGlow
              )}px rgba(255, 59, 92, 0.2)`,
              opacity: tooltipEnter,
              transform: `translateY(${interpolate(tooltipEnter, [0, 1], [-8 * R, 0])}px)`,
              zIndex: 35,
              whiteSpace: 'normal',
              minWidth: 330 * R,
              maxWidth: 440 * R,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                fontSize: 13 * R,
                fontWeight: 700,
                color:
                  tooltipSpec.severity === 'error'
                    ? '#ff6b86'
                    : tooltipSpec.severity === 'warn'
                    ? '#fcd34d'
                    : '#38e8ff',
                marginBottom: 4 * R,
              }}
            >
              {tooltipSpec.title}
            </div>
            <div
              style={{
                fontSize: 13 * R,
                lineHeight: 1.45,
                color: 'rgba(218, 226, 250, 0.82)',
              }}
            >
              {tooltipSpec.body}
            </div>
          </div>
          );
        })()}

        {/* Signature Glossy Wet-Screen Reflection directly synced to each typed character */}
        {lineReflectionOpacity > 0.01 && visibleChars.length > 0 && (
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
              opacity: lineReflectionOpacity,
              filter: `blur(${0.95 * R}px)`,
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0) 92%)',
              maskImage:
                'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0) 92%)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            {visibleChars.map((item) => {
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
