// The contract for "The Metal Box Everyone Laughed At" (@mwone_ithenth).
// Everything — cuts, camera moves, faces, lights, physics, sound cues — is tied to word timings in src/words.json.
// Replace src/words.json (via tools/gen_edge_tts.py or ElevenLabs + faster-whisper) and the entire film re-times automatically.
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
export const wordEnd = (word: string, occ = 1, fallback = 0): number => {
  const key = norm(word);
  let seen = 0;
  for (const x of W) {
    if (norm(x.w) === key) {
      seen++;
      if (seen === occ) return x.e;
    }
  }
  return fallback;
};

export const DURATION = W.length > 0 ? Math.max(30, W[W.length - 1].e + 0.9) : 90;

// Exact word anchors driving every cut, expression, gag, and physical event
export const T = {
  s1: 0,
  s2: findWord('and', 1, 3.0),
  s3: findWord('Nice', 1, 5.4),
  s4: findWord('You', 1, 8.6),
  s5: findWord('Barrels', 1, 11.8),
  s6: findWord('swung', 1, 14.8),
  s7: findWord('A', 2, 17.2),
  s8: findWord('Stuff', 1, 20.5),
  s9: findWord('Just', 1, 22.8),
  s10: findWord('Back', 1, 25.0),
  s11: findWord('watching', 1, 28.6),
  s12: findWord('He', 1, 31.6),
  s13: findWord('Just', 2, 34.6),
  s14: findWord('Shipping', 1, 37.2),
  s15: findWord('Unions', 1, 40.4),
  s16: findWord('So', 1, 43.4),
  s17: findWord('and', 6, 46.2),
  s18: findWord('Then', 1, 48.6),
  s19: findWord('Fifty', 1, 52.2),
  s20: findWord('Dock', 1, 55.6),
  s21: findWord('Instead', 1, 59.8),
  s22: findWord('No', 1, 63.8),
  s23: findWord('One', 1, 67.2),
  s24: findWord('Five', 1, 71.4),
  s25: findWord('Fifty', 2, 74.8),
  s26: findWord('Cost', 1, 79.0),
  s27: findWord('One', 2, 82.6),
  s28: findWord('Every', 1, 85.8),
  // Sub-beat acting/event triggers
  laughed: findWord('laughed', 1, 4.0),
  tinCans: findWord('cans', 1, 5.9),
  emptyAir: findWord('empty', 1, 7.6),
  smashed: findWord('smashed', 1, 21.6),
  five86: findWord('eighty', 1, 24.0),
  idiot: findWord('idiot', 1, 42.4),
  blocked: findWord('blocked', 1, 38.8),
  snapped: findWord('snapped', 1, 61.2),
  solid: findWord('solid', 1, 69.2),
  sixteen: findWord('SIXTEEN', 1, 80.2),
  sixteen2: findWord('SIXTEEN', 2, 82.0),
};

