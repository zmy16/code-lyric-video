#!/usr/bin/env node
/**
 * Fetches millisecond-synced .lrc lyrics from the free public LRCLIB API (lrclib.net).
 * Ideal when the user only supplies a song name or YouTube URL without a local .lrc file.
 *
 * Usage:
 *   node fetch_lrc.mjs --query "Radiohead Creep" --out "C:\path\to\song.lrc" [--duration 238]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let query = '';
let outPath = '';
let targetDuration = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--query' && args[i + 1]) query = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outPath = args[++i];
  else if (args[i] === '--duration' && args[i + 1]) targetDuration = Number(args[++i]);
}

if (!query) {
  console.error('Usage: node fetch_lrc.mjs --query "<artist song>" [--out "<file.lrc>"] [--duration <sec>]');
  process.exit(1);
}

// Clean common YouTube title noise like "(Official Music Video)", "[Lyrics]", etc.
const cleaned = query
  .replace(/\([^)]*(official|lyric|video|audio|hd|4k|mv|remaster|visualizer)[^)]*\)/gi, '')
  .replace(/\[[^\]]*(official|lyric|video|audio|hd|4k|mv|remaster|visualizer)[^\]]*\]/gi, '')
  .replace(/[-|]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const url = `https://lrclib.net/api/search?q=${encodeURIComponent(cleaned)}`;
const res = await fetch(url, {
  headers: { 'User-Agent': 'code-lyric-video-skill/7.1 (https://lrclib.net)' },
});

if (!res.ok) {
  console.error(`LRCLIB API returned HTTP ${res.status}`);
  process.exit(1);
}

const results = await res.json();
const withSynced = Array.isArray(results)
  ? results.filter((r) => typeof r.syncedLyrics === 'string' && r.syncedLyrics.trim().length > 0)
  : [];

if (withSynced.length === 0) {
  console.log(JSON.stringify({ found: false, query: cleaned, message: 'No synced LRC found on LRCLIB.' }, null, 2));
  process.exit(0);
}

// Prefer closest duration match if targetDuration was supplied
withSynced.sort((a, b) => {
  if (targetDuration !== null && Number.isFinite(targetDuration)) {
    const da = Math.abs((a.duration || 0) - targetDuration);
    const db = Math.abs((b.duration || 0) - targetDuration);
    return da - db;
  }
  return 0;
});

const best = withSynced[0];

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, best.syncedLyrics, 'utf8');
}

console.log(
  JSON.stringify(
    {
      found: true,
      query: cleaned,
      artist: best.artistName,
      track: best.trackName,
      album: best.albumName,
      durationSec: best.duration,
      savedTo: outPath || null,
      lineCount: best.syncedLyrics.split(/\r?\n/).filter((l) => /\[\d+:\d+/.test(l)).length,
    },
    null,
    2
  )
);
