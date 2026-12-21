// World dispatcher with REAL animated GLSL wave ocean, atmospheric haze & realistic practical fxLights.
// Sky & photorealistic IBL lighting come directly from Poly Haven 360° HDRIs in Scene.tsx!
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
      { pos: [-2.8, 5.2, 3.8], col: '#FFE0B0', i: 18 },
      { pos: [5.4, 5.2, 3.6], col: '#FFE0B0', i: 18 },
      ...(n === 9 ? [{ pos: [4.5, 1.55, 1.9] as V3, col: '#FFE4B8', i: 2.5 }] : []),
    ];
  }
  if (n === 16 || n === 17) {
    const fl = 0.85 + Math.sin(t * 28) * 0.2;
    return [
      { pos: [1.6, 2.1, 2.4], col: '#B8DCFF', i: 32 * fl },
      { pos: [1.6, 2.1, 2.6], col: '#FFAE4C', i: 18 * fl },
    ];
  }
  if (n >= 18 && n <= 20) {
    return [
      { pos: [-4.4, 6.6, 4.2], col: '#DCEEFF', i: 26 },
      { pos: [7.6, 6.6, 3.8], col: '#FFD49A', i: 22 },
    ];
  }
  if (n === 21) {
    return [
      { pos: [0.3, 1.35, 0.8], col: '#FFE0B2', i: 7 },
      { pos: [-1.8, 2.6, 2.4], col: '#CCE4FF', i: 18 },
    ];
  }
  if (n >= 27) {
    return [
      { pos: [-1.4, 4.9, -0.4], col: '#FFD8A0', i: 20 },
      { pos: [0, 22, -24], col: '#FF8648', i: 110 },
    ];
  }
  return [{ pos: [-4.4, 6.6, 4.2], col: '#FFE0B0', i: 18 }];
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
            <boxGeometry args={[0.022, 0.9, 0.022]} />
            <meshBasicMaterial color="#DCEEFF" transparent opacity={0.38} />
          </mesh>
        );
      })}
    </group>
  );
};

const DistantSkyline: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  const blds = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({ x: -75 + i * 9, h: 10 + ((i * 17) % 24), w: 5 + (i % 3) * 2 })),
    []
  );
  return (
    <group position={[0, 0, -90]}>
      {blds.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 1, -(i % 3) * 8]}>
          <boxGeometry args={[b.w, b.h, 5]} />
          <meshStandardMaterial color={pal.fog} roughness={0.9} metalness={0.12} />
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
