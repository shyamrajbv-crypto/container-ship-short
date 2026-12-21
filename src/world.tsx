// Active World dispatcher: sky gradient dome, clouds, animated ocean, rain particles, and up to 3 fxLights.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, palette, setOf, shotNo, sunDir } from './cues';
import { Actor } from './cast';
import { HobokenPierSet, IdealXPierSet, TwistLockCutawaySet, HoustonMegaportSet } from './sets_harbor';

export type FxLight = { pos: V3; col: string; i: number };

export function fxLights(t: number): FxLight[] {
  const n = shotNo(t);
  if (n >= 4 && n <= 15) {
    return [
      { pos: [-2.8, 5.2, 3.8], col: '#FFCA82', i: 28 },
      { pos: [5.4, 5.2, 3.6], col: '#FFCA82', i: 26 },
      ...(n === 9 ? [{ pos: [4.5, 1.55, 1.9] as V3, col: '#FFE2B0', i: 2.2 }] : []),
    ];
  }
  if (n === 16 || n === 17) {
    const fl = 0.8 + Math.sin(t * 28) * 0.25;
    return [
      { pos: [1.6, 2.1, 2.4], col: '#9FD4FF', i: 38 * fl },
      { pos: [1.6, 2.1, 2.6], col: '#FFAE4C', i: 22 * fl },
    ];
  }
  if (n >= 18 && n <= 20) {
    return [
      { pos: [-4.4, 6.6, 4.2], col: '#C8E4FF', i: 36 },
      { pos: [7.6, 6.6, 3.8], col: '#FFBC6E', i: 26 },
    ];
  }
  if (n === 21) {
    return [
      { pos: [0.3, 1.35, 0.8], col: '#FFD59A', i: 7 },
      { pos: [-1.8, 2.6, 2.4], col: '#96CFFF', i: 22 },
    ];
  }
  if (n >= 27) {
    return [
      { pos: [-1.4, 4.9, -0.4], col: '#FFC87A', i: 30 },
      { pos: [0, 22, -24], col: '#FF7038', i: 140 },
    ];
  }
  return [
    { pos: [-4.4, 6.6, 4.2], col: '#FFC684', i: 26 },
  ];
}

const SkyDome: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  const sd = sunDir(t);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(pal.skyTop) },
          uHor: { value: new THREE.Color(pal.skyHor) },
          uSun: { value: new THREE.Color(pal.sun) },
          uDir: { value: new THREE.Vector3(...sd).normalize() },
        },
        vertexShader: `
          varying vec3 vPos;
          void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: `
          uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uDir;
          varying vec3 vPos;
          void main() {
            vec3 d = normalize(vPos);
            float h = clamp(d.y * 1.65 + 0.08, 0.0, 1.0);
            vec3 col = mix(uHor, uTop, pow(h, 0.65));
            float sunGlow = pow(max(dot(d, uDir), 0.0), 28.0);
            float sunDisc = smoothstep(0.996, 0.9985, dot(d, uDir));
            col += uSun * (sunGlow * 0.65 + sunDisc * 2.4);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );
  mat.uniforms.uTop.value.set(pal.skyTop);
  mat.uniforms.uHor.value.set(pal.skyHor);
  mat.uniforms.uSun.value.set(pal.sun);
  mat.uniforms.uDir.value.set(...sd).normalize();
  return (
    <mesh>
      <sphereGeometry args={[900, 24, 16]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};

const OceanPlane: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  return (
    <mesh position={[0, -0.55, -24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[900, 900, 1, 1]} />
      <meshStandardMaterial color={pal.waterCol} roughness={0.18} metalness={0.55} />
    </mesh>
  );
};

const Clouds: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  const drift = (t * 0.8) % 60;
  return (
    <group position={[-drift, 46, -120]}>
      {[[-40, 0, 0, 22], [10, 8, -10, 28], [62, -2, 8, 24], [110, 6, -5, 20]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.8, 0.42, 0.7]}>
          <sphereGeometry args={[r, 12, 10]} />
          <meshStandardMaterial color={pal.cloudCol} roughness={0.95} transparent opacity={0.62} />
        </mesh>
      ))}
    </group>
  );
};

const RainStreaks: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (!(n >= 18 && n <= 21)) return null;
  return (
    <group>
      {Array.from({ length: 42 }, (_, i) => {
        const px = ((i * 7.3 + 12) % 24) - 12;
        const pz = ((i * 4.9 + 5) % 16) - 6;
        const py = 12 - (((t * 19 + i * 1.7) % 13));
        return (
          <mesh key={i} position={[px, py, pz]} rotation={[0, 0, 0.14]} userData={{ auditSkip: true }}>
            <boxGeometry args={[0.025, 0.9, 0.025]} />
            <meshBasicMaterial color="#CFE6FF" transparent opacity={0.42} />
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
          <meshStandardMaterial color={pal.fog} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const set = setOf(shotNo(t));
  return (
    <>
      <SkyDome t={t} />
      <Clouds t={t} />
      <OceanPlane t={t} />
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
