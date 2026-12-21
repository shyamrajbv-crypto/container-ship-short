// Renders one frame range chunk (muted, H.264 CRF 17, 1080x1920) for parallel GitHub Actions full render.
// Usage: node tools/render_video_chunk.mjs <workerIdx> <totalWorkers>
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';

const workerIdx = Number(process.argv[2] ?? 0);
const totalWorkers = Number(process.argv[3] ?? 1);
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'out', 'chunks');
fs.mkdirSync(outDir, { recursive: true });

const glMode = process.env.REMOTION_GL || 'swangle';
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true };
const composition = await selectComposition({
  serveUrl,
  id: 'Film',
  inputProps,
  chromiumOptions: { gl: glMode },
});

const total = composition.durationInFrames;
const per = Math.ceil(total / totalWorkers);
const a = workerIdx * per;
const b = Math.min(total - 1, a + per - 1);
if (a > b) {
  console.log(`[worker ${workerIdx}] empty range, skipping`);
  process.exit(0);
}

const outputLocation = path.join(outDir, `chunk_${String(workerIdx).padStart(2, '0')}.mp4`);
console.log(`[worker ${workerIdx}/${totalWorkers}] Rendering frames ${a}..${b} of ${total} -> ${outputLocation} (gl=${glMode})`);

await renderMedia({
  serveUrl,
  composition,
  codec: 'h264',
  crf: 17,
  frameRange: [a, b],
  outputLocation,
  inputProps,
  muted: true,
  chromiumOptions: { gl: glMode },
  concurrency: Number(process.env.CONC || 2),
  timeoutInMilliseconds: 300000,
});
console.log('wrote', outputLocation);
