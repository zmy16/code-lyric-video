#!/usr/bin/env node
/**
 * Cross-platform (Windows, macOS, Linux) local audio & .lrc library scanner.
 *
 * Usage:
 *   node find_local_song.mjs --query "creep" [--dirs "/custom/dir1,/custom/dir2"]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
let query = '';
let customDirs = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--query' && args[i + 1]) query = args[++i];
  else if (args[i] === '--dirs' && args[i + 1]) customDirs = args[++i];
}

if (!query) {
  console.error('Usage: node find_local_song.mjs --query "<keyword>" [--dirs "<dir1>,<dir2>"]');
  process.exit(1);
}

const home = os.homedir();
const searchDirs = customDirs
  ? customDirs.split(',').map((d) => d.trim()).filter(Boolean)
  : [path.join(home, 'Music'), path.join(home, 'Downloads')];

const AUDIO_EXTS = new Set(['.flac', '.mp3', '.wav', '.m4a', '.ogg', '.lrc']);
const qLower = query.toLowerCase();
const matches = [];

function walk(dir, depth) {
  if (depth > 4) return;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(full, depth + 1);
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (AUDIO_EXTS.has(ext) && ent.name.toLowerCase().includes(qLower)) {
        try {
          const st = fs.statSync(full);
          matches.push({
            path: full,
            name: ent.name,
            ext,
            sizeMB: Number((st.size / (1024 * 1024)).toFixed(2)),
          });
        } catch {
          // ignore unreadable files
        }
      }
    }
  }
}

for (const d of searchDirs) {
  if (fs.existsSync(d)) walk(d, 0);
}

matches.sort((a, b) => a.ext.localeCompare(b.ext) || a.name.localeCompare(b.name));

console.log(
  JSON.stringify(
    {
      query,
      searchedDirs: searchDirs,
      foundCount: matches.length,
      matches,
    },
    null,
    2
  )
);
