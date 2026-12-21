// Generates initial ~212 WPM placeholder src/words.json straight from the locked script.
// Replaced automatically when tools/gen_edge_tts.py or ElevenLabs + faster-whisper runs!
import fs from 'node:fs';
import path from 'node:path';

export const SCRIPT_LINES = [
  'In 1956, a trucker bolted fifty-eight metal boxes onto an oil tanker, and every sailor laughed him off the pier.',
  '"Nice tin cans, pal!" the dock boss yelled. "You\'re hauling empty air!"',
  'You see, for a thousand years, loading a ship meant chaos. Barrels, crates, burlap sacks — every single piece hauled by hand, swung in rope nets, and stuffed inside the hull.',
  'A ship sat trapped at the dock for seven full days. Stuff vanished. Crates smashed. Just loading the boat cost five dollars and eighty-six cents a ton.',
  'Back in 1937, a trucker named Malcom McLean sat stewing on a Hoboken pier, watching men hoist bales of cotton one tiny hook at a time.',
  'He asked the obvious question: why unpack the truck at all? Just lift the whole box onto the ship.',
  'Shipping bosses didn\'t even blink. Laws blocked truckers from owning ships. Unions hated the idea. They called him "the box idiot."',
  'So McLean sold his trucking empire, bought a beaten-up World War Two oil tanker, and welded a steel deck right over its pipes.',
  'Then, on April twenty-sixth, 1956, rain clouds rolled over Port Newark. Fifty-eight gleaming thirty-three-foot boxes swung up in under eight hours.',
  'Dock bosses waited for the disaster. "Wait till the Atlantic hits those things! They\'ll slide right into the mud!" Instead, steel twist-locks snapped ninety degrees shut in all four corners.',
  'No rope nets. No unpacking. No wasted hands. One crane lifted thirty tons in seconds, locked it solid to the deck, and stacked the next one flat on top.',
  'Five days later, the ship pulled into Houston. Fifty-eight trucks backed up, caught the boxes, and drove straight out. Cost per ton? SIXTEEN cents.',
  'Not five eighty-six. SIXTEEN cents. One cheap steel box quietly killed a week of misery and rewired the entire planet.',
  'Every shirt, phone, and shoe you own still rides inside that "idiot\'s" tin can.',
];

const WPM = 212;
const words = [];
let t = 0.08;
for (const line of SCRIPT_LINES) {
  const toks = line.split(/\s+/).filter((w) => w && w !== '—');
  for (const w of toks) {
    const base = 60 / WPM;
    const lenFactor = Math.max(0.7, Math.min(1.45, w.replace(/[^a-zA-Z0-9]/g, '').length / 5));
    const dur = base * (0.55 + 0.45 * lenFactor);
    words.push({ w, s: +t.toFixed(3), e: +(t + dur * 0.92).toFixed(3) });
    t += dur;
    if (/[.!?"]$/.test(w)) t += 0.14;
    else if (/[,:;]$/.test(w)) t += 0.06;
  }
  t += 0.12;
}

const outPath = path.resolve(import.meta.dirname, '..', 'src', 'words.json');
fs.writeFileSync(outPath, JSON.stringify(words, null, 2));
console.log(`Wrote ${words.length} placeholder words, total ${t.toFixed(2)}s -> ${outPath}`);
