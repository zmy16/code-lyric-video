#!/usr/bin/env node
/**
 * Cross-platform Audio Onset / Silence-Gap & Optional Local Whisper Helper.
 * Built for remixes / TikTok jedag-jedug / non-LRCLIB songs where no .lrc exists.
 * Uses FFmpeg `silencedetect` to spot vocal/phrase boundaries, and optionally invokes
 * a local `whisper` CLI (if installed) when `--whisper` is passed.
 *
 * Usage:
 *   node detect_onsets.mjs --in "<clip.mp3>" [--noise -30dB] [--min-silence 0.25] [--whisper] [--lang id]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
let inPath = '';
let noise = '-30dB';
let minSilence = '0.25';
let useWhisper = false;
let lang = '';

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--in' && args[i + 1]) inPath = path.resolve(args[++i]);
  else if (a === '--noise' && args[i + 1]) noise = args[++i];
  else if (a === '--min-silence' && args[i + 1]) minSilence = args[++i];
  else if (a === '--whisper') useWhisper = true;
  else if (a === '--lang' && args[i + 1]) lang = args[++i];
  else if (!a.startsWith('--') && !inPath) inPath = path.resolve(a);
}

if (!inPath || !fs.existsSync(inPath)) {
  console.error(
    'Usage: node detect_onsets.mjs --in "<clip.mp3>" [--noise -30dB] [--min-silence 0.25] [--whisper] [--lang id]'
  );
  process.exit(1);
}

// 1. Optional local Whisper transcription (only when requested and installed locally)
if (useWhisper) {
  const check = spawnSync('whisper', ['--help'], { encoding: 'utf8', shell: false });
  if (!check.error && check.status === 0) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'clv-whisper-'));
    const wArgs = [inPath, '--model', 'small', '--output_format', 'json', '--output_dir', tmpDir];
    if (lang) wArgs.push('--language', lang);
    console.log(`[detect_onsets] Running local whisper on ${path.basename(inPath)}...`);
    const wRes = spawnSync('whisper', wArgs, { stdio: 'inherit', shell: false });
    if (wRes.status === 0) {
      const jsonFile = path.join(tmpDir, `${path.parse(inPath).name}.json`);
      if (fs.existsSync(jsonFile)) {
        const data = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
        console.log('\nWHISPER_SEGMENTS:');
        for (const seg of data.segments || []) {
          console.log(`  [${seg.start.toFixed(2)}s -> ${seg.end.toFixed(2)}s] ${seg.text.trim()}`);
        }
      }
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
    process.exit(0);
  } else {
    console.log('[detect_onsets] Local whisper CLI not found on PATH; falling back to FFmpeg silence/onset analysis.');
  }
}

// 2. Zero-dependency FFmpeg silencedetect phrase boundary scan
const ff = spawnSync(
  'ffmpeg',
  ['-hide_banner', '-i', inPath, '-af', `silencedetect=noise=${noise}:d=${minSilence}`, '-f', 'null', '-'],
  { encoding: 'utf8', shell: false }
);

if (ff.error) {
  console.error(`[detect_onsets] ffmpeg failed: ${ff.error.message}`);
  process.exit(1);
}

const stderr = ff.stderr || '';
const durMatch = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
const totalDur = durMatch
  ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
  : 0;

const gaps = [];
let curStart = null;
for (const line of stderr.split(/\r?\n/)) {
  const sMatch = line.match(/silence_start:\s*([0-9.]+)/);
  if (sMatch) curStart = Number(sMatch[1]);
  const eMatch = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
  if (eMatch) {
    gaps.push({
      start: curStart ?? Math.max(0, Number(eMatch[1]) - Number(eMatch[2])),
      end: Number(eMatch[1]),
      dur: Number(eMatch[2]),
    });
    curStart = null;
  }
}

// Invert silence gaps into active audio / vocal segments
const segments = [];
let cursor = 0;
for (const g of gaps) {
  if (g.start > cursor + 0.15) {
    segments.push({ start: cursor, end: g.start });
  }
  cursor = g.end;
}
if (totalDur > cursor + 0.15) {
  segments.push({ start: cursor, end: totalDur });
}

console.log(`[detect_onsets] ${path.basename(inPath)} (${totalDur.toFixed(2)}s) | noise=${noise}, minSilence=${minSilence}s`);
if (segments.length === 0) {
  console.log('No distinct silence breaks detected (continuous loud beat). Try a higher threshold like --noise -22dB.');
} else {
  console.log(`DETECTED_PHRASES (${segments.length}):`);
  segments.forEach((seg, idx) => {
    console.log(
      `  #${String(idx + 1).padStart(2, '0')}  ${seg.start.toFixed(2)}s -> ${seg.end.toFixed(2)}s  (dur ${(seg.end - seg.start).toFixed(2)}s)`
    );
  });
}
