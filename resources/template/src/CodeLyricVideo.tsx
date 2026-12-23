import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import {
  CHAR_WIDTH_1X,
  CHROME_HEIGHT_1X,
  CODE_TOP_PADDING_1X,
  FONT_SIZE_1X,
  GUTTER_WIDTH_1X,
  LINE_HEIGHT_1X,
  R,
  STAGE_WIDTH_1X,
} from './layout';
import {
  getAllSfxEvents,
  getEffectiveBadgeAppearSec,
  getEffectiveTooltipShowSec,
  getSmoothCaretState,
  simulateGimbalTrack,
  smootherstep,
} from './gimbal';
import { STYLE_PRESETS } from './presets';
import { CodeLyricProps } from './schema';
import { getSongScript } from './song';
import { THEME_PALETTES } from './themes';
import { getLinePlainText, ScriptLine } from './types';
import { IdeChrome } from './components/IdeChrome';
import { CodeLine } from './components/CodeLine';
import { AutocompletePopup } from './components/AutocompletePopup';
import { TerminalPanel } from './components/TerminalPanel';
import { StatusBar } from './components/StatusBar';
import { AudioReactiveScene } from './components/AudioLayer';

loadJetBrainsMono('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});
loadInter('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

function getActiveLineIndex(lines: ScriptLine[], timeSec: number): number {
  let active = 0;
  for (let i = 0; i < lines.length; i++) {
    if (timeSec >= lines[i].startSec) {
      active = i;
    }
  }
  return active;
}

function getLineActiveWeight(
  lines: ScriptLine[],
  idx: number,
  timeSec: number
): number {
  const line = lines[idx];
  const nextLine = idx + 1 < lines.length ? lines[idx + 1] : null;
  const fadeDur = 0.42;

  const enter =
    idx === 0
      ? 1
      : smootherstep((timeSec - (line.startSec - fadeDur * 0.5)) / fadeDur);
  const exit = nextLine
    ? 1 - smootherstep((timeSec - (nextLine.startSec - fadeDur * 0.5)) / fadeDur)
    : 1;

  return Math.max(0, Math.min(1, Math.min(enter, exit)));
}

export const CodeLyricVideo: React.FC<CodeLyricProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const script = useMemo(
    () => getSongScript(props.compositionKey),
    [props.compositionKey]
  );

  const sfxEvents = useMemo(
    () => getAllSfxEvents(script, props.timingOffsetSec, 0.036),
    [script, props.timingOffsetSec]
  );

  // Resolve active visual stack from the 10-Style Preset Pack (or manual overrides)
  const preset = STYLE_PRESETS[props.stylePreset];
  const effectiveTheme = props.usePresetVisuals ? preset.theme : props.theme;
  const effectiveEditorStyle = props.usePresetVisuals
    ? preset.editorStyle
    : props.editorStyle;
  const effectivePanelMode = props.usePresetVisuals
    ? preset.panelMode
    : props.panelMode;
  const effectiveSurfaceFx = props.usePresetVisuals
    ? preset.surfaceFx
    : props.surfaceFx;
  const effectiveCameraStyle = props.usePresetVisuals
    ? preset.cameraStyle
    : props.cameraStyle;
  const effectiveShowMinimap = props.usePresetVisuals
    ? preset.showMinimap
    : props.showMinimap;
  const effectiveShowGitGutter = props.usePresetVisuals
    ? preset.showGitGutter
    : props.showGitGutter;
  const effectiveShowStatusBar = props.usePresetVisuals
    ? preset.showStatusBar
    : props.showStatusBar;
  const effectiveGlow = props.usePresetVisuals
    ? preset.glowIntensity
    : props.glowIntensity;
  const effectiveReflection = props.usePresetVisuals
    ? preset.reflectionOpacity
    : props.reflectionOpacity;
  const effectiveDof = props.usePresetVisuals
    ? preset.dofStrength
    : props.dofStrength;
  const effectiveChromatic = props.usePresetVisuals
    ? preset.chromaticBoost
    : props.chromaticBoost;
  const effectiveCameraTilt = props.usePresetVisuals
    ? preset.cameraTilt
    : props.cameraTilt;

  const palette = THEME_PALETTES[effectiveTheme];

  // Deterministic 600Hz critically-damped physics gimbal track (C3 continuous, zero hitches)
  const gimbalTrack = useMemo(
    () =>
      simulateGimbalTrack(
        script,
        fps,
        durationInFrames,
        effectiveCameraTilt,
        props.timingOffsetSec,
        effectiveCameraStyle
      ),
    [
      script,
      fps,
      durationInFrames,
      effectiveCameraTilt,
      props.timingOffsetSec,
      effectiveCameraStyle,
    ]
  );

  const clampedFrame = Math.max(0, Math.min(durationInFrames, frame));
  const cam = gimbalTrack[clampedFrame];

  const rawTimeSec = frame / fps;
  const timeSec = Math.max(0, rawTimeSec + props.timingOffsetSec);

  // Subtle calm Steadicam breathing (low-frequency micro drift = steady on mobile + lighter H.264 compression)
  const breathX = Math.sin(rawTimeSec * 0.34) * 2.2;
  const breathY = Math.cos(rawTimeSec * 0.28) * 1.8;
  const breathTiltX = Math.sin(rawTimeSec * 0.3) * 0.28 * effectiveCameraTilt;
  const breathTiltY = Math.cos(rawTimeSec * 0.24) * 0.34 * effectiveCameraTilt;

  const activeLineIdx = getActiveLineIndex(script.lines, timeSec);
  const activeLine = script.lines[activeLineIdx];
  // Continuous floating-point optical focus plane derived from gimbal cam.y:
  // produces a true cinema rack-focus pull between lines instead of a 1-frame integer DOF snap!
  const focusLineFloat = Math.max(
    0,
    Math.min(
      script.lines.length - 1,
      (cam.y - CHROME_HEIGHT_1X - CODE_TOP_PADDING_1X - 14 - LINE_HEIGHT_1X * 0.42) /
        LINE_HEIGHT_1X
    )
  );
  // Compute all line carets ONCE per frame (reused across CodeLine, AutocompletePopup, HoverTooltip & Minimap!)
  const lineCarets = script.lines.map((line) => getSmoothCaretState(line, timeSec));
  const activeCaret = lineCarets[activeLineIdx];
  const wideFocusStopDown =
    1 -
    smootherstep(
      interpolate(
        timeSec,
        [script.wideZoomOutSec - 0.2, script.wideZoomOutSec + 1.8],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    );

  const { errorCount, warnCount } = useMemo(() => {
    let errors = 0;
    let warns = 0;
    for (const l of script.lines) {
      const sqAt = l.squiggle
        ? l.preTyped
          ? l.squiggle.appearAtSec
          : Math.max(l.squiggle.appearAtSec, l.endSec)
        : Infinity;
      const badgeAt = getEffectiveBadgeAppearSec(l);
      if (l.squiggle && timeSec >= sqAt) {
        if (l.squiggle.severity === 'error') errors++;
        else warns++;
      } else if (l.inlineBadge && timeSec >= badgeAt) {
        if (l.inlineBadge.severity === 'error') errors++;
        else if (l.inlineBadge.severity === 'warn') warns++;
      }
    }
    return { errorCount: errors, warnCount: warns };
  }, [script.lines, timeSec]);

  const fadeInFrames = Math.max(12, Math.round(0.45 * fps));
  const fadeOutFrames = Math.max(18, Math.round(0.75 * fps));
  const masterOpacity =
    interpolate(frame, [0, fadeInFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  // Smooth error mood weight (prevents 1-frame ambient background color pop on line switch!)
  let errorMoodWeight = 0;
  for (let i = 0; i < script.lines.length; i++) {
    const l = script.lines[i];
    const isErrL =
      l.inlineBadge?.severity === 'error' ||
      l.tokens.some((t) => t.kind === 'macro' || t.kind === 'errorText');
    if (isErrL) {
      errorMoodWeight = Math.max(errorMoodWeight, getLineActiveWeight(script.lines, i, timeSec));
    }
  }

  // Optional mid-song IDE tab switch (e.g. 2023.ts -> 2026.ts on beat drop / chorus)
  let activeFileName = props.fileName;
  let activeSecondaryTab = props.secondaryTab;
  let activeBreadcrumb = script.functionBreadcrumb;
  let activeLanguage = props.language;
  if (script.tabSwitches && script.tabSwitches.length > 0) {
    for (const sw of script.tabSwitches) {
      if (timeSec >= sw.atSec) {
        activeSecondaryTab = sw.secondaryTab ?? activeFileName;
        activeFileName = sw.fileName;
        if (sw.functionBreadcrumb) activeBreadcrumb = sw.functionBreadcrumb;
        if (sw.language) activeLanguage = sw.language;
      }
    }
  }

  return (
    <AudioReactiveScene
      audioFile={props.audioFile}
      audioStartSec={props.audioStartSec}
      muteAudio={props.muteAudio}
      audioVolume={props.audioVolume}
      typingSfxVolume={props.typingSfxVolume}
      sfxEvents={sfxEvents}
    >
      {(audio) => {
        const parseRgb = (s: string) => s.split(',').map((n) => Number(n.trim()) || 0);
        const lerpRgb = (a: string, b: string, t: number) => {
          const ca = parseRgb(a);
          const cb = parseRgb(b);
          return `${Math.round(ca[0] + (cb[0] - ca[0]) * t)}, ${Math.round(
            ca[1] + (cb[1] - ca[1]) * t
          )}, ${Math.round(ca[2] + (cb[2] - ca[2]) * t)}`;
        };
        const amb1 = lerpRgb(palette.ambientNormal[0], palette.ambientError[0], errorMoodWeight);
        const amb2 = lerpRgb(palette.ambientNormal[1], palette.ambientError[1], errorMoodWeight);
        const ambientPrimary = `rgba(${amb1}, ${(0.11 + audio.bass * 0.06).toFixed(3)})`;
        const ambientSecondary = `rgba(${amb2}, ${(0.08 + audio.vocal * 0.05).toFixed(3)})`;

        const stageScale = cam.zoom / R;
        const noPanelYShift = effectivePanelMode === 'none' ? 56 * R : 0;
        const tx = (width * 0.5 + breathX).toFixed(4);
        const ty = (height * 0.5 + breathY + noPanelYShift * (1 - Math.min(1, cam.zoom))).toFixed(4);
        const rx = (cam.tiltX + breathTiltX).toFixed(4);
        const ry = (cam.tiltY + breathTiltY).toFixed(4);
        const rz = cam.tiltZ.toFixed(4);
        const cx = (-cam.x * R).toFixed(4);
        const cy = (-cam.y * R).toFixed(4);

        return (
          <AbsoluteFill
            style={{
              backgroundColor: palette.bg,
              overflow: 'hidden',
            }}
          >
            {/* Ambient Atmospheric Glow Background */}
            <AbsoluteFill
              style={{
                background: `radial-gradient(ellipse 76% 46% at 50% 48%, ${ambientPrimary} 0%, transparent 66%), radial-gradient(ellipse 66% 42% at 62% 58%, ${ambientSecondary} 0%, transparent 74%)`,
                opacity: masterOpacity,
              }}
            />

            {/* Optional Soft Pastel Bokeh Orbs (Sakura Dream) */}
            {effectiveSurfaceFx === 'sakura-bokeh' && (
              <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterOpacity * 0.55 }}>
                {[
                  { x: 14, y: 18, s: 180, c: 'rgba(249, 168, 212, 0.24)', sp: 0.45 },
                  { x: 84, y: 26, s: 240, c: 'rgba(196, 181, 253, 0.2)', sp: 0.32 },
                  { x: 22, y: 78, s: 210, c: 'rgba(125, 211, 252, 0.18)', sp: 0.5 },
                  { x: 78, y: 82, s: 160, c: 'rgba(244, 114, 182, 0.22)', sp: 0.38 },
                ].map((orb, idx) => (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: `${orb.x + Math.sin(rawTimeSec * orb.sp + idx) * 2.5}%`,
                      top: `${orb.y + Math.cos(rawTimeSec * orb.sp + idx) * 2.2}%`,
                      width: orb.s,
                      height: orb.s,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${orb.c} 0%, transparent 70%)`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                ))}
              </AbsoluteFill>
            )}

            {/* 3D Perspective Camera Viewport */}
            <AbsoluteFill
              style={{
                perspective: '1180px',
                perspectiveOrigin: '50% 50%',
                opacity: masterOpacity,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: STAGE_WIDTH_1X * R,
                  backgroundColor: palette.editorBg,
                  borderRadius: effectiveEditorStyle === 'terminal-tty' ? 8 * R : 18 * R,
                  border: `${R}px solid ${palette.chromeBorder}`,
                  // Lightweight border glow (avoids 240px CPU Skia shadow rasterization over 9.3M px!)
                  boxShadow: `0 0 ${Math.round(28 * R * effectiveGlow)}px rgba(${amb1}, 0.16)`,
                  overflow: 'hidden',
                  textRendering: 'geometricPrecision',
                  WebkitFontSmoothing: 'antialiased',
                  transformOrigin: '0px 0px',
                  transform: `translate3d(${tx}px, ${ty}px, 0px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${stageScale.toFixed(
                    6
                  )}) translate3d(${cx}px, ${cy}px, 0px)`,
                  willChange: 'transform',
                }}
              >
                <IdeChrome
                  username={props.username}
                  fileName={activeFileName}
                  secondaryTab={activeSecondaryTab}
                  functionBreadcrumb={activeBreadcrumb}
                  language={activeLanguage}
                  palette={palette}
                  glowIntensity={effectiveGlow}
                  editorStyle={effectiveEditorStyle}
                  clockBadge={props.clockBadge}
                />

                {/* Code Editor Surface */}
                <div
                  style={{
                    position: 'relative',
                    paddingTop: CODE_TOP_PADDING_1X * R,
                    paddingBottom: (effectivePanelMode === 'none' ? 54 : 24) * R,
                    backgroundColor: palette.editorBg,
                  }}
                >
                  {script.lines.map((line, idx) => {
                    const caret = lineCarets[idx];
                    const hasStarted = line.preTyped || timeSec >= line.startSec;
                    const isActive = idx === activeLineIdx;
                    const activeWeight = getLineActiveWeight(
                      script.lines,
                      idx,
                      timeSec
                    );

                    // Continuous rack-focus distance from smooth gimbal focus plane (ZERO 1-frame blur pop!)
                    const lineDist = Math.abs(idx - focusLineFloat);
                    // Skip heavy blur & reflection rasterization on lines outside the close-up viewport
                    const isFarOffscreen = cam.zoom > 1.25 && lineDist > 4.2;
                    const rawDof =
                      lineDist <= 0.55
                        ? 0
                        : Math.min(1.85, (lineDist - 0.55) * 0.56);
                    const dofBlurPx = isFarOffscreen
                      ? 0
                      : rawDof *
                        (1 - activeWeight * 0.85) *
                        effectiveDof *
                        wideFocusStopDown;

                    return (
                      <CodeLine
                        key={line.id}
                        line={line}
                        typedCount={caret.typedCount}
                        keystrokeTimes={caret.keystrokeTimes}
                        caretPos={caret.caretPos}
                        caretVel={caret.caretVel}
                        isActive={isActive}
                        activeWeight={activeWeight}
                        dofBlurPx={dofBlurPx}
                        hasStarted={hasStarted}
                        timeSec={timeSec}
                        fps={fps}
                        palette={palette}
                        glowIntensity={effectiveGlow}
                        reflectionOpacity={isFarOffscreen ? 0 : effectiveReflection}
                        vocalEnergy={audio.vocal}
                        bassEnergy={audio.bass}
                        showGitGutter={effectiveShowGitGutter}
                        chromaticBoost={effectiveChromatic}
                        clockBadge={props.clockBadge}
                        overrideText={caret.overrideText}
                        wrongCharStart={caret.wrongCharStart}
                        isBackspacing={caret.isBackspacing}
                        autoCloseBrackets={props.autoCloseBrackets}
                        language={activeLanguage}
                        camX={cam.x}
                        camZoom={cam.zoom}
                        viewportWidth={width}
                      />
                    );
                  })}

                  {/* Floating IntelliSense Autocomplete Popups (Static Camera-Anchored Auto-Clamp — ZERO sliding, ZERO clipping!) */}
                  {script.lines.map((line, idx) => {
                    if (!line.autocomplete) return null;
                    const caret = lineCarets[idx];
                    const typedPrefixLen = Math.max(
                      0,
                      caret.typedCount - line.autocomplete.anchorChar
                    );
                    if (typedPrefixLen < 1) return null;
                    const popupWidth1x = 345;
                    const steadySec = Math.min(
                      line.autocomplete.acceptAtSec ?? line.autocomplete.hideAtSec,
                      line.autocomplete.showFromSec + 0.16
                    );
                    const steadyFrame = Math.max(
                      0,
                      Math.min(
                        durationInFrames,
                        Math.round((steadySec - props.timingOffsetSec) * fps)
                      )
                    );
                    const anchorCam = gimbalTrack[steadyFrame] ?? cam;
                    const halfVis1x = (width * 0.43) / Math.max(0.65, anchorCam.zoom);
                    const minLeft1x = anchorCam.x - halfVis1x;
                    const maxLeft1x = Math.max(minLeft1x, anchorCam.x + halfVis1x - popupWidth1x);
                    const rawLeft1x =
                      GUTTER_WIDTH_1X +
                      (line.indent + line.autocomplete.anchorChar) * CHAR_WIDTH_1X -
                      47;
                    const clampedLeft1x = Math.max(
                      24,
                      Math.min(
                        STAGE_WIDTH_1X - popupWidth1x - 16,
                        Math.max(minLeft1x, Math.min(maxLeft1x, rawLeft1x))
                      )
                    );
                    const leftPx = clampedLeft1x * R;
                    const topPx =
                      (CODE_TOP_PADDING_1X +
                        idx * LINE_HEIGHT_1X +
                        FONT_SIZE_1X * 1.78) *
                      R;

                    return (
                      <AutocompletePopup
                        key={`ac-${line.id}`}
                        spec={line.autocomplete}
                        typedPrefixLen={typedPrefixLen}
                        timeSec={timeSec}
                        fps={fps}
                        leftPx={leftPx}
                        topPx={topPx}
                        glowIntensity={effectiveGlow}
                      />
                    );
                  })}

                  {/* Hoisted Floating Hover Diagnostic Cards (Top Z-Index, ZERO DOF Blur, ZERO Premature Reveal, ZERO Sliding!) */}
                  {script.lines.map((line, idx) => {
                    const tooltipSpec = line.hoverTooltip;
                    if (!tooltipSpec) return null;
                    const effectiveShowSec = getEffectiveTooltipShowSec(line);
                    const effectiveHideSec = Math.max(tooltipSpec.hideAtSec, effectiveShowSec + 0.35);
                    if (timeSec < effectiveShowSec || timeSec > effectiveHideSec + 0.28) {
                      return null;
                    }
                    const fullText = getLinePlainText(line);
                    const caret = lineCarets[idx];
                    const isLineComplete =
                      line.preTyped ||
                      (caret.typedCount >= fullText.length && caret.overrideText === undefined);
                    if (!isLineComplete) return null;

                    const tooltipEnter =
                      spring({
                        frame: Math.max(0, Math.round((timeSec - effectiveShowSec) * fps)),
                        fps,
                        config: { damping: 20, stiffness: 185, mass: 0.85 },
                      }) *
                      interpolate(
                        timeSec,
                        [effectiveHideSec, effectiveHideSec + 0.22],
                        [1, 0],
                        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                      );
                    if (tooltipEnter <= 0.02) return null;

                    const tooltipBoxWidth1x = 420;
                    // Compute Curved-OLED-safe static X across the tooltip's visible window so even peak badge-pan never grazes the left/right bezel!
                    let bestMinStageX = -Infinity;
                    let bestMaxStageX = Infinity;
                    for (let k = 0; k < 5; k++) {
                      const sSec =
                        effectiveShowSec +
                        (effectiveHideSec - effectiveShowSec) * (k / 4);
                      const sFrame = Math.max(
                        0,
                        Math.min(
                          durationInFrames,
                          Math.round((sSec - props.timingOffsetSec) * fps)
                        )
                      );
                      const sCam = gimbalTrack[sFrame] ?? cam;
                      const sHalfVis = (width * 0.39) / Math.max(0.65, sCam.zoom);
                      bestMinStageX = Math.max(bestMinStageX, sCam.x - sHalfVis);
                      bestMaxStageX = Math.min(
                        bestMaxStageX,
                        sCam.x + sHalfVis - tooltipBoxWidth1x
                      );
                    }
                    const midSec = (effectiveShowSec + effectiveHideSec) * 0.5;
                    const midFrame = Math.max(
                      0,
                      Math.min(
                        durationInFrames,
                        Math.round((midSec - props.timingOffsetSec) * fps)
                      )
                    );
                    const midCam = gimbalTrack[midFrame] ?? cam;
                    const fallbackX = midCam.x - tooltipBoxWidth1x * 0.5;
                    const minStageX =
                      bestMinStageX <= bestMaxStageX ? bestMinStageX : fallbackX;
                    const maxStageX =
                      bestMinStageX <= bestMaxStageX ? bestMaxStageX : fallbackX;
                    const rawStageX =
                      GUTTER_WIDTH_1X +
                      (line.indent + tooltipSpec.anchorChar) * CHAR_WIDTH_1X;
                    const clampedStageX = Math.max(
                      24,
                      Math.min(
                        STAGE_WIDTH_1X - tooltipBoxWidth1x - 20,
                        Math.max(minStageX, Math.min(maxStageX, rawStageX))
                      )
                    );
                    const topPx =
                      (CODE_TOP_PADDING_1X +
                        idx * LINE_HEIGHT_1X +
                        10 +
                        Math.round(FONT_SIZE_1X * 1.24) +
                        14) *
                      R;

                    return (
                      <div
                        key={`tt-${line.id}`}
                        style={{
                          position: 'absolute',
                          left: clampedStageX * R,
                          top: topPx,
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
                          zIndex: 42,
                          whiteSpace: 'normal',
                          fontFamily: "'JetBrains Mono', monospace",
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
                  })}

                  {/* Optional Right-Edge VS Code Code Minimap */}
                  {effectiveShowMinimap && (
                    <div
                      aria-hidden
                      style={{
                        position: 'absolute',
                        top: CODE_TOP_PADDING_1X * R,
                        right: 18 * R,
                        width: 78 * R,
                        padding: `${12 * R}px ${10 * R}px`,
                        borderLeft: `${R}px solid rgba(148, 163, 184, 0.08)`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8 * R,
                        pointerEvents: 'none',
                        zIndex: 8,
                      }}
                    >
                      {script.lines.map((mLine, mIdx) => {
                        const mCaret = lineCarets[mIdx];
                        const ratio = Math.min(1, mCaret.typedCount / 42);
                        const isErrLine =
                          mLine.gitStatus === 'error' ||
                          mLine.inlineBadge?.severity === 'error';
                        const isWarnLine = mLine.gitStatus === 'modified';
                        const isCurrent = mIdx === activeLineIdx;
                        const barColor = isErrLine
                          ? palette.errorRed
                          : isWarnLine
                          ? palette.warnAmber
                          : isCurrent
                          ? palette.tokens.fn.color
                          : 'rgba(203, 213, 225, 0.35)';

                        return (
                          <div
                            key={`mm-${mLine.id}`}
                            style={{
                              height: 6 * R,
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: Math.min(18, mLine.indent * 3) * R,
                              backgroundColor: isCurrent
                                ? 'rgba(148, 163, 184, 0.14)'
                                : 'transparent',
                              borderRadius: 2 * R,
                            }}
                          >
                            <span
                              style={{
                                height: 3.5 * R,
                                width: `${Math.round(ratio * 100)}%`,
                                borderRadius: 2 * R,
                                backgroundColor: barColor,
                                opacity: mCaret.typedCount > 0 ? (isCurrent ? 0.95 : 0.65) : 0,
                                boxShadow:
                                  isErrLine && mCaret.typedCount > 0
                                    ? `0 0 ${6 * R}px ${palette.errorRed}`
                                    : 'none',
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bottom Terminal / Problems Drawer (hidden when panelMode === 'none') */}
                <TerminalPanel
                  username={props.username}
                  fileName={activeFileName}
                  language={activeLanguage}
                  palette={palette}
                  logs={script.terminalLogs}
                  timeSec={timeSec}
                  revealAtSec={script.terminalRevealSec}
                  glowIntensity={effectiveGlow}
                  panelMode={effectivePanelMode}
                  errorCount={errorCount}
                  warnCount={warnCount}
                />

                {/* Live VS Code Status Bar */}
                {effectiveShowStatusBar && (
                  <StatusBar
                    language={activeLanguage}
                    palette={palette}
                    activeLine={activeLine.lineNumber}
                    activeCol={activeLine.indent + activeCaret.typedCount + 1}
                    errorCount={errorCount}
                    warnCount={warnCount}
                    fftBars={audio.bars}
                    glowIntensity={effectiveGlow}
                  />
                )}
              </div>
            </AbsoluteFill>

            {/* Optional CRT Phosphor Scanline Overlay (CRT Hacker) */}
            {effectiveSurfaceFx === 'crt-scanlines' && (
              <AbsoluteFill
                style={{
                  pointerEvents: 'none',
                  opacity: masterOpacity * 0.42,
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 3px, rgba(0, 0, 0, 0.42) 4px, rgba(0, 0, 0, 0.42) 6px)',
                }}
              />
            )}

            {/* Film-grain is applied natively in FFmpeg (--grain / auto on noir-zen & amber-vinyl) for 0ms Chromium overhead */}

            {/* Combined Cinema Framing + Radial Vignette (single full-screen compositor pass!) */}
            <AbsoluteFill
              style={{
                pointerEvents: 'none',
                background:
                  'linear-gradient(to bottom, rgba(3,3,6,0.92) 0%, rgba(3,3,6,0.38) 12%, rgba(3,3,6,0) 27%, rgba(3,3,6,0) 73%, rgba(3,3,6,0.44) 88%, rgba(3,3,6,0.95) 100%), radial-gradient(ellipse 84% 72% at 50% 50%, transparent 52%, rgba(2, 2, 5, 0.78) 100%)',
              }}
            />

            {/* Optional Minimalist Lyric Whisper Subtitle */}
            {props.showSubtitles && activeLine.lyricSubtitle && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 118,
                  left: 60,
                  right: 60,
                  textAlign: 'center',
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 28,
                  fontWeight: 500,
                  letterSpacing: '0.03em',
                  color: 'rgba(226, 232, 240, 0.8)',
                  textShadow:
                    '0 4px 22px rgba(0, 0, 0, 0.95), 0 0 18px rgba(192, 132, 252, 0.38)',
                  opacity: masterOpacity,
                }}
              >
                {activeLine.lyricSubtitle}
              </div>
            )}

            {/* Subtle Song Credit Footer (default empty — zero watermark!) */}
            {props.songCredit && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 46,
                  left: 0,
                  right: 0,
                  textAlign: 'center',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 16,
                  letterSpacing: '0.16em',
                  color: 'rgba(148, 163, 196, 0.36)',
                  opacity: masterOpacity,
                  pointerEvents: 'none',
                }}
              >
                {props.songCredit}
              </div>
            )}

            {/* Preview-Only TikTok / Reels / Shorts Safe-Zone HUD (ALWAYS false in final renders!) */}
            {props.showSafeZone && (
              <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 999 }}>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 130,
                    backgroundColor: 'rgba(239, 68, 68, 0.14)',
                    borderBottom: '2px dashed rgba(248, 113, 113, 0.72)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    paddingBottom: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 16,
                    color: 'rgba(254, 202, 202, 0.92)',
                  }}
                >
                  TOP UI SAFE ZONE (130px)
                </div>
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 860,
                    width: 148,
                    height: 690,
                    backgroundColor: 'rgba(251, 191, 36, 0.14)',
                    borderLeft: '2px dashed rgba(251, 191, 36, 0.72)',
                    borderTop: '2px dashed rgba(251, 191, 36, 0.72)',
                    borderBottom: '2px dashed rgba(251, 191, 36, 0.72)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 14,
                    color: 'rgba(254, 243, 199, 0.92)',
                  }}
                >
                  LIKES / SHARE
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 340,
                    backgroundColor: 'rgba(239, 68, 68, 0.14)',
                    borderTop: '2px dashed rgba(248, 113, 113, 0.72)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: 12,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 16,
                    color: 'rgba(254, 202, 202, 0.92)',
                  }}
                >
                  BOTTOM CAPTION / AUDIO SAFE ZONE (340px)
                </div>
              </AbsoluteFill>
            )}
          </AbsoluteFill>
        );
      }}
    </AudioReactiveScene>
  );
};
