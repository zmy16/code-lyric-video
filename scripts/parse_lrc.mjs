#!/usr/bin/env node
/**
 * Parses an .lrc synced lyrics file and outputs exact relative timestamps
 * ready to paste into src/song.ts for Remotion choreography.
 *
 * Usage:
 *   node parse_lrc.mjs <path-to.lrc> [--from MM:SS] [--to MM:SS] [--lead 1.75]
 */
import fs from 'node:fs';

function parseTimeTag(tag) {
  const m = /^(\d+):(\d+(?:\.\d+)?)$/.exec(tag.trim());
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseFloat(m[2]);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node parse_lrc.mjs <file.lrc> [--from MM:SS] [--to MM:SS] [--lead 1.75]');
  process.exit(1);
}

const filePath = args[0];
let fromSec = 0;
let toSec = Infinity;
let leadSec = 1.75;

for (let i = 1; i < args.length; i++) {
  if (args[i] === '--from' && args[i + 1]) {
    fromSec = parseTimeTag(args[++i]) ?? 0;
  } else if (args[i] === '--to' && args[i + 1]) {
    toSec = parseTimeTag(args[++i]) ?? Infinity;
  } else if (args[i] === '--lead' && args[i + 1]) {
    leadSec = parseFloat(args[++i]) || 1.75;
  }
}

const content = fs.readFileSync(filePath, 'utf8');
const lineRegex = /\[(\d+:\d+(?:\.\d+)?)\](.*)/g;
const entries = [];

for (const rawLine of content.split(/\r?\n/)) {
  let match;
  lineRegex.lastIndex = 0;
  while ((match = lineRegex.exec(rawLine)) !== null) {
    const sec = parseTimeTag(match[1]);
    const text = match[2].trim();
    if (sec !== null && text.length > 0) {
      entries.push({ timeSec: sec, tag: match[1], text });
    }
  }
}

entries.sort((a, b) => a.timeSec - b.timeSec);
const filtered = entries.filter((e) => e.timeSec >= fromSec && e.timeSec <= toSec);

if (filtered.length === 0) {
  console.log(JSON.stringify({ totalLines: entries.length, filtered: [], allLines: entries }, null, 2));
  process.exit(0);
}

const audioStartSec = Math.max(0, +(filtered[0].timeSec - leadSec).toFixed(2));
const nextAfterLast = entries.find((e) => e.timeSec > filtered[filtered.length - 1].timeSec);

const result = {
  audioStartSec,
  recommendedDurationSec: nextAfterLast
    ? +(nextAfterLast.timeSec - audioStartSec - 0.1).toFixed(2)
    : +(filtered[filtered.length - 1].timeSec - audioStartSec + 6.0).toFixed(2),
  nextUnintendedLyricAtSec: nextAfterLast ? +(nextAfterLast.timeSec - audioStartSec).toFixed(2) : null,
  nextUnintendedLyricText: nextAfterLast ? nextAfterLast.text : null,
  lines: filtered.map((e, idx) => {
    const next = filtered[idx + 1] ?? nextAfterLast;
    const relStart = +(e.timeSec - audioStartSec).toFixed(2);
    const gap = next ? +(next.timeSec - e.timeSec).toFixed(2) : 4.2;
    const rawSpan = Math.min(gap - 0.18, Math.max(1.4, gap * 0.78));
    const suggestedEnd = +(relStart + Math.max(0.35, rawSpan)).toFixed(2);
    return {
      index: idx + 1,
      lrcTag: e.tag,
      relStartSec: relStart,
      suggestedEndSec: suggestedEnd,
      barDurationSec: gap,
      text: e.text,
    };
  }),
};

console.log(JSON.stringify(result, null, 2));
