// High-detail multi-part 3D environments for "The Metal Box Everyone Laughed At" (@mwone_ithenth)
// Built strictly from verified real references logged in PRODUCTION_BRIEF.md & SETS.md.
// Every surface has a cached procedural canvas texture + bump map. Zero Math.random().
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, shotU, twistLockDeg, boxHoistY, crateDropY, clockDay, shipSway, ease, lerp, T } from './cues';

// ── Cached Procedural Textures (diffuse + bump, deterministic) ───────────────
const texCache = new Map<string, THREE.CanvasTexture>();
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1, srgb = true) {
  const ck = `${key}_${rx}_${ry}`;
  const hit = texCache.get(ck);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(ck, t);
  return t;
}

const woodTex = (rx = 6, ry = 6, col = '#5A412C') =>
  makeTex('wood_' + col, 256, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      g.fillStyle = `rgba(0,0,0,${0.08 + hash(y, 1) * 0.14})`;
      g.fillRect(0, y, w, 30);
      g.fillStyle = '#1E140C'; g.fillRect(0, y + 30, w, 2);
      for (let i = 0; i < 18; i++) {
        const gy = y + hash(y, i + 4) * 28;
        g.strokeStyle = i % 2 ? 'rgba(255,220,175,0.08)' : 'rgba(20,12,6,0.18)';
        g.lineWidth = 1 + hash(i, y) * 1.6;
        g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(w * 0.3, gy + 2, w * 0.7, gy - 2, w, gy); g.stroke();
      }
      // plank nail heads
      for (const nx of [12, 128, 244]) {
        g.fillStyle = '#1A1816';
        g.beginPath(); g.arc(nx, y + 8, 2.2, 0, 7); g.arc(nx, y + 22, 2.2, 0, 7); g.fill();
      }
    }
  }, rx, ry);

const cobbleTex = (rx = 8, ry = 8) =>
  makeTex('cobble', 256, 256, (g, w, h) => {
    g.fillStyle = '#2B2F3A'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let c = -1; c < 9; c++) {
        const x = c * 32 + off, y = r * 32;
        const lum = 70 + Math.floor(hash(c + 10, r + 3) * 38);
        g.fillStyle = `rgb(${lum},${lum + 4},${lum + 14})`;
        g.beginPath(); g.roundRect(x + 2, y + 2, 28, 28, 6); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x + 6, y + 5); g.lineTo(x + 24, y + 5); g.stroke();
      }
    }
  }, rx, ry);

const concreteTex = (rx = 8, ry = 8) =>
  makeTex('concrete', 256, 256, (g, w, h) => {
    g.fillStyle = '#4B5160'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const x = hash(i, 1) * w, y = hash(i, 2) * h;
      const a = 0.04 + hash(i, 3) * 0.09;
      g.fillStyle = i % 2 ? `rgba(255,255,255,${a})` : `rgba(20,24,42,${a})`;
      g.fillRect(x, y, 3 + hash(i, 4) * 8, 3 + hash(i, 5) * 6);
    }
    g.strokeStyle = 'rgba(18,20,34,0.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 128); g.lineTo(w, 128); g.moveTo(128, 0); g.lineTo(128, h); g.stroke();
  }, rx, ry);

const corrugTex = (col: string, rx = 1, ry = 1) =>
  makeTex('corr_' + col, 256, 128, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, 0, 5, h);
      g.fillStyle = 'rgba(10,12,28,0.22)'; g.fillRect(x + 8, 0, 6, h);
    }
    g.strokeStyle = 'rgba(10,12,24,0.35)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  }, rx, ry);

const rivetTex = (col = '#2E3A4A', rx = 4, ry = 2) =>
  makeTex('rivet_' + col, 256, 128, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.38)'; g.lineWidth = 2;
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    // rivet dots
    for (let y = 4; y < h; y += 32) {
      for (let x = 6; x < w; x += 10) {
        g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(x + 0.8, y + 0.8, 1.5, 0, 7); g.fill();
      }
    }
    // subtle sea-salt weathering streaks
    for (let i = 0; i < 20; i++) {
      g.fillStyle = `rgba(110,70,44,${0.05 + hash(i, 7) * 0.08})`;
      g.fillRect(hash(i, 3) * w, 0, 4 + hash(i, 2) * 8, h * (0.3 + hash(i, 5) * 0.6));
    }
  }, rx, ry);

const signTex = (key: string, bg: string, fg: string, lines: string[], border = '#160C0E', w = 512, h = 256, fontSize = 54) =>
  makeTex('sign_' + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const gap = fontSize * 1.18;
    const y0 = h / 2 - ((lines.length - 1) * gap) / 2;
    lines.forEach((ln, idx) => {
      g.font = `900 ${idx === 0 ? fontSize : Math.round(fontSize * 0.78)}px "Arial Black", sans-serif`;
      g.fillText(ln, w / 2, y0 + idx * gap);
    });
  }, 1, 1);

const SignBoard: React.FC<{ pos: V3; rot?: V3; size: [number, number]; tex: THREE.CanvasTexture; emissive?: number }> = ({ pos, rot = [0, 0, 0], size, tex, emissive = 0.08 }) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[size[0] + 0.14, size[1] + 0.14, 0.1]} />
      <meshStandardMaterial color="#231D1A" roughness={0.85} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0, 0.055]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} roughness={0.62} metalness={0.05} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={emissive} />
    </mesh>
  </group>
);

