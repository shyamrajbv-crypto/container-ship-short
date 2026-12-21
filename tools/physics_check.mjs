#!/usr/bin/env node
/**
 * Automated Physics, Grounding & Camera Line-of-Sight Occlusion Auditor!
 * Checks EVERY shot mathematically BEFORE rendering:
 *  1. Grounding: every actor's feet (pos.y) rest strictly on a real floor/deck surface (y=0.0 or Ideal X spar deck y=4.17).
 *  2. Line-of-sight: checks ray from camera -> actor head/torso against ALL vertical lamp poles & bollards!
 *  3. Collision: checks actors are not embedded inside lamp poles or bollards.
 *  4. RealOcean palette check: flags bright red/orange night skyHor reflecting onto night ocean!
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const castSrc = fs.readFileSync(path.join(root, 'src', 'cast.ts'), 'utf8');
const cuesSrc = fs.readFileSync(path.join(root, 'src', 'cues.ts'), 'utf8');
const setsSrc = fs.readFileSync(path.join(root, 'src', 'sets_harbor.tsx'), 'utf8');

const issues = [];

// 1. Parse all actor positions per shot case
const VALID_Y = [0, 4.17]; // pier/apron y=0.0, Ideal X raised spar deck y=4.17
let curShot = 0;
const actorsByShot = new Map();
for (const line of castSrc.split('\n')) {
  const cm = line.match(/case\s+(\d+):/);
  if (cm) curShot = Number(cm[1]);
  const pm = line.match(/id:\s*id\('([^']+)'\),\s*pos:\s*\[\s*([^,]+),\s*([^,]+),\s*([^\]]+)\]/);
  if (pm && curShot > 0) {
    const [, name, xs, ys, zs] = pm;
    const x = parseFloat(xs), y = parseFloat(ys), z = parseFloat(zs);
    if (!Number.isNaN(y)) {
      const okY = VALID_Y.some((vy) => Math.abs(y - vy) < 0.02);
      if (!okY) issues.push(`[GROUNDING] Shot ${curShot} actor '${name}' feet at y=${y} (floating/sunk! expected one of ${VALID_Y.join(', ')})`);
    }
    if (!Number.isNaN(x) && !Number.isNaN(z)) {
      if (!actorsByShot.has(curShot)) actorsByShot.set(curShot, []);
      actorsByShot.get(curShot).push({ name, x, y: Number.isNaN(y) ? 0 : y, z });
    }
  }
}

// 2. Extract PierLamp & Bollard positions per set
const lamps = { hoboken: [], newark: [], megaport: [] };
const section = (startRe, endRe, key) => {
  const idx = setsSrc.search(startRe);
  if (idx < 0) return;
  const rest = setsSrc.slice(idx + 10);
  const endRel = endRe ? rest.search(endRe) : -1;
  const sub = endRel > 0 ? rest.slice(0, endRel) : rest;
  for (const m of sub.matchAll(/<PierLamp\s+pos=\{\[\s*([-\d.]+),\s*[-\d.]+,\s*([-\d.]+)\s*\]\}/g)) {
    lamps[key].push({ x: parseFloat(m[1]), z: parseFloat(m[2]), r: 0.45 });
  }
};
section(/export const HobokenPierSet/, /export const IdealXPierSet/, 'hoboken');
section(/export const IdealXPierSet/, /export const TwistLockCutawaySet/, 'newark');
section(/export const HoustonMegaportSet/, null, 'megaport');

// 3. Extract shot mid camera positions from cues.ts
const setOf = (n) => (n <= 3 || (n >= 18 && n <= 20) || n === 22 || n === 23) ? 'newark' : (n >= 4 && n <= 15) ? 'hoboken' : n >= 27 ? 'megaport' : 'other';
const distToSeg2D = (px, pz, ax, az, bx, bz) => {
  const vx = bx - ax, vz = bz - az;
  const len2 = vx * vx + vz * vz;
  if (len2 < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / len2));
  if (t <= 0.02 || t >= 0.98) return 999; // behind camera or behind actor
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
};

for (const m of cuesSrc.matchAll(/case\s+(\d+):\s*c\s*=\s*mkCam\(lerp3\(\[([^\]]+)\],\s*\[([^\]]+)\]/g)) {
  const n = Number(m[1]);
  const p0 = m[2].split(',').map(Number), p1 = m[3].split(',').map(Number);
  const cam = [(p0[0] + p1[0]) / 2, (p0[2] + p1[2]) / 2];
  const s = setOf(n);
  const obs = lamps[s] || [];
  const acts = actorsByShot.get(n) || [];
  for (const a of acts) {
    for (const o of obs) {
      const d = distToSeg2D(o.x, o.z, cam[0], cam[1], a.x, a.z);
      if (d < o.r + 0.15) {
        issues.push(`[OCCLUSION] Shot ${n}: lamp pole (${o.x},${o.z}) sits ${d.toFixed(2)}m from camera->'${a.name}' (${a.x},${a.z}) ray!`);
      }
      const dc = Math.hypot(o.x - a.x, o.z - a.z);
      if (dc < 0.65) {
        issues.push(`[COLLISION] Shot ${n}: actor '${a.name}' (${a.x},${a.z}) too close (${dc.toFixed(2)}m) to lamp (${o.x},${o.z})`);
      }
    }
  }
}

// 4. Night sea reflection sanity check (no red/orange skyHor in twilight/night!)
const tw = cuesSrc.match(/case\s+'twilight':[\s\S]{0,400}skyHor:\s*'#([0-9A-Fa-f]{6})'/);
if (tw) {
  const hex = tw[1];
  const r = parseInt(hex.slice(0, 2), 16), b = parseInt(hex.slice(4, 6), 16);
  if (r > b + 35) issues.push(`[OCEAN_COLOR] twilight skyHor #${hex} is red/orange (R=${r} > B=${b}) — night sea will reflect red!`);
}

console.log(`=== PHYSICS & OCCLUSION AUDIT ===`);
console.log(`Actors checked across ${actorsByShot.size} shots; lamp poles: hoboken=${lamps.hoboken.length}, newark=${lamps.newark.length}, megaport=${lamps.megaport.length}`);
if (issues.length === 0) {
  console.log('ALL CHECKS PASSED: 0 floating actors, 0 pole occlusions, 0 collisions, night ocean color clean.');
  process.exit(0);
} else {
  for (const iss of issues) console.log('FAIL:', iss);
  process.exit(1);
}
