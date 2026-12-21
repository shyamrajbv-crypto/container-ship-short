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
      { pos: [-7.6, 5.2, 1.4], col: '#FFD8A0', i: 8.5 },
      { pos: [9.4, 5.2, 2.2], col: '#FFD8A0', i: 8.5 },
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
      { pos: [-8.6, 6.2, 2.0], col: '#C8DEFF', i: 11 },
      { pos: [7.8, 6.2, 2.8], col: '#FFD296', i: 10 },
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
      { pos: [-2.9, 4.8, -0.4], col: '#FFD49A', i: 9.5 },
      { pos: [0, 22, -24], col: '#8FAED4', i: 28 },
    ];
  }
  return [{ pos: [-8.6, 6.2, 2.0], col: '#FFD8A0', i: 8.5 }];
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
  const isDark = (n >= 16 && n <= 21) || n >= 27;
  const col = isDark ? '#111928' : pal.fog;
  const blds = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({ x: -95 + i * 9, h: 9 + ((i * 17) % 24), w: 5.5 + (i % 3) * 2.2 })),
    []
  );
  return (
    <group position={[0, 0, -98]}>
      {/* Solid grounded shoreline landmass so buildings NEVER float over water! */}
      <mesh position={[0, -0.4, -2]} receiveShadow>
        <boxGeometry args={[280, 2.2, 24]} />
        <meshStandardMaterial color={isDark ? '#0C121E' : '#3C4656'} roughness={0.95} />
      </mesh>
      {blds.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 0.5, -(i % 3) * 6]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, 5]} />
            <meshStandardMaterial color={col} roughness={0.92} metalness={0.08} />
          </mesh>
          {/* Subtle warm distant harbor/city window pinpricks */}
          {isDark && i % 2 === 0 && (
            <mesh position={[0, b.h * 0.12, 2.55]}>
              <planeGeometry args={[b.w * 0.45, 0.45]} />
              <meshStandardMaterial color="#FFE2B0" emissive="#FFBA62" emissiveIntensity={1.2} />
            </mesh>
          )}
        </group>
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
