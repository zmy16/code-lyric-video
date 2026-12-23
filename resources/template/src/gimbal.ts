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
  SfxEvent,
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

/**
 * Single source of truth for diagnostic reveal times:
 * guarantees inline badges & hover diagnostic cards NEVER appear while the line is still being typed!
 */
export function getEffectiveBadgeAppearSec(line: ScriptLine): number {
  if (!line.inlineBadge) return Infinity;
  return line.preTyped
    ? line.inlineBadge.appearAtSec
    : Math.max(line.inlineBadge.appearAtSec, line.endSec + 0.03);
}

export function getEffectiveTooltipShowSec(line: ScriptLine): number {
  if (!line.hoverTooltip) return Infinity;
  return line.preTyped
    ? line.hoverTooltip.showFromSec
    : Math.max(line.hoverTooltip.showFromSec, line.endSec + 0.05);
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
const keystrokeScheduleCache = new WeakMap<ScriptLine, number[]>();

export function getKeystrokeSchedule(line: ScriptLine): number[] {
  const cached = keystrokeScheduleCache.get(line);
  if (cached) return cached;

  const fullText = getLinePlainText(line);
  const total = fullText.length;
  if (total === 0) {
    keystrokeScheduleCache.set(line, []);
    return [];
  }
  if (line.preTyped) {
    const pre = new Array(total).fill(0);
    keystrokeScheduleCache.set(line, pre);
    return pre;
  }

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

    keystrokeScheduleCache.set(line, times);
    return times;
  }

  // Copilot/Cursor inline AI Ghost Text: manual prefix -> translucent preview -> instant Tab accept -> suffix
  const gt = line.ghostText;
  if (gt && gt.text.length > 0) {
    const gtStart = Math.max(0, Math.min(total, gt.atChar));
    const gtEnd = Math.min(total, gtStart + gt.text.length);
    const acceptSec = Math.max(line.startSec + 0.15, Math.min(line.endSec, gt.acceptAtSec));
    const prefixFinishSec = Math.max(
      line.startSec + 0.1,
      Math.min(gt.showFromSec, acceptSec - 0.18)
    );
    assignRange(times, 0, gtStart, line.startSec, prefixFinishSec);
    for (let i = gtStart; i < gtEnd; i++) {
      times[i] = acceptSec;
    }
    if (gtEnd < total) {
      const suffixStartSec = Math.min(line.endSec - 0.08, acceptSec + 0.16);
      assignRange(times, gtEnd, total, suffixStartSec, line.endSec);
    }
    keystrokeScheduleCache.set(line, times);
    return times;
  }

  // Optional word/phrase-level cadence anchors (piecewise human typing between vocal cues)
  if (line.cadenceCues && line.cadenceCues.length > 0) {
    const cues = [...line.cadenceCues]
      .filter((c) => c.atChar > 0 && c.atChar < total && c.atSec > line.startSec && c.atSec < line.endSec)
      .sort((a, b) => a.atChar - b.atChar);
    let prevChar = 0;
    let prevSec = line.startSec;
    for (const cue of cues) {
      if (cue.atChar <= prevChar || cue.atSec <= prevSec + 0.02) continue;
      assignRange(times, prevChar, cue.atChar, prevSec, cue.atSec);
      prevChar = cue.atChar;
      prevSec = cue.atSec;
    }
    assignRange(times, prevChar, total, prevSec, line.endSec);
    keystrokeScheduleCache.set(line, times);
    return times;
  }

  // Standard human-cadence schedule for lines without click-autocomplete
  assignRange(times, 0, total, line.startSec, line.endSec);
  keystrokeScheduleCache.set(line, times);
  return times;
}

export interface SmoothCaretState {
  /** Number of characters currently visible on screen */
  typedCount: number;
  /** Keystroke trigger times for each visible character */
  keystrokeTimes: number[];
  /** VS Code `cursorSmoothCaretAnimation` critically-damped caret position (in chars) */
  caretPos: number;
  /** Instantaneous caret glide velocity (chars/sec) for subtle motion-blur ghost */
  caretVel: number;
  /** Continuous smooth float (0..total) for ultra-silky camera gimbal tracking */
  cameraFloat: number;
  /** Non-undefined ONLY during a viral typo+backspace moment (prefix + temporary wrong chars) */
  overrideText?: string;
  /** Character index where temporary wrongText starts inside overrideText */
  wrongCharStart: number;
  /** True while rapidly backspacing wrongText */
  isBackspacing: boolean;
}

