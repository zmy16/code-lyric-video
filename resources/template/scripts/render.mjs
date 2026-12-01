#!/usr/bin/env node
/**
 * Cross-platform One-Command Render CLI for code-lyric-video v8.0.0.
 *
 * Automates:
 *   1. Cached Chrome Headless Shell auto-discovery (avoids 131 MB re-download)
 *   2. Remotion lossless PNG -> H.264 raw render (60fps or native 120fps via calculateMetadata)
 *   3. FFmpeg Curved OLED lenscorrection (unless --flat) + Universal Social-HD anti-compression
 *   4. Optional 120fps Master + 60fps TikTok HD dual delivery (--mode 120fps)
 *   5. Automatic ffprobe stream verification & clean single-file copy (--copy-to)
 *
 * Usage:
 *   node render_video.mjs [--project "."] [--mode tiktok|120fps] [--comp MainComposition]
 *                         [--flat] [--silent] [--name "song-slug"] [--copy-to "<dir>"]
 *                         [--concurrency 8]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
let projectDir = process.cwd();
let mode = 'tiktok';
let comp = 'MainComposition';
let flat = false;
let silent = false;
let slug = '';
let copyTo = '';
let concurrency = '8';

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--project' && args[i + 1]) projectDir = path.resolve(args[++i]);
  else if (a === '--mode' && args[i + 1]) mode = args[++i];
  else if (a === '--comp' && args[i + 1]) comp = args[++i];
  else if (a === '--flat') flat = true;
  else if (a === '--silent') silent = true;
  else if (a === '--name' && args[i + 1]) slug = args[++i];
  else if (a === '--copy-to' && args[i + 1]) copyTo = path.resolve(args[++i]);
  else if (a === '--concurrency' && args[i + 1]) concurrency = args[++i];
}

if (!slug) {
  slug = path.basename(projectDir).replace(/-remotion$/i, '') || 'code-lyric-video';
}

const outDir = path.join(projectDir, 'out');
fs.mkdirSync(outDir, { recursive: true });

function runOrDie(cmd, cmdArgs, cwd) {
  console.log(`\n> ${cmd} ${cmdArgs.join(' ')}`);
  const res = spawnSync(cmd, cmdArgs, {
    cwd,
    stdio: 'inherit',
    shell: false,
  });
  if (res.error) {
    console.error(`Failed to spawn ${cmd}:`, res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

/**
 * Resolves the local @remotion/cli entry script so we invoke Node directly
 * with `shell: false` (eliminates Node DEP0190 and supports spaces in paths on Windows/macOS/Linux).
 */
