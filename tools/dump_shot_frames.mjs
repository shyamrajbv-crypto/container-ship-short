// Dumps exact midpoint frame for all 28 shots using the EXACT SAME anchors as src/cues.ts!
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const words = JSON.parse(fs.readFileSync(path.join(root, 'src', 'words.json'), 'utf8'));
const FPS = 30;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const find = (w, occ = 1, fb = 0) => {
  const k = norm(w);
  let seen = 0;
  for (const x of words) {
    if (norm(x.w) === k && ++seen === occ) return x.s;
  }
  return fb;
};
const dur = words.length ? Math.max(30, words[words.length - 1].e + 0.9) : 96;
const raw = [
  0,
  find('every', 1, 4.6),
  find('nice', 1, 6.4),
  find('see', 1, 9.8),
  find('barrels', 1, 13.5),
  find('swung', 1, 16.9),
  find('trapped', 1, 19.2),
  find('stuff', 1, 21.8),
  find('cost', 1, 23.7),
  find('back', 1, 26.8),
  find('watching', 1, 30.8),
  find('asked', 1, 34.0),
  find('lift', 1, 36.8),
  find('shipping', 1, 39.2),
  find('unions', 1, 42.1),
  find('so', 1, 44.2),
  find('welded', 1, 48.2),
  find('then', 1, 50.3),
  find('gleaming', 1, 54.4),
  find('dock', 3, 58.7),
  find('instead', 1, 64.2),
  find('no', 1, 69.1),
  find('crane', 1, 72.4),
  find('five', 2, 77.6),
  find('trucks', 1, 80.5),
  find('cost', 2, 83.2),
  find('cheap', 1, 87.6),
  find('every', 3, 91.8),
];
const cuts = [0];
for (let i = 1; i < raw.length; i++) {
  const fb = (dur * i) / raw.length;
  const cand = raw[i] > cuts[i - 1] + 0.5 ? raw[i] : fb;
  cuts.push(Math.min(dur - (raw.length - i) * 0.9, Math.max(cuts[i - 1] + 0.9, cand)));
}
const shots = cuts.map((s, idx) => {
  const e = idx + 1 < cuts.length ? cuts[idx + 1] : dur;
  const mid = idx === 20 ? s + (e - s) * 0.65 : (s + e) / 2;
  return { shot: idx + 1, start: +s.toFixed(2), end: +e.toFixed(2), frame: Math.round(mid * FPS) };
});
// Safety check: guarantee every single shot has a unique increasing frame!
for (let i = 1; i < shots.length; i++) {
  if (shots[i].frame <= shots[i - 1].frame) {
    throw new Error(`Shot ${i + 1} frame ${shots[i].frame} <= Shot ${i} frame ${shots[i - 1].frame}!`);
  }
}
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'out', 'shot_frames.json'), JSON.stringify(shots, null, 2));
console.log(`Wrote ${shots.length} UNIQUE shot mid-frames (duration ${dur.toFixed(2)}s) -> out/shot_frames.json`);
