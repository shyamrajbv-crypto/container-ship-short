// World dispatcher with REAL animated GLSL wave ocean & subtle, realistic practical lights (NO overbright glare!).
import React, { useMemo } from 'react';
import { V3, palette, setOf, shotNo, sunDir } from './cues';
import { Actor } from './cast';
import { HobokenPierSet, IdealXPierSet, TwistLockCutawaySet, HoustonMegaportSet } from './sets_harbor';
import { RealOcean } from './realOcean';

export type FxLight = { pos: V3; col: string; i: number };

export function fxLights(t: number): FxLight[] {
  const n = shotNo(t);
  if (n >= 4 && n <= 15) {
    return [
      { pos: [-2.8, 5.2, 3.8], col: '#FFD8A0', i: 8.5 },
      { pos: [5.4, 5.2, 3.6], col: '#FFD8A0', i: 8.5 },
      ...(n === 9 ? [{ pos: [4.5, 1.55, 1.9] as V3, col: '#FFE0B0', i: 1.4 }] : []),
    ];
  }
  if (n === 16 || n === 17) {
    const fl = 0.88 + Math.sin(t * 28) * 0.12;
    return [
      { pos: [1.6, 2.1, 2.4], col: '#B4D6FF', i: 13 * fl },
      { pos: [1.6, 2.1, 2.6], col: '#FFB462', i: 8 * fl },
    ];
  }
  if (n >= 18 && n <= 20) {
    return [
      { pos: [-6.4, 4.2, 4.2], col: '#C8DEFF', i: 11 },
      { pos: [7.0, 4.2, 3.8], col: '#FFD296', i: 10 },
    ];
  }
  if (n === 21) {
    return [
      { pos: [0.3, 1.9, 1.0], col: '#FFE2BA', i: 4.5 },
      { pos: [-1.8, 2.6, 2.4], col: '#A8CAEE', i: 8.5 },
    ];
  }
  if (n >= 27) {
    return [
      { pos: [-1.4, 4.9, -0.4], col: '#FFD49A', i: 9.5 },
      { pos: [0, 22, -24], col: '#FF9458', i: 32 },
    ];
  }
  return [{ pos: [-4.4, 6.2, 4.2], col: '#FFD8A0', i: 8.5 }];
}

const RainStreaks: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (!(n >= 18 && n <= 21)) return null;
  return (
    <group>
      {Array.from({ length: 48 }, (_, i) => {
        const px = ((i * 7.3 + 12) % 24) - 12;
        const pz = ((i * 4.9 + 5) % 16) - 6;
        const py = 12 - ((t * 19 + i * 1.7) % 13);
        return (
          <mesh key={i} position={[px, py, pz]} rotation={[0, 0, 0.14]} userData={{ auditSkip: true }}>
            <boxGeometry args={[0.018, 0.85, 0.018]} />
            <meshBasicMaterial color="#C8DEFF" transparent opacity={0.28} />
          </mesh>
        );
      })}
    </group>
  );
};

const DistantSkyline: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  const n = shotNo(t);
  const col = n >= 16 && n <= 21 ? '#141E30' : n >= 27 ? '#182032' : pal.fog;
  const blds = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({ x: -75 + i * 9, h: 10 + ((i * 17) % 24), w: 5 + (i % 3) * 2 })),
    []
  );
  return (
    <group position={[0, 0, -90]}>
      {blds.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 1, -(i % 3) * 8]}>
          <boxGeometry args={[b.w, b.h, 5]} />
          <meshStandardMaterial color={col} roughness={0.92} metalness={0.08} />
        </mesh>
      ))}
    </group>
  );
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const set = setOf(shotNo(t));
  const pal = palette(t);
  const sd = sunDir(t);
  return (
    <>
      <RealOcean
        t={t}
        skyTop={pal.skyTop}
        skyHor={pal.skyHor}
        sunCol={pal.sun}
        sunDir={sd}
        deepCol={pal.waterDeep}
        shallowCol={pal.waterCol}
      />
      <DistantSkyline t={t} />
      <RainStreaks t={t} />
      {set === 'hoboken' && <HobokenPierSet t={t} />}
      {set === 'newark' && <IdealXPierSet t={t} />}
      {set === 'drydock' && <IdealXPierSet t={t} drydock />}
      {set === 'storm' && <TwistLockCutawaySet t={t} />}
      {(set === 'houston' || set === 'megaport') && <HoustonMegaportSet t={t} />}
    </>
  );
};
