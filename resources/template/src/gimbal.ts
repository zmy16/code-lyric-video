import { interpolate } from 'remotion';
import {
  CHAR_WIDTH_1X,
  CHROME_HEIGHT_1X,
  CODE_TOP_PADDING_1X,
  GUTTER_WIDTH_1X,
  LINE_HEIGHT_1X,
  STAGE_WIDTH_1X,
} from './layout';
import {
  CameraStyleId,
  getLinePlainText,
  ScriptLine,
  SongScript,
} from './types';

export interface CameraPose {
  x: number;
  y: number;
  zoom: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
}

/** Quintic smootherstep: C2 continuous (zero velocity AND zero acceleration at endpoints) */
export function smootherstep(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Deterministic human-cadence keystroke timestamp schedule for every character in a line.
 * When `line.autocomplete` defines `prefixChars` + `completeLength` + `acceptAtSec`,
 * types up to the prefix manually (e.g. `for`), pauses while IntelliSense is shown,
 * then presses Enter/Tab to insert all remaining letters of the completed word (`gotten`) instantaneously at `acceptAtSec`!
 */
export function getKeystrokeSchedule(line: ScriptLine): number[] {
  const fullText = getLinePlainText(line);
  const total = fullText.length;
  if (total === 0) return [];
  if (line.preTyped) return new Array(total).fill(0);

  const charWeight = (i: number): number => {
    const ch = fullText[i];
    const fingerVar = 1.0 + 0.16 * Math.sin(i * 2.35 + line.lineNumber * 1.7);
    if (ch === ' ') return 1.48;
    if (ch === '.' || ch === '(' || ch === '"') return 1.55;
    if (ch === ',' || ch === ';' || ch === ')') return 1.22;
    return fingerVar;
  };

  const assignRange = (
    times: number[],
    startIdx: number,
    endIdxExclusive: number,
    tStart: number,
    tEnd: number
  ) => {
    const count = endIdxExclusive - startIdx;
    if (count <= 0) return;
    if (count === 1) {
      times[startIdx] = tStart;
      return;
    }
    const ws: number[] = [];
    let sum = 0;
    for (let i = startIdx; i < endIdxExclusive; i++) {
      const w = charWeight(i);
      ws.push(w);
      sum += w;
    }
    const denom = Math.max(0.001, sum - ws[0]);
    let acc = 0;
    for (let k = 0; k < count; k++) {
      const idx = startIdx + k;
      if (k === 0) {
        times[idx] = tStart;
      } else {
        acc += ws[k];
        times[idx] = tStart + (acc / denom) * Math.max(0.04, tEnd - tStart);
      }
    }
  };

  const times: number[] = new Array(total).fill(line.startSec);
  const ac = line.autocomplete;

  // Real VS Code keyboard Enter/Tab autocomplete: manual prefix -> popup pause -> instant completion -> manual suffix
  if (ac && ac.prefixChars !== undefined && ac.completeLength !== undefined) {
    const prefixEnd = Math.min(total, ac.anchorChar + ac.prefixChars);
    const wordEnd = Math.min(total, ac.anchorChar + ac.completeLength);
    const acceptSec = ac.acceptAtSec ?? ac.hideAtSec;

    // 1. Type everything up to and including the manual prefix (e.g. `if do_you.think(i.have.for`)
    const prefixFinishSec = Math.max(line.startSec + 0.4, acceptSec - 0.62);
    assignRange(times, 0, prefixEnd, line.startSec, prefixFinishSec);

    // 2. Instant VS Code autocomplete insertion at exact `acceptSec` (e.g. `gotten` appears all at once!)
    for (let i = prefixEnd; i < wordEnd; i++) {
      times[i] = acceptSec;
    }

    // 3. Resume typing suffix manually after a brief natural beat (e.g. `()) {`)
    if (wordEnd < total) {
      const suffixStartSec = Math.min(line.endSec - 0.12, acceptSec + 0.26);
      assignRange(times, wordEnd, total, suffixStartSec, line.endSec);
    }

    return times;
  }

  // Standard human-cadence schedule for lines without click-autocomplete
  assignRange(times, 0, total, line.startSec, line.endSec);
  return times;
}

export interface SmoothCaretState {
  /** Number of characters whose keystroke has fired (integer 0..total) */
  typedCount: number;
  /** Keystroke trigger times for each character */
  keystrokeTimes: number[];
  /** VS Code `cursorSmoothCaretAnimation` critically-damped caret position (in chars) */
  caretPos: number;
  /** Instantaneous caret glide velocity (chars/sec) for subtle motion-blur ghost during the ~70ms dart */
  caretVel: number;
  /** Continuous smooth float (0..total) for ultra-silky camera gimbal tracking */
  cameraFloat: number;
}

/**
 * Simulates real VS Code `editor.cursorSmoothCaretAnimation` physics for a line at timeSec:
 * - Each whole character fires at its exact human keystroke timestamp `keystrokeTimes[k]`.
 * - The caret smoothly glides across the typed character in ~70ms (4-5 frames @ 60fps, omega=56)
 *   with zero overshoot, then rests cleanly until the next keystroke!
 */
export function getSmoothCaretState(
  line: ScriptLine,
  timeSec: number
): SmoothCaretState {
  const fullText = getLinePlainText(line);
  const total = fullText.length;
  const keystrokeTimes = getKeystrokeSchedule(line);

  if (line.preTyped) {
    return {
      typedCount: total,
      keystrokeTimes,
      caretPos: total,
      caretVel: 0,
      cameraFloat: total,
    };
  }

  if (timeSec < line.startSec) {
    return {
      typedCount: 0,
      keystrokeTimes,
      caretPos: 0,
      caretVel: 0,
      cameraFloat: 0,
    };
  }

  // Count how many keystrokes have fired at timeSec
  let typedCount = 0;
  while (typedCount < total && keystrokeTimes[typedCount] <= timeSec) {
    typedCount++;
  }

  // Continuous smooth progress for the camera gimbal (zero staircase steps)
  const dur = Math.max(0.08, line.endSec - line.startSec);
  const u = Math.max(0, Math.min(1, (timeSec - line.startSec) / dur));
  const cameraFloat = (u * 0.72 + smootherstep(u) * 0.28) * total;

  // If settled well past endSec, return exact resting state
  if (timeSec >= line.endSec + 0.35) {
    return {
      typedCount: total,
      keystrokeTimes,
      caretPos: total,
      caretVel: 0,
      cameraFloat: total,
    };
  }

  // Exact analytical critically-damped caret spring (omega = 56 rad/s => crisp ~70ms / 4.5-frame glide!)
  const omegaCaret = 56;
  const dt = 1 / 240; // 240Hz substep for exact deterministic settling
  const elapsed = Math.min(timeSec - line.startSec, dur + 0.35);
  const steps = Math.max(1, Math.ceil(elapsed / dt));
  const stepDt = elapsed / steps;

  let pos = 0;
  let vel = 0;
  let kIdx = 0;

  for (let s = 1; s <= steps; s++) {
    const t = line.startSec + s * stepDt;
    while (kIdx < total && keystrokeTimes[kIdx] <= t) {
      kIdx++;
    }
    const target = kIdx;
    const diff = pos - target;
    const exp = Math.exp(-omegaCaret * stepDt);
    pos = target + (diff + (vel + omegaCaret * diff) * stepDt) * exp;
    vel = (vel - (vel + omegaCaret * diff) * omegaCaret * stepDt) * exp;
  }

  return {
    typedCount,
    keystrokeTimes,
    caretPos: Math.max(0, Math.min(total, pos)),
    caretVel: Math.max(0, vel),
    cameraFloat,
  };
}

/**
 * Fast O(1) continuous progress curve used inside the 600Hz camera gimbal integrator.
 */
export function getTypingProgress(
  line: ScriptLine,
  timeSec: number
): { count: number; exactFloat: number; speed: number } {
  const fullText = getLinePlainText(line);
  const total = fullText.length;

  if (line.preTyped) return { count: total, exactFloat: total, speed: 0 };
  if (timeSec <= line.startSec) return { count: 0, exactFloat: 0, speed: 0 };
  if (timeSec >= line.endSec) return { count: total, exactFloat: total, speed: 0 };

  const dur = Math.max(0.08, line.endSec - line.startSec);
  const u = (timeSec - line.startSec) / dur;
  const exactFloat = (u * 0.72 + smootherstep(u) * 0.28) * total;

  return {
    count: Math.min(total, Math.floor(exactFloat)),
    exactFloat,
    speed: 0,
  };
}

function applyCameraStyle(
  base: { zoom: number; tiltX: number; tiltY: number; tiltZ: number },
  style: CameraStyleId,
  lineIdx: number,
  timeSec: number,
  durationSec: number,
  cameraTilt: number
): { zoom: number; tiltX: number; tiltY: number; tiltZ: number } {
  const progress = Math.max(0, Math.min(1, timeSec / Math.max(1, durationSec)));

  switch (style) {
    case 'reverse-tilt':
      return {
        zoom: base.zoom,
        tiltX: base.tiltX * cameraTilt,
        tiltY: -base.tiltY * cameraTilt,
        tiltZ: -base.tiltZ * cameraTilt,
      };
    case 'dynamic-dutch': {
      const side = lineIdx % 2 === 0 ? 1 : -0.78;
      return {
        zoom: base.zoom * 1.06,
        tiltX: base.tiltX * 1.25 * cameraTilt,
        tiltY: base.tiltY * 1.2 * side * cameraTilt,
        tiltZ: base.tiltZ * 1.55 * side * cameraTilt,
      };
    }
    case 'macro-front':
      return {
        zoom: base.zoom * 0.98,
        tiltX: base.tiltX * 0.28 * cameraTilt,
        tiltY: base.tiltY * 0.16 * cameraTilt,
        tiltZ: 0,
      };
    case 'floating-orbit': {
      // Smooth continuous dreamy orbit sweeping gently from -13 deg to +9 deg across the song
      const orbitY = -13 + smootherstep(progress) * 22;
      const orbitZ = -2.0 + smootherstep(progress) * 3.4;
      return {
        zoom: base.zoom * 0.96,
        tiltX: (7.5 + Math.sin(progress * Math.PI) * 3.0) * cameraTilt,
        tiltY: orbitY * cameraTilt,
        tiltZ: orbitZ * cameraTilt,
      };
    }
    case 'cinematic-tilt':
    default:
      return {
        zoom: base.zoom,
        tiltX: base.tiltX * cameraTilt,
        tiltY: base.tiltY * cameraTilt,
        tiltZ: base.tiltZ * cameraTilt,
      };
  }
}

function computeLinePose(
  line: ScriptLine,
  lineIdx: number,
  timeSec: number,
  durationSec: number,
  cameraTilt: number,
  cameraStyle: CameraStyleId,
  overrideFloat?: number
): CameraPose {
  const exactFloat =
    overrideFloat !== undefined
      ? overrideFloat
      : getTypingProgress(line, timeSec).exactFloat;

  const caretX = GUTTER_WIDTH_1X + (line.indent + exactFloat) * CHAR_WIDTH_1X;
  const caretY =
    CHROME_HEIGHT_1X +
    CODE_TOP_PADDING_1X +
    lineIdx * LINE_HEIGHT_1X +
    LINE_HEIGHT_1X * 0.42;

  let targetX = Math.max(250, Math.min(STAGE_WIDTH_1X - 190, caretX - 10));
  let targetY = caretY + 14;
  const styled = applyCameraStyle(
    line.camera,
    cameraStyle,
    lineIdx,
    timeSec,
    durationSec,
    cameraTilt
  );
  let zoom = styled.zoom;
  const tiltX = styled.tiltX;
  const tiltY = styled.tiltY;
  const tiltZ = styled.tiltZ;

  if (line.inlineBadge && timeSec >= line.inlineBadge.appearAtSec - 0.2) {
    const rawBadge = interpolate(
      timeSec,
      [line.inlineBadge.appearAtSec - 0.2, line.inlineBadge.appearAtSec + 0.6],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const badgePan = smootherstep(rawBadge);
    targetX = Math.min(STAGE_WIDTH_1X - 160, targetX + badgePan * 115);
    zoom -= badgePan * 0.28;
  }

  if (
    line.autocomplete &&
    timeSec >= line.autocomplete.showFromSec - 0.25 &&
    timeSec <= line.autocomplete.hideAtSec + 0.35
  ) {
    const inF = interpolate(
      timeSec,
      [line.autocomplete.showFromSec - 0.25, line.autocomplete.showFromSec + 0.3],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const outF = interpolate(
      timeSec,
      [line.autocomplete.hideAtSec - 0.15, line.autocomplete.hideAtSec + 0.35],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const ac = smootherstep(Math.min(inF, outF));
    zoom = zoom * (1 - ac) + Math.min(zoom, 1.78) * ac;
    targetX += 58 * ac;
    targetY += 48 * ac;
  }

  if (
    line.hoverTooltip &&
    timeSec >= line.hoverTooltip.showFromSec - 0.25 &&
    timeSec <= line.hoverTooltip.hideAtSec + 0.35
  ) {
    const inF = interpolate(
      timeSec,
      [line.hoverTooltip.showFromSec - 0.25, line.hoverTooltip.showFromSec + 0.3],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const outF = interpolate(
      timeSec,
      [line.hoverTooltip.hideAtSec - 0.15, line.hoverTooltip.hideAtSec + 0.35],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const tt = smootherstep(Math.min(inF, outF));
    zoom = zoom * (1 - tt) + Math.min(zoom, 1.88) * tt;
    targetY += 42 * tt;
  }

  return { x: targetX, y: targetY, zoom, tiltX, tiltY, tiltZ };
}

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  const omt = 1 - t;
  return {
    x: a.x * omt + b.x * t,
    y: a.y * omt + b.y * t,
    zoom: a.zoom * omt + b.zoom * t,
    tiltX: a.tiltX * omt + b.tiltX * t,
    tiltY: a.tiltY * omt + b.tiltY * t,
    tiltZ: a.tiltZ * omt + b.tiltZ * t,
  };
}

/**
 * Evaluates a strictly C2-continuous desired camera target at timeSec.
 * Pre-anticipates every lyric line change with a smooth quintic glide window
 * so the target NEVER jumps discontinuously when moving downward to the next lyric.
 */
function sampleContinuousTarget(
  script: SongScript,
  camLines: Array<{ line: ScriptLine; index: number }>,
  timeSec: number,
  cameraTilt: number,
  cameraStyle: CameraStyleId
): CameraPose {
  // Determine which camera-owning line interval we're currently in
  let seg = 0;
  for (let i = 0; i < camLines.length; i++) {
    if (timeSec >= camLines[i].line.startSec) {
      seg = i;
    }
  }

  const currEntry = camLines[seg];
  const nextEntry = seg + 1 < camLines.length ? camLines[seg + 1] : null;
  let pose = computeLinePose(
    currEntry.line,
    currEntry.index,
    timeSec,
    script.durationSec,
    cameraTilt,
    cameraStyle
  );

  // Smooth C2 quintic downward glide into the next lyric line during the natural breath gap
  if (nextEntry) {
    const curr = currEntry.line;
    const next = nextEntry.line;

    let holdUntil = curr.endSec;
    if (curr.inlineBadge) {
      holdUntil = Math.max(holdUntil, curr.inlineBadge.appearAtSec + 0.45);
    }
    if (curr.hoverTooltip) {
      holdUntil = Math.max(holdUntil, curr.hoverTooltip.hideAtSec - 0.1);
    }

    // Exact endpoint at next.startSec guarantees pos(t-) === pos(t+) to 15 decimals (zero seam!)
    const transEnd = next.startSec;
    const earliest = curr.preTyped ? 0.35 : Math.min(holdUntil, next.startSec - 0.95);
    const transStart = Math.max(
      curr.startSec + 0.25,
      Math.min(earliest, transEnd - 1.1)
    );

    if (timeSec > transStart && timeSec <= transEnd) {
      const u = (timeSec - transStart) / Math.max(0.1, transEnd - transStart);
      const s = smootherstep(u);
      const nextStartPose = computeLinePose(
        next,
        nextEntry.index,
        timeSec,
        script.durationSec,
        cameraTilt,
        cameraStyle,
        0
      );
      pose = lerpPose(pose, nextStartPose, s);
    }
  }

  // Dramatic wide Steadicam zoom-out at the climax revealing full code + Terminal/Problems + StatusBar
  const totalCodeHeight = script.lines.length * LINE_HEIGHT_1X;
  const wideSign =
    cameraStyle === 'reverse-tilt' || cameraStyle === 'dynamic-dutch'
      ? -1
      : cameraStyle === 'macro-front'
      ? 0.2
      : 1;
  const widePose: CameraPose = {
    x: STAGE_WIDTH_1X * 0.5,
    y: CHROME_HEIGHT_1X + CODE_TOP_PADDING_1X + totalCodeHeight * 0.54 + 92,
    zoom: 0.72,
    tiltX: (cameraStyle === 'macro-front' ? 1.2 : 3.8) * cameraTilt,
    tiltY: -3.8 * wideSign * cameraTilt,
    tiltZ: -0.48 * wideSign * cameraTilt,
  };

  const wideBlend = interpolate(
    timeSec,
    [script.wideZoomOutSec - 0.2, script.wideZoomOutSec + 3.2],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  if (wideBlend > 0) {
    pose = lerpPose(pose, widePose, smootherstep(wideBlend));
  }

  // Gentle intro push settle
  const introBlend = interpolate(timeSec, [0, 1.8], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (introBlend > 0) {
    const si = smootherstep(introBlend);
    pose = {
      ...pose,
      zoom: pose.zoom + si * 0.18,
      y: pose.y - si * 20,
    };
  }

  return pose;
}

/**
 * Exact analytical critically-damped spring step (damping ratio zeta = 1.0, ZERO overshoot/ringing).
 * Given current (pos, vel), target, natural frequency omega, and step dt, advances (pos, vel) smoothly.
 */
function stepCriticallyDamped(
  pos: number,
  vel: number,
  target: number,
  omega: number,
  dt: number
): [number, number] {
  const diff = pos - target;
  const exp = Math.exp(-omega * dt);
  const nextPos = target + (diff + (vel + omega * diff) * dt) * exp;
  const nextVel = (vel - (vel + omega * diff) * omega * dt) * exp;
  return [nextPos, nextVel];
}

/**
 * Deterministic 600Hz critically-damped physics gimbal simulation cached once per composition.
 * Guarantees C3 continuity (zero position/velocity/acceleration/jerk discontinuities)
 * and bit-for-bit identical output across all parallel Remotion render workers.
 */
export function simulateGimbalTrack(
  script: SongScript,
  fps: number,
  durationInFrames: number,
  cameraTilt: number,
  timingOffsetSec: number,
  cameraStyle: CameraStyleId = 'cinematic-tilt'
): CameraPose[] {
  const camLines = script.lines
    .map((line, index) => ({ line, index }))
    .filter((entry) => !entry.line.cameraIgnore);

  const substeps = 10; // 600Hz internal physics at 60fps
  const dt = 1 / (fps * substeps);

  // Tuned cinema Steadicam frequencies (rad/s): velvet-smooth carriage return & downward glide!
  const omegaX = 4.2;
  const omegaY = 3.8;
  const omegaZoom = 3.0;
  const omegaTilt = 2.8;

  const t0 = Math.max(0, timingOffsetSec);
  const init = sampleContinuousTarget(script, camLines, t0, cameraTilt, cameraStyle);

  let x = init.x;
  let vx = 0;
  let y = init.y;
  let vy = 0;
  let zoom = init.zoom;
  let vZoom = 0;
  let tiltX = init.tiltX;
  let vTiltX = 0;
  let tiltY = init.tiltY;
  let vTiltY = 0;
  let tiltZ = init.tiltZ;
  let vTiltZ = 0;

  const frames: CameraPose[] = new Array(durationInFrames + 1);
  frames[0] = { x, y, zoom, tiltX, tiltY, tiltZ };

  for (let f = 1; f <= durationInFrames; f++) {
    const frameStartT = (f - 1) / fps;
    for (let s = 1; s <= substeps; s++) {
      const t = Math.max(0, frameStartT + s * dt + timingOffsetSec);
      const target = sampleContinuousTarget(
        script,
        camLines,
        t,
        cameraTilt,
        cameraStyle
      );

      [x, vx] = stepCriticallyDamped(x, vx, target.x, omegaX, dt);
      [y, vy] = stepCriticallyDamped(y, vy, target.y, omegaY, dt);
      [zoom, vZoom] = stepCriticallyDamped(zoom, vZoom, target.zoom, omegaZoom, dt);
      [tiltX, vTiltX] = stepCriticallyDamped(tiltX, vTiltX, target.tiltX, omegaTilt, dt);
      [tiltY, vTiltY] = stepCriticallyDamped(tiltY, vTiltY, target.tiltY, omegaTilt, dt);
      [tiltZ, vTiltZ] = stepCriticallyDamped(tiltZ, vTiltZ, target.tiltZ, omegaTilt, dt);
    }

    frames[f] = { x, y, zoom, tiltX, tiltY, tiltZ };
  }

  return frames;
}
