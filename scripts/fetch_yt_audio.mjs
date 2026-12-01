#!/usr/bin/env node
/**
 * Cross-platform (Windows, macOS, Linux) YouTube metadata reader & official yt-dlp audio extractor.
 * Never attempts to bypass CAPTCHAs or bot checks; exits cleanly with guidance on HTTP 403.
 *
 * Usage:
 *   node fetch_yt_audio.mjs --url "<yt-url>" --metadata-only
 *   node fetch_yt_audio.mjs --url "<yt-url>" --out "<project>/public/song.mp3"
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let url = '';
let outMp3 = '';
let metadataOnly = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--url' && args[i + 1]) url = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outMp3 = args[++i];
  else if (args[i] === '--metadata-only') metadataOnly = true;
}

if (!url) {
  console.error('Usage: node fetch_yt_audio.mjs --url "<yt-url>" [--out "<file.mp3>"] [--metadata-only]');
  process.exit(1);
}

function hasCmd(cmd) {
  const res = spawnSync(cmd, ['--version'], { encoding: 'utf8', shell: false });
  return !res.error && res.status === 0;
}

if (!hasCmd('yt-dlp')) {
  console.error(
    JSON.stringify({
      error: 'yt-dlp not installed',
      hint: 'Install via `winget install yt-dlp.yt-dlp` (Windows), `brew install yt-dlp` (macOS), or `pip install -U yt-dlp`.',
    })
  );
  process.exit(2);
}

const jsArgs = ['--js-runtimes', 'node'];
const metaRes = spawnSync(
  'yt-dlp',
  ['--no-playlist', '--no-update', ...jsArgs, '--skip-download', '--print', '%(title)s\t%(uploader)s\t%(duration)s', url],
  { encoding: 'utf8', shell: false }
);

const firstLine = (metaRes.stdout || '').trim().split(/\r?\n/)[0] || '';
if (metaRes.status !== 0 || !firstLine) {
  const errText = (metaRes.stderr || '').slice(0, 400);
  const isBotGate = /Sign in to confirm|not a bot|HTTP Error 429/i.test(errText);
  console.error(
    JSON.stringify({
      url,
      error: isBotGate
        ? 'YouTube gated this URL with an anti-bot or rate-limit check (HTTP 429 / Sign in).'
        : 'Could not read YouTube metadata',
      hint: isBotGate
        ? 'Download the audio manually in your browser to Music/ or Downloads/, or render silent with LRCLIB sync for native TikTok sound.'
        : undefined,
      stderr: errText,
    })
  );
  process.exit(3);
}

const [title = '', uploader = '', durRaw = '0'] = firstLine.split('\t');
const result = {
  url,
  title,
  uploader,
  durationSec: Number(durRaw) || 0,
  downloaded: false,
  outMp3: outMp3 || '',
  note: '',
};

if (metadataOnly || !outMp3) {
  result.note = 'Metadata extracted. Check local library with find_local_song.mjs first before downloading.';
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

if (!hasCmd('ffmpeg')) {
  result.note = 'ffmpeg not found. Install via `winget install Gyan.FFmpeg` or `brew install ffmpeg`.';
  console.log(JSON.stringify(result, null, 2));
  process.exit(4);
}

fs.mkdirSync(path.dirname(path.resolve(outMp3)), { recursive: true });
const outTemplate = outMp3.replace(/\.mp3$/i, '.%(ext)s');

const dlRes = spawnSync(
  'yt-dlp',
  ['--no-playlist', '--no-update', ...jsArgs, '-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', outTemplate, url],
  { encoding: 'utf8', shell: false }
);

if (dlRes.status === 0 && fs.existsSync(outMp3)) {
  result.downloaded = true;
  result.note = 'Downloaded 320kbps MP3 cleanly via yt-dlp.';
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

const combinedErr = `${dlRes.stdout || ''}\n${dlRes.stderr || ''}`;
if (/Sign in to confirm|not a bot|HTTP Error 429/i.test(combinedErr)) {
  result.note =
    'YouTube gated this URL with an anti-bot or rate-limit check (HTTP 429 / Sign in). Download the audio locally in your browser to Music/ or Downloads/, or render silent with LRCLIB sync for native TikTok sound.';
} else if (/HTTP Error 403|older than 90 days/i.test(combinedErr)) {
  result.note =
    'YouTube returned HTTP 403. Update yt-dlp (`pip install -U yt-dlp` or `yt-dlp -U`), use a local .mp3/.flac file, or render silent with LRCLIB sync for native TikTok sound.';
} else {
  result.note =
    'yt-dlp could not download audio for this URL. Use a local audio file or render silent with LRCLIB sync for native TikTok sound.';
}

console.log(JSON.stringify(result, null, 2));
process.exit(1);