interface TypoTimeline {
  events: Array<{ t: number; pos: number; wrongCount: number; kind: SfxEvent['kind'] }>;
  safeAt: number;
  tBackStart: number;
  tBackEnd: number;
  finalKeystrokeTimes: number[];
  /** Exact keystroke timestamps for prefix + temporary wrongText so wrong chars animate cleanly without stuck sheen! */
  wrongKeystrokeTimes: number[];
}

const typoTimelineCache = new WeakMap<ScriptLine, TypoTimeline>();

function buildTypoTimeline(line: ScriptLine): TypoTimeline {
  const cached = typoTimelineCache.get(line);
  if (cached) return cached;

  const fullText = getLinePlainText(line);
  const total = fullText.length;
  const typo = line.typo!;
  const safeAt = Math.max(0, Math.min(total, typo.atChar));
  const wrongLen = typo.wrongText.length;
  const suffixLen = total - safeAt;

  const totalDur = Math.max(0.5, line.endSec - line.startSec);
  const effPause = Math.min(typo.pauseSec ?? 0.34, totalDur * 0.18);
  const effBack = Math.min(typo.backspaceSec ?? 0.45, totalDur * 0.24);
  const typeBudget = Math.max(0.25, totalDur - effPause - effBack);
  const totalTypeChars = Math.max(1, safeAt + wrongLen + suffixLen);

  const tPrefixEnd = line.startSec + typeBudget * (safeAt / totalTypeChars);
  const tWrongEnd = tPrefixEnd + typeBudget * (wrongLen / totalTypeChars);
  const tBackStart = tWrongEnd + effPause;
  const tBackEnd = tBackStart + effBack;

  const events: TypoTimeline['events'] = [];
  const finalKeystrokeTimes: number[] = new Array(total).fill(line.startSec);
  const wrongKeystrokeTimes: number[] = new Array(safeAt + wrongLen).fill(line.startSec);

  // 1. Prefix
  for (let i = 0; i < safeAt; i++) {
    const u = safeAt <= 1 ? 0 : i / (safeAt - 1);
    const t = line.startSec + u * Math.max(0.02, tPrefixEnd - line.startSec);
    events.push({ t, pos: i + 1, wrongCount: 0, kind: i % 2 === 0 ? 'key1' : 'key2' });
    finalKeystrokeTimes[i] = t;
    wrongKeystrokeTimes[i] = t;
  }

  // 2. Wrong text
  for (let w = 0; w < wrongLen; w++) {
    const u = wrongLen <= 1 ? 0.5 : (w + 1) / wrongLen;
    const t = tPrefixEnd + u * Math.max(0.04, tWrongEnd - tPrefixEnd);
    events.push({
      t,
      pos: safeAt + w + 1,
      wrongCount: w + 1,
      kind: (safeAt + w) % 2 === 0 ? 'key1' : 'key2',
    });
    wrongKeystrokeTimes[safeAt + w] = t;
  }

  // 3. Rapid Backspace deleting wrongText
  for (let b = 0; b < wrongLen; b++) {
    const u = wrongLen <= 1 ? 1 : (b + 1) / wrongLen;
    const t = tBackStart + u * Math.max(0.04, effBack);
    const remainingWrong = wrongLen - (b + 1);
    events.push({
      t,
      pos: safeAt + remainingWrong,
      wrongCount: remainingWrong,
      kind: 'backspace',
    });
  }

  // 4. Real suffix
  for (let s = 0; s < suffixLen; s++) {
    const u = suffixLen <= 1 ? 0.5 : (s + 1) / suffixLen;
    const t = tBackEnd + u * Math.max(0.04, line.endSec - tBackEnd);
    events.push({
      t,
      pos: safeAt + s + 1,
      wrongCount: 0,
      kind: (safeAt + s) % 2 === 0 ? 'key1' : 'key2',
    });
    finalKeystrokeTimes[safeAt + s] = t;
  }

  const built: TypoTimeline = {
    events,
    safeAt,
    tBackStart,
    tBackEnd,
    finalKeystrokeTimes,
    wrongKeystrokeTimes,
  };
  typoTimelineCache.set(line, built);
  return built;
}

