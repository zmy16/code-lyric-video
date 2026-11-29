import React from 'react';
import { CHROME_HEIGHT_1X, R } from '../layout';
import { LANGUAGE_PRESETS, ThemePalette } from '../themes';
import { EditorStyleId, LanguageId } from '../types';

interface IdeChromeProps {
  username: string;
  fileName: string;
  secondaryTab: string;
  functionBreadcrumb: string;
  language: LanguageId;
  palette: ThemePalette;
  glowIntensity: number;
  editorStyle?: EditorStyleId;
  clockBadge?: string;
}

const LangBadge: React.FC<{ language: LanguageId; active?: boolean }> = ({
  language,
  active = true,
}) => {
  const preset = LANGUAGE_PRESETS[language];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 26 * R,
        height: 20 * R,
        borderRadius: 4 * R,
        fontSize: 11 * R,
        fontWeight: 800,
        letterSpacing: '0.02em',
        fontFamily: "'Inter', sans-serif",
        backgroundColor: active ? preset.accentBg : 'rgba(167, 139, 250, 0.11)',
        color: active ? preset.accent : 'rgba(192, 132, 252, 0.48)',
        border: active
          ? `${R}px solid ${preset.accentBorder}`
          : `${R}px solid rgba(192, 132, 252, 0.2)`,
        marginRight: 10 * R,
        flexShrink: 0,
      }}
    >
      {preset.badgeText}
    </span>
  );
};

