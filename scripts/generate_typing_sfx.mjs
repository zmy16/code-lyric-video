#!/usr/bin/env node
/**
 * Synthesizes 4 studio-warm PBT mechanical keyboard WAV samples (48kHz, 16-bit PCM mono, ~6 KB each):
 *   key-1.wav, key-2.wav, key-enter.wav, key-back.wav
 *
 * Usage:
 *   node generate_typing_sfx.mjs --out "<dir/public/sfx>"
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let outDir = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && args[i + 1]) outDir = args[++i];
}
if (!outDir) {
  console.error('Usage: node generate_typing_sfx.mjs --out "<target-sfx-dir>"');
  process.exit(1);
}

const SAMPLE_RATE = 48000;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // AudioFormat = PCM
  buf.writeUInt16LE(1, 22);  // Mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

// Deterministic pseudo-random noise for crisp tactile switch transient
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

/**
 * Generates a realistic creamy PBT mechanical keystroke ("thock" + crisp stem click).
 */
function synthKey({ durationSec, bodyHz, clickHz, decayBody, decayClick, gain, seed, doubleHit = false }) {
  const count = Math.round(durationSec * SAMPLE_RATE);
  const out = new Float32Array(count);
  const rand = makeRng(seed);

  let lp = 0;
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.0012);
    // Warm wooden/gasket-mount case thock resonance (pitch drops slightly on impact)
    const freqDrop = bodyHz * (1 + 0.45 * Math.exp(-t * 140));
    const body = Math.sin(2 * Math.PI * freqDrop * t) * Math.exp(-t * decayBody);
    // Crisp tactile PBT keycap click transient (filtered noise burst + harmonic ping)
    const rawNoise = rand();
    lp = lp * 0.62 + rawNoise * 0.38;
    const click =
      (lp * 0.72 + Math.sin(2 * Math.PI * clickHz * t) * 0.28) *
      Math.exp(-t * decayClick);

    let val = (body * 0.62 + click * 0.46) * attack;

    // Optional stabilizer return thump for Enter key (~18ms after downstroke)
    if (doubleHit && t > 0.017) {
      const t2 = t - 0.017;
      const body2 = Math.sin(2 * Math.PI * (bodyHz * 0.88) * t2) * Math.exp(-t2 * (decayBody * 1.15));
      val += body2 * 0.36;
    }

    out[i] = val * gain;
  }
  return out;
}

fs.mkdirSync(outDir, { recursive: true });

writeWav(
  path.join(outDir, 'key-1.wav'),
  synthKey({ durationSec: 0.075, bodyHz: 185, clickHz: 2350, decayBody: 78, decayClick: 260, gain: 0.85, seed: 101 })
);
writeWav(
  path.join(outDir, 'key-2.wav'),
  synthKey({ durationSec: 0.075, bodyHz: 202, clickHz: 2680, decayBody: 84, decayClick: 285, gain: 0.82, seed: 202 })
);
writeWav(
  path.join(outDir, 'key-enter.wav'),
  synthKey({ durationSec: 0.105, bodyHz: 142, clickHz: 1950, decayBody: 54, decayClick: 210, gain: 0.95, seed: 303, doubleHit: true })
);
writeWav(
  path.join(outDir, 'key-back.wav'),
  synthKey({ durationSec: 0.068, bodyHz: 164, clickHz: 2150, decayBody: 92, decayClick: 310, gain: 0.76, seed: 404 })
);

console.log(JSON.stringify({ ok: true, outDir, files: ['key-1.wav', 'key-2.wav', 'key-enter.wav', 'key-back.wav'] }, null, 2));
