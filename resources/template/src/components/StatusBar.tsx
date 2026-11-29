import React from 'react';
import { R } from '../layout';
import { LANGUAGE_PRESETS, ThemePalette } from '../themes';
import { LanguageId } from '../types';

interface StatusBarProps {
  language: LanguageId;
  palette: ThemePalette;
  activeLine: number;
  activeCol: number;
  errorCount: number;
  warnCount: number;
  fftBars: number[];
  glowIntensity: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  language,
  palette,
  activeLine,
  activeCol,
  errorCount,
  warnCount,
  fftBars,
  glowIntensity,
}) => {
  const langPreset = LANGUAGE_PRESETS[language];

  return (
    <div
      style={{
        height: 36 * R,
        width: '100%',
        backgroundColor: '#04050a',
        borderTop: `${R}px solid ${palette.chromeBorder}`,
        padding: `0 ${34 * R}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 13 * R,
        color: 'rgba(176, 188, 224, 0.65)',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      {/* Left: Git branch + Live Diagnostics Counters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 * R }}>
        <span
          style={{
            color: '#c084fc',
            fontWeight: 600,
            textShadow: `0 0 ${Math.round(8 * R * glowIntensity)}px rgba(192, 132, 252, 0.55)`,
          }}
        >
          ⎇ main*
        </span>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6 * R,
            color: errorCount > 0 ? palette.errorRed : 'rgba(148, 163, 196, 0.42)',
            fontWeight: errorCount > 0 ? 700 : 500,
            textShadow:
              errorCount > 0
                ? `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(255, 59, 92, 0.72)`
                : 'none',
          }}
        >
          <span>⊗</span>
          <span>{errorCount}</span>
        </span>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6 * R,
            color: warnCount > 0 ? palette.warnAmber : 'rgba(148, 163, 196, 0.42)',
            fontWeight: warnCount > 0 ? 700 : 500,
            textShadow:
              warnCount > 0
                ? `0 0 ${Math.round(8 * R * glowIntensity)}px rgba(251, 191, 36, 0.55)`
                : 'none',
          }}
        >
          <span>⚠</span>
          <span>{warnCount}</span>
        </span>
      </div>

      {/* Right: Silky Smoothed 7-Bar FFT Equalizer + Ln/Col + Language */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 * R }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 3 * R,
            height: 16 * R,
            paddingBottom: R,
          }}
        >
          {fftBars.map((val, idx) => {
            const h = Math.max(3 * R, (3 + val * 13) * R);
            const barColor =
              errorCount > 0 && idx >= 4 ? palette.errorRed : langPreset.accent;
            return (
              <span
                key={idx}
                style={{
                  width: 3 * R,
                  height: h,
                  borderRadius: 1.5 * R,
                  backgroundColor: barColor,
                  opacity: 0.45 + val * 0.55,
                  boxShadow: `0 0 ${Math.round(6 * R * glowIntensity)}px ${barColor}`,
                }}
              />
            );
          })}
        </div>

        <span>
          Ln {activeLine}, Col {activeCol}
        </span>
        <span style={{ opacity: 0.55 }}>UTF-8</span>
        <span style={{ color: langPreset.accent, fontWeight: 600 }}>
          {langPreset.label}
        </span>
      </div>
    </div>
  );
};