// ── Reusable Multi-Part Props ────────────────────────────────────────────────
const ShippingBox: React.FC<{ pos: V3; rot?: V3; size?: V3; col?: string; label?: string }> = ({
  pos, rot = [0, 0, 0], size = [3.6, 2.35, 2.2], col = '#C8CED6', label,
}) => {
  const matTex = useMemo(() => corrugTex(col), [col]);
  const [sx, sy, sz] = size;
  const corners: V3[] = [
    [-sx / 2, -sy / 2, -sz / 2], [sx / 2, -sy / 2, -sz / 2],
    [-sx / 2, sy / 2, -sz / 2], [sx / 2, sy / 2, -sz / 2],
    [-sx / 2, -sy / 2, sz / 2], [sx / 2, -sy / 2, sz / 2],
    [-sx / 2, sy / 2, sz / 2], [sx / 2, sy / 2, sz / 2],
  ];
  const lblTex = useMemo(() => label ? signTex('lbl_' + label + col, col, '#161A24', [label], col, 256, 96, 44) : null, [label, col]);
  return (
    <group position={pos} rotation={rot}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sx, sy, sz]} />
        <meshStandardMaterial map={matTex} bumpMap={matTex} bumpScale={0.08} roughness={0.36} metalness={0.68} />
      </mesh>
      {/* Frame rails */}
      <mesh position={[0, sy / 2, 0]} castShadow><boxGeometry args={[sx + 0.05, 0.09, sz + 0.05]} /><meshStandardMaterial color="#252C38" metalness={0.7} roughness={0.45} /></mesh>
      <mesh position={[0, -sy / 2, 0]} castShadow><boxGeometry args={[sx + 0.05, 0.09, sz + 0.05]} /><meshStandardMaterial color="#252C38" metalness={0.7} roughness={0.45} /></mesh>
      {/* 8 ISO steel corner castings */}
      {corners.map((c, i) => (
        <mesh key={i} position={c} castShadow>
          <boxGeometry args={[0.2, 0.16, 0.18]} />
          <meshStandardMaterial color="#1E222B" metalness={0.82} roughness={0.38} />
        </mesh>
      ))}
      {/* End door lock bars */}
      {[-0.35, 0.35].map((dz, i) => (
        <mesh key={i} position={[sx / 2 + 0.02, 0, dz]}>
          <cylinderGeometry args={[0.025, 0.025, sy - 0.15, 6]} />
          <meshStandardMaterial color="#8A92A0" metalness={0.9} roughness={0.28} />
        </mesh>
      ))}
      {lblTex && (
        <mesh position={[0, 0.08, sz / 2 + 0.015]}>
          <planeGeometry args={[Math.min(sx * 0.72, 2.2), Math.min(sy * 0.34, 0.75)]} />
          <meshStandardMaterial map={lblTex} roughness={0.5} metalness={0.1} />
        </mesh>
      )}
    </group>
  );
};

const Bollard: React.FC<{ pos: V3; scale?: number }> = ({ pos, scale = 1 }) => (
  <group position={pos} scale={scale}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 0.12, 0.55]} /><meshStandardMaterial color="#282B36" metalness={0.7} roughness={0.55} /></mesh>
    <mesh position={[-0.22, 0.34, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 0.5, 10]} /><meshStandardMaterial color="#2A2F3D" metalness={0.75} roughness={0.48} /></mesh>
    <mesh position={[-0.22, 0.6, 0]} castShadow><cylinderGeometry args={[0.19, 0.15, 0.08, 10]} /><meshStandardMaterial color="#2A2F3D" metalness={0.75} roughness={0.48} /></mesh>
    <mesh position={[0.22, 0.34, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 0.5, 10]} /><meshStandardMaterial color="#2A2F3D" metalness={0.75} roughness={0.48} /></mesh>
    <mesh position={[0.22, 0.6, 0]} castShadow><cylinderGeometry args={[0.19, 0.15, 0.08, 10]} /><meshStandardMaterial color="#2A2F3D" metalness={0.75} roughness={0.48} /></mesh>
    {/* Contact pool */}
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 16]} /><meshBasicMaterial color="#1A0E38" transparent opacity={0.58} depthWrite={false} /></mesh>
  </group>
);

const PierLamp: React.FC<{ pos: V3; col?: string; height?: number }> = ({ pos, col = '#FFBC6E', height = 6.2 }) => (
  <group position={pos}>
    <mesh position={[0, height / 2, 0]} castShadow><cylinderGeometry args={[0.07, 0.12, height, 8]} /><meshStandardMaterial color="#222630" metalness={0.7} roughness={0.5} /></mesh>
    <mesh position={[0.45, height, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.06, 0.95, 6]} /><meshStandardMaterial color="#222630" metalness={0.7} roughness={0.5} /></mesh>
    <mesh position={[0.85, height - 0.14, 0]}><coneGeometry args={[0.32, 0.22, 10]} /><meshStandardMaterial color="#2A303C" metalness={0.75} roughness={0.4} /></mesh>
    <mesh position={[0.85, height - 0.28, 0]}><sphereGeometry args={[0.14, 12, 12]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={18} toneMapped={false} /></mesh>
  </group>
);

const OakBarrel: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => {
  const wt = useMemo(() => woodTex(2, 1, '#784E2C'), []);
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow><cylinderGeometry args={[0.31, 0.31, 0.9, 12]} /><meshStandardMaterial map={wt} bumpMap={wt} bumpScale={0.05} roughness={0.82} /></mesh>
      {[0.14, 0.45, 0.76].map((yy, i) => (
        <mesh key={i} position={[0, yy, 0]}><cylinderGeometry args={[0.322, 0.322, 0.045, 12]} /><meshStandardMaterial color="#232024" metalness={0.75} roughness={0.48} /></mesh>
      ))}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 12]} /><meshBasicMaterial color="#1A0E38" transparent opacity={0.55} depthWrite={false} /></mesh>
    </group>
  );
};