/**
 * Computes realistic VS Code auto-closing ghost bracket/quote suffix (e.g. `")`, `))`)
 * for unclosed pairs in `typedText` that are actually closed later in `fullText`.
 */
export function computeAutoCloseSuffix(
  fullText: string,
  typedText: string,
  isOverride = false
): string {
  if (!typedText || (!isOverride && typedText.length >= fullText.length)) return '';
  const remainder = isOverride
    ? fullText.slice(Math.min(typedText.length, Math.max(0, fullText.length - 6)))
    : fullText.slice(typedText.length);
  const stack: string[] = [];
  let inDouble = false;

  for (let i = 0; i < typedText.length; i++) {
    const ch = typedText[i];
    if (ch === '"') {
      if (inDouble) {
        if (stack[stack.length - 1] === '"') stack.pop();
        inDouble = false;
      } else {
        stack.push('"');
        inDouble = true;
      }
      continue;
    }
    if (inDouble) continue;
    if (ch === '(') stack.push(')');
    else if (ch === '[') stack.push(']');
    else if (ch === '{') stack.push('}');
    else if (ch === ')' || ch === ']' || ch === '}') {
      if (stack[stack.length - 1] === ch) stack.pop();
    }
  }

  if (stack.length === 0) return '';
  let suffix = '';
  let scanFrom = 0;
  for (let i = stack.length - 1; i >= 0; i--) {
    const closer = stack[i];
    const foundIdx = remainder.indexOf(closer, scanFrom);
    if (foundIdx !== -1) {
      suffix += closer;
      scanFrom = foundIdx + 1;
    }
  }
  return suffix;
}

/**
 * Collects deterministic mechanical keyboard SFX events for the entire song
 * (keystrokes, Enter on autocomplete, and Backspace during typo moments).
 */
export function getAllSfxEvents(
  script: SongScript,
  timingOffsetSec = 0,
  minGapSec = 0.036
): SfxEvent[] {
  const events: SfxEvent[] = [];

  for (const line of script.lines) {
    if (line.preTyped) continue;
    const fullText = getLinePlainText(line);
    if (fullText.length === 0) continue;

    if (line.typo && line.typo.wrongText.length > 0) {
      const tl = buildTypoTimeline(line);
      let lastT = -999;
      for (const ev of tl.events) {
        const outT = ev.t - timingOffsetSec;
        if (outT >= 0 && outT - lastT >= minGapSec) {
          events.push({ timeSec: outT, kind: ev.kind });
          lastT = outT;
        }
      }
      continue;
    }

    const ks = getKeystrokeSchedule(line);
    const ac = line.autocomplete;
    const gt = line.ghostText;
    const acAutoStart =
      ac && ac.prefixChars !== undefined && ac.completeLength !== undefined
        ? ac.anchorChar + ac.prefixChars
        : gt && gt.text.length > 0
        ? Math.max(0, Math.min(fullText.length, gt.atChar))
        : -1;
    const acAutoEnd =
      ac && ac.prefixChars !== undefined && ac.completeLength !== undefined
        ? ac.anchorChar + ac.completeLength
        : gt && gt.text.length > 0
        ? Math.min(fullText.length, Math.max(0, gt.atChar) + gt.text.length)
        : -1;
    const acceptTimeRaw =
      ac && ac.prefixChars !== undefined && ac.completeLength !== undefined
        ? ac.acceptAtSec ?? ac.hideAtSec
        : gt
        ? gt.acceptAtSec
        : -1;

    let lastT = -999;
    for (let i = 0; i < ks.length; i++) {
      if (acAutoStart >= 0 && i >= acAutoStart && i < acAutoEnd) {
        if (i === acAutoStart) {
          const enterT = acceptTimeRaw - timingOffsetSec;
          if (enterT >= 0) {
            events.push({ timeSec: enterT, kind: 'enter' });
            lastT = enterT;
          }
        }
        continue;
      }
      const outT = ks[i] - timingOffsetSec;
      if (outT >= 0 && outT - lastT >= minGapSec) {
        events.push({
          timeSec: outT,
          kind: (i + line.lineNumber) % 2 === 0 ? 'key1' : 'key2',
        });
        lastT = outT;
      }
    }
  }

  events.sort((a, b) => a.timeSec - b.timeSec);
  return events;
}

