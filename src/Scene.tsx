// REALISTIC PBR + POLY HAVEN 360° HDRI LIGHTING (overrides stylized violet world tint as requested).
// Keeps exact camera moves, cast, contact pools, and crisp LitCard characters untouched!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getInputProps } from 'remotion';
import { V3, camAt, palette, sunDir, clamp, shotNo, todOf } from './cues';
import { Actor } from './cast';
import { castLook } from './lookmotion';
import { charTexture, setFrame, setLook, CW, CH, PX, OY as CANVAS_OY, FEET } from './draw';
import { World, fxLights } from './world';
import { setRimLights, lightSide } from './rimcard';
import { LitCard, LightPost, setCardLights, CardLight } from './lightkit';
import { AuditPass, AUDIT } from './audit';
import { getHdri, HdriId } from './realAssets';

const sunTarget = new THREE.Object3D();

const hdriForTod = (tod: string): HdriId => {
  if (tod === 'hoboken') return 'hoboken';
  if (tod === 'drydock' || tod === 'night' || tod === 'storm') return 'night';
  if (tod === 'dawn') return 'dawn';
  if (tod === 'twilight') return 'twilight';
  return 'dusk';
};

const Setup: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const pal = palette(t);
  const hid = hdriForTod(todOf(shotNo(t)));

  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = pal.exp * 0.96;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const envMap = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    pm.compileEquirectangularShader();
    const out = new Map<string, THREE.Texture>();
    out.set('fallback', pm.fromScene(new RoomEnvironment(), 0.04).texture);
    for (const k of ['dusk', 'hoboken', 'night', 'dawn', 'twilight'] as HdriId[]) {
      const h = getHdri(k);
      if (h) out.set(k, pm.fromEquirectangular(h).texture);
    }
    pm.dispose();
    return out;
  }, [gl]);

  const rawHdr = getHdri(hid);
  const isNight = hid === 'night';
  const isTwilight = hid === 'twilight';
  scene.environment = envMap.get(hid) ?? envMap.get('fallback') ?? null;
  // Medium-lit readable moonlit night: clearly feels like night, zero crushed blacks, zero daytime wash!
  scene.environmentIntensity = isNight ? 0.34 : isTwilight ? 0.38 : 0.72;
  scene.background = rawHdr ?? new THREE.Color(isNight ? '#0E182A' : pal.fog);
  scene.backgroundBlurriness = 0.06;
  scene.backgroundIntensity = isNight ? 0.32 : isTwilight ? 0.42 : 0.85;

  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.l);
  cam.rotateZ(c.r);
  cam.near = c.near;
  cam.far = 2000;
  cam.fov = c.f;
  cam.updateProjectionMatrix();
  return null;
};

let BLOB: THREE.Texture | null = null;
const blobTex = () => {
  if (BLOB) return BLOB;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.78)');
  gr.addColorStop(0.5, 'rgba(0,0,0,0.36)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  BLOB = new THREE.CanvasTexture(c);
  return BLOB;
};

