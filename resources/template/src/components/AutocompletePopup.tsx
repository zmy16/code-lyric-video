import React from 'react';
import { interpolate, spring } from 'remotion';
import { R } from '../layout';
import { AutocompleteSpec } from '../types';

interface AutocompletePopupProps {
  spec: AutocompleteSpec;
  typedPrefixLen: number;
  timeSec: number;
  fps: number;
  leftPx: number;
  topPx: number;
  glowIntensity: number;
}

export const AutocompletePopup: React.FC<AutocompletePopupProps> = ({
  spec,
  typedPrefixLen,
  timeSec,
  fps,
  leftPx,
  topPx,
  glowIntensity,
}) => {
  const acceptSec = spec.acceptAtSec ?? spec.hideAtSec;
  const dismissEnd = Math.max(spec.hideAtSec, acceptSec) + 0.22;

  if (timeSec < spec.showFromSec || timeSec > dismissEnd) {
    return null;
  }

  const enterFrame = Math.max(0, Math.round((timeSec - spec.showFromSec) * fps));
  const enter = spring({
    frame: enterFrame,
    fps,
    config: { damping: 20, stiffness: 210, mass: 0.78 },
  });

  // Dismiss cleanly right after pressing Enter/Tab (pure keyboard VS Code feel, no mouse cursor)
  const exitOpacity = interpolate(
    timeSec,
    [acceptSec + 0.04, acceptSec + 0.19],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = enter * exitOpacity;
  const translateY = interpolate(enter, [0, 1], [-10 * R, 0]);
  const baseScale = interpolate(enter, [0, 1], [0.96, 1]);

  if (opacity <= 0.01) return null;

  // Optional keyboard Arrow Up/Down selection switch before Enter accept
  const activeIndex =
    spec.initialSelectedIndex !== undefined &&
    spec.selectSwitchAtSec !== undefined &&
    timeSec < spec.selectSwitchAtSec
      ? spec.initialSelectedIndex
      : spec.selectedIndex;

  // Crisp subtle keyboard Enter/Tab confirm highlight pulse right at acceptSec
  const enterFlash =
    timeSec >= acceptSec - 0.02 && timeSec <= acceptSec + 0.12
      ? Math.sin(
          Math.max(0, Math.min(1, (timeSec - (acceptSec - 0.02)) / 0.14)) *
            Math.PI
        )
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: leftPx,
        top: topPx,
        width: 345 * R,
        backgroundColor: 'rgba(12, 15, 28, 0.96)',
        border: `${R}px solid rgba(116, 148, 255, ${(0.36 + enterFlash * 0.36).toFixed(3)})`,
        borderRadius: 10 * R,
        padding: `${6 * R}px 0`,
        boxShadow: `0 ${18 * R}px ${48 * R}px rgba(0, 0, 0, 0.82), 0 0 ${Math.round(
          (28 + enterFlash * 20) * R * glowIntensity
        )}px rgba(56, 232, 255, ${(0.18 + enterFlash * 0.2).toFixed(3)})`,
        opacity,
        transform: `translateY(${translateY}px) scale(${baseScale})`,
        transformOrigin: 'top left',
        zIndex: 40,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {spec.items.map((item, idx) => {
        const isSelected = idx === activeIndex;
        const badgeColor =
          item.badge === 'm'
            ? '#c084fc'
            : item.badge === 'f'
            ? '#38e8ff'
            : '#4ade80';

        // Authentic VS Code prefix match highlighting (e.g. `for` highlighted cyan inside `forgotten`)
        const matchLen =
          isSelected && typedPrefixLen > 0
            ? Math.min(typedPrefixLen, item.label.length)
            : 0;
        const matchedPrefix = item.label.slice(0, matchLen);
        const remainingLabel = item.label.slice(matchLen);

        return (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: `${8 * R}px ${14 * R}px`,
              backgroundColor: isSelected
                ? `rgba(56, 189, 248, ${(0.2 + enterFlash * 0.28).toFixed(3)})`
                : 'transparent',
              borderLeft: isSelected
                ? `${3 * R}px solid ${enterFlash > 0.25 ? '#ffffff' : '#38e8ff'}`
                : `${3 * R}px solid transparent`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 * R }}>
              <span
                style={{
                  width: 20 * R,
                  height: 20 * R,
                  borderRadius: 4 * R,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12 * R,
                  fontWeight: 700,
                  backgroundColor: `${badgeColor}24`,
                  color: badgeColor,
                  border: `${R}px solid ${badgeColor}66`,
                }}
              >
                {item.badge}
              </span>
              <span
                style={{
                  fontSize: 17 * R,
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected ? '#f8fafc' : 'rgba(203, 213, 225, 0.7)',
                  textShadow: isSelected
                    ? `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(56, 232, 255, 0.55)`
                    : 'none',
                }}
              >
                {matchedPrefix && (
                  <span
                    style={{
                      color: '#38e8ff',
                      fontWeight: 700,
                      textShadow: `0 0 ${Math.round(12 * R * glowIntensity)}px rgba(56, 232, 255, 0.85)`,
                    }}
                  >
                    {matchedPrefix}
                  </span>
                )}
                {remainingLabel}
              </span>
            </div>
            <span
              style={{
                fontSize: 14 * R,
                color: isSelected
                  ? 'rgba(125, 211, 252, 0.94)'
                  : 'rgba(148, 163, 184, 0.45)',
              }}
            >
              {item.detail}
            </span>
          </div>
        );
      })}
    </div>
  );
};
