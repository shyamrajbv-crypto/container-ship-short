// Dumps the exact midpoint frame for all 28 shots (derived from src/words.json) -> out/shot_frames.json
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
const dur = words.length ? Math.max(30, words[words.length - 1].e + 0.9) : 90;
const raw = [
  0, find('and', 1, 3.0), find('Nice', 1, 5.4), find('You', 1, 8.6), find('Barrels', 1, 11.8),
  find('swung', 1, 14.8), find('A', 2, 17.2), find('Stuff', 1, 20.5), find('Just', 1, 22.8),
  find('Back', 1, 25.0), find('watching', 1, 28.6), find('He', 1, 31.6), find('Just', 2, 34.6),
  find('Shipping', 1, 37.2), find('Unions', 1, 40.4), find('So', 1, 43.4), find('and', 6, 46.2),
  find('Then', 1, 48.6), find('Fifty', 1, 52.2), find('Dock', 1, 55.6), find('Instead', 1, 59.8),
  find('No', 1, 63.8), find('One', 1, 67.2), find('Five', 1, 71.4), find('Fifty', 2, 74.8),
  find('Cost', 1, 79.0), find('One', 2, 82.6), find('Every', 1, 85.8),
];
const cuts = [0];
for (let i = 1; i < raw.length; i++) {
  cuts.push(Math.max(cuts[i - 1] + 0.8, raw[i] > cuts[i - 1] + 0.3 ? raw[i] : cuts[i - 1] + dur / 28));
}
const shots = cuts.map((s, idx) => {
  const e = idx + 1 < cuts.length ? cuts[idx + 1] : dur;
  const mid = idx === 20 ? s + (e - s) * 0.65 : (s + e) / 2; // catch twist-lock nearly locked!
  return { shot: idx + 1, start: +s.toFixed(2), end: +e.toFixed(2), frame: Math.round(mid * FPS) };
});
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'out', 'shot_frames.json'), JSON.stringify(shots, null, 2));
console.log(`Wrote ${shots.length} shot mid-frames (duration ${dur.toFixed(2)}s) -> out/shot_frames.json`);