const Contact: React.FC<{ a: Actor }> = ({ a }) => {
  const s = a.s ?? 1;
  return (
    <mesh position={[a.pos[0], a.pos[1] + 0.012, a.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[0.64 * s, 0.36 * s]} />
      <meshBasicMaterial map={blobTex()} color="#0E121A" transparent opacity={0.58} depthWrite={false} />
    </mesh>
  );
};

const Char: React.FC<{ a: Actor; cam: V3 }> = ({ a, cam }) => {
  const s = a.s ?? 1;
  const side = lightSide(a.pos, cam, 1.4 * s);
  const tex = charTexture(side ? { ...a.spec, shadeSide: (side > 0 ? -1 : 1) as 1 | -1 } : a.spec);
  const w = (CW / PX) * s, h = (CH / PX) * s;
  const feet = ((CH - (CANVAS_OY + FEET)) / PX) * s;
  const pitch = Math.atan2(cam[1] - (a.pos[1] + 0.9), Math.hypot(cam[0] - a.pos[0], cam[2] - a.pos[2]));
  const tilt = clamp((pitch - 0.25) * 0.75, 0, 0.06);
  return (
    <LitCard
      id={a.id}
      tex={tex}
      base={a.pos}
      w={w}
      h={h}
      yOff={-feet}
      pivot={a.pivot ?? 1.0 * s}
      roll={a.roll ?? 0}
      cam={cam}
      shadow={!a.noShadow}
      texPx={[CW, CH]}
      tilt={tilt}
    />
  );
};

export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame);
  setLook('locked', false);
  const pal = palette(t), c = camAt(t), n = shotNo(t);
  const camV = new THREE.Vector3(...c.p), lookV = new THREE.Vector3(...c.l);
  const dist = camV.distanceTo(lookV);
  const look = lookV.clone().sub(camV).normalize().multiplyScalar(Math.min(dist, 40)).add(camV);
  const sd = sunDir(t), sDist = 450;
  const halfView = Math.tan(((c.f * Math.PI) / 180) / 2) * Math.min(dist, 120);
  const sc = clamp(halfView * 1.8 + 6, 8, 120);
  const actors = castLook(t, c.p);
  const pts = fxLights(t).slice(0, 3);
  const card: CardLight[] = [
    { dir: sd, col: pal.sun, i: pal.sunI * 1.05, rim: Math.min(0.65, pal.rim * 0.55) },
    ...pts.map((l) => ({ pos: l.pos, col: l.col, i: l.i, rim: 0.85 })),
  ];
  AUDIT.actors = actors;
  const lead = actors[0];
  setCardLights(card, { amb: '#DCE4F0', ambI: 0.42, at: lead?.pos ?? c.l, level: pal.level / pal.exp });
  setRimLights([
    { dir: sd, col: pal.sun, s: pal.sunI * 0.14, shadow: false },
    ...pts.map((l, i) => ({ pos: l.pos, col: l.col, s: l.i * 0.25, shadow: i === 0 })),
  ]);
  const audit = (getInputProps() as { audit?: boolean }).audit;

  return (
    <>
      <Setup t={t} />
      <fog attach="fog" args={[n >= 16 && n <= 21 ? '#121E32' : n >= 27 ? '#161E34' : pal.fog, pal.fogNear * 1.25, pal.fogFar * 1.25]} />
      {/* Realistic medium moonlit fill on night shots; neutral outdoor bounce on day/dusk */}
      <hemisphereLight args={n >= 16 && n <= 21 ? ['#5B7CB0', '#242A36', 0.52] : n >= 27 ? ['#586EA0', '#282430', 0.5] : ['#B8CCF0', '#58524A', 0.58]} />
      <primitive object={sunTarget} position={[look.x, look.y, look.z]} />
      <directionalLight
        target={sunTarget}
        position={[look.x + sd[0] * sDist, look.y + sd[1] * sDist, look.z + sd[2] * sDist]}
        intensity={n >= 16 && n <= 21 ? 0.95 : n >= 27 ? 1.1 : pal.sunI * 1.18}
        color={n >= 16 && n <= 21 ? '#9FC0EE' : pal.sun}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-normalBias={0.02}
        shadow-camera-left={-sc}
        shadow-camera-right={sc}
        shadow-camera-top={sc}
        shadow-camera-bottom={-sc}
        shadow-camera-near={sDist - 250}
        shadow-camera-far={sDist + 250}
        shadow-bias={-0.0003}
        shadow-radius={2.2}
      />
      {pts.map((l, i) => (
        <pointLight
          key={'pl' + i}
          position={l.pos}
          intensity={l.i}
          color={l.col}
          decay={2}
          distance={0}
          castShadow={i === 0}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0015}
          shadow-radius={2.5}
          shadow-camera-near={0.05}
          shadow-camera-far={45}
        />
      ))}
      <World t={t} cam={c.p} actors={actors} />
      {actors.map((a) => <Char key={a.id} a={a} cam={c.p} />)}
      {actors.map((a) => <Contact key={'c' + a.id} a={a} />)}
      {audit ? (
        <AuditPass frame={frame} />
      ) : (
        <LightPost
          fd={c.fd}
          ap={c.ap * 0.72}
          bloom={n >= 16 && n <= 21 ? 0.06 : 0.05}
          expo={pal.exp * (n >= 16 && n <= 21 ? 0.88 : 0.92)}
          probe={n === 21 ? [0, 1.15, 0] : undefined}
          pkey={n === 21 ? 'twistlock' : undefined}
          metal={1.3}
        />
      )}
    </>
  );
};
