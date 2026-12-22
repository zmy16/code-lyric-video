#!/usr/bin/env node
/**
 * Cross-platform (Windows, macOS, Linux) Zero-Wait Remotion Project Scaffolder (v8.3.0).
 *
 * - Copies resources/template cleanly to --target
 * - Pre-configures --style (01..10) in src/Root.tsx
 * - Automatically links an existing warm Remotion node_modules cache (Zero-Wait <2s scaffold!)
 *   when a compatible Remotion + zod@4.6.7 runtime is detected, unless --no-link is passed.
 *
 * Usage:
 *   node init_project.mjs --target "<dir>" [--style "noir-zen"] [--no-link]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VALID_STYLES = [
  'midnight-velvet',
  'noir-zen',
  'cyber-tokyo',
  'crimson-crash',
  'crt-hacker',
  'arctic-frost',
  'amber-vinyl',
  'neovim-ghost',
  'emerald-rain',
  'sakura-dream',
];

const args = process.argv.slice(2);
let targetDir = '';
let stylePreset = 'midnight-velvet';
let allowLink = true;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--target' && args[i + 1]) targetDir = args[++i];
  else if (args[i] === '--style' && args[i + 1]) stylePreset = args[++i];
  else if (args[i] === '--no-link') allowLink = false;
}

if (!targetDir) {
  console.error('Usage: node init_project.mjs --target "<dir>" [--style "<preset-id>"] [--no-link]');
  process.exit(1);
}

if (!VALID_STYLES.includes(stylePreset)) {
  console.error(`Invalid --style "${stylePreset}". Valid styles:\n  ${VALID_STYLES.join(', ')}`);
  process.exit(1);
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.dirname(scriptDir);
const templateDir = path.join(skillRoot, 'resources', 'template');

if (!fs.existsSync(templateDir)) {
  console.error(`Template directory not found: ${templateDir}`);
  process.exit(1);
}

const absTarget = path.resolve(targetDir);
fs.mkdirSync(absTarget, { recursive: true });
fs.mkdirSync(path.join(absTarget, 'public'), { recursive: true });
fs.mkdirSync(path.join(absTarget, 'out'), { recursive: true });
fs.cpSync(templateDir, absTarget, { recursive: true, force: true });

// Pre-configure chosen stylePreset in src/Root.tsx
const rootPath = path.join(absTarget, 'src', 'Root.tsx');
if (fs.existsSync(rootPath)) {
  const raw = fs.readFileSync(rootPath, 'utf8');
  const updated = raw.replace(
    /const MAIN_STYLE: StylePresetId = MAIN_SONG\.defaultStylePreset \?\? '[^']+';/,
    `const MAIN_STYLE: StylePresetId = MAIN_SONG.defaultStylePreset ?? '${stylePreset}';`
  );
  fs.writeFileSync(rootPath, updated, 'utf8');
}

function isCompatibleRuntime(nmPath) {
  try {
    const remotionPkg = path.join(nmPath, '@remotion', 'cli', 'package.json');
    const fontsPkg = path.join(nmPath, '@remotion', 'google-fonts', 'package.json');
    const mediaPkg = path.join(nmPath, '@remotion', 'media-utils', 'package.json');
    const zodPkg = path.join(nmPath, 'zod', 'package.json');
    if (!fs.existsSync(remotionPkg) || !fs.existsSync(fontsPkg) || !fs.existsSync(mediaPkg) || !fs.existsSync(zodPkg)) {
      return false;
    }
    const z = JSON.parse(fs.readFileSync(zodPkg, 'utf8'));
    return String(z.version || '').startsWith('4.');
  } catch {
    return false;
  }
}

function findWarmNodeModules(targetPath) {
  const candidates = [
    path.join(os.homedir(), '.cache', 'code-lyric-video-runtime', 'node_modules'),
    path.join(os.homedir(), '.gemini', 'config', 'skills', 'remotion', 'runtime', 'node_modules'),
  ];

  // Also scan sibling *-remotion projects in the same parent folder
  const parentDir = path.dirname(targetPath);
  if (fs.existsSync(parentDir)) {
    try {
      for (const ent of fs.readdirSync(parentDir, { withFileTypes: true })) {
        if (ent.isDirectory() && ent.name.endsWith('-remotion')) {
          const siblingTarget = path.join(parentDir, ent.name);
          if (path.resolve(siblingTarget) !== path.resolve(targetPath)) {
            candidates.push(path.join(siblingTarget, 'node_modules'));
          }
        }
      }
    } catch {
      // ignore
    }
  }

  for (const c of candidates) {
    if (fs.existsSync(c) && isCompatibleRuntime(c)) {
      // Resolve symlink so we don't chain junctions
      return fs.realpathSync(c);
    }
  }
  return null;
}

let linkedRuntime = null;
const targetNm = path.join(absTarget, 'node_modules');
if (allowLink && !fs.existsSync(targetNm)) {
  const warmNm = findWarmNodeModules(absTarget);
  if (warmNm) {
    try {
      fs.symlinkSync(warmNm, targetNm, process.platform === 'win32' ? 'junction' : 'dir');
      linkedRuntime = warmNm;
    } catch {
      linkedRuntime = null;
    }
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      version: '8.3.0',
      targetDir: absTarget,
      stylePreset,
      zeroWaitRuntimeLinked: Boolean(linkedRuntime),
      linkedNodeModules: linkedRuntime,
      nextStep: linkedRuntime
        ? 'Runtime linked in <1s (zero npm install needed)! Edit src/song.ts, add audio to public/, run `npm run preview:safe` to verify, then `npm run render`.'
        : 'Run `npm install --no-audit --no-fund` once, edit src/song.ts, run `npm run preview:safe` to verify, then `npm run render`.',
    },
    null,
    2
  )
);
