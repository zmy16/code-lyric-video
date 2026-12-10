#!/usr/bin/env node
/**
 * Cross-platform Audio Slicer & TikTok/Reels Loudness Normalizer (-14 LUFS).
 * Slicing a 3-5 min FLAC/MP3 to the target clip (+2s buffer) reduces Remotion
 * `useAudioData()` memory & CPU overhead by ~8x while matching TikTok's -14 LUFS spec.
 *
 * Usage:
 *   node slice_audio.mjs --in "<source.flac|mp3|m4a|wav>" --out "<project>/public/song.mp3"
 *                        [--from 142.5 | 02:22.5] [--to 186.5 | 03:06.5]
 *                        [--pad 2] [--no-normalize]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let inPath = '';
let outPath = '';
let fromArg = '';
let toArg = '';
let padSec = 2;
let normalize = true;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--in' && args[i + 1]) inPath = path.resolve(args[++i]);
  else if (a === '--out' && args[i + 1]) outPath = path.resolve(args[++i]);
  else if (a === '--from' && args[i + 1]) fromArg = args[++i];
  else if (a === '--to' && args[i + 1]) toArg = args[++i];
  else if (a === '--pad' && args[i + 1]) padSec = Math.max(0, Number(args[++i]) || 0);
  else if (a === '--no-normalize') normalize = false;
}

if (!inPath || !outPath || !fs.existsSync(inPath)) {
  console.error(
    'Usage: node slice_audio.mjs --in "<input>" --out "<output.mp3>" [--from MM:SS|sec] [--to MM:SS|sec] [--pad 2] [--no-normalize]'
  );
  process.exit(1);
}

function parseTime(str) {
  if (!str) return null;
  if (/^\d+(\.\d+)?$/.test(str)) return Number(str);
  const parts = str.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

const fromSec = parseTime(fromArg);
const toSec = parseTime(toArg);
if (fromSec !== null && toSec !== null && toSec <= fromSec) {
  console.error(`Invalid range: --to (${toSec}s) must be greater than --from (${fromSec}s).`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });

const ffArgs = ['-y'];
const sliceStart = fromSec !== null ? Math.max(0, fromSec) : null;
if (sliceStart !== null) ffArgs.push('-ss', sliceStart.toFixed(3));
ffArgs.push('-i', inPath);
if (toSec !== null) {
  const dur = Math.max(1, toSec - (sliceStart ?? 0) + padSec);
  ffArgs.push('-t', dur.toFixed(3));
}
if (normalize) {
  ffArgs.push('-af', 'loudnorm=I=-14:TP=-1.5:LRA=11');
}
ffArgs.push('-ar', '48000', '-ac', '2', '-codec:a', 'libmp3lame', '-b:a', '320k', outPath);

console.log(
  `[slice_audio] ${path.basename(inPath)} -> ${path.basename(outPath)} | ${
    sliceStart !== null ? `from=${sliceStart.toFixed(2)}s` : 'full'
  }${toSec !== null ? ` to=${(toSec + padSec).toFixed(2)}s (pad +${padSec}s)` : ''} | ${
    normalize ? 'loudnorm -14 LUFS' : 'raw gain'
  }`
);

const res = spawnSync('ffmpeg', ffArgs, { stdio: 'inherit', shell: false });
if (res.error) {
  console.error(`[slice_audio] ffmpeg failed to launch: ${res.error.message}`);
  process.exit(1);
}
if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

const sizeMB = (fs.statSync(outPath).size / 1048576).toFixed(2);
console.log(`SLICE_OK: ${outPath} (${sizeMB} MB)`);