function resolveRemotionCli(projDir) {
  const candidates = [
    path.join(projDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

/**
 * Finds an already-downloaded Chrome Headless Shell binary so Remotion skips 131MB downloads.
 */
function findCachedBrowser(projDir) {
  if (process.env.REMOTION_BROWSER_EXECUTABLE && fs.existsSync(process.env.REMOTION_BROWSER_EXECUTABLE)) {
    return process.env.REMOTION_BROWSER_EXECUTABLE;
  }
  const exeName = process.platform === 'win32' ? 'chrome-headless-shell.exe' : 'chrome-headless-shell';
  const roots = [
    path.join(projDir, 'node_modules', '.remotion', 'chrome-headless-shell'),
    path.join(os.homedir(), '.cache', 'code-lyric-video-runtime', 'node_modules', '.remotion', 'chrome-headless-shell'),
    path.join(os.homedir(), '.gemini', 'config', 'skills', 'remotion', 'runtime', 'node_modules', '.remotion', 'chrome-headless-shell'),
  ];

  // Also check sibling *-remotion projects
  const parent = path.dirname(projDir);
  if (fs.existsSync(parent)) {
    try {
      for (const ent of fs.readdirSync(parent, { withFileTypes: true })) {
        if (ent.isDirectory() && ent.name.endsWith('-remotion')) {
          roots.push(path.join(parent, ent.name, 'node_modules', '.remotion', 'chrome-headless-shell'));
        }
      }
    } catch {
      // ignore
    }
  }

  function findExe(dir, depth) {
    if (depth > 4 || !fs.existsSync(dir)) return null;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isFile() && ent.name.toLowerCase() === exeName) return full;
      if (ent.isDirectory()) {
        const hit = findExe(full, depth + 1);
        if (hit) return hit;
      }
    }
    return null;
  }

  for (const r of roots) {
    const hit = findExe(r, 0);
    if (hit) return hit;
  }
  return null;
}

const is120 = mode === '120fps';
const rawPath = path.join(outDir, `${slug}-raw${is120 ? '-120' : ''}.mp4`);
const propsObj = {
  targetFps: is120 ? '120' : '60',
  ...(silent ? { muteAudio: true } : {}),
};
const propsFile = path.join(outDir, '.render-props.tmp.json');
fs.writeFileSync(propsFile, JSON.stringify(propsObj), 'utf8');

const browserExe = findCachedBrowser(projectDir);
const remotionArgs = [
  'remotion',
  'render',
  comp,
  rawPath,
  '--codec=h264',
  '--audio-codec=aac',
  '--audio-bitrate=320k',
  '--crf=12',
  '--pixel-format=yuv420p',
  '--color-space=bt709',
  `--concurrency=${concurrency}`,
  `--props=${propsFile}`,
];
if (browserExe) {
  console.log(`Reusing cached Chrome Headless Shell: ${browserExe}`);
  remotionArgs.push(`--browser-executable=${browserExe}`);
}

const remotionCliJs = resolveRemotionCli(projectDir);
if (remotionCliJs) {
  runOrDie(process.execPath, [remotionCliJs, ...remotionArgs.slice(1)], projectDir);
} else {
  const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  runOrDie(npxBin, remotionArgs, projectDir);
}
try { fs.unlinkSync(propsFile); } catch {}

const curvedFilter =
  'lenscorrection=cx=0.5:cy=0.5:k1=-0.075:k2=-0.015:i=bilinear,scale=1124:1998:flags=lanczos,crop=1080:1920,unsharp=3:3:0.25:3:3:0.0,format=yuv420p';
const flatFilter = 'unsharp=3:3:0.25:3:3:0.0,format=yuv420p';
const vf = flat ? flatFilter : curvedFilter;

const outputs = [];

if (is120) {
  const master120 = path.join(outDir, `${slug}-120fps-master.mp4`);
  const tiktok60 = path.join(outDir, `${slug}-tiktok-hd.mp4`);

  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', rawPath, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level:v', '5.1',
      '-bf', '2', '-refs', '3', '-crf', '13', '-maxrate', '14M', '-bufsize', '28M',
      '-g', '240', '-keyint_min', '120', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2']),
      '-movflags', '+faststart',
      master120,
    ],
    projectDir
  );

  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', master120, '-r', '60',
      '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level:v', '4.2',
      '-bf', '2', '-refs', '3', '-crf', '14', '-maxrate', '12M', '-bufsize', '24M',
      '-g', '120', '-keyint_min', '60', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'copy']),
      '-movflags', '+faststart',
      tiktok60,
    ],
    projectDir
  );
  outputs.push(master120, tiktok60);
} else {
  const tiktok60 = path.join(outDir, `${slug}-tiktok-hd.mp4`);
  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', rawPath, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level:v', '4.2',
      '-bf', '2', '-refs', '3', '-crf', '14', '-maxrate', '12M', '-bufsize', '24M',
      '-g', '120', '-keyint_min', '60', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2']),
      '-movflags', '+faststart',
      tiktok60,
    ],
    projectDir
  );
  outputs.push(tiktok60);
}

const copied = [];
if (copyTo) {
  fs.mkdirSync(copyTo, { recursive: true });
  for (const f of outputs) {
    const dest = path.join(copyTo, path.basename(f));
    fs.copyFileSync(f, dest);
    copied.push(dest);
  }
}

console.log('\n=== FFPROBE VERIFICATION ===');
for (const f of copied.length ? copied : outputs) {
  const probe = spawnSync(
    'ffprobe',
    [
      '-v', 'error',
      '-show_entries', 'stream=codec_name,profile,codec_type,width,height,has_b_frames,pix_fmt,level,color_space,r_frame_rate,bit_rate,sample_rate',
      '-show_entries', 'format=duration,size',
      '-of', 'default=noprint_wrappers=1',
      f,
    ],
    { encoding: 'utf8' }
  );
  console.log(`\nFile: ${f}\n${probe.stdout || ''}`);
}
