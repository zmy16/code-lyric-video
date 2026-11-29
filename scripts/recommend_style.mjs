#!/usr/bin/env node
/**
 * Auto-detects the best matching Cinema Style (01..10) from song title, artist,
 * genre cues, and lyrics snippet — always meant to be confirmed by the user in Step 1.
 *
 * Usage:
 *   node recommend_style.mjs --query "Radiohead - Creep" --lyrics "I'm a creep..." [--avoid "midnight-velvet"]
 */

const args = process.argv.slice(2);
let query = '';
let lyrics = '';
let avoid = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--query' && args[i + 1]) query = args[++i];
  else if (args[i] === '--lyrics' && args[i + 1]) lyrics = args[++i];
  else if (args[i] === '--avoid' && args[i + 1]) avoid = args[++i].trim().toLowerCase();
}

const text = `${query} ${lyrics}`.toLowerCase();

const STYLES = [
  {
    id: 'midnight-velvet',
    number: '01',
    name: 'Midnight Velvet',
    reason: 'Vibe galau tengah malam / dream-pop indie klasik ala multo.rs (macOS VS Code + neon bloom).',
    keywords: ['1975', 'about you', 'cup of joe', 'multo', 'cigarettes after sex', 'forgotten', 'midnight', 'dream', 'indie pop', 'longing', 'tonight', 'miss you'],
  },
  {
    id: 'noir-zen',
    number: '02',
    name: 'Noir Zen',
    reason: 'Atmosfer dingin, sunyi, & patah hati eksistensial ala A24 rain-noir (Zen pill + minimap + PROBLEMS).',
    keywords: ['radiohead', 'creep', 'weirdo', 'belong', 'billie eilish', 'phoebe', 'mitski', 'alone', 'empty', 'hollow', 'numb', 'ghost', 'invisible', 'stranger', 'silence'],
  },
  {
    id: 'cyber-tokyo',
    number: '03',
    name: 'Cyber Tokyo',
    reason: 'Vibe R&B malam / synthwave urban neon Shinjuku (AI Composer HUD + orbital camera).',
    keywords: ['weeknd', 'joji', 'keshi', 'chase atlantic', 'synthwave', 'blinding', 'neon', 'after hours', 'city lights', 'r&b', 'rnb', 'slow dancing', 'glimpse of us'],
  },
  {
    id: 'crimson-crash',
    number: '04',
    name: 'Crimson Crash',
    reason: 'Energi rock/emo/heartbreak keras dengan anamorphic flare merah & sudut Dutch agresif.',
    keywords: ['paramore', 'olivia rodrigo', 'my chemical', 'linkin park', 'bring me', 'rock', 'metal', 'emo', 'punk', 'hate', 'bleed', 'scream', 'burn', 'crash', 'betray', 'hell', 'kill'],
  },
  {
    id: 'crt-hacker',
    number: '05',
    name: 'CRT Hacker',
    reason: 'Cocok untuk beat gelap, phonk, electronic, atau vibe underground retro Matrix 1999 (scanline hijau).',
    keywords: ['phonk', 'playboi', 'kavinsky', 'daft punk', 'cyberpunk', 'electronic', 'techno', 'drift', 'brazilian', 'remix', 'bass', 'trap', 'system', 'glitch', 'matrix'],
  },
  {
    id: 'arctic-frost',
    number: '06',
    name: 'Arctic Frost',
    reason: 'Vibe ballad akustik/piano sedih yang sunyi dan bersih (full-canvas glass ice tanpa drawer bawah).',
    keywords: ['coldplay', 'fix you', 'bon iver', 'adele', 'sam smith', 'acoustic', 'piano', 'ballad', 'winter', 'snow', 'tears', 'cry', 'fragile', 'angel', 'whisper'],
  },
  {
    id: 'amber-vinyl',
    number: '07',
    name: 'Amber Vinyl',
    reason: 'Nuansa nostalgia hangat, soul, jazz, atau lo-fi sore/malam (Apple glass bar + 35mm film grain).',
    keywords: ['frank ocean', 'daniel caesar', 'niki', 'reality club', 'rex orange', 'mac demarco', 'lofi', 'lo-fi', 'jazz', 'soul', 'summer', 'golden', 'vinyl', 'memories', 'nostalgia', '90s'],
  },
  {
    id: 'neovim-ghost',
    number: '08',
    name: 'Neovim Ghost',
    reason: 'Nuansa indie alternative / post-punk gelap yang tajam dan puris (Neovim INSERT HUD + TokyoNight).',
    keywords: ['arctic monkeys', '505', 'the smiths', 'deftones', 'the neighbourhood', 'sweater weather', 'interpol', 'joy division', 'shoegaze', 'alternative', 'grunge', 'post-punk'],
  },
  {
    id: 'emerald-rain',
    number: '09',
    name: 'Emerald Rain',
    reason: 'Vibe hujan malam / indie Indonesia / melankolis refleksi kaca basah (emerald OLED + PROBLEMS).',
    keywords: ['hindia', 'feast', 'tulus', 'pamungkas', 'nadin', 'sal priadi', 'bernadya', 'payung teduh', 'sheila', 'dewa', 'hujan', 'malam', 'rindu', 'pulang', 'lupa', 'sendiri', 'kamu', 'aku', 'cinta', 'lany', 'rain'],
  },
  {
    id: 'sakura-dream',
    number: '10',
    name: 'Sakura Dream',
    reason: 'Vibe J-Pop / anime OST / city-pop / romantis manis-pahit (pastel bokeh orbs + AI Composer HUD).',
    keywords: ['yoasobi', 'fujii kaze', 'radwimps', 'kenshi yonezu', 'aimyon', 'eve', 'laufey', 'anime', 'j-pop', 'jpop', 'city pop', 'sakura', 'kimi', 'suki', 'yume', 'kokoro', 'spring', 'petal', 'korean', 'k-pop', 'ost'],
  },
];

const scored = STYLES.map((s) => {
  let score = 0;
  const matched = [];
  for (const kw of s.keywords) {
    if (text.includes(kw)) {
      score += kw.includes(' ') ? 3 : 2;
      matched.push(kw);
    }
  }
  if (avoid && s.id === avoid) {
    score -= 1.5; // gently encourage visual variety from previous song
  }
  return { ...s, score, matched };
});

scored.sort((a, b) => b.score - a.score);

// Fallback if no keywords matched: pick a crisp default that isn't `avoid`
const top = scored[0].score > 0
  ? scored[0]
  : scored.find((s) => s.id !== avoid && s.id === 'noir-zen') || scored[0];

// Pick 3 contrasting runner-up styles for the confirmation menu
const alternatives = scored
  .filter((s) => s.id !== top.id)
  .slice(0, 3)
  .map(({ id, number, name, reason }) => ({ id, number, name, reason }));

console.log(
  JSON.stringify(
    {
      query,
      recommended: {
        id: top.id,
        number: top.number,
        name: top.name,
        score: top.score,
        matchedSignals: top.matched,
        reason: top.reason,
      },
      alternatives,
      allStylesCount: STYLES.length,
    },
    null,
    2
  )
);