const WoodCrate: React.FC<{ pos: V3; rot?: V3; size?: number }> = ({ pos, rot = [0, 0, 0], size = 0.9 }) => {
  const wt = useMemo(() => woodTex(1, 1, '#9E7848'), []);
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, size / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial map={wt} bumpMap={wt} bumpScale={0.05} roughness={0.85} />
      </mesh>
      {/* diagonal brace */}
      <mesh position={[0, size / 2, size / 2 + 0.01]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[size * 1.15, 0.1, 0.04]} />
        <meshStandardMaterial color="#7C5C36" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[size * 1.25, size * 1.25]} /><meshBasicMaterial color="#1A0E38" transparent opacity={0.5} depthWrite={false} /></mesh>
    </group>
  );
};

const SemiTruck: React.FC<{ pos: V3; rot?: V3; col?: string; withBox?: boolean }> = ({ pos, rot = [0, 0, 0], col = '#C84232', withBox = false }) => (
  <group position={pos} rotation={rot}>
    {/* Chassis frame */}
    <mesh position={[-2.2, 0.65, 0]} castShadow><boxGeometry args={[7.2, 0.24, 1.9]} /><meshStandardMaterial color="#20242E" metalness={0.7} roughness={0.5} /></mesh>
    {/* Cab */}
    <mesh position={[1.9, 1.45, 0]} castShadow><boxGeometry args={[2.1, 1.6, 2.05]} /><meshStandardMaterial color={col} roughness={0.38} metalness={0.35} /></mesh>
    {/* Hood */}
    <mesh position={[3.35, 1.12, 0]} castShadow><boxGeometry args={[1.25, 1.0, 1.65]} /><meshStandardMaterial color={col} roughness={0.36} metalness={0.35} /></mesh>
    {/* Chrome grille */}
    <mesh position={[3.99, 1.08, 0]}><boxGeometry args={[0.06, 0.72, 1.1]} /><meshStandardMaterial color="#D8DEE6" metalness={0.92} roughness={0.2} /></mesh>
    {/* Windshield */}
    <mesh position={[2.97, 1.65, 0]}><boxGeometry args={[0.05, 0.65, 1.75]} /><meshStandardMaterial color="#1E304A" metalness={0.85} roughness={0.12} /></mesh>
    {/* Dual glowing round headlights */}
    {[-0.68, 0.68].map((dz, i) => (
      <mesh key={i} position={[4.01, 0.92, dz]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.14, 12]} />
        <meshStandardMaterial color="#FFE8B8" emissive="#FFD584" emissiveIntensity={14} toneMapped={false} />
      </mesh>
    ))}
    {/* Wheels */}
    {[3.2, 1.2, -3.4, -4.6].map((wx, i) =>
      [-1.02, 1.02].map((wz, j) => (
        <mesh key={`${i}_${j}`} position={[wx, 0.45, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.34, 12]} />
          <meshStandardMaterial color="#181A20" roughness={0.92} />
        </mesh>
      ))
    )}
    {withBox && <ShippingBox pos={[-2.2, 1.98, 0]} size={[5.8, 2.2, 2.1]} col="#D2D8E0" />}
  </group>
);

