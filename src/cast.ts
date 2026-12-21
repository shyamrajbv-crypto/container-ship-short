// Acting choreography for all 28 shots — strictly following ACTING.md & LOOK_MOTION.md:
// - Dead still between accents (breathing <= 1 px only)
// - Face changes on ONE frame on anchor words, held 8-30+ frames, alternating head tilts
// - Slow wind-up, fast move, hold via act()
// - Shot number in every id so lookmotion.ts never blends poses across hard cuts
// - Mouth moves ONLY on Big Lou's quoted spoken lines
import { CharSpec } from './draw';
import { MWON, MCLEAN, BIG_LOU, WORKER_A, WORKER_B, WORKER_C, BOSS_SUIT } from './chars';
import { T, V3, shotNo, shotU, clamp, lerp } from './cues';

export type Actor = {
  id: string;
  spec: CharSpec;
  pos: V3;
  facing: 1 | -1;
  roll?: number;
  s?: number;
  noShadow?: boolean;
  lie?: boolean;
  air?: boolean;
  ground?: boolean;
  pivot?: number;
  deck?: 'boat' | 'gallery';
};

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.16, headDY: -2, look: 0.45 },
  proud: { eyes: 'half', mouth: 'grin', brow: -0.22, headRot: 0.2, headDY: -4, look: 0.2, lean: -0.04 },
  deadpan: { eyes: 'half', mouth: 'line', brow: 0.08, headRot: 0.12, headDY: 2, look: 0 },
  intent: { eyes: 'half', mouth: 'line', brow: 0.48, headRot: -0.1, headDY: 3, look: 0.4 },
  puzzled: { eyes: 'dot', mouth: 'squiggle', brow: -0.45, headRot: 0.18, headDY: 4, look: 0 },
  belly: { eyes: 'shut', mouth: 'open', brow: -0.3, headRot: -0.22, headDY: -5, blush: true },
  mocking: { eyes: 'half', mouth: 'grin', brow: 0.42, headRot: -0.14, headDY: -2, look: 0.5 },
  shock: { eyes: 'ring', mouth: 'open', brow: -0.7, headRot: -0.28, headDY: -6, sweat: true, lean: -0.06 },
  bored: { eyes: 'line', mouth: 'line', brow: -0.1, headRot: 0.16, headDY: 3, look: 0 },
  sly: { eyes: 'half', mouth: 'smirk', brow: -0.28, headRot: 0.18, headDY: -3, look: 0.35 },
  scowl: { eyes: 'half', mouth: 'squiggle', brow: 0.62, headRot: 0.14, headDY: 5, look: 0.3 },
  alarm: { eyes: 'ring', mouth: 'o', brow: -0.42, headRot: -0.12, headDY: -4, look: -0.5 },
  idea: { eyes: 'dot', mouth: 'grin', brow: -0.38, headRot: -0.16, headDY: -4, look: 0.35 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const life = (t: number, ph: number, k = 1): F => ({ __life: true, headDY: k * 0.9 * Math.sin(t * 2.0 + ph) } as F);
const talk = (t: number, on: boolean): F => {
  if (!on) return {};
  const seq: CharSpec['mouth'][] = ['open', 'o', 'line', 'grin', 'open'];
  return { mouth: seq[Math.floor(t * 11) % seq.length] };
};
const mix = (base: CharSpec, ...fs: F[]): CharSpec => {
  const out = { ...base } as Record<string, unknown>;
  const adds: F[] = [];
  for (const f of fs) {
    if ((f as Record<string, unknown>).__life) { adds.push(f); continue; }
    for (const [k, v] of Object.entries(f)) out[k] = v;
  }
  for (const f of adds) for (const [k, v] of Object.entries(f)) if (k !== '__life') out[k] = ((out[k] as number | undefined) ?? 0) + (v as number);
  return out as CharSpec;
};
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const act = (t: number, at: number, wind = 0.28, hit = 0.14) =>
  t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (s: string) => s + '_' + n;
  const u = shotU(t);

  switch (n) {
    case 1: // Hook wide: McLean proud foreground right facing ship
      out.push({
        id: id('mclean'), pos: [-0.8, 0, 5.2], facing: 1,
        spec: mix(MCLEAN, face('proud', { look: 0.45 }), { armR: 0.45, bendR: 30, propL: 'book' }, life(t, 0.2)),
      });
      break;

    case 2: // Sailors laughing on pier; Mwon watching deadpan
      out.push({
        id: id('lou'), pos: [-4.2, 0, 2.0], facing: 1,
        spec: mix(BIG_LOU, face(t >= T.laughed ? 'belly' : 'mocking'), { armL: 0.9, armR: 1.4, bendR: 40 }, life(t, 1.1)),
      });
      out.push({
        id: id('wa'), pos: [-5.5, 0, 1.6], facing: 1,
        spec: mix(WORKER_A, face('belly'), { armR: 1.35, bendR: 30 }, life(t, 0.6)),
      });
      out.push({
        id: id('mwon'), pos: [-2.7, 0, 2.6], facing: -1,
        spec: mix(MWON, face('deadpan', { look: -0.6 }), { armL: 0.25, armR: 0.25 }, life(t, 2.0)),
      });
      break;

    case 3: // OTS behind McLean onto Big Lou shouting "Nice tin cans, pal!"
      out.push({
        id: id('mclean'), pos: [-1.8, 0, 4.3], facing: -1,
        spec: mix(MCLEAN, face('deadpan', { look: -0.4 }), { back: true }, life(t, 0.2)),
      });
      out.push({
        id: id('lou'), pos: [-4.2, 0, 1.6], facing: 1,
        spec: mix(BIG_LOU, face('mocking'), talk(t, true), { armR: lerp(1.0, 1.65, act(t, T.tinCans, 0.25, 0.14)), bendR: 25 }, life(t, 1.1)),
      });
      break;

    case 4: // 1937 Hoboken wide chaos
      out.push({
        id: id('mwon'), pos: [2.8, 0, 4.5], facing: -1,
        spec: mix(MWON, face('puzzled', { look: -0.5 }), { armL: 0.35, propR: 'cup' }, life(t, 0.8)),
      });
      out.push({
        id: id('wa'), pos: [-1.2, 0, 2.2], facing: 1,
        spec: mix(WORKER_A, face('scowl'), { lean: 0.35, armR: 1.2, propR: 'sack' }, life(t, 0.3)),
      });
      out.push({
        id: id('wb'), pos: [0.8, 0, 1.2], facing: -1,
        spec: mix(WORKER_B, face('intent'), { lean: 0.28, armL: 0.9, propL: 'rope' }, life(t, 1.4)),
      });
      break;

    case 5: // Worker hauling burlap bale past barrels/crates
      out.push({
        id: id('wa'), pos: [-0.8 + u * 0.9, 0, 1.8], facing: 1,
        spec: mix(WORKER_A, face('scowl'), { lean: 0.42, legL: Math.sin(t * 6) * 0.24, legR: -Math.sin(t * 6) * 0.24, armR: 1.4, propR: 'sack' }, life(t, 0.5)),
      });
      out.push({
        id: id('wc'), pos: [1.4, 0, 0.6], facing: -1,
        spec: mix(WORKER_C, face('bored'), { armL: 0.4, armR: 0.4 }, life(t, 1.8)),
      });
      break;

    case 6: // Crew watching swinging net above open hatch
      out.push({
        id: id('wb'), pos: [-2.2, 0, 1.4], facing: 1,
        spec: mix(WORKER_B, face('intent', { look: 0.5, headRot: -0.2 }), { armR: 2.1, propR: 'rope' }, life(t, 0.7)),
      });
      break;

    case 7: // Mwon checking watch by DAY 1 -> DAY 7 board
      out.push({
        id: id('mwon'), pos: [1.9, 0, 1.8], facing: 1,
        spec: mix(MWON, face('bored', { look: 0.4 }), { armR: 1.55, bendR: 85, propR: 'watch' }, life(t, 0.4)),
      });
      break;

    case 8: // Sneaky worker clearly visible beside smashed crate holding bottle
      out.push({
        id: id('wc'), pos: [-2.2, 0, 2.5], facing: 1,
        spec: mix(WORKER_C, face('smug', { look: 0.6 }), { armR: 1.15, propR: 'bottle' }, life(t, 1.2)),
      });
      break;

    case 9: // McLean slamming coin beside $5.86 ledger (hand edge visible)
      out.push({
        id: id('mclean'), pos: [4.2, 0, 0.4], facing: 1,
        spec: mix(MCLEAN, face('scowl'), { armR: 1.25, propR: 'coin' }, life(t, 0.2)),
      });
      break;

    case 10: // McLean stewing in truck cab
    case 11: // Rack focus past McLean to distant cotton bale
    case 12: { // Sketching box on ledger
      const hit = n === 12 ? act(t, T.s12 + 0.6, 0.25, 0.14) : 0;
      out.push({
        id: id('mclean'), pos: [-4.8, 0, 2.2], facing: 1,
        spec: mix(
          MCLEAN,
          n === 12 ? face('idea') : face('intent', { look: 0.55 }),
          n === 12 ? { armR: lerp(0.8, 1.5, hit), propR: 'pencil', propL: 'paper', paperHead: 'BOX IDEA' } : { armR: 1.9, bendR: 95 },
          life(t, 0.2)
        ),
      });
      break;
    }

    case 13: // Ghost box lifting over ship; Mwon nods impressed
      out.push({
        id: id('mwon'), pos: [-5.8, 0, 3.6], facing: 1,
        spec: mix(MWON, face('sly', { look: 0.5 }), { armR: 1.6, bendR: 60 }, life(t, 0.9)),
      });
      break;

    case 14: // Shipping bosses table + DENIED stamp
      out.push({
        id: id('boss1'), pos: [5.0, 0, 1.2], facing: 1,
        spec: mix(BOSS_SUIT, face('scowl'), { armR: lerp(0.8, 1.3, act(t, T.blocked, 0.24, 0.12)), propR: 'gavel' }, life(t, 0.4)),
      });
      out.push({
        id: id('boss2'), pos: [6.4, 0, 0.9], facing: -1,
        spec: mix(BIG_LOU, face('smug'), { armL: 0.35, armR: 0.35 }, life(t, 1.2)),
      });
      out.push({
        id: id('boss3'), pos: [7.6, 0, 1.3], facing: -1,
        spec: mix(BOSS_SUIT, face('bored'), { armL: 0.3, armR: 0.3 }, life(t, 2.0)),
      });
      break;

    case 15: // Big Lou holding "THE BOX IDIOT" newspaper
      out.push({
        id: id('lou'), pos: [-3.8, 0, 1.8], facing: 1,
        spec: mix(BIG_LOU, face(t >= T.idiot ? 'belly' : 'mocking'), { armR: 1.4, bendR: 60, propR: 'newspaper', paperHead: 'BOX IDIOT' }, life(t, 1.0)),
      });
      break;

    case 16: // Drydock shipyard — McLean firm in foreground with sparks behind
      out.push({
        id: id('mclean'), pos: [-3.2, 0, 5.2], facing: 1,
        spec: mix(MCLEAN, face('proud', { look: 0.3 }), { armL: 0.3, propR: 'book' }, life(t, 0.2)),
      });
      out.push({
        id: id('wb'), pos: [0.8, 0, 2.8], facing: -1,
        spec: mix(WORKER_B, face('intent'), { lean: 0.36, armR: 1.5, propR: 'torch' }, life(t, 1.5)),
      });
      break;

    case 17: // Welder standing solidly ON the raised spar deck ahead of bridge house (y=4.17)
      out.push({
        id: id('wc'), pos: [-0.2, 4.17, -6.2], facing: 1,
        spec: mix(WORKER_C, face('intent'), { lean: 0.36, armR: 1.45, propR: 'torch' }, life(t, 1.1)),
      });
      break;

    case 18: // Mwon pulls scarf tight under rolling Port Newark rain clouds
      out.push({
        id: id('mwon'), pos: [-3.6, 0, 5.2], facing: 1,
        spec: mix(MWON, face('intent', { look: 0.4, headRot: -0.18 }), { armR: 1.85, bendR: 92 }, life(t, 0.5)),
      });
      break;

    case 19: // McLean clearly framed in foreground watching box #58 swing up
      out.push({
        id: id('mclean'), pos: [-2.8, 0, 5.8], facing: 1,
        spec: mix(MCLEAN, face('proud', { headRot: -0.22, look: 0.5 }), { armL: 0.25, armR: 0.25 }, life(t, 0.2)),
      });
      break;

    case 20: // Big Lou taunting under storm pier lamp
      out.push({
        id: id('lou'), pos: [-4.2, 0, 1.6], facing: 1,
        spec: mix(BIG_LOU, face('mocking'), talk(t, true), { armL: 0.9, armR: 0.9, bendL: 80, bendR: 80 }, life(t, 1.0)),
      });
      break;

    case 21: // Hero macro cutaway of ISO twist-lock — no people blocking mechanism!
      break;

    case 22: // Fast crisp deck shots — clean empty proof
      break;

    case 23: // Quiet dockworker spotting box #58 landing
      out.push({
        id: id('wa'), pos: [-2.8, 0, 4.6], facing: 1,
        spec: mix(WORKER_A, face('puzzled', { look: 0.4 }), { armR: 1.5, bendR: 60 }, life(t, 0.7)),
      });
      break;

    case 24: // Houston dawn wide — ship arrives
    case 25: // 58 trucks sweep
      break;

    case 26: // Big Lou completely shocked standing clearly behind $0.16 plate
      out.push({
        id: id('lou'), pos: [0.0, 0, -0.8], facing: 1,
        spec: mix(BIG_LOU, face(t >= T.sixteen ? 'shock' : 'alarm'), { armL: 2.3, armR: 2.3, bendL: 20, bendR: 20 }, life(t, 0.9)),
      });
      break;

    case 27: // Epic modern megaport aerial reveal
      break;

    case 28: // Closer: Mwon grounded solidly on the concrete quay right beside the bolted bollard!
    default: {
      const tip = act(t, T.s28 + 1.4, 0.35, 0.2);
      out.push({
        id: id('mwon'), pos: [-0.85, 0.0, 1.4], facing: 1,
        spec: mix(MWON, face('sly', { look: 0 }), { armR: lerp(0.3, 2.55, tip), bendR: lerp(18, 95, tip) }, life(t, 0.3)),
      });
      break;
    }
  }
  return out;
}
