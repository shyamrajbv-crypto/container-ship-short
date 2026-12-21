// Cast cards for "The Metal Box Everyone Laughed At" (@mwone_ithenth)
// One locked body plan across every character; head shape & layered costume carry identity.
import { CharSpec } from './draw';

const BASE = {
  eyes: 'half',
  mouth: 'line',
  brow: 0,
  armL: 0.28,
  armR: 0.28,
  legL: 0.04,
  legR: -0.04,
  bendL: 18,
  bendR: 18,
} as const;

// Host from brand.json: Mwon — wide bean head, red knit beanie & scarf (#D93A2B), dark slate overshirt (#2F3E4E)
export const MWON: CharSpec = {
  ...BASE,
  coat: '#2F3E4E',
  trousers: '#1F2630',
  accent: '#D93A2B',
  outfit: 'dockhost',
  hat: 'beanie',
  hatCol: '#D93A2B',
  headShape: 'bean',
  headTilt: 0.052, // ~3 deg
  bodyShape: 'barrel',
  boots: true,
};

// Lead: Malcom McLean — rounded square head, grey-blue fedora, tan gabardine coat, burgundy tie
export const MCLEAN: CharSpec = {
  ...BASE,
  coat: '#8A6F52',
  trousers: '#3A322A',
  accent: '#4C6B8A',
  outfit: 'trucker',
  hat: 'fedora',
  hatCol: '#4C6B8A',
  headShape: 'squircle',
  headTilt: -0.035,
  bodyShape: 'barrel',
  boots: true,
};

// Antagonist: Harbor Boss "Big Lou" — egg head, mustard peaked cap, navy peacoat, thick dark mustache
export const BIG_LOU: CharSpec = {
  ...BASE,
  coat: '#1E2B3D',
  trousers: '#171E2A',
  accent: '#D99B26',
  outfit: 'dockboss',
  hat: 'bossCap',
  hatCol: '#D99B26',
  headShape: 'egg',
  headTilt: 0.07,
  bodyShape: 'stout',
  mustache: true,
  beard: '#2A1D16',
  beardStyle: 'stache',
  boots: true,
};

// Recolored Dockworker Crew extras
export const WORKER_A: CharSpec = {
  ...BASE,
  coat: '#566852',
  trousers: '#2D3438',
  accent: '#C9BA98',
  outfit: 'stevedore',
  hat: 'flatcap',
  hatCol: '#40463E',
  headShape: 'bean',
  headTilt: -0.04,
  bodyShape: 'barrel',
  boots: true,
};

export const WORKER_B: CharSpec = {
  ...BASE,
  coat: '#8C4B38',
  trousers: '#2B2B34',
  accent: '#C9BA98',
  outfit: 'stevedore',
  hat: 'flatcap',
  hatCol: '#5B392E',
  headShape: 'egg',
  headTilt: 0.05,
  bodyShape: 'barrel',
  mustache: true,
  beard: '#3A281E',
  beardStyle: 'stache',
  boots: true,
};

export const WORKER_C: CharSpec = {
  ...BASE,
  coat: '#3B556E',
  trousers: '#222832',
  accent: '#C9BA98',
  outfit: 'stevedore',
  hat: 'flatcap',
  hatCol: '#2F3E4E',
  headShape: 'squircle',
  headTilt: -0.03,
  bodyShape: 'bean',
  boots: true,
};

export const BOSS_SUIT: CharSpec = {
  ...BASE,
  coat: '#262A34',
  trousers: '#1A1E26',
  accent: '#7A242D',
  outfit: 'trucker',
  hat: 'fedora',
  hatCol: '#262A34',
  headShape: 'egg',
  headTilt: 0.03,
  bodyShape: 'stout',
  mustache: true,
  beard: '#585858',
  beardStyle: 'stache',
  boots: true,
};