/**
 * Simulates real VS Code `editor.cursorSmoothCaretAnimation` physics for a line at timeSec:
 * - Each whole character fires at its exact human keystroke timestamp `keystrokeTimes[k]`.
 * - Supports optional viral Typo -> Hesitation Pause -> Backspace -> Real Lyric choreography.
 * - The caret smoothly glides across each character in ~70ms (omega=56) with zero overshoot.
 */
export function getSmoothCaretState(
  line: ScriptLine,
  timeSec: number
): SmoothCaretState {
  const fullText = getLinePlainText(line);
  const total = fullText.length;

  // Viral Typo + Backspace choreography branch
  if (line.typo && line.typo.wrongText.length > 0 && !line.preTyped) {
    const tl = buildTypoTimeline(line);
    if (timeSec < line.startSec) {
      return {
        typedCount: 0,
        keystrokeTimes: tl.finalKeystrokeTimes,
        caretPos: 0,
        caretVel: 0,
        cameraFloat: 0,
        wrongCharStart: tl.safeAt,
        isBackspacing: false,
      };
    }

    const dur = Math.max(0.08, line.endSec - line.startSec);
    const u = Math.max(0, Math.min(1, (timeSec - line.startSec) / dur));
    const cameraFloat = (u * 0.72 + smootherstep(u) * 0.28) * total;

    if (timeSec >= line.endSec + 0.2) {
      return {
        typedCount: total,
        keystrokeTimes: tl.finalKeystrokeTimes,
        caretPos: total,
        caretVel: 0,
        cameraFloat: total,
        wrongCharStart: tl.safeAt,
        isBackspacing: false,
      };
    }

    // Tail-window simulation: omegaCaret=56 decays to <0.0004 in 0.18s (<= 44 steps instead of ~864!)
    const omegaCaret = 56;
    const dt = 1 / 240;
    const simEnd = Math.min(timeSec, line.endSec + 0.2);
    const simStart = Math.max(line.startSec, simEnd - 0.18);
    let eIdx = 0;
    let curTarget = 0;
    let curWrong = 0;
    while (eIdx < tl.events.length && tl.events[eIdx].t <= simStart) {
      curTarget = tl.events[eIdx].pos;
      curWrong = tl.events[eIdx].wrongCount;
      eIdx++;
    }

    let pos = curTarget;
    let vel = 0;
    const windowDur = simEnd - simStart;
    const steps = Math.max(1, Math.ceil(windowDur / dt));
    const stepDt = windowDur / steps;

    for (let s = 1; s <= steps; s++) {
      const t = simStart + s * stepDt;
      while (eIdx < tl.events.length && tl.events[eIdx].t <= t) {
        curTarget = tl.events[eIdx].pos;
        curWrong = tl.events[eIdx].wrongCount;
        eIdx++;
      }
      const diff = pos - curTarget;
      const exp = Math.exp(-omegaCaret * stepDt);
      pos = curTarget + (diff + (vel + omegaCaret * diff) * stepDt) * exp;
      vel = (vel - (vel + omegaCaret * diff) * omegaCaret * stepDt) * exp;
    }

    const inWrongPhase = timeSec < tl.tBackEnd && curWrong > 0;
    const overrideText = inWrongPhase
      ? fullText.slice(0, tl.safeAt) + line.typo.wrongText.slice(0, curWrong)
      : undefined;

    return {
      typedCount: curTarget,
      keystrokeTimes: inWrongPhase ? tl.wrongKeystrokeTimes : tl.finalKeystrokeTimes,
      caretPos: Math.max(0, pos),
      caretVel: Math.abs(vel),
      cameraFloat,
      overrideText,
      wrongCharStart: tl.safeAt,
      isBackspacing: timeSec >= tl.tBackStart && timeSec <= tl.tBackEnd,
    };
  }

  const keystrokeTimes = getKeystrokeSchedule(line);

  if (line.preTyped) {
    return {
      typedCount: total,
      keystrokeTimes,
      caretPos: total,
      caretVel: 0,
      cameraFloat: total,
      wrongCharStart: -1,
      isBackspacing: false,
    };
  }

  if (timeSec < line.startSec) {
    return {
      typedCount: 0,
      keystrokeTimes,
      caretPos: 0,
      caretVel: 0,
      cameraFloat: 0,
      wrongCharStart: -1,
      isBackspacing: false,
    };
  }

  let typedCount = 0;
  while (typedCount < total && keystrokeTimes[typedCount] <= timeSec) {
    typedCount++;
  }

  const dur = Math.max(0.08, line.endSec - line.startSec);
  const u = Math.max(0, Math.min(1, (timeSec - line.startSec) / dur));
  const cameraFloat = (u * 0.72 + smootherstep(u) * 0.28) * total;

  if (timeSec >= line.endSec + 0.2) {
    return {
      typedCount: total,
      keystrokeTimes,
      caretPos: total,
      caretVel: 0,
      cameraFloat: total,
      wrongCharStart: -1,
      isBackspacing: false,
    };
  }

  // Tail-window simulation: omegaCaret=56 settles in <0.18s (<= 44 steps instead of ~864!)
  const omegaCaret = 56;
  const dt = 1 / 240;
  const simEnd = Math.min(timeSec, line.endSec + 0.2);
  const simStart = Math.max(line.startSec, simEnd - 0.18);
  let kIdx = 0;
  while (kIdx < total && keystrokeTimes[kIdx] <= simStart) {
    kIdx++;
  }

  let pos = kIdx;
  let vel = 0;
  const windowDur = simEnd - simStart;
  const steps = Math.max(1, Math.ceil(windowDur / dt));
  const stepDt = windowDur / steps;

  for (let s = 1; s <= steps; s++) {
    const t = simStart + s * stepDt;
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
    wrongCharStart: -1,
    isBackspacing: false,
  };
}