// ── HERO: SS Ideal X (Converted WWII T2-SE-A1 Tanker + Spar Deck + 58 Boxes) ─
const IdealXShip: React.FC<{ pos: V3; t: number; showBoxes?: boolean; drydock?: boolean }> = ({ pos, t, showBoxes = true, drydock = false }) => {
  const hullTex = useMemo(() => rivetTex('#263242', 8, 2), []);
  const nameTex = useMemo(() => signTex('idealx', '#1E2836', '#F4EFE4', ['IDEAL X'], '#1E2836', 512, 128, 86), []);
  const roll = drydock ? 0 : shipSway(t);
  // 58 boxes layout on raised spar deck: 5 rows x 8 aft (40) + 3 rows x 6 forward (18) = 58
  const boxes = useMemo(() => {
    const list: { p: V3; col: string }[] = [];
    const cols = ['#CFD6DE', '#C2CBD6', '#DCE2E8', '#B8C3D0'];
    // Scaled neatly so whole ship feels monumental in 9:16 vertical framing
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        list.push({ p: [-15 + r * 3.8, 5.25, -3.5 + c * 2.35], col: cols[(r + c) % cols.length] });
      }
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        list.push({ p: [7.5 + r * 3.8, 5.25, -3.5 + c * 2.35], col: cols[(r + c + 1) % cols.length] });
      }
    }
    return list;
  }, []);

  return (
    <group position={pos} rotation={[0, 0, roll]}>
      {/* Red antifouling lower hull */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[48, 2.2, 10.6]} />
        <meshStandardMaterial color="#7C2626" roughness={0.68} metalness={0.25} />
      </mesh>
      {/* Riveted steel main hull */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[48.5, 2.6, 11.2]} />
        <meshStandardMaterial map={hullTex} bumpMap={hullTex} bumpScale={0.12} roughness={0.58} metalness={0.52} />
      </mesh>
      {/* Tapered bow */}
      <mesh position={[26.5, 1.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[8.0, 4.4, 8.0]} />
        <meshStandardMaterial map={hullTex} roughness={0.58} metalness={0.52} />
      </mesh>
      {/* Bow hull nameboard: IDEAL X */}
      <mesh position={[19.5, 2.2, 5.66]}>
        <planeGeometry args={[7.2, 1.7]} />
        <meshStandardMaterial map={nameTex} roughness={0.6} />
      </mesh>
      {/* Exposed T-2 cargo oil pipe manifold beneath spar deck */}
      {[-2.8, -1.0, 0.8, 2.6].map((pz, i) => (
        <mesh key={i} position={[0, 3.42, pz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 38, 10]} />
          <meshStandardMaterial color={i % 2 ? '#A83228' : '#7A8490'} metalness={0.78} roughness={0.34} />
        </mesh>
      ))}
      {/* Raised X-braced steel spar deck */}
      <mesh position={[0, 4.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[42, 0.24, 10.6]} />
        <meshStandardMaterial color="#3A424E" metalness={0.72} roughness={0.44} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => -18 + i * 3.6).map((sx, i) => (
        <group key={i}>
          {[-4.8, 4.8].map((sz, j) => (
            <mesh key={j} position={[sx, 3.6, sz]}>
              <boxGeometry args={[0.22, 0.9, 0.22]} />
              <meshStandardMaterial color="#252B36" metalness={0.7} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Midship bridge house */}
      <group position={[2.2, 6.2, 0]}>
        <mesh castShadow><boxGeometry args={[5.4, 4.2, 9.6]} /><meshStandardMaterial color="#DCE0E6" roughness={0.62} /></mesh>
        <mesh position={[0, 2.7, 0]} castShadow><boxGeometry args={[3.8, 1.4, 7.2]} /><meshStandardMaterial color="#E6E9EE" roughness={0.6} /></mesh>
        {/* Glowing bridge windows */}
        {[-2.2, -0.75, 0.75, 2.2].map((wz, i) => (
          <mesh key={i} position={[1.92, 2.75, wz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.05, 0.5]} />
            <meshStandardMaterial color="#FFE2A8" emissive="#FFBA62" emissiveIntensity={8} toneMapped={false} />
          </mesh>
        ))}
        {/* Mast & radar */}
        <mesh position={[0, 5.2, 0]}><cylinderGeometry args={[0.08, 0.14, 4.2, 6]} /><meshStandardMaterial color="#303846" metalness={0.7} /></mesh>
        <mesh position={[0, 7.1, 0]}><boxGeometry args={[0.12, 0.25, 1.6]} /><meshStandardMaterial color="#E8EEF4" metalness={0.6} /></mesh>
      </group>
      {/* Aft funnel */}
      <group position={[-20.5, 6.2, 0]}>
        <mesh castShadow><boxGeometry args={[6.2, 3.8, 9.4]} /><meshStandardMaterial color="#D6DCE4" roughness={0.62} /></mesh>
        <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0.14]} castShadow><cylinderGeometry args={[1.1, 1.4, 4.2, 12]} /><meshStandardMaterial color="#C8462A" roughness={0.55} /></mesh>
        <mesh position={[0.25, 5.2, 0]} rotation={[0, 0, 0.14]}><cylinderGeometry args={[1.12, 1.15, 0.9, 12]} /><meshStandardMaterial color="#181C26" roughness={0.7} /></mesh>
      </group>
      {/* Corrugated 33-ft aluminum containers on spar deck */}
      {showBoxes && boxes.map((b, i) => (
        <ShippingBox key={i} pos={b.p} size={[3.45, 2.25, 2.15]} col={b.col} />
      ))}
    </group>
  );
};

// ── SET 1: 1937 Hoboken Breakbulk Pier ───────────────────────────────────────
export const HobokenPierSet: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const cobble = useMemo(() => cobbleTex(10, 8), []);
  const planks = useMemo(() => woodTex(10, 4, '#503B2A'), []);
  const pierSign = useMemo(() => signTex('pier4', '#2C3442', '#F2E8D2', ['PIER 4', 'BREAK BULK'], '#D9A73A', 512, 220, 62), []);
  const day = clockDay(t);
  const dayBoard = useMemo(() => signTex('day_' + day, '#1E2A22', '#F2F0E4', [`DAY ${day}`, day >= 7 ? 'STILL LOADING' : 'HAND HAULING'], '#5E442A', 512, 240, 80), [day]);
  const ledgerTex = useMemo(() => signTex('led586', '#F4ECD8', '#8A1C1C', ['$5.86 / TON', 'OLD BREAK-BULK'], '#3A281A', 512, 260, 72), []);
  const deniedTex = useMemo(() => signTex('denied', '#F2E8D4', '#C42222', ['DENIED', 'NO BOXES'], '#C42222', 512, 260, 88), []);
  const newsTex = useMemo(() => signTex('news', '#E6E0D0', '#160C0E', ['THE BOX', 'IDIOT'], '#160C0E', 512, 300, 78), []);
  const dropY = crateDropY(t);
  const netSway = Math.sin(t * 1.4) * 0.14;

  return (
    <group>
      {/* Wet cobblestone pier apron */}
      <mesh position={[0, -0.02, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 22]} />
        <meshStandardMaterial map={cobble} bumpMap={cobble} bumpScale={0.14} roughness={0.34} metalness={0.15} />
      </mesh>
      {/* Timber quay boardwalk */}
      <mesh position={[0, 0.0, -3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 6.2]} />
        <meshStandardMaterial map={planks} bumpMap={planks} bumpScale={0.08} roughness={0.62} />
      </mesh>
      {/* Warehouse shed behind */}
      <group position={[10, 0, -11]}>
        <mesh position={[0, 4.2, 0]} castShadow receiveShadow><boxGeometry args={[26, 8.4, 8]} /><meshStandardMaterial color="#3B3A42" roughness={0.85} /></mesh>
        <mesh position={[0, 8.8, 0]} rotation={[0, 0, 0.05]}><boxGeometry args={[27, 0.8, 9]} /><meshStandardMaterial color="#2A262E" roughness={0.9} /></mesh>
      </group>
      <SignBoard pos={[3.5, 5.2, -6.8]} size={[4.6, 2.0]} tex={pierSign} emissive={0.14} />

      {/* 1937 tramp steamer silhouette across quay */}
      <group position={[-4, -0.4, -10.5]} rotation={[0, 0, shipSway(t) * 0.5]}>
        <mesh position={[0, 2.0, 0]} castShadow><boxGeometry args={[34, 4.5, 8]} /><meshStandardMaterial color="#28303E" roughness={0.72} metalness={0.35} /></mesh>
        <mesh position={[0, 4.6, 0]}><boxGeometry args={[6, 1.0, 4.5]} /><meshStandardMaterial color="#16141A" roughness={0.95} /></mesh>
      </group>

      {/* Wooden derrick boom & swinging rope net */}
      <group position={[-2.2, 0, -4.6]}>
        <mesh position={[0, 5.2, 0]} castShadow><cylinderGeometry args={[0.2, 0.28, 10.4, 8]} /><meshStandardMaterial color="#5C4028" roughness={0.88} /></mesh>
        <group position={[0, 1.8, 0]} rotation={[0.42, 0, -0.55]}>
          <mesh position={[0, 4.2, 0]} castShadow><cylinderGeometry args={[0.14, 0.18, 8.4, 8]} /><meshStandardMaterial color="#68482C" roughness={0.86} /></mesh>
        </group>
        {/* Swinging cargo net & cotton bale */}
        <group position={[1.4, 8.6, 2.2]} rotation={[netSway, 0, netSway * 0.7]}>
          <mesh position={[0, -2.5, 0]}><cylinderGeometry args={[0.03, 0.03, 5.0, 6]} /><meshStandardMaterial color="#C8B488" roughness={0.92} /></mesh>
          <mesh position={[0, -5.2, 0]} castShadow><dodecahedronGeometry args={[0.92, 0]} /><meshStandardMaterial color="#B8A074" roughness={0.95} /></mesh>
          {/* Cross rope bands */}
          <mesh position={[0, -5.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.92, 0.045, 6, 16]} /><meshStandardMaterial color="#6E5434" roughness={0.95} /></mesh>
        </group>
      </group>

      {/* Rule-of-three cargo cluster: barrels, crates, burlap sacks */}
      <OakBarrel pos={[1.8, 0, 2.6]} />
      <OakBarrel pos={[2.55, 0, 2.2]} />
      <OakBarrel pos={[0.2, 0, 3.1]} rot={[0, 0, Math.PI / 2]} />
      <WoodCrate pos={[-1.1, dropY, 1.8]} size={1.0} rot={[0, 0.25, t >= T.smashed ? 0.18 : 0]} />
      <WoodCrate pos={[-0.2, 0, 1.0]} size={0.85} rot={[0, -0.2, 0]} />
      <Bollard pos={[3.6, 0, 0.8]} />
      <Bollard pos={[-4.2, 0, 0.2]} />

      {/* Chalkboard DAY 1 -> DAY 7 */}
      <SignBoard pos={[2.6, 2.55, 0.2]} rot={[0, -0.35, 0]} size={[2.2, 1.1]} tex={dayBoard} emissive={0.1} />

      {/* $5.86 / TON banker lamp ledger crate (S9) — warm gentle light so ink stays razor-sharp! */}
      <group position={[4.2, 0, 2.0]}>
        <WoodCrate pos={[0, 0, 0]} size={0.98} />
        <mesh position={[0, 1.04, 0.08]} rotation={[-1.08, 0, 0]}><planeGeometry args={[1.25, 0.64]} /><meshStandardMaterial map={ledgerTex} roughness={0.68} /></mesh>
        {/* Banker lamp */}
        <mesh position={[0.48, 1.25, -0.28]}><cylinderGeometry args={[0.04, 0.08, 0.5, 8]} /><meshStandardMaterial color="#C89E38" metalness={0.85} roughness={0.28} /></mesh>
        <mesh position={[0.38, 1.48, -0.28]} rotation={[0, 0, 0.2]}><boxGeometry args={[0.34, 0.14, 0.22]} /><meshStandardMaterial color="#2CA65A" emissive="#4CE080" emissiveIntensity={1.6} toneMapped={false} /></mesh>
      </group>

      {/* 1937 Semi truck cab shifted left so McLean (S10–S12) and Big Lou (S15) are 100% clear! */}
      <SemiTruck pos={[-10.8, 0, 0.2]} col="#5A4638" />

      {/* Ghost gold trailer box floating in S13 */}
      {n === 13 && (
        <mesh position={[-1.5, 4.6 + Math.sin(t * 2) * 0.25, -3.5]}>
          <boxGeometry args={[5.8, 2.3, 2.3]} />
          <meshBasicMaterial color="#FFC858" wireframe transparent opacity={0.88} />
        </mesh>
      )}

      {/* Bosses boardroom table + tilted DENIED stamp above caption band (S14) */}
      {n === 14 && (
        <group position={[6.2, 0, 2.2]}>
          <mesh position={[0, 0.78, 0]} castShadow><boxGeometry args={[4.4, 0.14, 1.4]} /><meshStandardMaterial color="#422618" roughness={0.35} metalness={0.15} /></mesh>
          <mesh position={[0, 1.18, 0.25]} rotation={[-0.65, 0, 0]}><planeGeometry args={[1.7, 0.88]} /><meshStandardMaterial map={deniedTex} roughness={0.6} /></mesh>
        </group>
      )}

      {/* Big headline board cleanly centered beside Lou in S15 */}
      {n === 15 && <SignBoard pos={[-2.9, 3.05, -0.4]} rot={[0, 0.12, 0]} size={[2.7, 1.55]} tex={newsTex} emissive={0.12} />}

      {/* Warm hanging wharf lamps */}
      <PierLamp pos={[-3.6, 0, 3.8]} col="#FFBC6E" height={5.6} />
      <PierLamp pos={[4.8, 0, 3.6]} col="#FFBC6E" height={5.6} />
    </group>
  );
};

// ── SET 2: 1956 Port Newark & Drydock (SS Ideal X) ───────────────────────────
export const IdealXPierSet: React.FC<{ t: number; drydock?: boolean }> = ({ t, drydock = false }) => {
  const n = shotNo(t);
  const conc = useMemo(() => concreteTex(12, 6), []);
  const plaqueTex = useMemo(() => signTex('apr56', '#3A2C1A', '#F4C868', ['APR 26, 1956', 'PORT NEWARK'], '#C89E44', 512, 220, 62), []);
  const liftY = boxHoistY(t);
  const isStorm = n >= 18 && n <= 20;

  return (
    <group>
      {/* Concrete quay apron (slick reflective puddles in storm) */}
      <mesh position={[0, -0.02, 5.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 24]} />
        <meshStandardMaterial map={conc} bumpMap={conc} bumpScale={0.1} roughness={isStorm ? 0.26 : 0.44} metalness={isStorm ? 0.35 : 0.12} />
      </mesh>
      <Bollard pos={[-2.2, 0, 2.2]} />
      <Bollard pos={[4.6, 0, 2.0]} />

      {/* HERO SS Ideal X tanker */}
      <IdealXShip pos={[2.5, 0.2, -9.5]} t={t} showBoxes={!drydock} drydock={drydock} />

      {/* Staging aluminum boxes on quay apron */}
      <ShippingBox pos={[-7.8, 1.15, -1.2]} size={[3.6, 2.3, 2.2]} col="#CFD6DE" label="58" />
      <ShippingBox pos={[-11.8, 1.15, -0.8]} size={[3.6, 2.3, 2.2]} col="#BEC8D4" />

      {/* Brass date plaque shifted cleanly to avoid blocking faces */}
      <SignBoard pos={[-7.6, 1.9, -0.6]} rot={[0, 0.35, 0]} size={[2.1, 0.95]} tex={plaqueTex} emissive={0.14} />

      {/* Revolving yellow-ochre gantry crane + hoisted box #58 (hidden in drydock S16–S17 so welder & pipes read cleanly!) */}
      {!drydock && (
        <group position={[1.2, 0, -2.5]}>
          <mesh position={[-2.8, 7.5, 0]} castShadow><boxGeometry args={[0.9, 15, 0.9]} /><meshStandardMaterial color="#D49A2A" metalness={0.55} roughness={0.46} /></mesh>
          <mesh position={[2.8, 7.5, 0]} castShadow><boxGeometry args={[0.9, 15, 0.9]} /><meshStandardMaterial color="#D49A2A" metalness={0.55} roughness={0.46} /></mesh>
          <mesh position={[0, 14.8, -1.5]} castShadow><boxGeometry args={[7.4, 0.9, 16]} /><meshStandardMaterial color="#D49A2A" metalness={0.55} roughness={0.46} /></mesh>
          {/* Operator cab glow */}
          <mesh position={[0, 13.6, 2.5]}><boxGeometry args={[1.8, 1.5, 1.6]} /><meshStandardMaterial color="#2C3442" roughness={0.5} /></mesh>
          <mesh position={[0, 13.6, 3.32]}><planeGeometry args={[1.3, 0.8]} /><meshStandardMaterial color="#FFE2A8" emissive="#FFBA62" emissiveIntensity={10} toneMapped={false} /></mesh>
          {/* Dual cables + spreader + hoisted box #58 */}
          <group position={[0, liftY, -1.0]}>
            <mesh position={[-1.4, 3.2, 0]}><cylinderGeometry args={[0.04, 0.04, 6.4, 6]} /><meshStandardMaterial color="#181C24" metalness={0.8} /></mesh>
            <mesh position={[1.4, 3.2, 0]}><cylinderGeometry args={[0.04, 0.04, 6.4, 6]} /><meshStandardMaterial color="#181C24" metalness={0.8} /></mesh>
            <mesh position={[0, 1.25, 0]}><boxGeometry args={[3.7, 0.18, 2.25]} /><meshStandardMaterial color="#D49A2A" metalness={0.65} roughness={0.4} /></mesh>
            <ShippingBox pos={[0, 0, 0]} size={[3.6, 2.3, 2.2]} col="#E2E8EE" label="58" />
          </group>
        </group>
      )}

      {/* Drydock welding spark burst (S16–S17) */}
      {drydock && (
        <group position={[1.6, 2.1, 2.4]}>
          <mesh><sphereGeometry args={[0.16, 10, 10]} /><meshStandardMaterial color="#B8E4FF" emissive="#9FD4FF" emissiveIntensity={24} toneMapped={false} /></mesh>
          {Array.from({ length: 18 }, (_, i) => {
            const ang = (i / 18) * Math.PI * 2 + (t * 4);
            const r = ((t * 5.2 + i * 0.27) % 1.8) + 0.15;
            return (
              <mesh key={i} position={[Math.cos(ang) * r, Math.sin(ang) * r * 0.7 - r * r * 0.25, Math.sin(ang * 1.7) * 0.6]}>
                <sphereGeometry args={[0.045, 6, 6]} />
                <meshStandardMaterial color="#FFCA68" emissive="#FFAE38" emissiveIntensity={16} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Pier floodlights kept clear of center sightline */}
      <PierLamp pos={[-7.2, 0, 4.2]} col={isStorm ? '#C8E4FF' : '#FFB862'} height={7.0} />
      <PierLamp pos={[7.4, 0, 3.8]} col={isStorm ? '#C8E4FF' : '#FFB862'} height={7.0} />
    </group>
  );
};

// ── SET 3: Hero Macro ISO 1161 Corner Casting + 90° Twist-Lock Cutaway (S21) ─
export const TwistLockCutawaySet: React.FC<{ t: number }> = ({ t }) => {
  const deg = twistLockDeg(t);
  const rad = (deg * Math.PI) / 180;
  const locked = deg > 75;
  const glowCol = locked ? '#4EFFA8' : '#FFB23C';
  return (
    <group>
      {/* Heavy dark steel deck mount plate */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[8, 0.2, 8]} />
        <meshStandardMaterial color="#181E2E" metalness={0.75} roughness={0.38} />
      </mesh>
      {/* Halved ISO 1161 corner casting (5x hero macro: ~1.8 x 1.2 x 1.6 m cutaway) */}
      <group position={[0, 1.15, 0]}>
        {/* Back wall */}
        <mesh position={[0, 0, -0.68]} castShadow><boxGeometry args={[1.9, 1.3, 0.18]} /><meshStandardMaterial color="#3A4252" metalness={0.85} roughness={0.34} /></mesh>
        {/* Left & right thick walls */}
        <mesh position={[-0.86, 0, 0]} castShadow><boxGeometry args={[0.18, 1.3, 1.54]} /><meshStandardMaterial color="#3A4252" metalness={0.85} roughness={0.34} /></mesh>
        <mesh position={[0.86, 0, 0]} castShadow><boxGeometry args={[0.18, 1.3, 1.54]} /><meshStandardMaterial color="#3A4252" metalness={0.85} roughness={0.34} /></mesh>
        {/* 15mm-equivalent top stop ceiling plate (two halves leaving oval slot) */}
        <mesh position={[-0.58, 0.56, 0]}><boxGeometry args={[0.62, 0.18, 1.54]} /><meshStandardMaterial color="#4A5468" metalness={0.86} roughness={0.3} /></mesh>
        <mesh position={[0.58, 0.56, 0]}><boxGeometry args={[0.62, 0.18, 1.54]} /><meshStandardMaterial color="#4A5468" metalness={0.86} roughness={0.3} /></mesh>
        {/* Cut-edge highlight trim */}
        <mesh position={[0, -0.56, 0]}><boxGeometry args={[1.9, 0.16, 1.54]} /><meshStandardMaterial color="#2C3240" metalness={0.82} roughness={0.38} /></mesh>

        {/* Rotating cylindrical vertical shaft + elliptical twist-lock head */}
        <group position={[0, -0.1, 0]} rotation={[0, rad, 0]}>
          <mesh position={[0, -0.45, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 1.1, 16]} />
            <meshStandardMaterial color="#B8C2CE" metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Elliptical locking cam head — controlled glow so machined steel silhouette reads razor sharp! */}
          <mesh position={[0, 0.22, 0]} scale={[1.8, 0.55, 0.85]} castShadow>
            <boxGeometry args={[0.56, 0.62, 0.62]} />
            <meshStandardMaterial color="#D8E0EA" metalness={0.94} roughness={0.18} emissive={glowCol} emissiveIntensity={locked ? 0.55 : 0.22} />
          </mesh>
        </group>

        {/* Glowing internal torque arc ring */}
        <mesh position={[0, 0.05, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.04, 8, 24, Math.max(0.25, rad)]} />
          <meshStandardMaterial color={glowCol} emissive={glowCol} emissiveIntensity={4.2} toneMapped={false} />
        </mesh>
      </group>
      {/* Locking lever base */}
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.55, 0.62, 0.4, 16]} /><meshStandardMaterial color="#242936" metalness={0.8} roughness={0.42} /></mesh>
      <mesh position={[0.65, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.9, 8]} /><meshStandardMaterial color={glowCol} emissive={glowCol} emissiveIntensity={2.8} toneMapped={false} /></mesh>
    </group>
  );
};

// ── SET 4: Houston Dawn (S24–S26) & Modern Twilight Megaport (S27–S28) ───────
export const HoustonMegaportSet: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const conc = useMemo(() => concreteTex(14, 10), []);
  const houstonSign = useMemo(() => signTex('houston', '#1F3046', '#FFE4B8', ['PORT OF', 'HOUSTON'], '#E09A48', 512, 220, 62), []);
  const plate16 = useMemo(() => signTex('p16', '#F4ECD6', '#165E32', ['$0.16 / TON', 'WAS $5.86'], '#C89E38', 512, 260, 74), []);
  const isMega = n >= 27;

  const megaBoxes = useMemo(() => {
    const out: { p: V3; col: string; label?: string }[] = [];
    const paletteCols = ['#D94C32', '#26688A', '#E29E2E', '#2A7A58', '#48528C', '#C45828'];
    for (let x = -22; x <= 26; x += 4.2) {
      for (let z = -26; z <= -6; z += 3.2) {
        const h = 1 + Math.floor(hash(x, z) * 4);
        for (let y = 0; y < h; y++) {
          out.push({ p: [x, 1.15 + y * 2.32, z], col: paletteCols[Math.abs(Math.floor(x + z * 3 + y)) % paletteCols.length] });
        }
      }
    }
    return out;
  }, []);

  if (!isMega) {
    // Houston Dawn Pier: Ideal X arrived + 58 semi-trucks waiting neatly + $0.16 brass plate
    return (
      <group>
        <mesh position={[0, -0.02, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[80, 32]} />
          <meshStandardMaterial map={conc} bumpMap={conc} bumpScale={0.08} roughness={0.45} metalness={0.1} />
        </mesh>
        <IdealXShip pos={[4, 0.2, -12]} t={t} showBoxes />
        <SignBoard pos={[-9.5, 4.2, -2.5]} rot={[0, 0.3, 0]} size={[4.2, 1.9]} tex={houstonSign} emissive={0.12} />
        {/* Neatly lined 1956 semi-trucks (clear center lane in S26 so $0.16 plate + Big Lou shock face are unobstructed!) */}
        {Array.from({ length: 8 }, (_, i) => {
          const tx = -14 + i * 4.8;
          if (n === 26 && Math.abs(tx) < 5.5) return null;
          return <SemiTruck key={i} pos={[tx, 0, 2.2]} rot={[0, Math.PI / 2, 0]} col={i % 2 ? '#C84232' : '#2E6278'} withBox={i < 5} />;
        })}
        {/* $0.16 / TON proof plate & coins (S26) */}
        {n === 26 && (
          <group position={[0, 0.9, 1.1]}>
            <mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[2.6, 0.9, 1.4]} /><meshStandardMaterial color="#2C241E" roughness={0.6} /></mesh>
            <mesh position={[0, 0.12, 0.2]} rotation={[-0.65, 0, 0]}><planeGeometry args={[2.2, 1.1]} /><meshStandardMaterial map={plate16} roughness={0.4} metalness={0.2} emissive="#FFF8E0" emissiveMap={plate16} emissiveIntensity={0.2} /></mesh>
            {/* Gleaming silver coins */}
            {[-0.35, 0.25].map((cx, i) => (
              <mesh key={i} position={[cx, 0.15, 0.55]} rotation={[0.4, 0, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
                <meshStandardMaterial color="#E6EEF8" metalness={0.96} roughness={0.12} emissive="#D8E8FF" emissiveIntensity={1.6} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  // Modern Twilight Megaport Aerial + Mwon Closer (@mwone_ithenth container tag!)
  return (
    <group>
      <mesh position={[0, -0.02, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 70]} />
        <meshStandardMaterial map={conc} bumpMap={conc} bumpScale={0.08} roughness={0.32} metalness={0.22} />
      </mesh>
      {/* Dense glowing container avenues */}
      {megaBoxes.map((b, i) => (
        <ShippingBox key={i} pos={b.p} size={[3.8, 2.28, 2.3]} col={b.col} />
      ))}
      {/* Towering orange Ship-to-Shore (STS) gantry cranes with flashing red aviation beacons */}
      {[-14, 0, 14].map((cx, i) => {
        const blink = Math.sin(t * 4.2 + i * 1.4) > 0.35 ? 20 : 2;
        return (
          <group key={i} position={[cx, 0, -24]}>
            <mesh position={[-2.2, 13, 0]} castShadow><boxGeometry args={[1.0, 26, 1.2]} /><meshStandardMaterial color="#E85D24" metalness={0.45} roughness={0.48} /></mesh>
            <mesh position={[2.2, 13, 0]} castShadow><boxGeometry args={[1.0, 26, 1.2]} /><meshStandardMaterial color="#E85D24" metalness={0.45} roughness={0.48} /></mesh>
            <mesh position={[0, 22, 4]} castShadow><boxGeometry args={[1.6, 1.4, 24]} /><meshStandardMaterial color="#E85D24" metalness={0.45} roughness={0.48} /></mesh>
            <mesh position={[0, 26.8, 0]}><sphereGeometry args={[0.35, 10, 10]} /><meshStandardMaterial color="#FF3828" emissive="#FF3828" emissiveIntensity={blink} toneMapped={false} /></mesh>
          </group>
        );
      })}
      {/* Closer foreground: Mwon's bollard + giant container tagged @mwone_ithenth framed clearly together! */}
      <Bollard pos={[0, 0, 1.4]} scale={1.15} />
      <ShippingBox pos={[1.9, 1.15, -2.0]} rot={[0, -0.18, 0]} size={[4.2, 2.35, 2.2]} col="#D94A32" label="@mwone_ithenth" />
      <PierLamp pos={[-2.2, 0, -0.4]} col="#FFC87A" height={5.2} />
    </group>
  );
};
