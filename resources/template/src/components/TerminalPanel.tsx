import React from 'react';
import { interpolate } from 'remotion';
import { R } from '../layout';
import { LANGUAGE_PRESETS, ThemePalette } from '../themes';
import { LanguageId, PanelModeId, TerminalLogLine } from '../types';

interface TerminalPanelProps {
  username: string;
  fileName: string;
  language: LanguageId;
  palette: ThemePalette;
  logs: TerminalLogLine[];
  timeSec: number;
  revealAtSec: number;
  glowIntensity: number;
  panelMode?: PanelModeId;
  errorCount?: number;
  warnCount?: number;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  username,
  fileName,
  language,
  palette,
  logs,
  timeSec,
  revealAtSec,
  glowIntensity,
  panelMode = 'terminal',
  errorCount = 0,
  warnCount = 0,
}) => {
  if (panelMode === 'none') {
    return null;
  }

  const reveal = interpolate(timeSec, [revealAtSec - 0.6, revealAtSec + 0.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const translateY = interpolate(reveal, [0, 1], [32 * R, 0]);
  const upperProject = username.toUpperCase();
  const langPreset = LANGUAGE_PRESETS[language];
  const isProblems = panelMode === 'problems';
  const totalIssues = errorCount + warnCount;

  return (
    <div
      style={{
        width: '100%',
        height: 248 * R,
        backgroundColor: isProblems ? palette.bg : '#05060b',
        borderTop: `${R}px solid ${palette.chromeBorder}`,
        opacity: 0.16 + reveal * 0.84,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Panel Tabs */}
      <div
        style={{
          height: 38 * R,
          display: 'flex',
          alignItems: 'center',
          gap: 28 * R,
          padding: `0 ${26 * R}px`,
          borderBottom: `${R}px solid rgba(138, 152, 214, 0.08)`,
          fontFamily: "'Inter', sans-serif",
          fontSize: 12 * R,
          fontWeight: 600,
          letterSpacing: '0.09em',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7 * R,
            color: isProblems ? '#f1f5f9' : 'rgba(148, 158, 196, 0.36)',
            borderBottom: isProblems ? `${2 * R}px solid ${palette.errorRed}` : 'none',
            paddingBottom: isProblems ? 8 * R : 0,
            marginBottom: isProblems ? -10 * R : 0,
            textShadow: isProblems
              ? `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(255, 42, 75, 0.55)`
              : 'none',
          }}
        >
          <span>PROBLEMS</span>
          {isProblems && totalIssues > 0 && (
            <span
              style={{
                padding: `${1 * R}px ${7 * R}px`,
                borderRadius: 999 * R,
                backgroundColor: palette.errorBg,
                border: `${R}px solid ${palette.errorBorder}`,
                color: palette.errorRed,
                fontSize: 11 * R,
                fontWeight: 700,
              }}
            >
              {totalIssues}
            </span>
          )}
        </span>
        <span style={{ color: 'rgba(148, 158, 196, 0.36)' }}>OUTPUT</span>
        <span
          style={{
            color: !isProblems ? '#e2e8f0' : 'rgba(148, 158, 196, 0.36)',
            borderBottom: !isProblems ? `${2 * R}px solid ${palette.errorRed}` : 'none',
            paddingBottom: !isProblems ? 8 * R : 0,
            marginBottom: !isProblems ? -10 * R : 0,
            textShadow: !isProblems
              ? `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(255, 59, 92, 0.55)`
              : 'none',
          }}
        >
          TERMINAL
        </span>
        <span style={{ color: 'rgba(148, 158, 196, 0.36)' }}>DEBUG CONSOLE</span>
      </div>

      {/* Mode B: Structured VS Code PROBLEMS / Diagnostics Drawer */}
      {isProblems ? (
        <div
          style={{
            padding: `${16 * R}px ${30 * R}px`,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 16.5 * R,
            lineHeight: 1.62,
            display: 'flex',
            flexDirection: 'column',
            gap: 8 * R,
          }}
        >
          {logs.map((log, i) => {
            const lineOpacity = interpolate(
              timeSec,
              [log.appearAtSec, log.appearAtSec + 0.25],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            if (lineOpacity <= 0.01) return null;

            const isErr = log.kind === 'error';
            const isWarn = log.kind === 'warn';
            const isDim = log.kind === 'dim';
            const icon = isErr ? '⊗' : isWarn ? '⚠' : isDim ? '›' : 'ℹ';
            const iconColor = isErr
              ? palette.errorRed
              : isWarn
              ? palette.warnAmber
              : isDim
              ? '#94a3b8'
              : '#7dd3fc';

            return (
              <div
                key={i}
                style={{
                  opacity: isDim ? lineOpacity * 0.72 : lineOpacity,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: `${4 * R}px ${10 * R}px`,
                  borderRadius: 6 * R,
                  backgroundColor: isErr
                    ? 'rgba(255, 42, 75, 0.06)'
                    : 'transparent',
                  borderLeft: isErr
                    ? `${2 * R}px solid ${palette.errorRed}`
                    : `${2 * R}px solid transparent`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 * R }}>
                  <span
                    style={{
                      color: iconColor,
                      fontWeight: 700,
                      textShadow: isErr
                        ? `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(255, 42, 75, 0.7)`
                        : 'none',
                    }}
                  >
                    {icon}
                  </span>
                  <span
                    style={{
                      color: isErr
                        ? '#ffe4e6'
                        : isDim
                        ? '#94a3b8'
                        : '#e2e8f0',
                      fontStyle: isDim ? 'italic' : 'normal',
                    }}
                  >
                    {log.text}
                  </span>
                  {log.prefix && (
                    <span
                      style={{
                        color: 'rgba(148, 163, 184, 0.56)',
                        fontSize: 14 * R,
                      }}
                    >
                      {log.prefix}
                    </span>
                  )}
                </div>
                {log.location && (
                  <span
                    style={{
                      color: 'rgba(148, 163, 184, 0.46)',
                      fontSize: 14 * R,
                    }}
                  >
                    {log.location}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Mode A: Classic Interactive Terminal Output */
        <div
          style={{
            padding: `${15 * R}px ${28 * R}px`,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 17.5 * R,
            lineHeight: 1.68,
            display: 'flex',
            flexDirection: 'column',
            gap: 3 * R,
          }}
        >
          {logs.map((log, i) => {
            const lineOpacity = interpolate(
              timeSec,
              [log.appearAtSec, log.appearAtSec + 0.18],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );

            if (lineOpacity <= 0.01) return null;

            // Determine whether this log is the latest visible line (gets blinking terminal block cursor)
            let lastVisibleIdx = -1;
            for (let j = 0; j < logs.length; j++) {
              if (timeSec >= logs[j].appearAtSec) lastVisibleIdx = j;
            }
            const isLatestLog = i === lastVisibleIdx;
            const blinkCursor = (
              <span
                style={{
                  display: 'inline-block',
                  width: 9 * R,
                  height: 17 * R,
                  marginLeft: 5 * R,
                  verticalAlign: 'middle',
                  backgroundColor:
                    log.kind === 'error'
                      ? palette.errorRed
                      : log.kind === 'warn'
                      ? palette.warnAmber
                      : '#c084fc',
                  opacity: 0.35 + 0.65 * Math.abs(Math.sin(timeSec * Math.PI * 2.2)),
                  boxShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px ${
                    log.kind === 'error' ? palette.errorRed : 'rgba(192, 132, 252, 0.8)'
                  }`,
                }}
              />
            );

            if (log.kind === 'cmd') {
              const cmdText = log.text
                .replace('__RUN__', langPreset.runCmdPrefix)
                .replace('__FILE__', fileName);
              const cmdDur = Math.max(0.35, Math.min(0.95, cmdText.length * 0.024));
              const typedLen = Math.floor(
                interpolate(
                  timeSec,
                  [log.appearAtSec, log.appearAtSec + cmdDur],
                  [0, cmdText.length],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                )
              );
              const isTypingCmd = typedLen < cmdText.length;
              return (
                <div key={i} style={{ opacity: lineOpacity, display: 'flex', alignItems: 'center', gap: 10 * R }}>
                  <span style={{ color: '#4ade80', fontWeight: 600 }}>
                    {username}@dev
                  </span>
                  <span style={{ color: '#38e8ff' }}>~/{upperProject}</span>
                  <span style={{ color: '#c084fc' }}>(main*)</span>
                  <span style={{ color: 'rgba(226, 232, 240, 0.55)' }}>$</span>
                  <span style={{ color: '#f1f5f9' }}>
                    {cmdText.slice(0, typedLen)}
                    {(isTypingCmd || isLatestLog) && blinkCursor}
                  </span>
                </div>
              );
            }

            if (log.kind === 'warn') {
              const typeDur = Math.max(0.28, Math.min(0.75, log.text.length * 0.016));
              const typedLen = Math.floor(
                interpolate(timeSec, [log.appearAtSec, log.appearAtSec + typeDur], [0, log.text.length], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              );
              return (
                <div key={i} style={{ opacity: lineOpacity }}>
                  <span
                    style={{
                      color: palette.warnAmber,
                      fontWeight: 700,
                      textShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(251, 191, 36, 0.6)`,
                    }}
                  >
                    {log.prefix}{' '}
                  </span>
                  <span style={{ color: 'rgba(253, 230, 138, 0.85)' }}>
                    {log.text.slice(0, typedLen)}
                    {isLatestLog && blinkCursor}
                  </span>
                </div>
              );
            }

            if (log.kind === 'error') {
              const typeDur = Math.max(0.32, Math.min(0.85, log.text.length * 0.018));
              const typedLen = Math.floor(
                interpolate(timeSec, [log.appearAtSec, log.appearAtSec + typeDur], [0, log.text.length], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              );
              return (
                <div key={i} style={{ opacity: lineOpacity }}>
                  <span
                    style={{
                      color: palette.errorRed,
                      fontWeight: 700,
                      textShadow: `0 0 ${Math.round(12 * R * glowIntensity)}px rgba(255, 59, 92, 0.78)`,
                    }}
                  >
                    {log.prefix}:{' '}
                  </span>
                  <span
                    style={{
                      color: '#fda4af',
                      textShadow: `0 0 ${Math.round(8 * R * glowIntensity)}px rgba(255, 59, 92, 0.45)`,
                    }}
                  >
                    {log.text.slice(0, typedLen)}
                    {isLatestLog && blinkCursor}
                  </span>
                </div>
              );
            }

            if (log.kind === 'note') {
              return (
                <div key={i} style={{ opacity: lineOpacity }}>
                  <span style={{ color: '#38bdf8', fontWeight: 600 }}>{log.prefix}: </span>
                  <span style={{ color: 'rgba(186, 230, 253, 0.76)' }}>
                    {log.text}
                    {isLatestLog && blinkCursor}
                  </span>
                </div>
              );
            }

            const dimDur = Math.max(0.35, Math.min(0.9, log.text.length * 0.02));
            const dimTypedLen = Math.floor(
              interpolate(timeSec, [log.appearAtSec, log.appearAtSec + dimDur], [0, log.text.length], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            );
            return (
              <div
                key={i}
                style={{
                  opacity: lineOpacity * 0.85,
                  color: '#a78bfa',
                  fontStyle: 'italic',
                  marginTop: 2 * R,
                  textShadow: `0 0 ${Math.round(12 * R * glowIntensity)}px rgba(167, 139, 250, 0.65)`,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <span>{log.text.slice(0, dimTypedLen)}</span>
                {isLatestLog && blinkCursor}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
