// Renders a shard of stills for parallel GitHub Actions preview workers.
// Usage: node tools/render_still_chunk.mjs <workerIdx> <totalWorkers> <shotCsv>
// Example: node tools/render_still_chunk.mjs 0 8
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill } from '@remotion/renderer';

const workerIdx = Number(process.argv[2] ?? 0);
const totalWorkers = Number(process.argv[3] ?? 1);
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });

// Read shot mid-frames dumped by tools/dump_shot_frames.mjs
const framesFile = path.join(root, 'out', 'shot_frames.json');
const all = JSON.parse(fs.readFileSync(framesFile, 'utf8'));
const mine = all.filter((_, i) => i % totalWorkers === workerIdx);
console.log(`[worker ${workerIdx}/${totalWorkers}] Rendering ${mine.length} stills:`, mine.map((x) => `s${x.shot}@f${x.frame}`).join(', '));

if (mine.length === 0) process.exit(0);

const glMode = process.env.REMOTION_GL || 'swangle';
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true };
const composition = await selectComposition({
  serveUrl,
  id: 'Film',
  inputProps,
  chromiumOptions: { gl: glMode },
});

for (const item of mine) {
  const f = Math.max(0, Math.min(composition.durationInFrames - 1, item.frame));
  const output = path.join(outDir, `shot_${String(item.shot).padStart(2, '0')}_f${String(f).padStart(4, '0')}.png`);
  await renderStill({
    serveUrl,
    composition,
    frame: f,
    output,
    inputProps,
    chromiumOptions: { gl: glMode },
    timeoutInMilliseconds: 180000,
  });
  console.log('wrote', output);
}