export const IdeChrome: React.FC<IdeChromeProps> = ({
  username,
  fileName,
  secondaryTab,
  functionBreadcrumb,
  language,
  palette,
  glowIntensity,
  editorStyle = 'vscode-classic',
  clockBadge = '',
}) => {
  const upperProject = username.toUpperCase();
  const langPreset = LANGUAGE_PRESETS[language];

  // Style 2: Zen Minimalist Glass Header (Noir Zen / Arctic Frost)
  if (editorStyle === 'zen-minimal') {
    return (
      <div
        style={{
          width: '100%',
          height: CHROME_HEIGHT_1X * R,
          backgroundColor: palette.editorBg,
          borderBottom: `${R}px solid ${palette.chromeBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: `0 ${36 * R}px ${22 * R}px`,
          boxSizing: 'border-box',
          userSelect: 'none',
          position: 'relative',
        }}
      >
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: 0,
            left: '14%',
            right: '14%',
            height: 2 * R,
            background: `linear-gradient(90deg, transparent, ${langPreset.accent}66, transparent)`,
          }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10 * R,
              fontSize: 13 * R,
              color: 'rgba(148, 163, 184, 0.56)',
              letterSpacing: '0.08em',
              width: 260 * R,
            }}
          >
            <span
              style={{
                width: 7 * R,
                height: 7 * R,
                borderRadius: '50%',
                backgroundColor: langPreset.accent,
                boxShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px ${langPreset.accent}`,
              }}
            />
            <span>{upperProject}</span>
            <span style={{ opacity: 0.35 }}>/</span>
            <span style={{ color: 'rgba(203, 213, 225, 0.72)' }}>{functionBreadcrumb}</span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: `${9 * R}px ${22 * R}px`,
              borderRadius: 999 * R,
              backgroundColor: 'rgba(15, 20, 29, 0.78)',
              border: `${R}px solid rgba(203, 213, 225, 0.16)`,
              boxShadow: `0 ${8 * R}px ${26 * R}px rgba(0, 0, 0, 0.55)`,
              fontFamily: "'Inter', sans-serif",
            }}
          >
            <LangBadge language={language} active />
            <span
              style={{
                fontSize: 16 * R,
                fontWeight: 600,
                color: palette.tabActiveText,
                letterSpacing: '0.02em',
              }}
            >
              {fileName}
            </span>
            <span
              style={{
                marginLeft: 12 * R,
                fontSize: 12 * R,
                color: 'rgba(148, 163, 184, 0.5)',
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              • {langPreset.label}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 12 * R,
              fontSize: 13 * R,
              color: 'rgba(148, 163, 184, 0.54)',
              width: 260 * R,
            }}
          >
            {clockBadge && (
              <span style={{ color: 'rgba(226, 232, 240, 0.72)', letterSpacing: '0.06em' }}>
                {clockBadge} AM
              </span>
            )}
            <span style={{ opacity: 0.35 }}>·</span>
            <span>main*</span>
          </div>
        </div>
      </div>
    );
  }

  // Style 3: Neovim / LuaLine Minimalist HUD (Neovim Ghost)
  if (editorStyle === 'neovim-hud') {
    return (
      <div
        style={{
          width: '100%',
          height: CHROME_HEIGHT_1X * R,
          backgroundColor: palette.editorBg,
          borderBottom: `${R}px solid ${palette.chromeBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: `0 ${32 * R}px ${20 * R}px`,
          boxSizing: 'border-box',
          userSelect: 'none',
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: palette.chromeBg,
            border: `${R}px solid ${palette.chromeBorder}`,
            borderRadius: 8 * R,
            padding: `${10 * R}px ${18 * R}px`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 * R }}>
            <span
              style={{
                padding: `${4 * R}px ${11 * R}px`,
                borderRadius: 4 * R,
                backgroundColor: `${palette.tokens.fn.color}22`,
                border: `${R}px solid ${palette.tokens.fn.color}66`,
                color: palette.tokens.fn.color,
                fontSize: 12 * R,
                fontWeight: 700,
                letterSpacing: '0.1em',
              }}
            >
              INSERT
            </span>
            <span style={{ fontSize: 15 * R, fontWeight: 600, color: palette.tabActiveText }}>
              src/{fileName}
            </span>
            <span style={{ fontSize: 13 * R, color: palette.warnAmber }}>[+]</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16 * R,
              fontSize: 13 * R,
              color: 'rgba(148, 163, 184, 0.56)',
            }}
          >
            <span>NVIM 0.11</span>
            <span>{langPreset.label.toLowerCase()}</span>
            <span>utf-8</span>
          </div>
        </div>
      </div>
    );
  }

  // Style 4: Retro 1999 CRT Linux TTY Console (CRT Hacker)
  if (editorStyle === 'terminal-tty') {
    return (
      <div
        style={{
          width: '100%',
          height: CHROME_HEIGHT_1X * R,
          backgroundColor: palette.chromeBg,
          borderBottom: `${2 * R}px solid ${palette.chromeBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: `0 ${32 * R}px ${18 * R}px`,
          boxSizing: 'border-box',
          userSelect: 'none',
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 13 * R,
            color: palette.tokens.keyword.color,
            letterSpacing: '0.09em',
            marginBottom: 10 * R,
            opacity: 0.72,
          }}
        >
          <span>TTY1 // {username.toUpperCase()}@LOCALHOST</span>
          <span>MEM 640K OK · {clockBadge || '00:00'}</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${8 * R}px ${16 * R}px`,
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            border: `${R}px solid ${palette.chromeBorder}`,
            fontSize: 15 * R,
            fontWeight: 700,
            color: palette.tabActiveText,
            textShadow: `0 0 ${Math.round(12 * R * glowIntensity)}px rgba(74, 222, 128, 0.75)`,
          }}
        >
          <span>&gt; EDITING: /home/{username}/{fileName}</span>
          <span style={{ fontSize: 12 * R, color: palette.warnAmber }}>[LIVE BUFFER]</span>
        </div>
      </div>
    );
  }

  // Style 5: Futuristic AI-IDE Composer HUD (Cyber Tokyo / Sakura Dream)
  if (editorStyle === 'cursor-ai') {
    const accent = palette.tokens.keyword.color;
    const accent2 = palette.tokens.fn.color;
    return (
      <div
        style={{
          width: '100%',
          height: CHROME_HEIGHT_1X * R,
          backgroundColor: palette.chromeBg,
          borderBottom: `${R}px solid ${palette.chromeBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: `0 ${32 * R}px ${20 * R}px`,
          boxSizing: 'border-box',
          userSelect: 'none',
          position: 'relative',
        }}
      >
        {/* Neon top AI neural bar */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3 * R,
            background: `linear-gradient(90deg, transparent 5%, ${accent} 35%, ${accent2} 65%, transparent 95%)`,
            boxShadow: `0 0 ${Math.round(18 * R * glowIntensity)}px ${accent}`,
          }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 * R }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7 * R,
                padding: `${6 * R}px ${14 * R}px`,
                borderRadius: 999 * R,
                background: `linear-gradient(135deg, ${accent}28, ${accent2}24)`,
                border: `${R}px solid ${accent}66`,
                color: palette.tabActiveText,
                fontSize: 12.5 * R,
                fontWeight: 700,
                letterSpacing: '0.08em',
                boxShadow: `0 0 ${Math.round(14 * R * glowIntensity)}px ${accent}44`,
              }}
            >
              <span style={{ color: accent }}>✦</span> COMPOSER
            </span>
            <span
              style={{
                fontSize: 16 * R,
                fontWeight: 600,
                color: palette.tabActiveText,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {fileName}
            </span>
            <span
              style={{
                fontSize: 13 * R,
                color: palette.tabInactiveText,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {secondaryTab}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12 * R,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13 * R,
              color: palette.breadcrumbText,
            }}
          >
            <span style={{ color: accent2 }}>AI · LIVE</span>
            <span>{upperProject}</span>
            {clockBadge && <span>· {clockBadge}</span>}
          </div>
        </div>
      </div>
    );
  }

  // Style 6: Apple Glass Xcode / Swift Toolbar (Amber Vinyl / Emerald Rain)
  if (editorStyle === 'apple-xcode') {
    const accent = palette.tokens.keyword.color;
    return (
      <div
        style={{
          width: '100%',
          height: CHROME_HEIGHT_1X * R,
          backgroundColor: palette.chromeBg,
          borderBottom: `${R}px solid ${palette.chromeBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: `0 ${28 * R}px ${20 * R}px`,
          boxSizing: 'border-box',
          userSelect: 'none',
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Left traffic lights + Play icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 * R, width: 230 * R }}>
            <div style={{ display: 'flex', gap: 8 * R }}>
              <span style={{ width: 11 * R, height: 11 * R, borderRadius: '50%', backgroundColor: 'rgba(255,95,86,0.72)' }} />
              <span style={{ width: 11 * R, height: 11 * R, borderRadius: '50%', backgroundColor: 'rgba(255,189,46,0.65)' }} />
              <span style={{ width: 11 * R, height: 11 * R, borderRadius: '50%', backgroundColor: 'rgba(39,201,63,0.62)' }} />
            </div>
            <span
              style={{
                fontSize: 15 * R,
                color: accent,
                textShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px ${accent}88`,
              }}
            >
              ▶
            </span>
          </div>

          {/* Centered Apple glass activity capsule */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12 * R,
              padding: `${9 * R}px ${26 * R}px`,
              borderRadius: 10 * R,
              backgroundColor: 'rgba(255, 255, 255, 0.045)',
              border: `${R}px solid ${palette.chromeBorder}`,
              fontSize: 14.5 * R,
              color: palette.tabActiveText,
            }}
          >
            <span style={{ fontWeight: 600 }}>{fileName}</span>
            <span style={{ opacity: 0.35 }}>—</span>
            <span style={{ color: accent, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 * R }}>
              {functionBreadcrumb}
            </span>
          </div>

          {/* Right studio metadata */}
          <div
            style={{
              width: 230 * R,
              textAlign: 'right',
              fontSize: 13 * R,
              fontFamily: "'JetBrains Mono', monospace",
              color: palette.breadcrumbText,
            }}
          >
            {upperProject} {clockBadge ? `· ${clockBadge}` : ''}
          </div>
        </div>
      </div>
    );
  }

  // Style 1 (Default): Classic VS Code macOS Window Chrome (Midnight Velvet / Crimson Crash)
  return (
    <div
      style={{
        width: '100%',
        backgroundColor: palette.chromeBg,
        borderBottom: `${R}px solid ${palette.chromeBorder}`,
        userSelect: 'none',
      }}
    >
      {/* Window Titlebar */}
      <div
        style={{
          height: 44 * R,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `0 ${22 * R}px`,
          borderBottom: `${R}px solid rgba(255, 255, 255, 0.04)`,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div style={{ display: 'flex', gap: 9 * R, alignItems: 'center', width: 110 * R }}>
          <span
            style={{
              width: 11 * R,
              height: 11 * R,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 95, 86, 0.78)',
              boxShadow: `0 0 ${8 * R}px rgba(255, 95, 86, 0.45)`,
            }}
          />
          <span
            style={{
              width: 11 * R,
              height: 11 * R,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 189, 46, 0.68)',
            }}
          />
          <span
            style={{
              width: 11 * R,
              height: 11 * R,
              borderRadius: '50%',
              backgroundColor: 'rgba(39, 201, 63, 0.64)',
            }}
          />
        </div>

        <div
          style={{
            fontSize: 15 * R,
            fontWeight: 500,
            color: 'rgba(205, 214, 244, 0.62)',
            letterSpacing: '0.03em',
          }}
        >
          {fileName} — {upperProject}
        </div>

        <div
          style={{
            width: 110 * R,
            textAlign: 'right',
            fontSize: 12 * R,
            color: 'rgba(148, 158, 196, 0.38)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          main*
        </div>
      </div>

      {/* Tab Bar */}
      <div
        style={{
          height: 54 * R,
          display: 'flex',
          alignItems: 'stretch',
          backgroundColor: palette.bg,
          borderBottom: `${R}px solid ${palette.chromeBorder}`,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: `0 ${24 * R}px`,
            backgroundColor: palette.tabActiveBg,
            borderRight: `${R}px solid ${palette.chromeBorder}`,
            borderTop: `${2 * R}px solid ${langPreset.accent}`,
            color: palette.tabActiveText,
            fontSize: 16 * R,
            fontWeight: 600,
          }}
        >
          <LangBadge language={language} active />
          <span>{fileName}</span>
          <span
            style={{
              width: 8 * R,
              height: 8 * R,
              borderRadius: '50%',
              backgroundColor: '#fbbf24',
              marginLeft: 14 * R,
              boxShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(251, 191, 36, 0.9)`,
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: `0 ${22 * R}px`,
            borderRight: `${R}px solid rgba(138, 152, 214, 0.06)`,
            color: palette.tabInactiveText,
            fontSize: 15 * R,
            fontWeight: 500,
          }}
        >
          <LangBadge language={language} active={false} />
          <span>{secondaryTab}</span>
        </div>
      </div>

      {/* Breadcrumb Bar */}
      <div
        style={{
          height: 40 * R,
          display: 'flex',
          alignItems: 'center',
          padding: `0 ${26 * R}px`,
          gap: 10 * R,
          backgroundColor: palette.editorBg,
          fontSize: 14 * R,
          fontFamily: "'JetBrains Mono', monospace",
          color: palette.breadcrumbText,
        }}
      >
        <span style={{ letterSpacing: '0.06em', fontWeight: 600 }}>{upperProject}</span>
        <span style={{ opacity: 0.45 }}>›</span>
        <span>src</span>
        <span style={{ opacity: 0.45 }}>›</span>
        <span style={{ color: 'rgba(220, 228, 255, 0.78)' }}>{fileName}</span>
        <span style={{ opacity: 0.45 }}>›</span>
        <span
          style={{
            color: '#fbbf24',
            textShadow: `0 0 ${Math.round(10 * R * glowIntensity)}px rgba(251, 191, 36, 0.55)`,
            fontWeight: 600,
          }}
        >
          {functionBreadcrumb}
        </span>
      </div>
    </div>
  );
};