// Monotone cut table (strictly increasing)
export const CUTS: number[] = (() => {
  const raw = [
    T.s1, T.s2, T.s3, T.s4, T.s5, T.s6, T.s7, T.s8, T.s9, T.s10,
    T.s11, T.s12, T.s13, T.s14, T.s15, T.s16, T.s17, T.s18, T.s19, T.s20,
    T.s21, T.s22, T.s23, T.s24, T.s25, T.s26, T.s27, T.s28,
  ];
  const out = [0];
  for (let i = 1; i < raw.length; i++) {
    out.push(Math.max(out[i - 1] + 0.8, raw[i] > out[i - 1] + 0.3 ? raw[i] : out[i - 1] + (DURATION / 28)));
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

// Values tuned straight from master-animated-shorts/references/light-kit/LIGHT.md
export const palette = (t: number): Palette => {
  const tod = todOf(shotNo(t));
  switch (tod) {
    case 'dusk':
      return {
        skyTop: '#243062', skyHor: '#F5964E', fog: '#B97868', fogNear: 28, fogFar: 260,
        sun: '#FFB25E', sunI: 2.8, sunElev: 0.22, sunAz: 2.65,
        hemiTop: '#7D88F0', hemiBot: '#3E2668', hemi: 0.9,
        amb: '#A89CFF', ambI: 0.30, exp: 1.0, bloom: 0.36, level: 1.25, rim: 0.85,
        waterCol: '#2B3F66', waterDeep: '#141B38', cloudCol: '#FFD3A6',
      };
    case 'hoboken':
      return {
        skyTop: '#3E547E', skyHor: '#9AA8C4', fog: '#7482A0', fogNear: 18, fogFar: 180,
        sun: '#FFE4C2', sunI: 1.65, sunElev: 0.48, sunAz: 1.15,
        hemiTop: '#7A8CE6', hemiBot: '#463268', hemi: 0.85,
        amb: '#C8C8F6', ambI: 0.38, exp: 0.98, bloom: 0.22, level: 1.22, rim: 0.25,
        waterCol: '#384C64', waterDeep: '#1B223A', cloudCol: '#C8D0E4',
      };
    case 'drydock':
      return {
        skyTop: '#161C3C', skyHor: '#4E4468', fog: '#2C2846', fogNear: 16, fogFar: 150,
        sun: '#8CB6FF', sunI: 0.9, sunElev: 0.35, sunAz: -2.2,
        hemiTop: '#525CE6', hemiBot: '#2E1E56', hemi: 0.65,
        amb: '#908EFF', ambI: 0.18, exp: 1.02, bloom: 0.42, level: 1.45, rim: 1.8,
        waterCol: '#1C2440', waterDeep: '#0D1022', cloudCol: '#5E587E',
      };
    case 'night':
      return {
        skyTop: '#0E1634', skyHor: '#2B3868', fog: '#1E284C', fogNear: 18, fogFar: 180,
        sun: '#A8CAFF', sunI: 1.15, sunElev: 0.42, sunAz: -2.4,
        hemiTop: '#4858D6', hemiBot: '#22143E', hemi: 0.58,
        amb: '#C0B4F0', ambI: 0.16, exp: 1.06, bloom: 0.42, level: 1.05, rim: 2.2,
        waterCol: '#13203C', waterDeep: '#090E22', cloudCol: '#3A4672',
      };
    case 'storm':
      return {
        skyTop: '#081026', skyHor: '#1E2E58', fog: '#142042', fogNear: 10, fogFar: 120,
        sun: '#B8DCFF', sunI: 1.5, sunElev: 0.65, sunAz: 0.65,
        hemiTop: '#4460E0', hemiBot: '#1E1442', hemi: 0.65,
        amb: '#B8C4F8', ambI: 0.22, exp: 1.08, bloom: 0.44, level: 1.15, rim: 2.6,
        waterCol: '#0E1E3A', waterDeep: '#070C1E', cloudCol: '#28365C',
      };
    case 'dawn':
      return {
        skyTop: '#364A88', skyHor: '#FFA46C', fog: '#D49884', fogNear: 28, fogFar: 260,
        sun: '#FFC284', sunI: 2.65, sunElev: 0.28, sunAz: -2.4,
        hemiTop: '#929EFF', hemiBot: '#5E4278', hemi: 0.95,
        amb: '#DCD8FF', ambI: 0.42, exp: 1.0, bloom: 0.24, level: 1.25, rim: 0.55,
        waterCol: '#3E5B82', waterDeep: '#1E2C4C', cloudCol: '#FFE0C2',
      };
    case 'twilight':
    default:
      return {
        skyTop: '#10183A', skyHor: '#E06E46', fog: '#48345E', fogNear: 32, fogFar: 320,
        sun: '#FF8D52', sunI: 1.6, sunElev: 0.14, sunAz: 2.9,
        hemiTop: '#5664E0', hemiBot: '#2E1848', hemi: 0.72,
        amb: '#C0B4F0', ambI: 0.22, exp: 1.04, bloom: 0.44, level: 1.18, rim: 1.8,
        waterCol: '#1C284C', waterDeep: '#0C1228', cloudCol: '#C87872',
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

// Deterministic physics helpers (no Math.random anywhere!)
export const twistLockDeg = (t: number): number => {
  // Shot 21 slow-mo hero proof: 0 deg (open aligned) -> 90 deg (locked tight behind ceiling stop)
  const u = clamp((t - (T.s21 + 0.55)) / 1.45);
  return 90 * easeOut(u);
};
export const boxHoistY = (t: number): number => {
  const n = shotNo(t);
  if (n === 19) return lerp(4.2, 11.4, ease(shotU(t)));
  if (n === 23) return lerp(11.8, 5.2, easeOut(clamp(shotU(t) * 1.15)));
  return 9.6 + Math.sin(t * 1.1) * 0.12;
};
export const crateDropY = (t: number): number => {
  if (t < T.smashed - 0.35) return 2.4;
  return lerp(2.4, 0.0, easeOut(clamp((t - (T.smashed - 0.35)) / 0.35)));
};
export const clockDay = (t: number): number => {
  const u = shotNo(t) === 7 ? shotU(t) : (t > T.s7 ? 1 : 0);
  return Math.min(7, 1 + Math.floor(u * 6.99));
};
export const shipSway = (t: number) => Math.sin(t * 0.95) * 0.025;
export const joltAt = (t: number): V3 => {
  const hits: [number, number][] = [
    [T.smashed, 0.18],
    [T.blocked + 0.18, 0.12],
    [T.snapped + 0.35, 0.09],
    [T.solid + 0.12, 0.16],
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

// Every shot moves continuously — zero static holds! All cameras stay safely above ground & outside hulls.
export function camAt(t: number): Cam {
  const n = shotNo(t);
  const u = ease(shotU(t));
  const raw = shotU(t);
  let c: Cam;
  switch (n) {
    // ── Set 2: Port Newark 1956 (S1–S3) ──
    case 1: c = mkCam(lerp3([-11, 2.2, 24], [-5.2, 3.0, 12.5], raw), lerp3([2.5, 4.8, -6], [1.8, 5.2, -5.5], raw), 66, 9); break;
    case 2: c = mkCam(lerp3([-2.5, 2.3, 12.5], [-6.8, 2.0, 8.8], u), lerp3([-4.8, 1.5, 1.5], [-3.8, 1.55, 2.0], u), 60, 12); break;
    case 3: c = mkCam(lerp3([-1.2, 1.85, 6.2], [-2.0, 1.72, 4.9], raw), lerp3([-4.2, 1.58, 1.6], [-4.3, 1.6, 1.6], raw), 54, 15); break;

    // ── Set 1: 1937 Hoboken Breakbulk Pier (S4–S15) ──
    case 4: c = mkCam(lerp3([12, 2.8, 16], [4.5, 2.2, 11.2], raw), lerp3([-1, 2.2, -2], [-2, 2.6, -2.5], raw), 66, 10); break;
    case 5: c = mkCam(lerp3([6.5, 1.15, 7.6], [1.4, 1.25, 4.9], raw), lerp3([-1.5, 1.2, 0.2], [-0.5, 1.35, -0.5], raw), 64, 11); break;
    case 6: c = mkCam(lerp3([3.2, 1.5, 6.8], [2.4, 6.2, 5.6], u), lerp3([-1.2, 3.8, -3.5], [-1.0, 5.6, -4.5], u), 62, 10); break;
    case 7: c = mkCam(lerp3([7.8, 2.2, 8.5], [4.4, 2.1, 6.4], u), lerp3([2.4, 1.9, 1.2], [2.2, 2.0, 1.2], u), 60, 10); break;
    case 8: c = mkCam(lerp3([1.8, 0.85, 4.8], [1.1, 0.72, 3.6], raw), lerp3([-1.2, 0.55, 1.8], [-1.1, 0.48, 1.8], raw), 52, 14); break;
    case 9: c = mkCam(lerp3([4.6, 2.3, 4.4], [4.35, 1.85, 3.55], u), lerp3([4.2, 1.12, 2.0], [4.2, 1.08, 2.0], u), 50, 16); break;
    case 10: c = mkCam(lerp3([-7.8, 1.95, 7.6], [-6.6, 1.85, 6.2], raw), lerp3([-4.8, 1.65, 2.2], [-4.8, 1.65, 2.2], raw), 54, 14); break;
    case 11: c = mkCam(lerp3([-6.0, 1.9, 6.4], [-5.2, 2.1, 5.8], u), lerp3([-2.0, 3.6, -3.5], [-1.5, 4.5, -4.0], u), 52, 12, 0, lerp(3.4, 12.5, u)); break;
    case 12: c = mkCam(lerp3([-3.2, 1.78, 5.4], [-3.8, 1.68, 4.4], raw), lerp3([-4.8, 1.62, 2.2], [-4.8, 1.56, 2.2], raw), 50, 15); break;
    case 13: c = mkCam(lerp3([-6.2, 2.4, 9.8], [-11.5, 5.4, 15.8], u), lerp3([-1.5, 3.8, -3.5], [-1.5, 4.2, -3.5], u), 64, 10); break;
    case 14: c = mkCam(lerp3([8.4, 1.8, 7.2], [7.2, 1.65, 5.4], raw), lerp3([6.2, 1.4, 1.4], [6.2, 1.35, 1.4], raw), 56, 13, 0.08); break;
    case 15: c = mkCam(lerp3([-1.4, 1.8, 6.0], [-1.9, 1.65, 4.8], u), lerp3([-3.8, 1.58, 1.8], [-3.9, 1.6, 1.8], u), 56, 12); break;

    // ── Set 2b: Bethlehem Drydock 1955–56 (S16–S17) ──
    case 16: c = mkCam(lerp3([-10.5, 2.1, 13.5], [-4.2, 2.6, 8.8], raw), lerp3([0.5, 4.2, -4], [0.2, 4.4, -4], raw), 64, 10); break;
    case 17: c = mkCam(lerp3([-12, 8.2, 12.5], [7.5, 7.2, 7.5], raw), lerp3([0, 4.2, -4.5], [2, 4.0, -4.5], raw), 62, 9); break;

    // ── Set 2: Port Newark Launch Storm (S18–S20, S22–S23) ──
    case 18: c = mkCam(lerp3([-9.5, 1.5, 16.5], [-6.8, 4.8, 14.5], u), lerp3([1.5, 4.2, -5.0], [1.5, 6.2, -5.5], u), 66, 8); break;
    case 19: c = mkCam(lerp3([-5.8, 1.8, 11.4], [-3.2, 3.0, 9.2], raw), lerp3([1.2, 6.8, -1.5], [1.2, 9.4, -2.5], raw), 66, 10); break;
    case 20: c = mkCam(lerp3([-2.0, 1.8, 6.0], [-2.5, 1.7, 4.8], raw), lerp3([-4.2, 1.58, 1.6], [-4.2, 1.6, 1.6], raw), 54, 14); break;

    // ── Set 3: Atlantic Storm & Hero ISO 1161 Twist-Lock Cutaway (S21) ──
    case 21: c = mkCam(lerp3([1.9, 1.45, 4.6], [0.4, 1.28, 3.15], u), lerp3([0, 0.95, 0], [0, 1.0, 0], u), 50, 16, -0.04, 3.2, 0.05); break;

    // ── Set 2: Clean Proof & Drop (S22–S23) ──
    case 22: {
      const sub = raw * 3;
      if (sub < 1) c = mkCam(lerp3([-8, 3.8, 13], [-5, 3.4, 10.5], sub), [0, 4.6, -4], 62, 11);
      else if (sub < 2) c = mkCam(lerp3([8, 4.2, 10], [5, 3.6, 8], sub - 1), [0, 4.8, -4], 62, 11);
      else c = mkCam(lerp3([-2, 2.2, 12], [-1, 2.5, 9], sub - 2), [0.5, 4.5, -4], 62, 11);
      break;
    }
    case 23: c = mkCam(lerp3([-4.5, 8.6, 12.2], [-2.8, 5.4, 10.0], u), lerp3([1.0, boxHoistY(t), -3.5], [1.0, 5.4, -3.5], u), 62, 10); break;

    // ── Set 4: Houston Dawn (S24–S26) ──
    case 24: c = mkCam(lerp3([-18, 9.0, 26], [-8.5, 5.2, 18], raw), lerp3([2, 4.2, -5], [1.5, 4.2, -5], raw), 66, 8); break;
    case 25: c = mkCam(lerp3([-14, 2.4, 16], [10.5, 2.2, 11.5], raw), lerp3([-2, 1.8, 2.5], [6, 1.8, 2.5], raw), 64, 9); break;
    case 26: c = mkCam(lerp3([0.3, 2.35, 5.6], [0.1, 1.9, 4.1], u), lerp3([0, 1.25, 0.8], [0, 1.2, 0.8], u), 52, 16); break;

    // ── Set 4: Modern Twilight Megaport Aerial & Mwon Closer (S27–S28) ──
    case 27: c = mkCam(lerp3([-8, 8.5, 22], [-26, 26, 42], u), lerp3([4, 4.5, -18], [6, 3.0, -28], u), 68, 8); break;
    case 28:
    default: c = mkCam(lerp3([-0.8, 2.2, 8.2], [-0.4, 1.85, 5.4], u), lerp3([0.0, 1.65, 1.4], [0.0, 1.72, 1.4], u), 56, 12); break;
  }
  const j = joltAt(t);
  return { ...c, p: [c.p[0] + j[0], c.p[1] + j[1], c.p[2]], l: [c.l[0] + j[0] * 0.5, c.l[1] + j[1] * 0.5, c.l[2]] };
}
