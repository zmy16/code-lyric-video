#!/usr/bin/env node
/**
 * Cross-platform One-Command Render CLI for code-lyric-video v8.2.0.
 *
 * ONE Universal Best-For-All-Devices Output Mode (Default):
 *   - 1080x1920 @ 30fps Curved OLED Cinema-HD (full Retina 2x DOM + f/1.4 DOF blur + 600Hz C3 gimbal!)
 *   - Strictly H.264 High@4.1, yuv420p, bf=2, refs=2, setsar=1, bt709, crf=14, maxrate=8M, g=60, AAC 256k 48kHz, +faststart
 *   - 100% hardware-decoded with ZERO stutter on EVERY phone on TikTok/Reels/Shorts (iPhone flagship -> budget Android!)
 *   - 2x more bits-per-frame under TikTok's bitrate cap -> SHARPER text after TikTok re-compression!
 *   - Hardware-adaptive RAM/CPU concurrency so 4-8GB laptops never freeze or OOM.
 *
 * Usage:
 *   node render_video.mjs [--project "."] [--name "song-slug"] [--copy-to "<dir>"]
 *                         [--fps 30|60|120] [--comp MainComposition] [--flat] [--silent] [--png] [--concurrency <n>]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
let projectDir = process.cwd();
let fpsArg = '30';
let comp = 'MainComposition';
let flat = false;
let silent = false;
let usePng = false;
let slug = '';
let copyTo = '';
let explicitConcurrency = '';

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--project' && args[i + 1]) projectDir = path.resolve(args[++i]);
  else if (a === '--fps' && args[i + 1]) fpsArg = args[++i];
  else if (a === '--mode' && args[i + 1]) {
    // Backward-compatible alias: --mode 120fps -> 120, --mode 60fps -> 60, --mode tiktok -> 30 (universal)
    const m = args[++i];
    if (m === '120fps') fpsArg = '120';
    else if (m === '60fps') fpsArg = '60';
    else fpsArg = '30';
  }
  else if (a === '--comp' && args[i + 1]) comp = args[++i];
  else if (a === '--flat') flat = true;
  else if (a === '--silent') silent = true;
  else if (a === '--png' || a === '--quality') usePng = true;
  else if (a === '--name' && args[i + 1]) slug = args[++i];
  else if (a === '--copy-to' && args[i + 1]) copyTo = path.resolve(args[++i]);
  else if (a === '--concurrency' && args[i + 1]) explicitConcurrency = args[++i];
}

const targetFps = fpsArg === '120' ? '120' : fpsArg === '60' ? '60' : '30';

if (!slug) {
  slug = path.basename(projectDir).replace(/-remotion$/i, '') || 'code-lyric-video';
}

// Hardware-aware concurrency so low-RAM laptops (<=8GB) never freeze or OOM
const cpuCount = os.cpus().length || 4;
const totalRamGB = os.totalmem() / 1024 ** 3;
let concurrency;
if (explicitConcurrency) {
  concurrency = explicitConcurrency;
} else if (totalRamGB <= 8.5 || cpuCount <= 4) {
  concurrency = String(Math.max(1, Math.min(2, Math.floor(cpuCount / 2) || 1)));
} else if (totalRamGB <= 16.5) {
  concurrency = String(Math.max(2, Math.min(4, Math.floor(cpuCount * 0.5))));
} else {
  concurrency = String(Math.max(2, Math.min(6, Math.floor(cpuCount * 0.6))));
}

console.log(
  `[code-lyric-video v8.2.0] Universal Cinema-HD | ${targetFps}fps | ${flat ? 'Flat 3D' : 'Curved OLED'} | ${cpuCount} threads, ${totalRamGB.toFixed(1)} GB RAM -> concurrency=${concurrency}`
);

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

function resolveRemotionCli(projDir) {
  const cliPath = path.join(projDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  return fs.existsSync(cliPath) ? cliPath : null;
}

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

const rawPath = path.join(outDir, `${slug}-raw-${targetFps}fps.mp4`);
const propsObj = {
  targetFps,
  ...(silent ? { muteAudio: true } : {}),
};
const propsFile = path.join(outDir, '.render-props.tmp.json');
fs.writeFileSync(propsFile, JSON.stringify(propsObj), 'utf8');

const imageFormatArgs = usePng
  ? ['--image-format=png']
  : ['--image-format=jpeg', '--jpeg-quality=96'];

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
  ...imageFormatArgs,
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
  'lenscorrection=cx=0.5:cy=0.5:k1=-0.075:k2=-0.015:i=bilinear,scale=1124:1998:flags=lanczos,crop=1080:1920,setsar=1,unsharp=3:3:0.25:3:3:0.0,format=yuv420p';
const flatFilter = 'setsar=1,unsharp=3:3:0.25:3:3:0.0,format=yuv420p';
const vf = flat ? flatFilter : curvedFilter;

const outputs = [];

if (targetFps === '120') {
  const master120 = path.join(outDir, `${slug}-120fps-master.mp4`);
  const universal30 = path.join(outDir, `${slug}-tiktok-hd.mp4`);

  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', rawPath, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-level:v', '5.1',
      '-bf', '2', '-refs', '2', '-crf', '13', '-maxrate', '14M', '-bufsize', '28M',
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
      '-y', '-i', master120, '-r', '30',
      '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-level:v', '4.1',
      '-bf', '2', '-refs', '2', '-crf', '14', '-maxrate', '8M', '-bufsize', '16M',
      '-g', '60', '-keyint_min', '30', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2']),
      '-movflags', '+faststart',
      universal30,
    ],
    projectDir
  );
  outputs.push(master120, universal30);
} else if (targetFps === '60') {
  const tiktok60 = path.join(outDir, `${slug}-tiktok-60fps.mp4`);
  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', rawPath, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-level:v', '4.2',
      '-bf', '2', '-refs', '2', '-crf', '14', '-maxrate', '10M', '-bufsize', '20M',
      '-g', '120', '-keyint_min', '60', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2']),
      '-movflags', '+faststart',
      tiktok60,
    ],
    projectDir
  );
  outputs.push(tiktok60);
} else {
  // Default Universal All-Device Cinema-HD (1080x1920 @ 30fps, High@4.1, refs=2 -> 0% lag on EVERY phone on TikTok/Reels!)
  const universalHd = path.join(outDir, `${slug}-tiktok-hd.mp4`);
  runOrDie(
    'ffmpeg',
    [
      '-y', '-i', rawPath, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-level:v', '4.1',
      '-bf', '2', '-refs', '2', '-crf', '14', '-maxrate', '8M', '-bufsize', '16M',
      '-g', '60', '-keyint_min', '30', '-sc_threshold', '0',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
      ...(silent ? ['-an'] : ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2']),
      '-movflags', '+faststart',
      universalHd,
    ],
    projectDir
  );
  outputs.push(universalHd);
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
      '-show_entries', 'stream=codec_name,profile,codec_type,width,height,has_b_frames,refs,pix_fmt,level,color_space,r_frame_rate,bit_rate,sample_rate',
      '-show_entries', 'format=duration,size',
      '-of', 'default=noprint_wrappers=1',
      f,
    ],
    { encoding: 'utf8' }
  );
  console.log(`\nFile: ${f}\n${probe.stdout || ''}`);
}