/**
 * Fast O(1) continuous progress curve used inside the 600Hz camera gimbal integrator.
 * Accurately mirrors Typo+Backspace and Autocomplete milestone pacing so the camera
 * NEVER falls behind or drifts ahead of the real caret!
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

  // Branch 1: Viral Typo -> Pause -> Backspace -> Real Lyric exact O(1) curve
  if (line.typo && line.typo.wrongText.length > 0) {
    const safeAt = Math.max(0, Math.min(total, line.typo.atChar));
    const wrongLen = line.typo.wrongText.length;
    const suffixLen = total - safeAt;
    const totalDur = Math.max(0.5, line.endSec - line.startSec);
    const effPause = Math.min(line.typo.pauseSec ?? 0.34, totalDur * 0.18);
    const effBack = Math.min(line.typo.backspaceSec ?? 0.45, totalDur * 0.24);
    const typeBudget = Math.max(0.25, totalDur - effPause - effBack);
    const totalTypeChars = Math.max(1, safeAt + wrongLen + suffixLen);

    const tPrefixEnd = line.startSec + typeBudget * (safeAt / totalTypeChars);
    const tWrongEnd = tPrefixEnd + typeBudget * (wrongLen / totalTypeChars);
    const tBackStart = tWrongEnd + effPause;
    const tBackEnd = tBackStart + effBack;

    let exactFloat = 0;
    if (timeSec <= tPrefixEnd) {
      const u = (timeSec - line.startSec) / Math.max(0.02, tPrefixEnd - line.startSec);
      exactFloat = safeAt * (u * 0.78 + smootherstep(u) * 0.22);
    } else if (timeSec <= tWrongEnd) {
      const u = (timeSec - tPrefixEnd) / Math.max(0.02, tWrongEnd - tPrefixEnd);
      exactFloat = safeAt + wrongLen * (u * 0.78 + smootherstep(u) * 0.22);
    } else if (timeSec <= tBackStart) {
      exactFloat = safeAt + wrongLen;
    } else if (timeSec <= tBackEnd) {
      const u = (timeSec - tBackStart) / Math.max(0.02, tBackEnd - tBackStart);
      exactFloat = safeAt + wrongLen * (1 - smootherstep(u));
    } else {
      const u = (timeSec - tBackEnd) / Math.max(0.02, line.endSec - tBackEnd);
      exactFloat = safeAt + suffixLen * (u * 0.78 + smootherstep(u) * 0.22);
    }

    return {
      count: Math.floor(exactFloat),
      exactFloat,
      speed: 0,
    };
  }

  // Branch 2: Real VS Code Keyboard Autocomplete exact O(1) curve (tracks prefix -> holds at popup -> glides through accepted word -> suffix)
  const ac = line.autocomplete;
  if (ac && ac.prefixChars !== undefined && ac.completeLength !== undefined) {
    const prefixEnd = Math.min(total, ac.anchorChar + ac.prefixChars);
    const wordEnd = Math.min(total, ac.anchorChar + ac.completeLength);
    const acceptSec = ac.acceptAtSec ?? ac.hideAtSec;
    const prefixFinishSec = Math.max(line.startSec + 0.4, acceptSec - 0.62);
    const suffixStartSec = Math.min(line.endSec - 0.12, acceptSec + 0.26);

    let exactFloat = 0;
    if (timeSec <= prefixFinishSec) {
      const u = (timeSec - line.startSec) / Math.max(0.04, prefixFinishSec - line.startSec);
      exactFloat = prefixEnd * (u * 0.76 + smootherstep(u) * 0.24);
    } else if (timeSec <= acceptSec) {
      exactFloat = prefixEnd;
    } else if (timeSec <= suffixStartSec) {
      const u = (timeSec - acceptSec) / Math.max(0.04, suffixStartSec - acceptSec);
      exactFloat = prefixEnd + (wordEnd - prefixEnd) * smootherstep(u);
    } else {
      const u = (timeSec - suffixStartSec) / Math.max(0.04, line.endSec - suffixStartSec);
      exactFloat = wordEnd + (total - wordEnd) * (u * 0.76 + smootherstep(u) * 0.24);
    }

    return {
      count: Math.min(total, Math.floor(exactFloat)),
      exactFloat,
      speed: 0,
    };
  }

  // Branch 2b: Copilot/Cursor inline AI Ghost Text exact O(1) curve
  const gt = line.ghostText;
  if (gt && gt.text.length > 0) {
    const gtStart = Math.max(0, Math.min(total, gt.atChar));
    const gtEnd = Math.min(total, gtStart + gt.text.length);
    const acceptSec = Math.max(line.startSec + 0.15, Math.min(line.endSec, gt.acceptAtSec));
    const prefixFinishSec = Math.max(
      line.startSec + 0.1,
      Math.min(gt.showFromSec, acceptSec - 0.18)
    );
    const suffixStartSec = Math.min(line.endSec - 0.08, acceptSec + 0.16);

    let exactFloat = 0;
    if (timeSec <= prefixFinishSec) {
      const u = (timeSec - line.startSec) / Math.max(0.04, prefixFinishSec - line.startSec);
      exactFloat = gtStart * (u * 0.76 + smootherstep(u) * 0.24);
    } else if (timeSec <= acceptSec) {
      exactFloat = gtStart;
    } else if (timeSec <= suffixStartSec) {
      const u = (timeSec - acceptSec) / Math.max(0.04, suffixStartSec - acceptSec);
      exactFloat = gtStart + (gtEnd - gtStart) * smootherstep(u);
    } else {
      const u = (timeSec - suffixStartSec) / Math.max(0.04, line.endSec - suffixStartSec);
      exactFloat = gtEnd + (total - gtEnd) * (u * 0.76 + smootherstep(u) * 0.24);
    }
    return { count: Math.min(total, Math.floor(exactFloat)), exactFloat, speed: 0 };
  }

  // Branch 3: Optional piecewise word/phrase cadence cues
  if (line.cadenceCues && line.cadenceCues.length > 0) {
    const cues = [...line.cadenceCues]
      .filter((c) => c.atChar > 0 && c.atChar < total && c.atSec > line.startSec && c.atSec < line.endSec)
      .sort((a, b) => a.atChar - b.atChar);
    let prevChar = 0;
    let prevSec = line.startSec;
    for (const cue of cues) {
      if (cue.atChar <= prevChar || cue.atSec <= prevSec + 0.02) continue;
      if (timeSec <= cue.atSec) {
        const u = (timeSec - prevSec) / Math.max(0.02, cue.atSec - prevSec);
        const exactFloat = prevChar + (cue.atChar - prevChar) * (u * 0.74 + smootherstep(u) * 0.26);
        return { count: Math.min(total, Math.floor(exactFloat)), exactFloat, speed: 0 };
      }
      prevChar = cue.atChar;
      prevSec = cue.atSec;
    }
    const u = (timeSec - prevSec) / Math.max(0.02, line.endSec - prevSec);
    const exactFloat = prevChar + (total - prevChar) * (u * 0.74 + smootherstep(u) * 0.26);
    return { count: Math.min(total, Math.floor(exactFloat)), exactFloat, speed: 0 };
  }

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
      // Gentle editorial tilt alternation (avoid aggressive per-line 3D perspective whips on 30fps mobile!)
      const side = lineIdx % 2 === 0 ? 0.85 : -0.55;
      return {
        zoom: base.zoom * 1.02,
        tiltX: base.tiltX * 0.92 * cameraTilt,
        tiltY: base.tiltY * 0.82 * side * cameraTilt,
        tiltZ: base.tiltZ * 0.72 * side * cameraTilt,
      };
    }
    case 'macro-front':
      return {
        zoom: base.zoom * 0.96,
        tiltX: base.tiltX * 0.24 * cameraTilt,
        tiltY: base.tiltY * 0.14 * cameraTilt,
        tiltZ: 0,
      };
    case 'floating-orbit': {
      // Smooth continuous dreamy orbit sweeping gently from -9 deg to +7 deg across the song
      const orbitY = -9 + smootherstep(progress) * 16;
      const orbitZ = -1.2 + smootherstep(progress) * 2.2;
      return {
        zoom: base.zoom * 0.94,
        tiltX: (6.0 + Math.sin(progress * Math.PI) * 2.2) * cameraTilt,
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

  const fullLen = getLinePlainText(line).length;
  const caretX = GUTTER_WIDTH_1X + (line.indent + exactFloat) * CHAR_WIDTH_1X;
  const lineCenterX = GUTTER_WIDTH_1X + (line.indent + fullLen * 0.46) * CHAR_WIDTH_1X;
  const caretY =
    CHROME_HEIGHT_1X +
    CODE_TOP_PADDING_1X +
    lineIdx * LINE_HEIGHT_1X +
    LINE_HEIGHT_1X * 0.42;

  // Velvet Steadicam Center-Biased Follow:
  // Blends caret tracking with the line's visual center so horizontal travel stays calm (~55% less whip-pan),
  // eliminating 30fps horizontal judder and keeping the entire phrase comfortably readable on mobile!
  const calmFollowX = caretX * 0.56 + lineCenterX * 0.44 + 14;
  const minTargetX = Math.max(270, GUTTER_WIDTH_1X + line.indent * CHAR_WIDTH_1X + 185);
  let targetX = Math.max(minTargetX, Math.min(STAGE_WIDTH_1X - 180, calmFollowX));
  let targetY = caretY + 14;
  const styled = applyCameraStyle(
    line.camera,
    cameraStyle,
    lineIdx,
    timeSec,
    durationSec,
    cameraTilt
  );
  // Cap close-up magnification to 1.62x so per-frame pixel pan speed stays silky-smooth at 30fps on TikTok
  let zoom = Math.min(styled.zoom, 1.62);
  const tiltX = styled.tiltX;
  const tiltY = styled.tiltY;
  const tiltZ = styled.tiltZ;

  const badgeAppearSec = getEffectiveBadgeAppearSec(line);
  if (line.inlineBadge && timeSec >= badgeAppearSec - 0.22) {
    const rawBadge = interpolate(
      timeSec,
      [badgeAppearSec - 0.22, badgeAppearSec + 0.42],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const badgePan = smootherstep(rawBadge);
    targetX = Math.min(STAGE_WIDTH_1X - 140, targetX + badgePan * 82);
    zoom = Math.max(1.34, zoom - badgePan * 0.22);
  }

  if (
    line.autocomplete &&
    timeSec >= line.autocomplete.showFromSec - 0.35 &&
    timeSec <= line.autocomplete.hideAtSec + 0.55
  ) {
    const inF = interpolate(
      timeSec,
      [line.autocomplete.showFromSec - 0.35, line.autocomplete.showFromSec + 0.12],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const outF = interpolate(
      timeSec,
      [line.autocomplete.hideAtSec + 0.22, line.autocomplete.hideAtSec + 0.55],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const ac = smootherstep(Math.min(inF, outF));
    // Anchor camera directly over the autocomplete word + popup center so the dropdown aligns pixel-for-pixel right under the prefix!
    const anchorStageX =
      GUTTER_WIDTH_1X + (line.indent + line.autocomplete.anchorChar) * CHAR_WIDTH_1X;
    const acFocusX = Math.max(280, Math.min(STAGE_WIDTH_1X - 150, anchorStageX + 125));
    zoom = zoom * (1 - ac) + Math.min(zoom, 1.56) * ac;
    targetX = targetX * (1 - ac) + acFocusX * ac;
    targetY += 54 * ac;
  }

  const tooltipShowSec = getEffectiveTooltipShowSec(line);
  if (
    line.hoverTooltip &&
    timeSec >= tooltipShowSec - 0.22 &&
    timeSec <= line.hoverTooltip.hideAtSec + 0.32
  ) {
    const inF = interpolate(
      timeSec,
      [tooltipShowSec - 0.22, tooltipShowSec + 0.22],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const outF = interpolate(
      timeSec,
      [line.hoverTooltip.hideAtSec - 0.12, line.hoverTooltip.hideAtSec + 0.32],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const tt = smootherstep(Math.min(inF, outF));
    zoom = zoom * (1 - tt) + Math.min(zoom, 1.72) * tt;
    targetY += 46 * tt;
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
    if (curr.autocomplete) {
      holdUntil = Math.max(holdUntil, curr.autocomplete.hideAtSec + 0.15);
    }
    if (curr.inlineBadge) {
      holdUntil = Math.max(holdUntil, getEffectiveBadgeAppearSec(curr) + 0.26);
    }
    if (curr.hoverTooltip) {
      holdUntil = Math.max(holdUntil, curr.hoverTooltip.hideAtSec - 0.04);
    }

    // Smooth Velvet Steadicam line-to-line carriage glide:
    // Exact endpoint at next.startSec guarantees pos(t-) === pos(t+) to 15 decimals (zero seam!).
    // Generous minimum glide window (>=0.45s where song allows) + subtle -6% breathing zoom dip
    // so moving downward to the next lyric feels buttery, unhurried, and effortless on mobile!
    const transEnd = next.startSec;
    const naturalGap = Math.max(0.18, transEnd - holdUntil);
    const desiredGlide = curr.preTyped ? 0.95 : Math.min(1.15, Math.max(0.52, naturalGap + 0.28));
    const earliestSafeStart = curr.preTyped
      ? 0.05
      : Math.max(curr.startSec + 0.24, holdUntil - 0.26);
    const transStart = Math.max(
      earliestSafeStart,
      Math.min(transEnd - 0.14, transEnd - desiredGlide)
    );

    if (timeSec > transStart && timeSec <= transEnd) {
      const u = (timeSec - transStart) / Math.max(0.14, transEnd - transStart);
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
      // Gentle Steadicam "breath out" dip at transition midpoint keeps both old & new line framed smoothly
      const zoomDip = Math.sin(Math.PI * s) * 0.075;
      pose = { ...pose, zoom: Math.max(0.85, pose.zoom - zoomDip) };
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

  // Always simulate at >= 600Hz physics precision regardless of 30fps / 60fps / 120fps output!
  const substeps = Math.max(10, Math.round(600 / fps));
  const dt = 1 / (fps * substeps);

  // Velvet Steadicam critically-damped frequencies (rad/s):
  // Zero snappy whip-pans, silky deceleration into every lyric line, zero overshoot (zeta = 1.0)!
  const omegaX = 4.9;
  const omegaY = 4.4;
  const omegaZoom = 3.2;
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
