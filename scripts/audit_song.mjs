#!/usr/bin/env node
/**
 * Pre-Render Song Script Auditor (code-lyric-video v8.2.0).
 * Validates `src/song.ts` in <1s before spending minutes rendering:
 *  - UTF-8 mojibake / replacement chars
 *  - Line timing monotonicity & overlaps
 *  - Out-of-bounds anchorChar / startChar / endChar / atChar
 *  - Premature tooltips, squiggles, inlineBadges, highlightSpans, autocomplete, ghostText
 *  - Conflicting effects on the same line (typo + autocomplete / ghostText)
 *  - Curved-OLED clipping risk on ultra-long lines at high zoom
 *  - Watermark check (songCredit should be empty by default)
 *
 * Usage:
 *   node audit_song.mjs --song "<project>/src/song.ts" [--strict]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
let songPath = '';
let strict = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if ((a === '--song' || a === '--file') && args[i + 1]) songPath = path.resolve(args[++i]);
  else if (a === '--strict') strict = true;
  else if (!a.startsWith('--') && !songPath) songPath = path.resolve(a);
}

if (!songPath) {
  const cwdDefault = path.resolve(process.cwd(), 'src/song.ts');
  if (fs.existsSync(cwdDefault)) songPath = cwdDefault;
}

if (!songPath || !fs.existsSync(songPath)) {
  console.error('Usage: node audit_song.mjs --song "<project>/src/song.ts" [--strict]');
  process.exit(1);
}

const raw = fs.readFileSync(songPath, 'utf8');
const errors = [];
const warnings = [];

// 1. UTF-8 mojibake / broken encoding scan
const mojibakePatterns = [
  { re: /\uFFFD/g, label: 'UTF-8 replacement char (U+FFFD)' },
  { re: /Â·|â€”|â€“|â€˜|â€™|â€œ|â€\u009d|Ã©|Ã¨|Ã¼/g, label: 'UTF-8 mojibake sequence (Windows-1252 read error)' },
];
for (const pat of mojibakePatterns) {
  const matches = raw.match(pat.re);
  if (matches) {
    errors.push(`Encoding bug: found ${matches.length}x ${pat.label} (${[...new Set(matches)].join(', ')})`);
  }
}

// 2. Strip lightweight TS syntax from song.ts and load exported scripts via temp .mjs
function stripTsToMjs(source) {
  return source
    .replace(/^\s*import\s+type\s+[\s\S]*?;\s*$/gm, '')
    .replace(/^\s*import\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];\s*$/gm, '')
    .replace(/export\s+const\s+(\w+)\s*:\s*[^=]+=/g, 'export const $1 =')
    .replace(/export\s+function\s+(\w+)\s*\(([^)]*)\)\s*:\s*[^{]+\{/g, (_, name, params) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.replace(/:\s*[^=,]+(?==|$)/, '').trim())
        .join(', ');
      return `export function ${name}(${cleanParams}) {`;
    })
    .replace(/\s+as\s+const\b/g, '')
    .replace(/\s+as\s+SongScript\b/g, '');
}

const tmpFile = path.join(os.tmpdir(), `clv-audit-${process.pid}-${Date.now()}.mjs`);
let mod;
try {
  fs.writeFileSync(tmpFile, stripTsToMjs(raw), 'utf8');
  mod = await import(pathToFileURL(tmpFile).href);
} catch (err) {
  console.error(`[audit_song] Failed to load ${songPath}: ${err.message}`);
  process.exit(1);
} finally {
  try { fs.unlinkSync(tmpFile); } catch {}
}

// Collect all SongScript exports (MAIN_SONG, ALT_SONG, SONG_SCRIPT, ALT_SONG_SCRIPT, or getSongScript)
const scripts = [];
const seenScripts = new Set();
const pushScript = (name, script) => {
  if (script && typeof script === 'object' && !seenScripts.has(script)) {
    seenScripts.add(script);
    scripts.push({ name, script });
  }
};
pushScript('MAIN_SONG', mod.MAIN_SONG);
pushScript('ALT_SONG', mod.ALT_SONG);
pushScript('SONG_SCRIPT', mod.SONG_SCRIPT);
pushScript('ALT_SONG_SCRIPT', mod.ALT_SONG_SCRIPT);
if (scripts.length === 0 && typeof mod.getSongScript === 'function') {
  pushScript('main', mod.getSongScript('main'));
}

if (scripts.length === 0) {
  errors.push('No SONG_SCRIPT export found in song.ts.');
}

for (const { name, script } of scripts) {
  const pfx = `[${name}]`;
  if (!Array.isArray(script.lines) || script.lines.length === 0) {
    errors.push(`${pfx} script.lines is empty.`);
    continue;
  }

  if (script.songCredit && String(script.songCredit).trim().length > 0) {
    warnings.push(`${pfx} songCredit is "${script.songCredit}" (set '' for zero bottom watermark).`);
  }

  let prevEnd = -1;
  let prevId = '';

  for (let i = 0; i < script.lines.length; i++) {
    const line = script.lines[i];
    const lp = `${pfx} L${line.lineNumber} (${line.id})`;
    const text = (line.tokens || []).map((t) => t.text).join('');
    const len = text.length;

    if (!line.preTyped) {
      if (line.endSec <= line.startSec) {
        errors.push(`${lp}: endSec (${line.endSec}) must be > startSec (${line.startSec}).`);
      }
      if (line.endSec > script.durationSec + 0.05) {
        warnings.push(`${lp}: endSec (${line.endSec}s) exceeds script.durationSec (${script.durationSec}s).`);
      }
      if (prevEnd >= 0 && !line.cameraIgnore && line.startSec < prevEnd - 0.12) {
        warnings.push(`${lp}: startSec (${line.startSec}s) overlaps previous ${prevId} endSec (${prevEnd}s).`);
      }
      prevEnd = line.endSec;
      prevId = line.id;
    }

    // Conflicting choreography checks
    const activeTypingMods = [
      line.typo ? 'typo' : null,
      line.autocomplete?.prefixChars !== undefined ? 'autocomplete' : null,
      line.ghostText ? 'ghostText' : null,
    ].filter(Boolean);
    if (activeTypingMods.length > 1) {
      errors.push(`${lp}: conflicting typing modifiers on same line (${activeTypingMods.join(' + ')}). Use only one per line.`);
    }

    // Autocomplete bounds & timing
    if (line.autocomplete) {
      const ac = line.autocomplete;
      if (ac.anchorChar < 0 || ac.anchorChar >= len) {
        errors.push(`${lp}: autocomplete.anchorChar (${ac.anchorChar}) out of bounds (len=${len}, text="${text}").`);
      }
      if (ac.prefixChars !== undefined && ac.completeLength !== undefined) {
        if (ac.anchorChar + ac.completeLength > len) {
          errors.push(`${lp}: autocomplete anchorChar+completeLength (${ac.anchorChar + ac.completeLength}) > line len (${len}).`);
        }
        const acceptSec = ac.acceptAtSec ?? ac.hideAtSec;
        if (acceptSec < ac.showFromSec) {
          errors.push(`${lp}: autocomplete acceptAtSec (${acceptSec}) < showFromSec (${ac.showFromSec}).`);
        }
        if (acceptSec > line.endSec + 0.05) {
          warnings.push(`${lp}: autocomplete acceptAtSec (${acceptSec}) is after line.endSec (${line.endSec}).`);
        }
      }
      if (ac.hideAtSec <= ac.showFromSec) {
        errors.push(`${lp}: autocomplete hideAtSec (${ac.hideAtSec}) <= showFromSec (${ac.showFromSec}).`);
      }
    }

    // Ghost text bounds & timing
    if (line.ghostText) {
      const gt = line.ghostText;
      if (gt.atChar < 0 || gt.atChar >= len) {
        errors.push(`${lp}: ghostText.atChar (${gt.atChar}) out of bounds (len=${len}).`);
      } else {
        const expected = text.slice(gt.atChar, gt.atChar + gt.text.length);
        if (expected !== gt.text) {
          warnings.push(`${lp}: ghostText.text ("${gt.text}") differs from line slice at ${gt.atChar} ("${expected}").`);
        }
      }
      if (gt.acceptAtSec <= gt.showFromSec) {
        errors.push(`${lp}: ghostText.acceptAtSec (${gt.acceptAtSec}) <= showFromSec (${gt.showFromSec}).`);
      }
    }

    // Typo bounds
    if (line.typo) {
      if (line.typo.atChar < 0 || line.typo.atChar > len) {
        errors.push(`${lp}: typo.atChar (${line.typo.atChar}) out of bounds (len=${len}).`);
      }
      if (!line.typo.wrongText || line.typo.wrongText.length === 0) {
        errors.push(`${lp}: typo.wrongText is empty.`);
      }
    }

    // Squiggle bounds & premature check
    if (line.squiggle) {
      const sq = line.squiggle;
      if (sq.startChar < 0 || sq.endChar > len || sq.endChar <= sq.startChar) {
        errors.push(`${lp}: squiggle [${sq.startChar}..${sq.endChar}] out of bounds (len=${len}, text="${text}").`);
      }
      if (!line.preTyped && sq.appearAtSec < line.startSec) {
        warnings.push(`${lp}: squiggle.appearAtSec (${sq.appearAtSec}s) is before line.startSec (${line.startSec}s).`);
      }
    }

    // Highlight spans bounds
    if (Array.isArray(line.highlightSpans)) {
      for (const hl of line.highlightSpans) {
        if (hl.startChar < 0 || hl.endChar > len || hl.endChar <= hl.startChar) {
          errors.push(`${lp}: highlightSpan [${hl.startChar}..${hl.endChar}] out of bounds (len=${len}).`);
        }
      }
    }

    // Hover tooltip bounds & premature check
    if (line.hoverTooltip) {
      const ht = line.hoverTooltip;
      if (ht.anchorChar < 0 || ht.anchorChar > len) {
        errors.push(`${lp}: hoverTooltip.anchorChar (${ht.anchorChar}) out of bounds (len=${len}).`);
      }
      if (ht.hideAtSec <= ht.showFromSec) {
        errors.push(`${lp}: hoverTooltip.hideAtSec (${ht.hideAtSec}) <= showFromSec (${ht.showFromSec}).`);
      }
      if (!line.preTyped && ht.showFromSec < line.endSec - 0.05) {
        warnings.push(`${lp}: hoverTooltip.showFromSec (${ht.showFromSec}s) < line.endSec (${line.endSec}s) — engine will clamp to endSec+0.05.`);
      }
    }

    // Comment-out bounds & ordering
    if (line.commentOut) {
      const co = line.commentOut;
      if (co.commentAtSec <= co.selectAtSec) {
        errors.push(`${lp}: commentOut.commentAtSec (${co.commentAtSec}) must be > selectAtSec (${co.selectAtSec}).`);
      }
      if (!line.preTyped && co.selectAtSec < line.endSec - 0.1) {
        warnings.push(`${lp}: commentOut.selectAtSec (${co.selectAtSec}s) starts before line finishes typing (${line.endSec}s).`);
      }
    }

    // Cadence cues monotonicity
    if (Array.isArray(line.cadenceCues) && line.cadenceCues.length > 0) {
      let lastC = 0;
      let lastT = line.startSec;
      for (const cue of line.cadenceCues) {
        if (cue.atChar <= lastC || cue.atChar >= len || cue.atSec <= lastT || cue.atSec >= line.endSec) {
          errors.push(`${lp}: cadenceCue (atChar=${cue.atChar}, atSec=${cue.atSec}) must be strictly monotonic inside (0..${len}) and (${line.startSec}..${line.endSec}).`);
        }
        lastC = cue.atChar;
        lastT = cue.atSec;
      }
    }

    // Curved OLED viewport width warning
    const extraTransCols = line.translationComment ? line.translationComment.length + 5 : 0;
    const totalCol = (line.indent || 0) + len + extraTransCols;
    if (totalCol > 56 && line.camera && line.camera.zoom >= 1.55) {
      warnings.push(`${lp}: long line (${totalCol} cols at zoom=${line.camera.zoom}) — verify edges in Curved OLED still.`);
    }
  }

  // Tab switches check
  if (Array.isArray(script.tabSwitches)) {
    let lastSw = -1;
    for (const sw of script.tabSwitches) {
      if (sw.atSec < 0 || sw.atSec > script.durationSec) {
        warnings.push(`${pfx} tabSwitch "${sw.fileName}" at ${sw.atSec}s is outside 0..${script.durationSec}s.`);
      }
      if (sw.atSec <= lastSw) {
        errors.push(`${pfx} tabSwitches must be sorted by ascending atSec.`);
      }
      lastSw = sw.atSec;
    }
  }
}

console.log(`[audit_song] Audited ${path.basename(songPath)} (${scripts.length} script(s))`);
if (warnings.length > 0) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}
if (errors.length > 0) {
  console.error(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.error(`  [ERR]  ${e}`);
  process.exit(1);
}
if (strict && warnings.length > 0) {
  console.error('\nFailed under --strict mode due to warnings.');
  process.exit(1);
}
console.log('AUDIT_OK: 0 errors.');
