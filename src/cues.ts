// The contract for "The Metal Box Everyone Laughed At" (@mwone_ithenth).
// Everything — cuts, camera moves, faces, lights, physics, sound cues — is tied to word timings in src/words.json.
import wordsRaw from './words.json';

export const FPS = 30;
export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;

const W = wordsRaw as { w: string; s: number; e: number }[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const findWord = (word: string, occ = 1, fallback = 0): number => {
  const key = norm(word);
  let seen = 0;
  for (const x of W) {
    if (norm(x.w) === key) {
      seen++;
      if (seen === occ) return x.s;
    }
  }
  return fallback;
};

export const DURATION = W.length > 0 ? Math.max(30, W[W.length - 1].e + 0.9) : 96;

// Single-source-of-truth exact word anchors (verified against real Edge TTS output!)
export const T = {
  s1: 0,
  s2: findWord('every', 1, 4.6),
  s3: findWord('nice', 1, 6.4),
  s4: findWord('see', 1, 9.8),
  s5: findWord('barrels', 1, 13.5),
  s6: findWord('swung', 1, 16.9),
  s7: findWord('trapped', 1, 19.2),
  s8: findWord('stuff', 1, 21.8),
  s9: findWord('cost', 1, 23.7),
  s10: findWord('back', 1, 26.8),
  s11: findWord('watching', 1, 30.8),
  s12: findWord('asked', 1, 34.0),
  s13: findWord('lift', 1, 36.8),
  s14: findWord('shipping', 1, 39.2),
  s15: findWord('unions', 1, 42.1),
  s16: findWord('so', 1, 44.2),
  s17: findWord('welded', 1, 48.2),
  s18: findWord('then', 1, 50.3),
  s19: findWord('gleaming', 1, 54.4),
  s20: findWord('dock', 3, 58.7),
  s21: findWord('instead', 1, 64.2),
  s22: findWord('no', 1, 69.1),
  s23: findWord('crane', 1, 72.4),
  s24: findWord('five', 2, 77.6),
  s25: findWord('trucks', 1, 80.5),
  s26: findWord('cost', 2, 83.2),
  s27: findWord('cheap', 1, 87.6),
  s28: findWord('every', 3, 91.8),
  // Sub-beat acting/event triggers
  laughed: findWord('laughed', 1, 5.2),
  tinCans: findWord('cans', 1, 6.8),
  smashed: findWord('smashed', 1, 22.8),
  blocked: findWord('blocked', 1, 40.9),
  idiot: findWord('idiot', 1, 43.4),
  snapped: findWord('snapped', 1, 65.8),
  solid: findWord('solid', 1, 74.8),
  sixteen: findWord('sixteen', 1, findWord('16', 1, 99.04)),
};

// Monotone cut table (strictly increasing, guaranteed inside DURATION)
export const CUTS: number[] = (() => {
  const raw = [
    T.s1, T.s2, T.s3, T.s4, T.s5, T.s6, T.s7, T.s8, T.s9, T.s10,
    T.s11, T.s12, T.s13, T.s14, T.s15, T.s16, T.s17, T.s18, T.s19, T.s20,
    T.s21, T.s22, T.s23, T.s24, T.s25, T.s26, T.s27, T.s28,
  ];
  const out = [0];
  for (let i = 1; i < raw.length; i++) {
    const fallback = (DURATION * i) / raw.length;
    const cand = raw[i] > out[i - 1] + 0.5 ? raw[i] : fallback;
    out.push(Math.min(DURATION - (raw.length - i) * 0.9, Math.max(out[i - 1] + 0.9, cand)));
  }
  return out;
})();

export const shotNo = (t: number): number => {
  let n = 1;
  for (let i = 1; i < CUTS.length; i++) if (t >= CUTS[i]) n = i + 1;
  return n;
};
export const shotStart = (t: number): number => CUTS[shotNo(t) - 1];
export const shotEnd = (t: number): number => {
  const n = shotNo(t);
  return n < CUTS.length ? CUTS[n] : DURATION;
};
export const shotU = (t: number): number => clamp((t - shotStart(t)) / Math.max(0.1, shotEnd(t) - shotStart(t)));

export type SetId = 'newark' | 'hoboken' | 'drydock' | 'storm' | 'houston' | 'megaport';
export const setOf = (n: number): SetId => {
  if (n <= 3 || (n >= 18 && n <= 20) || n === 22 || n === 23) return 'newark';
  if (n >= 4 && n <= 15) return 'hoboken';
  if (n === 16 || n === 17) return 'drydock';
  if (n === 21) return 'storm';
  if (n >= 24 && n <= 26) return 'houston';
  return 'megaport';
};

export type Tod = 'dusk' | 'hoboken' | 'drydock' | 'night' | 'storm' | 'dawn' | 'twilight';
export const todOf = (n: number): Tod => {
  if (n <= 3 || n === 22 || n === 23) return 'dusk';
  if (n >= 4 && n <= 15) return 'hoboken';
  if (n === 16 || n === 17) return 'drydock';
  if (n >= 18 && n <= 20) return 'night';
  if (n === 21) return 'storm';
  if (n >= 24 && n <= 26) return 'dawn';
  return 'twilight';
};

export type Palette = {
  skyTop: string; skyHor: string; fog: string; fogNear: number; fogFar: number;
  sun: string; sunI: number; sunElev: number; sunAz: number;
  hemiTop: string; hemiBot: string; hemi: number;
  amb: string; ambI: number; exp: number; bloom: number; level: number; rim: number;
  waterCol: string; waterDeep: string; cloudCol: string;
};

// Tuned straight from LIGHT.md + Round 1 preview audit
export const palette = (t: number): Palette => {
  const tod = todOf(shotNo(t));
  switch (tod) {
    case 'dusk':
      return {
        skyTop: '#243062', skyHor: '#F5964E', fog: '#B97868', fogNear: 32, fogFar: 280,
        sun: '#FFB25E', sunI: 2.9, sunElev: 0.22, sunAz: 2.65,
        hemiTop: '#8490F4', hemiBot: '#3E2668', hemi: 0.96,
        amb: '#B0A6FF', ambI: 0.34, exp: 1.0, bloom: 0.30, level: 1.24, rim: 0.85,
        waterCol: '#2B3F66', waterDeep: '#141B38', cloudCol: '#FFD3A6',
      };
    case 'hoboken':
      return {
        skyTop: '#4A6292', skyHor: '#B0BDD6', fog: '#8290AE', fogNear: 26, fogFar: 210,
        sun: '#FFE8C8', sunI: 1.85, sunElev: 0.48, sunAz: 1.15,
        hemiTop: '#8C9CF2', hemiBot: '#4A366E', hemi: 1.08,
        amb: '#D4D4FA', ambI: 0.44, exp: 1.02, bloom: 0.18, level: 1.22, rim: 0.22,
        waterCol: '#384C64', waterDeep: '#1B223A', cloudCol: '#D4DCEB',
      };
    case 'drydock':
      return {
        skyTop: '#161C3C', skyHor: '#4E4468', fog: '#2C2846', fogNear: 20, fogFar: 180,
        sun: '#9AC2FF', sunI: 1.1, sunElev: 0.35, sunAz: -2.2,
        hemiTop: '#5E68EC', hemiBot: '#32225E', hemi: 0.78,
        amb: '#9C98FF', ambI: 0.24, exp: 1.04, bloom: 0.32, level: 1.38, rim: 1.6,
        waterCol: '#1C2440', waterDeep: '#0D1022', cloudCol: '#5E587E',
      };
    case 'night':
      return {
        skyTop: '#0E1634', skyHor: '#2B3868', fog: '#1E284C', fogNear: 22, fogFar: 200,
        sun: '#A8CAFF', sunI: 1.25, sunElev: 0.42, sunAz: -2.4,
        hemiTop: '#5060DE', hemiBot: '#241642', hemi: 0.68,
        amb: '#C8BEF4', ambI: 0.20, exp: 1.08, bloom: 0.32, level: 1.08, rim: 1.9,
        waterCol: '#13203C', waterDeep: '#090E22', cloudCol: '#3A4672',
      };
    case 'storm':
      return {
        skyTop: '#081026', skyHor: '#1E2E58', fog: '#142042', fogNear: 14, fogFar: 140,
        sun: '#B8DCFF', sunI: 1.7, sunElev: 0.65, sunAz: 0.65,
        hemiTop: '#506CE6', hemiBot: '#1E1442', hemi: 0.78,
        amb: '#C0CCF8', ambI: 0.26, exp: 1.06, bloom: 0.22, level: 1.15, rim: 2.0,
        waterCol: '#0E1E3A', waterDeep: '#070C1E', cloudCol: '#28365C',
      };
    case 'dawn':
      return {
        skyTop: '#364A88', skyHor: '#FFA46C', fog: '#D49884', fogNear: 30, fogFar: 280,
        sun: '#FFC284', sunI: 2.65, sunElev: 0.28, sunAz: -2.4,
        hemiTop: '#929EFF', hemiBot: '#5E4278', hemi: 1.0,
        amb: '#DCD8FF', ambI: 0.42, exp: 1.02, bloom: 0.20, level: 1.25, rim: 0.55,
        waterCol: '#3E5B82', waterDeep: '#1E2C4C', cloudCol: '#FFE0C2',
      };
    case 'twilight':
    default:
      // Authentic dark blue-slate moonlit night harbor (ZERO red lava sea!)
      return {
        skyTop: '#08101E', skyHor: '#182842', fog: '#122036', fogNear: 48, fogFar: 380,
        sun: '#9AB8E0', sunI: 1.15, sunElev: 0.32, sunAz: 2.5,
        hemiTop: '#4A6898', hemiBot: '#1E2430', hemi: 0.62,
        amb: '#B8C6E4', ambI: 0.24, exp: 1.0, bloom: 0.08, level: 1.16, rim: 0.8,
        waterCol: '#12243A', waterDeep: '#060E1A', cloudCol: '#24344E',
      };
  }
};

export const sunDir = (t: number): V3 => {
  const p = palette(t);
  return [
    Math.cos(p.sunElev) * Math.sin(p.sunAz),
    Math.sin(p.sunElev),
    Math.cos(p.sunElev) * Math.cos(p.sunAz),
  ];
};

// Deterministic physics helpers
export const twistLockDeg = (t: number): number => {
  const u = clamp((t - (CUTS[20] + 0.55)) / 1.45);
  return 90 * easeOut(u);
};
export const boxHoistY = (t: number): number => {
  const n = shotNo(t);
  if (n === 19) return lerp(4.8, 10.6, ease(shotU(t)));
  if (n === 23) return lerp(11.4, 5.2, easeOut(clamp(shotU(t) * 1.15)));
  return 9.8 + Math.sin(t * 1.1) * 0.1;
};
export const crateDropY = (t: number): number => {
  if (t < T.smashed - 0.35) return 2.4;
  return lerp(2.4, 0.0, easeOut(clamp((t - (T.smashed - 0.35)) / 0.35)));
};
export const clockDay = (t: number): number => {
  const u = shotNo(t) === 7 ? shotU(t) : (t > CUTS[6] ? 1 : 0);
  return Math.min(7, 1 + Math.floor(u * 6.99));
};
export const shipSway = (t: number) => Math.sin(t * 0.95) * 0.025;
export const joltAt = (t: number): V3 => {
  const hits: [number, number][] = [
    [T.smashed, 0.16],
    [T.blocked + 0.18, 0.12],
    [T.snapped + 0.35, 0.09],
    [T.solid + 0.12, 0.15],
    [T.sixteen, 0.08],
  ];
  let dx = 0, dy = 0;
  for (const [at, amp] of hits) {
    const dt = t - at;
    if (dt >= 0 && dt < 0.22) {
      const env = (1 - dt / 0.22) ** 2;
      dx += Math.sin(dt * 95) * amp * env;
      dy += Math.cos(dt * 115) * amp * env;
    }
  }
  return [dx, dy, 0];
};

export type Cam = { p: V3; l: V3; f: number; r: number; ap: number; fd: number; near: number };

const mkCam = (p: V3, l: V3, f: number, ap: number, r = 0, fd?: number, near = 0.08): Cam => ({
  p, l, f, r, ap,
  fd: fd ?? Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]),
  near,
});
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// Round-2 refined framing: clear sight lines, whole faces, readable signs above caption band!
export function camAt(t: number): Cam {
  const n = shotNo(t);
  const u = ease(shotU(t));
  const raw = shotU(t);
  let c: Cam;
  switch (n) {
    // ── Set 2: Port Newark 1956 (S1–S3) ──
    case 1: c = mkCam(lerp3([-11.5, 3.0, 22.5], [-6.8, 3.1, 14.5], raw), lerp3([3.2, 4.4, -7.5], [2.4, 4.8, -6.5], raw), 66, 9); break;
    case 2: c = mkCam(lerp3([-3.2, 2.2, 11.4], [-5.2, 2.0, 8.6], u), lerp3([-4.1, 1.5, 1.8], [-3.8, 1.5, 2.0], u), 60, 12); break;
    case 3: c = mkCam(lerp3([-1.2, 1.85, 6.2], [-2.0, 1.72, 5.0], raw), lerp3([-4.2, 1.58, 1.6], [-4.3, 1.6, 1.6], raw), 54, 15); break;

    // ── Set 1: 1937 Hoboken Breakbulk Pier (S4–S15) ──
    case 4: c = mkCam(lerp3([10.5, 2.6, 15.2], [5.5, 2.2, 11.2], raw), lerp3([-0.5, 2.3, -2], [-1.2, 2.6, -2.5], raw), 66, 10); break;
    case 5: c = mkCam(lerp3([5.2, 1.55, 8.4], [1.8, 1.45, 5.9], raw), lerp3([-0.8, 1.35, 1.4], [-0.4, 1.4, 1.0], raw), 62, 11); break;
    case 6: c = mkCam(lerp3([2.4, 1.9, 8.6], [1.8, 5.2, 7.6], u), lerp3([-1.4, 3.8, -2.5], [-1.4, 5.4, -3.0], u), 62, 10); break;
    case 7: c = mkCam(lerp3([6.4, 2.25, 10.6], [4.6, 2.1, 8.2], u), lerp3([2.3, 1.95, 1.1], [2.2, 2.0, 1.1], u), 62, 10); break;
    case 8: c = mkCam(lerp3([0.8, 1.35, 6.4], [-0.2, 1.25, 5.0], raw), lerp3([-1.8, 1.05, 2.0], [-1.8, 1.0, 2.0], raw), 54, 14); break;
    case 9: c = mkCam(lerp3([4.6, 2.45, 4.8], [4.4, 2.05, 3.9], u), lerp3([4.2, 1.2, 1.6], [4.2, 1.16, 1.6], u), 50, 16); break;
    case 10: c = mkCam(lerp3([-5.8, 1.95, 8.4], [-5.2, 1.85, 6.6], raw), lerp3([-4.8, 1.55, 2.2], [-4.8, 1.55, 2.2], raw), 54, 14); break;
    case 11: c = mkCam(lerp3([-5.2, 2.1, 7.6], [-4.6, 2.25, 6.6], u), lerp3([-2.0, 3.5, -2.5], [-1.5, 4.4, -3.0], u), 54, 12, 0, lerp(5.2, 11.5, u)); break;
    case 12: c = mkCam(lerp3([-3.2, 1.82, 6.6], [-3.8, 1.72, 5.2], raw), lerp3([-4.8, 1.55, 2.2], [-4.8, 1.52, 2.2], raw), 52, 15); break;
    case 13: c = mkCam(lerp3([-6.2, 2.5, 10.6], [-11.0, 5.2, 16.5], u), lerp3([-1.5, 3.8, -3.5], [-1.5, 4.2, -3.5], u), 64, 10); break;
    case 14: c = mkCam(lerp3([7.4, 2.35, 8.0], [6.4, 2.05, 6.4], raw), lerp3([6.2, 1.55, 1.4], [6.2, 1.5, 1.4], raw), 58, 13, 0.06); break;
    case 15: c = mkCam(lerp3([-1.0, 1.95, 7.6], [-1.6, 1.8, 6.2], u), lerp3([-3.5, 1.85, 1.4], [-3.5, 1.85, 1.4], u), 58, 12); break;

    // ── Set 2b: Bethlehem Drydock 1955–56 (S16–S17) ──
    case 16: c = mkCam(lerp3([-8.5, 2.2, 13.8], [-4.8, 2.4, 9.6], raw), lerp3([0.2, 3.8, -5.0], [0.2, 4.0, -5.0], raw), 64, 10); break;
    case 17: c = mkCam(lerp3([-10, 7.4, 7.8], [4.2, 6.8, 3.8], raw), lerp3([0.5, 4.6, -6.5], [1.5, 4.4, -6.5], raw), 62, 9); break;

    // ── Set 2: Port Newark Launch Storm (S18–S20, S22–S23) ──
    case 18: c = mkCam(lerp3([-9.5, 1.9, 16.5], [-6.8, 4.6, 14.5], u), lerp3([1.2, 4.2, -5.0], [1.2, 6.0, -5.5], u), 66, 8); break;
    case 19: c = mkCam(lerp3([-6.6, 2.2, 13.8], [-4.2, 2.8, 11.2], raw), lerp3([0.6, 5.2, -1.5], [0.6, 7.8, -2.0], raw), 66, 10); break;
    case 20: c = mkCam(lerp3([-2.0, 1.82, 6.6], [-2.5, 1.72, 5.2], raw), lerp3([-4.2, 1.6, 1.6], [-4.2, 1.62, 1.6], raw), 54, 14); break;

    // ── Set 3: Atlantic Storm & Hero ISO 1161 Twist-Lock Cutaway (S21) ──
    case 21: c = mkCam(lerp3([1.8, 1.48, 4.8], [0.35, 1.28, 3.2], u), lerp3([0, 1.0, 0], [0, 1.05, 0], u), 50, 16, -0.04, 3.2, 0.05); break;

    // ── Set 2: Clean Proof & Drop (S22–S23) ──
    case 22: {
      const sub = raw * 3;
      if (sub < 1) c = mkCam(lerp3([-8.5, 3.8, 14], [-5.5, 3.4, 11.2], sub), [1, 4.6, -5], 62, 11);
      else if (sub < 2) c = mkCam(lerp3([8.5, 4.2, 11], [5.5, 3.6, 8.8], sub - 1), [1, 4.8, -5], 62, 11);
      else c = mkCam(lerp3([-2, 2.6, 12.8], [-1, 2.8, 9.8], sub - 2), [0.5, 4.5, -5], 62, 11);
      break;
    }
    case 23: c = mkCam(lerp3([-4.8, 8.6, 12.8], [-3.0, 5.4, 10.6], u), lerp3([1.0, boxHoistY(t), -3.5], [1.0, 5.4, -3.5], u), 62, 10); break;

    // ── Set 4: Houston Dawn (S24–S26) ──
    case 24: c = mkCam(lerp3([-19, 9.5, 28], [-9.5, 5.5, 19], raw), lerp3([2, 4.2, -7], [1.5, 4.2, -7], raw), 66, 8); break;
    case 25: c = mkCam(lerp3([-15, 3.0, 17.5], [11.5, 2.8, 13.0], raw), lerp3([-2, 1.8, 2.2], [7, 1.8, 2.2], raw), 64, 9); break;
    case 26: c = mkCam(lerp3([0.3, 2.6, 6.8], [0.1, 2.15, 5.2], u), lerp3([0, 1.45, 0.4], [0, 1.4, 0.4], u), 54, 15); break;

    // ── Set 4: Modern Twilight Megaport Aerial & Mwon Closer (S27–S28) ──
    case 27: c = mkCam(lerp3([-8, 10.5, 24], [-28, 28, 44], u), lerp3([4, 5.5, -18], [6, 3.5, -28], u), 68, 8); break;
    case 28:
    default: c = mkCam(lerp3([-0.7, 2.2, 9.6], [-0.25, 1.9, 7.0], u), lerp3([0.8, 1.65, 0.2], [0.8, 1.72, 0.2], u), 56, 12); break;
  }
  const j = joltAt(t);
  return { ...c, p: [c.p[0] + j[0], c.p[1] + j[1], c.p[2]], l: [c.l[0] + j[0] * 0.5, c.l[1] + j[1] * 0.5, c.l[2]] };
}
