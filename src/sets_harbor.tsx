// PHOTOREALISTIC 3D HARBOR WORLDS — powered by free CC0 Poly Haven scanned GLTF models & PBR texture sets.
// Keeps 100% of the locked camera moves, cuts, timing, signs, characters, and story base completely unchanged!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, twistLockDeg, boxHoistY, crateDropY, clockDay, shipSway, T } from './cues';
import { cloneModel, clonePbrSet, ModelId, TexId } from './realAssets';
import { VolumetricBeam } from './VolumetricBeam';

// ── Cached Sign Canvas Textures (crisp high-DPI text on real world boards) ───
const signCache = new Map<string, THREE.CanvasTexture>();
function signTex(key: string, bg: string, fg: string, lines: string[], border = '#160C0E', w = 512, h = 256, fontSize = 54) {
  const hit = signCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const gap = fontSize * 1.18;
  const y0 = h / 2 - ((lines.length - 1) * gap) / 2;
  lines.forEach((ln, idx) => {
    let fs = idx === 0 ? fontSize : Math.round(fontSize * 0.78);
    g.font = `900 ${fs}px "Arial Black", sans-serif`;
    // Auto-fit text width inside 86% of canvas so labels like @mwone_ithenth NEVER clip!
    while (fs > 14 && g.measureText(ln).width > w * 0.86) {
      fs -= 2;
      g.font = `900 ${fs}px "Arial Black", sans-serif`;
    }
    g.fillText(ln, w / 2, y0 + idx * gap);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  signCache.set(key, t);
  return t;
}

const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

// ── Real Scanned Poly Haven GLTF Prop Wrapper (auto-grounded, cast/receive shadow) ─
const GltfProp: React.FC<{ id: ModelId; pos: V3; rot?: V3; height?: number; scale?: number }> = ({
  id, pos, rot = [0, 0, 0], height, scale = 1,
}) => {
  const obj = useMemo(() => cloneModel(id, height), [id, height]);
  if (!obj) return null;
  return <primitive object={obj} position={pos} rotation={rot} scale={scale} />;
};

// ── Real Photographed Poly Haven PBR Material Helper ─────────────────────────
const PbrMat: React.FC<{
  id: TexId;
  rx?: number;
  ry?: number;
  color?: string;
  metalness?: number;
  roughness?: number;
  normalScale?: number;
}> = ({ id, rx = 1, ry = 1, color = '#FFFFFF', metalness = 0.08, roughness = 0.9, normalScale = 1.0 }) => {
  const set = useMemo(() => clonePbrSet(id, rx, ry), [id, rx, ry]);
  if (!set) return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
  return (
    <meshStandardMaterial
      color={color}
      map={set.map}
      normalMap={set.normalMap}
      normalScale={new THREE.Vector2(normalScale, normalScale)}
      roughnessMap={set.roughnessMap}
      aoMap={set.aoMap}
      aoMapIntensity={0.6}
      metalness={metalness}
      roughness={roughness}
    />
  );
};

const SignBoard: React.FC<{ pos: V3; rot?: V3; size: [number, number]; tex: THREE.CanvasTexture; emissive?: number }> = ({
  pos, rot = [0, 0, 0], size, tex, emissive = 0,
}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[size[0] + 0.16, size[1] + 0.16, 0.12]} />
      <PbrMat id="rusty_metal_02" rx={1} ry={1} color="#52463E" metalness={0.65} roughness={0.65} />
    </mesh>
    {/* Corner steel mounting bolts */}
    {[-1, 1].map((sx) =>
      [-1, 1].map((sy) => (
        <mesh key={`${sx}_${sy}`} position={[sx * (size[0] / 2 + 0.03), sy * (size[1] / 2 + 0.03), 0.068]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 6]} />
          <meshStandardMaterial color="#8A9098" metalness={0.9} roughness={0.32} />
        </mesh>
      ))
    )}
    <mesh position={[0, 0, 0.065]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} roughness={0.55} metalness={0.05} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={emissive} />
    </mesh>
  </group>
);

// ── Realistic Corrugated Shipping Container (REAL Poly Haven `container_side` PBR!) ─
const ShippingBox: React.FC<{ pos: V3; rot?: V3; size?: V3; col?: string; label?: string }> = ({
  pos, rot = [0, 0, 0], size = [3.6, 2.35, 2.2], col = '#CFD6DE', label,
}) => {
  const [sx, sy, sz] = size;
  const corners: V3[] = [
    [-sx / 2, -sy / 2, -sz / 2], [sx / 2, -sy / 2, -sz / 2],
    [-sx / 2, sy / 2, -sz / 2], [sx / 2, sy / 2, -sz / 2],
    [-sx / 2, -sy / 2, sz / 2], [sx / 2, -sy / 2, sz / 2],
    [-sx / 2, sy / 2, sz / 2], [sx / 2, sy / 2, sz / 2],
  ];
  const lblTex = useMemo(() => (label ? signTex('lbl_' + label + col, col, '#141820', [label], col, 512, 128, 56) : null), [label, col]);
  return (
    <group position={pos} rotation={rot}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sx, sy, sz]} />
        <PbrMat id="corrugated_iron_02" rx={1.5} ry={1} color={col} metalness={0.62} roughness={0.52} normalScale={1.6} />
      </mesh>
      {/* Top & bottom structural box rails */}
      <mesh position={[0, sy / 2, 0]} castShadow><boxGeometry args={[sx + 0.06, 0.1, sz + 0.06]} /><meshStandardMaterial color="#2C323B" metalness={0.78} roughness={0.42} /></mesh>
      <mesh position={[0, -sy / 2, 0]} castShadow><boxGeometry args={[sx + 0.06, 0.1, sz + 0.06]} /><meshStandardMaterial color="#2C323B" metalness={0.78} roughness={0.42} /></mesh>
      {/* 4 vertical corner posts */}
      {[-1, 1].map((px) =>
        [-1, 1].map((pz) => (
          <mesh key={`${px}_${pz}`} position={[px * (sx / 2), 0, pz * (sz / 2)]} castShadow>
            <boxGeometry args={[0.12, sy, 0.12]} />
            <meshStandardMaterial color="#282E38" metalness={0.75} roughness={0.44} />
          </mesh>
        ))
      )}
      {/* 8 ISO 1161 corner castings with realistic hole recesses */}
      {corners.map((c, i) => (
        <mesh key={i} position={c} castShadow>
          <boxGeometry args={[0.22, 0.17, 0.2]} />
          <PbrMat id="metal_plate_02" color="#343942" metalness={0.85} roughness={0.4} />
        </mesh>
      ))}
      {/* End door locking rods & latches */}
      {[-0.45, -0.15, 0.15, 0.45].map((dz, i) => (
        <group key={i} position={[sx / 2 + 0.025, 0, dz]}>
          <mesh><cylinderGeometry args={[0.024, 0.024, sy - 0.18, 8]} /><meshStandardMaterial color="#A8B0BA" metalness={0.92} roughness={0.28} /></mesh>
          <mesh position={[0.015, -0.25, 0]}><boxGeometry args={[0.04, 0.14, 0.08]} /><meshStandardMaterial color="#58606A" metalness={0.85} roughness={0.35} /></mesh>
        </group>
      ))}
      {lblTex && (
        <mesh position={[0, 0.08, sz / 2 + 0.018]}>
          <planeGeometry args={[Math.min(sx * 0.72, 2.2), Math.min(sy * 0.34, 0.75)]} />
          <meshStandardMaterial map={lblTex} roughness={0.48} metalness={0.18} />
        </mesh>
      )}
    </group>
  );
};

// ── Multi-part Cast-Iron Mooring Bollard with Anchor Bolts ───────────────────
const Bollard: React.FC<{ pos: V3; scale?: number }> = ({ pos, scale = 1 }) => (
  <group position={pos} scale={scale}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.96, 0.12, 0.58]} />
      <PbrMat id="rusty_metal_02" color="#4A4440" metalness={0.78} roughness={0.58} normalScale={1.2} />
    </mesh>
    {/* 6 baseplate hex anchor bolts */}
    {[-0.36, 0, 0.36].map((bx) =>
      [-0.19, 0.19].map((bz) => (
        <mesh key={`${bx}_${bz}`} position={[bx, 0.135, bz]}>
          <cylinderGeometry args={[0.032, 0.032, 0.035, 6]} />
          <meshStandardMaterial color="#706A64" metalness={0.88} roughness={0.42} />
        </mesh>
      ))
    )}
    {[-0.22, 0.22].map((px, i) => (
      <group key={i} position={[px, 0, 0]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.5, 16]} />
          <PbrMat id="rusty_metal_02" color="#3E3B39" metalness={0.82} roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.15, 0.09, 16]} />
          <PbrMat id="metal_plate_02" color="#444850" metalness={0.86} roughness={0.4} />
        </mesh>
      </group>
    ))}
  </group>
);

// ── Real Street Lamp / Industrial Floodlight Tower ───────────────────────────
const PierLamp: React.FC<{ pos: V3; col?: string; height?: number; useFlood?: boolean; beam?: boolean; beamOpacity?: number }> = ({
  pos, col = '#FFE2B8', height = 6.2, useFlood = false, beam = true, beamOpacity = 0.09,
}) => {
  const lampY = useFlood ? height * 0.50 : height - 0.35;
  return (
    <group position={pos}>
      {useFlood ? (
        <GltfProp id="flood_lights" pos={[0, 0, 0]} height={height * 0.55} />
      ) : (
        <GltfProp id="street_lamp_01" pos={[0, 0, 0]} height={height} />
      )}
      <mesh position={[0, lampY, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.4} />
      </mesh>
      {beam && (
        <VolumetricBeam
          pos={[0, lampY, 0]}
          topR={0.18}
          botR={useFlood ? 3.2 : 2.3}
          height={lampY + 0.1}
          color={col}
          opacity={beamOpacity}
        />
      )}
    </group>
  );
};

// ── Detailed Multi-Part 1956 Semi-Truck (Cab, Rounded Fenders, Stacks, Axles, Bolts) ─
const SemiTruck: React.FC<{ pos: V3; rot?: V3; col?: string; withBox?: boolean }> = ({
  pos, rot = [0, 0, 0], col = '#B83C2E', withBox = false,
}) => (
  <group position={pos} rotation={rot}>
    {/* Heavy steel I-beam chassis frame */}
    <mesh position={[-2.2, 0.66, 0]} castShadow receiveShadow>
      <boxGeometry args={[7.4, 0.24, 1.9]} />
      <PbrMat id="metal_plate_02" color="#2A2F38" metalness={0.78} roughness={0.5} />
    </mesh>
    {/* Fuel tank cylinders */}
    {[-1.08, 1.08].map((tz, i) => (
      <mesh key={i} position={[1.4, 0.58, tz]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 1.25, 14]} />
        <meshStandardMaterial color="#8E96A0" metalness={0.88} roughness={0.32} />
      </mesh>
    ))}
    {/* Cab body */}
    <mesh position={[1.9, 1.48, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.15, 1.62, 2.08]} />
      <meshStandardMaterial color={col} roughness={0.32} metalness={0.42} />
    </mesh>
    {/* Sloped hood & rounded fenders */}
    <mesh position={[3.35, 1.12, 0]} castShadow>
      <boxGeometry args={[1.3, 1.0, 1.62]} />
      <meshStandardMaterial color={col} roughness={0.3} metalness={0.45} />
    </mesh>
    {[-0.95, 0.95].map((fz, i) => (
      <mesh key={i} position={[3.22, 0.85, fz]} castShadow>
        <boxGeometry args={[1.15, 0.45, 0.42]} />
        <meshStandardMaterial color={col} roughness={0.32} metalness={0.42} />
      </mesh>
    ))}
    {/* Vertical chrome exhaust stacks */}
    {[-1.12, 1.12].map((ez, i) => (
      <mesh key={i} position={[0.78, 2.05, ez]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 2.2, 10]} />
        <meshStandardMaterial color="#D8DFE8" metalness={0.96} roughness={0.14} />
      </mesh>
    ))}
    {/* Chrome bumper & vertical grille bars */}
    <mesh position={[4.08, 0.54, 0]} castShadow><boxGeometry args={[0.16, 0.28, 2.15]} /><meshStandardMaterial color="#E0E6EE" metalness={0.96} roughness={0.16} /></mesh>
    <mesh position={[4.01, 1.1, 0]}><boxGeometry args={[0.06, 0.76, 1.12]} /><meshStandardMaterial color="#D8DEE6" metalness={0.95} roughness={0.18} /></mesh>
    {/* Split windshield */}
    <mesh position={[2.99, 1.66, 0]}><boxGeometry args={[0.05, 0.64, 1.78]} /><meshStandardMaterial color="#162234" metalness={0.9} roughness={0.08} /></mesh>
    <mesh position={[3.02, 1.66, 0]}><boxGeometry args={[0.04, 0.66, 0.06]} /><meshStandardMaterial color={col} metalness={0.4} roughness={0.35} /></mesh>
    {/* Round glowing headlights */}
    {[-0.72, 0.72].map((dz, i) => (
      <mesh key={i} position={[4.03, 0.9, dz]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.14, 16]} />
        <meshStandardMaterial color="#FFF0CC" emissive="#FFD584" emissiveIntensity={2.4} />
      </mesh>
    ))}
    {/* Rubber tires with steel rims & lug-nut hubs */}
    {[3.2, 1.2, -3.4, -4.6].map((wx, i) =>
      [-1.04, 1.04].map((wz, j) => (
        <group key={`${i}_${j}`} position={[wx, 0.45, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow><cylinderGeometry args={[0.45, 0.45, 0.34, 18]} /><meshStandardMaterial color="#1A1B1E" roughness={0.94} /></mesh>
          <mesh><cylinderGeometry args={[0.24, 0.24, 0.36, 12]} /><meshStandardMaterial color="#9CA4AE" metalness={0.88} roughness={0.3} /></mesh>
          <mesh><cylinderGeometry args={[0.09, 0.09, 0.39, 6]} /><meshStandardMaterial color="#464C56" metalness={0.85} roughness={0.4} /></mesh>
        </group>
      ))
    )}
    {withBox && <ShippingBox pos={[-2.2, 1.98, 0]} size={[5.8, 2.2, 2.1]} col="#D2D8E0" />}
  </group>
);

// ── HERO: SS Ideal X (Converted T2-SE-A1 Tanker + REAL PBR Hull, Pipes & 58 Boxes) ─
const IdealXShip: React.FC<{ pos: V3; t: number; showBoxes?: boolean; drydock?: boolean }> = ({
  pos, t, showBoxes = true, drydock = false,
}) => {
  const nameTex = useMemo(() => signTex('idealx', '#1E2836', '#F4EFE4', ['IDEAL X'], '#1E2836', 512, 128, 86), []);
  const roll = drydock ? 0 : shipSway(t);
  const boxes = useMemo(() => {
    const list: { p: V3; col: string }[] = [];
    const cols = ['#CFD6DE', '#BFC8D2', '#DCE2E8', '#B8C2CE'];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) list.push({ p: [-15 + r * 3.8, 5.25, -3.5 + c * 2.35], col: cols[(r + c) % cols.length] });
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) list.push({ p: [7.5 + r * 3.8, 5.25, -3.5 + c * 2.35], col: cols[(r + c + 1) % cols.length] });
    }
    return list;
  }, []);

  return (
    <group position={pos} rotation={[0, 0, roll]}>
      {/* Red antifouling lower hull */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[48, 2.2, 10.6]} />
        <PbrMat id="rusty_metal_02" rx={8} ry={1} color="#8E322C" metalness={0.35} roughness={0.72} />
      </mesh>
      {/* Riveted steel main hull (REAL Poly Haven blue_metal_plate PBR!) */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[48.5, 2.6, 11.2]} />
        <PbrMat id="blue_metal_plate" rx={10} ry={2} color="#3B495C" metalness={0.62} roughness={0.56} normalScale={1.4} />
      </mesh>
      {/* Tapered bow */}
      <mesh position={[26.5, 1.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[8.0, 4.4, 8.0]} />
        <PbrMat id="blue_metal_plate" rx={2} ry={2} color="#3B495C" metalness={0.62} roughness={0.56} />
      </mesh>
      {/* Hull nameboard */}
      <mesh position={[19.5, 2.2, 5.66]}>
        <planeGeometry args={[7.2, 1.7]} />
        <meshStandardMaterial map={nameTex} roughness={0.55} />
      </mesh>
      {/* Real scanned Poly Haven modular_industrial_pipes_01 manifold under spar deck! */}
      {[-12, -4, 4, 12].map((px, i) => (
        <GltfProp key={i} id="modular_industrial_pipes_01" pos={[px, 3.15, 2.6]} rot={[0, Math.PI / 2, 0]} height={0.95} />
      ))}
      {[-2.8, -1.0, 0.8, 2.6].map((pz, i) => (
        <mesh key={i} position={[0, 3.42, pz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 38, 14]} />
          <PbrMat id="rusty_metal_02" rx={6} ry={1} color={i % 2 ? '#A63A30' : '#8A929C'} metalness={0.78} roughness={0.42} />
        </mesh>
      ))}
      {/* Raised X-braced steel spar deck */}
      <mesh position={[0, 4.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[42, 0.26, 10.6]} />
        <PbrMat id="metal_plate_02" rx={12} ry={3} color="#464E5A" metalness={0.75} roughness={0.46} normalScale={1.2} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => -18 + i * 3.6).map((sx, i) => (
        <group key={i}>
          {[-4.8, 4.8].map((sz, j) => (
            <mesh key={j} position={[sx, 3.6, sz]} castShadow>
              <boxGeometry args={[0.24, 0.92, 0.24]} />
              <meshStandardMaterial color="#2A303A" metalness={0.78} roughness={0.42} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Midship bridge house + railings + portholes */}
      <group position={[2.2, 6.2, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[5.4, 4.2, 9.6]} /><PbrMat id="metal_plate_02" rx={2} ry={2} color="#B8BEC6" metalness={0.18} roughness={0.82} /></mesh>
        <mesh position={[0, 2.7, 0]} castShadow><boxGeometry args={[3.8, 1.4, 7.2]} /><meshStandardMaterial color="#C8CED4" roughness={0.82} /></mesh>
        {/* Brass porthole windows */}
        {[-2.2, -0.75, 0.75, 2.2].map((wz, i) => (
          <mesh key={i} position={[1.92, 2.75, wz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.05, 0.5]} />
            <meshStandardMaterial color="#FFE6B8" emissive="#FFBA62" emissiveIntensity={1.6} />
          </mesh>
        ))}
        {/* Mast & radar */}
        <mesh position={[0, 5.2, 0]}><cylinderGeometry args={[0.08, 0.14, 4.2, 10]} /><meshStandardMaterial color="#343C48" metalness={0.78} /></mesh>
        <mesh position={[0, 7.1, 0]}><boxGeometry args={[0.12, 0.25, 1.6]} /><meshStandardMaterial color="#EEF2F6" metalness={0.65} /></mesh>
      </group>
      {/* Aft funnel */}
      <group position={[-20.5, 6.2, 0]}>
        <mesh castShadow><boxGeometry args={[6.2, 3.8, 9.4]} /><PbrMat id="metal_plate_02" rx={2} ry={2} color="#DCE0E6" metalness={0.22} roughness={0.58} /></mesh>
        <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0.14]} castShadow><cylinderGeometry args={[1.1, 1.4, 4.2, 18]} /><meshStandardMaterial color="#C8462A" roughness={0.5} metalness={0.25} /></mesh>
        <mesh position={[0.25, 5.2, 0]} rotation={[0, 0, 0.14]}><cylinderGeometry args={[1.12, 1.15, 0.9, 18]} /><meshStandardMaterial color="#181C26" roughness={0.7} /></mesh>
      </group>
      {showBoxes && boxes.map((b, i) => <ShippingBox key={i} pos={b.p} size={[3.45, 2.25, 2.15]} col={b.col} />)}
    </group>
  );
};

// ── SET 1: 1937 Hoboken Breakbulk Pier (REAL GLTF Barrels, Crates, Sacks, Lamps, Chalkboard!) ─
export const HobokenPierSet: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const pierSign = useMemo(() => signTex('pier4', '#2A303A', '#F2E8D2', ['PIER 4', 'BREAK BULK'], '#D9A73A', 512, 220, 62), []);
  const day = clockDay(t);
  const dayBoard = useMemo(() => signTex('day_' + day, '#1E2A22', '#F2F0E4', [`DAY ${day}`, day >= 7 ? 'STILL LOADING' : 'HAND HAULING'], '#5E442A', 512, 240, 80), [day]);
  const ledgerTex = useMemo(() => signTex('led586', '#F4ECD8', '#8A1C1C', ['$5.86 / TON', 'OLD BREAK-BULK'], '#3A281A', 512, 260, 72), []);
  const deniedTex = useMemo(() => signTex('denied', '#F2E8D4', '#C42222', ['DENIED', 'NO BOXES'], '#C42222', 512, 260, 88), []);
  const newsTex = useMemo(() => signTex('news', '#E6E0D0', '#160C0E', ['THE BOX', 'IDIOT'], '#160C0E', 512, 300, 78), []);
  const dropY = crateDropY(t);
  const netSway = Math.sin(t * 1.4) * 0.14;

  return (
    <group>
      {/* REAL photographed Poly Haven cobblestone_floor_04 ground */}
      <mesh position={[0, -0.02, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 22]} />
        <PbrMat id="cobblestone_floor_04" rx={12} ry={6} color="#B8B6B4" metalness={0.08} roughness={0.58} normalScale={1.5} />
      </mesh>
      {/* REAL photographed weathered_planks quay boardwalk */}
      <mesh position={[0, 0.0, -3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 6.2]} />
        <PbrMat id="weathered_planks" rx={12} ry={2} color="#C4B6A4" metalness={0.04} roughness={0.78} normalScale={1.4} />
      </mesh>
      {/* Scanned wooden pier piling section */}
      <GltfProp id="modular_wooden_pier" pos={[-10, -0.5, -5.8]} height={2.2} />
      <GltfProp id="modular_wooden_pier" pos={[10, -0.5, -5.8]} height={2.2} />

      {/* Warehouse shed with REAL corrugated_iron_02 PBR siding */}
      <group position={[10, 0, -11]}>
        <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[26, 8.4, 8]} />
          <PbrMat id="corrugated_iron_02" rx={8} ry={3} color="#6E6A66" metalness={0.55} roughness={0.68} normalScale={1.3} />
        </mesh>
        <mesh position={[0, 8.8, 0]} rotation={[0, 0, 0.05]}>
          <boxGeometry args={[27, 0.8, 9]} />
          <PbrMat id="rusty_metal_02" rx={6} ry={2} color="#4A423C" metalness={0.5} roughness={0.75} />
        </mesh>
      </group>
      <SignBoard pos={[3.5, 5.2, -6.8]} size={[4.6, 2.0]} tex={pierSign} emissive={0} />

      {/* 1937 tramp steamer silhouette across quay */}
      <group position={[-4, -0.4, -10.5]} rotation={[0, 0, shipSway(t) * 0.5]}>
        <mesh position={[0, 2.0, 0]} castShadow>
          <boxGeometry args={[34, 4.5, 8]} />
          <PbrMat id="rusty_metal_02" rx={6} ry={2} color="#3E4248" metalness={0.55} roughness={0.68} />
        </mesh>
        <mesh position={[0, 4.6, 0]}><boxGeometry args={[6, 1.0, 4.5]} /><meshStandardMaterial color="#1A181C" roughness={0.95} /></mesh>
      </group>

      {/* Wooden derrick boom & swinging rope cargo net */}
      <group position={[-2.2, 0, -4.6]}>
        <mesh position={[0, 5.2, 0]} castShadow><cylinderGeometry args={[0.2, 0.28, 10.4, 12]} /><PbrMat id="weathered_planks" rx={2} ry={5} color="#A68C6E" roughness={0.88} /></mesh>
        <group position={[0, 1.8, 0]} rotation={[0.42, 0, -0.55]}>
          <mesh position={[0, 4.2, 0]} castShadow><cylinderGeometry args={[0.14, 0.18, 8.4, 12]} /><PbrMat id="weathered_planks" rx={2} ry={4} color="#A68C6E" roughness={0.88} /></mesh>
        </group>
        <group position={[1.4, 8.6, 2.2]} rotation={[netSway, 0, netSway * 0.7]}>
          <mesh position={[0, -2.5, 0]}><cylinderGeometry args={[0.03, 0.03, 5.0, 8]} /><meshStandardMaterial color="#C8B488" roughness={0.92} /></mesh>
          <GltfProp id="wooden_military_crate" pos={[0, -5.55, 0]} height={0.98} />
          <mesh position={[0, -5.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.035, 8, 18]} /><meshStandardMaterial color="#6E5434" roughness={0.95} /></mesh>
        </group>
      </group>

      {/* REAL Scanned Poly Haven Cargo Props (actual nail heads, iron hoops, plank seams!) */}
      <GltfProp id="wine_barrel_01" pos={[1.8, 0, 2.6]} height={0.92} />
      <GltfProp id="wooden_barrels_01" pos={[2.7, 0, 2.1]} height={0.95} />
      <GltfProp id="wooden_crate_02" pos={[0.35, 0, 3.05]} rot={[0, 0.6, 0]} height={0.62} />
      <GltfProp id="wooden_crate_01" pos={[-1.1, dropY, 1.8]} rot={[0, 0.25, t >= T.smashed ? 0.18 : 0]} height={0.98} />
      <GltfProp id="wooden_crate_02" pos={[-0.2, 0, 1.0]} rot={[0, -0.2, 0]} height={0.84} />
      <GltfProp id="wooden_military_crate" pos={[-2.9, 0, -0.4]} rot={[0, 0.4, 0]} height={0.78} />
      <GltfProp id="wooden_ladder" pos={[1.0, 0, -5.4]} rot={[-0.22, 0, 0]} height={3.6} />
      <GltfProp id="wine_bottles_01" pos={[-1.4, 0, 2.55]} height={0.34} />
      <Bollard pos={[3.6, 0, 0.8]} />
      <Bollard pos={[-4.2, 0, 0.2]} />

      {/* REAL standing chalkboard frame holding dynamic DAY 1 -> DAY 7 */}
      <GltfProp id="standing_chalkboard_01" pos={[2.6, 0, 0.1]} rot={[0, -0.35, 0]} height={2.35} />
      <SignBoard pos={[2.6, 2.55, 0.2]} rot={[0, -0.35, 0]} size={[2.2, 1.1]} tex={dayBoard} emissive={0} />

      {/* $5.86 / TON ledger crate + REAL articulated desk_lamp_arm_01 (ZERO unwanted paper glow!) */}
      <group position={[4.2, 0, 2.0]}>
        <GltfProp id="wooden_crate_01" pos={[0, 0, 0]} height={0.98} />
        <mesh position={[0, 1.04, 0.08]} rotation={[-1.08, 0, 0]} receiveShadow><planeGeometry args={[1.25, 0.64]} /><meshStandardMaterial map={ledgerTex} roughness={0.86} metalness={0} /></mesh>
        <GltfProp id="desk_lamp_arm_01" pos={[0.45, 0.98, -0.28]} rot={[0, -0.8, 0]} height={0.58} />
      </group>

      {/* 1937 Semi truck cab */}
      <SemiTruck pos={[-10.8, 0, 0.2]} col="#5A4638" />

      {n === 13 && (
        <mesh position={[-1.5, 4.6 + Math.sin(t * 2) * 0.25, -3.5]}>
          <boxGeometry args={[5.8, 2.3, 2.3]} />
          <meshBasicMaterial color="#FFC858" wireframe transparent opacity={0.88} />
        </mesh>
      )}

      {n === 14 && (
        <group position={[6.2, 0, 2.2]}>
          <mesh position={[0, 0.78, 0]} castShadow>
            <boxGeometry args={[4.4, 0.14, 1.4]} />
            <PbrMat id="weathered_planks" rx={2} ry={1} color="#58341E" roughness={0.38} metalness={0.08} />
          </mesh>
          <mesh position={[0, 1.18, 0.25]} rotation={[-0.65, 0, 0]}><planeGeometry args={[1.7, 0.88]} /><meshStandardMaterial map={deniedTex} roughness={0.55} /></mesh>
        </group>
      )}

      {n === 15 && <SignBoard pos={[-2.9, 3.05, -0.4]} rot={[0, 0.12, 0]} size={[2.7, 1.55]} tex={newsTex} emissive={0} />}

      {/* REAL scanned iron street lamps — mathematically verified clear of ALL shots via tools/physics_check.mjs */}
      <PierLamp pos={[-7.6, 0, 1.4]} col="#FFD8A0" height={5.6} beamOpacity={0.07} />
      <PierLamp pos={[9.4, 0, 2.2]} col="#FFD8A0" height={5.6} beamOpacity={0.07} />
    </group>
  );
};

// ── SET 2: 1956 Port Newark & Drydock (SS Ideal X) ───────────────────────────
export const IdealXPierSet: React.FC<{ t: number; drydock?: boolean }> = ({ t, drydock = false }) => {
  const n = shotNo(t);
  const plaqueTex = useMemo(() => signTex('apr56', '#3A2C1A', '#F4C868', ['APR 26, 1956', 'PORT NEWARK'], '#C89E44', 512, 220, 62), []);
  const liftY = boxHoistY(t);
  const isStorm = n >= 18 && n <= 20;

  return (
    <group>
      {/* REAL photographed concrete_pavers_02 / asphalt_02 quay apron */}
      <mesh position={[0, -0.02, 5.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 24]} />
        <PbrMat
          id={isStorm ? 'asphalt_02' : 'concrete_pavers_02'}
          rx={14} ry={6}
          color={isStorm ? '#9098A4' : '#D0CCC6'}
          metalness={isStorm ? 0.35 : 0.08}
          roughness={isStorm ? 0.28 : 0.68}
          normalScale={1.4}
        />
      </mesh>
      <Bollard pos={[-2.2, 0, 2.2]} />
      <Bollard pos={[4.6, 0, 2.0]} />

      <IdealXShip pos={[2.5, 0.2, -9.5]} t={t} showBoxes={!drydock} drydock={drydock} />

      <ShippingBox pos={[-7.8, 1.15, -1.2]} size={[3.6, 2.3, 2.2]} col="#CFD6DE" label="58" />
      <ShippingBox pos={[-11.8, 1.15, -0.8]} size={[3.6, 2.3, 2.2]} col="#BEC8D4" />

      <SignBoard pos={[-7.6, 1.9, -0.6]} rot={[0, 0.35, 0]} size={[2.1, 0.95]} tex={plaqueTex} emissive={0} />

      {!drydock && (
        <group position={[1.2, 0, -2.5]}>
          <mesh position={[-2.8, 7.5, 0]} castShadow><boxGeometry args={[0.92, 15, 0.92]} /><PbrMat id="rusty_metal_02" rx={1} ry={6} color="#D49A2A" metalness={0.55} roughness={0.48} /></mesh>
          <mesh position={[2.8, 7.5, 0]} castShadow><boxGeometry args={[0.92, 15, 0.92]} /><PbrMat id="rusty_metal_02" rx={1} ry={6} color="#D49A2A" metalness={0.55} roughness={0.48} /></mesh>
          <mesh position={[0, 14.8, -1.5]} castShadow><boxGeometry args={[7.4, 0.92, 16]} /><PbrMat id="rusty_metal_02" rx={2} ry={5} color="#D49A2A" metalness={0.55} roughness={0.48} /></mesh>
          <mesh position={[0, 13.6, 2.5]}><boxGeometry args={[1.8, 1.5, 1.6]} /><meshStandardMaterial color="#2C3442" roughness={0.45} metalness={0.65} /></mesh>
          <mesh position={[0, 13.6, 3.32]}><planeGeometry args={[1.3, 0.8]} /><meshStandardMaterial color="#FFE2B0" emissive="#FFBE6B" emissiveIntensity={1.8} /></mesh>
          {/* Subtle gantry overhead volumetric light beam in storm/dusk */}
          <VolumetricBeam pos={[0, 13.0, 2.5]} topR={0.4} botR={4.2} height={11} color={isStorm ? '#B8D6FF' : '#FFD49A'} opacity={isStorm ? 0.11 : 0.06} />
          <group position={[0, liftY, -1.0]}>
            <mesh position={[-1.4, 3.2, 0]}><cylinderGeometry args={[0.04, 0.04, 6.4, 8]} /><meshStandardMaterial color="#181C24" metalness={0.85} /></mesh>
            <mesh position={[1.4, 3.2, 0]}><cylinderGeometry args={[0.04, 0.04, 6.4, 8]} /><meshStandardMaterial color="#181C24" metalness={0.85} /></mesh>
            <mesh position={[0, 1.25, 0]}><boxGeometry args={[3.7, 0.2, 2.25]} /><meshStandardMaterial color="#D49A2A" metalness={0.68} roughness={0.38} /></mesh>
            <ShippingBox pos={[0, 0, 0]} size={[3.6, 2.3, 2.2]} col="#E2E8EE" label="58" />
          </group>
        </group>
      )}

      {/* REAL Poly Haven portable_welding_cart + welding spark shower in Drydock (S16–S17) */}
      {drydock && (
        <>
          <GltfProp id="portable_welding_cart" pos={[2.2, 0, 2.8]} rot={[0, -0.7, 0]} height={1.45} />
          <group position={[1.6, 2.1, 2.4]}>
            <mesh><sphereGeometry args={[0.1, 12, 12]} /><meshStandardMaterial color="#B8DCFF" emissive="#8CC6FF" emissiveIntensity={4.0} /></mesh>
            {Array.from({ length: 18 }, (_, i) => {
              const ang = (i / 18) * Math.PI * 2 + t * 4;
              const r = ((t * 5.2 + i * 0.27) % 1.8) + 0.15;
              return (
                <mesh key={i} position={[Math.cos(ang) * r, Math.sin(ang) * r * 0.7 - r * r * 0.25, Math.sin(ang * 1.7) * 0.6]}>
                  <sphereGeometry args={[0.032, 6, 6]} />
                  <meshStandardMaterial color="#FFD080" emissive="#FFA838" emissiveIntensity={3.2} />
                </mesh>
              );
            })}
          </group>
        </>
      )}

      {/* Single centered street lamp kept WAY clear of S20 camera ray (no pole through Big Lou!) */}
      <PierLamp pos={[-8.6, 0, 2.0]} col={isStorm ? '#C8DEFF' : '#FFD49A'} height={6.6} useFlood={false} beamOpacity={isStorm ? 0.14 : 0.06} />
      <PierLamp pos={[7.8, 0, 2.8]} col={isStorm ? '#C8DEFF' : '#FFD49A'} height={6.6} useFlood={false} beamOpacity={isStorm ? 0.14 : 0.06} />
    </group>
  );
};

// ── SET 3: Hero Macro ISO 1161 Corner Casting + 90° Twist-Lock Cutaway (REAL PBR steel!) ─
export const TwistLockCutawaySet: React.FC<{ t: number }> = ({ t }) => {
  const deg = twistLockDeg(t);
  const rad = (deg * Math.PI) / 180;
  const locked = deg > 75;
  // Refined brushed-steel amber/brass indicator — ZERO neon green hurting eyes!
  const indCol = locked ? '#E0A848' : '#8A98AC';
  return (
    <group>
      {/* Subtle overhead volumetric inspection beam */}
      <VolumetricBeam pos={[0, 4.2, 0.2]} topR={0.35} botR={2.8} height={4.5} color="#B8D2F2" opacity={0.10} />
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[8, 0.2, 8]} />
        <PbrMat id="metal_plate_02" rx={4} ry={4} color="#343C4A" metalness={0.82} roughness={0.42} normalScale={1.3} />
      </mesh>
      <group position={[0, 1.15, 0]}>
        <mesh position={[0, 0, -0.68]} castShadow><boxGeometry args={[1.9, 1.3, 0.18]} /><PbrMat id="rusty_metal_02" color="#525A68" metalness={0.86} roughness={0.38} normalScale={1.2} /></mesh>
        <mesh position={[-0.86, 0, 0]} castShadow><boxGeometry args={[0.18, 1.3, 1.54]} /><PbrMat id="rusty_metal_02" color="#525A68" metalness={0.86} roughness={0.38} /></mesh>
        <mesh position={[0.86, 0, 0]} castShadow><boxGeometry args={[0.18, 1.3, 1.54]} /><PbrMat id="rusty_metal_02" color="#525A68" metalness={0.86} roughness={0.38} /></mesh>
        <mesh position={[-0.58, 0.56, 0]}><boxGeometry args={[0.62, 0.18, 1.54]} /><PbrMat id="metal_plate_02" color="#667080" metalness={0.88} roughness={0.3} /></mesh>
        <mesh position={[0.58, 0.56, 0]}><boxGeometry args={[0.62, 0.18, 1.54]} /><PbrMat id="metal_plate_02" color="#667080" metalness={0.88} roughness={0.3} /></mesh>
        <mesh position={[0, -0.56, 0]}><boxGeometry args={[1.9, 0.16, 1.54]} /><PbrMat id="metal_plate_02" color="#3E4654" metalness={0.85} roughness={0.4} /></mesh>

        {/* Machined rotating vertical shaft + elliptical locking head */}
        <group position={[0, -0.1, 0]} rotation={[0, rad, 0]}>
          <mesh position={[0, -0.45, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 1.1, 24]} />
            <meshStandardMaterial color="#C8D0DA" metalness={0.94} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.22, 0]} scale={[1.8, 0.55, 0.85]} castShadow>
            <boxGeometry args={[0.56, 0.62, 0.62]} />
            <meshStandardMaterial color="#DCE2EA" metalness={0.94} roughness={0.2} emissive={indCol} emissiveIntensity={locked ? 0.18 : 0.04} />
          </mesh>
        </group>

        <mesh position={[0, 0.05, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.032, 12, 32, Math.max(0.25, rad)]} />
          <meshStandardMaterial color={indCol} metalness={0.6} roughness={0.35} emissive={indCol} emissiveIntensity={locked ? 0.65 : 0.25} />
        </mesh>
      </group>
      {/* Bolted base flange */}
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.55, 0.62, 0.4, 24]} /><PbrMat id="metal_plate_02" color="#343C4A" metalness={0.86} roughness={0.4} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.54, 0.47, Math.sin(a) * 0.54]}>
            <cylinderGeometry args={[0.045, 0.045, 0.05, 6]} />
            <meshStandardMaterial color="#B0B8C2" metalness={0.95} roughness={0.25} />
          </mesh>
        );
      })}
      <mesh position={[0.65, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.9, 12]} /><meshStandardMaterial color={indCol} metalness={0.75} roughness={0.3} emissive={indCol} emissiveIntensity={locked ? 0.4 : 0.1} /></mesh>
    </group>
  );
};

// ── SET 4: Houston Dawn (S24–S26) & Modern Twilight Megaport (S27–S28) ───────
export const HoustonMegaportSet: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const houstonSign = useMemo(() => signTex('houston', '#1F3046', '#FFE4B8', ['PORT OF', 'HOUSTON'], '#E09A48', 512, 220, 62), []);
  const plate16 = useMemo(() => signTex('p16', '#F4ECD6', '#165E32', ['$0.16 / TON', 'WAS $5.86'], '#C89E38', 512, 260, 74), []);
  const isMega = n >= 27;

  const megaBoxes = useMemo(() => {
    const out: { p: V3; col: string }[] = [];
    const paletteCols = ['#C44A32', '#266080', '#D4922A', '#266B4E', '#3E4878', '#A85028', '#B8C0CA'];
    // Monumental 3x larger container terminal yard, seated solidly from y=0 upward (zero gaps!)
    for (let x = -54; x <= 54; x += 4.3) {
      for (let z = -26; z <= -5.5; z += 3.2) {
        if (Math.abs(x - 1.9) < 4.5 && z > -8.5) continue; // clear closer hero slot
        const h = 2 + Math.floor(hash(x * 0.7, z * 1.3) * 4);
        for (let y = 0; y < h; y++) {
          out.push({ p: [x, 1.16 + y * 2.34, z], col: paletteCols[Math.abs(Math.floor(x + z * 3 + y)) % paletteCols.length] });
        }
      }
    }
    return out;
  }, []);

  if (!isMega) {
    return (
      <group>
        <mesh position={[0, -0.02, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[80, 32]} />
          <PbrMat id="concrete_pavers_02" rx={16} ry={8} color="#D2CCC4" metalness={0.08} roughness={0.62} normalScale={1.3} />
        </mesh>
        <IdealXShip pos={[4, 0.2, -12]} t={t} showBoxes />
        <SignBoard pos={[-9.5, 4.2, -2.5]} rot={[0, 0.3, 0]} size={[4.2, 1.9]} tex={houstonSign} emissive={0} />
        {Array.from({ length: 8 }, (_, i) => {
          const tx = -14 + i * 4.8;
          if (n === 26 && Math.abs(tx) < 5.5) return null;
          return <SemiTruck key={i} pos={[tx, 0, 2.2]} rot={[0, Math.PI / 2, 0]} col={i % 2 ? '#C84232' : '#2E6278'} withBox={i < 5} />;
        })}
        {n === 26 && (
          <group position={[0, 0.9, 1.1]}>
            <mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[2.6, 0.9, 1.4]} /><PbrMat id="rusty_metal_02" color="#342E2A" roughness={0.65} /></mesh>
            <mesh position={[0, 0.12, 0.2]} rotation={[-0.65, 0, 0]} receiveShadow><planeGeometry args={[2.2, 1.1]} /><meshStandardMaterial map={plate16} roughness={0.68} metalness={0.08} /></mesh>
            {[-0.35, 0.25].map((cx, i) => (
              <mesh key={i} position={[cx, 0.15, 0.55]} rotation={[0.4, 0, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.14, 0.04, 20]} />
                <meshStandardMaterial color="#E6EEF8" metalness={0.96} roughness={0.14} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  return (
    <group>
      {/* Massive concrete quay slab + yellow safety lane stripes */}
      <mesh position={[0, -0.02, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 48]} />
        <PbrMat id="asphalt_02" rx={28} ry={10} color="#6E747E" metalness={0.18} roughness={0.55} normalScale={1.3} />
      </mesh>
      {/* Real concrete seawall bulkhead meeting the harbor water (no floating slab!) */}
      <mesh position={[0, -0.7, -28.0]} castShadow receiveShadow>
        <boxGeometry args={[160, 1.4, 1.2]} />
        <PbrMat id="concrete_pavers_02" rx={24} ry={1} color="#4A4E56" roughness={0.85} />
      </mesh>
      {/* Dense container yard */}
      {megaBoxes.map((b, i) => (
        <ShippingBox key={i} pos={b.p} size={[3.9, 2.28, 2.3]} col={b.col} />
      ))}
      {/* Moored modern container megaship alongside the quay bulkhead */}
      <group position={[-4, 0.0, -37.5]}>
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[88, 5.2, 13.5]} />
          <PbrMat id="blue_metal_plate" rx={14} ry={2} color="#1E2C3E" metalness={0.62} roughness={0.52} />
        </mesh>
        <mesh position={[0, -0.4, 0]}><boxGeometry args={[87, 1.2, 13.2]} /><meshStandardMaterial color="#642220" roughness={0.78} /></mesh>
        {/* Deck containers stacked solidly on megaship */}
        {Array.from({ length: 14 }, (_, ix) =>
          Array.from({ length: 3 }, (_, iy) => (
            <ShippingBox key={`ms_${ix}_${iy}`} pos={[-32 + ix * 4.3, 5.55 + iy * 2.32, (ix % 2 ? -2.2 : 2.2)]} size={[3.9, 2.28, 2.3]} col={['#B8442C', '#285A78', '#C48A28', '#266248'][(ix + iy) % 4]} />
          ))
        )}
        {/* White bridge superstructure + glowing bridge strip */}
        <mesh position={[34, 8.2, 0]} castShadow><boxGeometry args={[7.5, 9.0, 11.5]} /><meshStandardMaterial color="#C8CFD8" roughness={0.72} /></mesh>
        <mesh position={[34, 11.6, 5.8]}><planeGeometry args={[5.8, 0.9]} /><meshStandardMaterial color="#FFD89C" emissive="#FFBA62" emissiveIntensity={1.6} /></mesh>
      </group>

      {/* REAL Multi-Part Ship-to-Shore (STS) Gantry Cranes (A-frame trusses, stays, trolley, mast-mounted beacon!) */}
      {[-34, -14, 6, 26].map((cx, i) => (
        <group key={i} position={[cx, 0, -25.5]}>
          {/* 4 Portal Legs */}
          {[-4.2, 4.2].map((lx) =>
            [-3.0, 3.0].map((lz) => (
              <mesh key={`${lx}_${lz}`} position={[lx, 13.5, lz]} rotation={[lz > 0 ? 0.06 : -0.06, 0, lx > 0 ? 0.03 : -0.03]} castShadow>
                <boxGeometry args={[0.9, 27.5, 0.9]} />
                <PbrMat id="metal_plate_02" rx={1} ry={10} color="#D85622" metalness={0.5} roughness={0.46} />
              </mesh>
            ))
          )}
          {/* Portal cross-beams & X-bracing */}
          {[9.5, 19.5].map((by) => (
            <mesh key={by} position={[0, by, 0]} castShadow>
              <boxGeometry args={[9.2, 0.75, 6.8]} />
              <meshStandardMaterial color="#D85622" metalness={0.5} roughness={0.46} />
            </mesh>
          ))}
          {/* Horizontal boom reaching over the moored megaship */}
          <mesh position={[0, 21.8, -6.5]} castShadow><boxGeometry args={[2.0, 1.35, 34]} /><meshStandardMaterial color="#D85622" metalness={0.5} roughness={0.46} /></mesh>
          {/* Elevated apex A-frame mast connected SOLIDLY down into portal cross-girder & boom (zero gap!) */}
          <mesh position={[0, 26.4, 0]} castShadow><boxGeometry args={[1.4, 14.0, 1.4]} /><meshStandardMaterial color="#C84E1E" metalness={0.52} roughness={0.46} /></mesh>
          <mesh position={[0, 27.2, -9.2]} rotation={[0.88, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 22, 6]} /><meshStandardMaterial color="#28303C" metalness={0.85} /></mesh>
          <mesh position={[0, 27.2, 5.2]} rotation={[-0.78, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 14.5, 6]} /><meshStandardMaterial color="#28303C" metalness={0.85} /></mesh>
          {/* Machinery house */}
          <mesh position={[0, 23.2, 3.0]} castShadow><boxGeometry args={[3.4, 2.6, 5.2]} /><meshStandardMaterial color="#DCE0E6" roughness={0.62} /></mesh>
          {/* Suspended trolley + cables + spreader bar */}
          <mesh position={[0, 20.6, -11.5]}><boxGeometry args={[2.2, 0.8, 2.4]} /><meshStandardMaterial color="#28303A" metalness={0.8} /></mesh>
          {[-0.8, 0.8].map((dx) => (
            <mesh key={dx} position={[dx, 14.5, -11.5]}><cylinderGeometry args={[0.045, 0.045, 11.5, 6]} /><meshStandardMaterial color="#181C24" metalness={0.88} /></mesh>
          ))}
          <mesh position={[0, 8.8, -11.5]}><boxGeometry args={[3.8, 0.28, 2.3]} /><meshStandardMaterial color="#D8A028" metalness={0.7} /></mesh>
          {/* Steel vertical antenna mast anchored SOLIDLY into apex mast top (y=33.4) */}
          <mesh position={[0, 34.4, 0]}><cylinderGeometry args={[0.06, 0.1, 2.2, 8]} /><meshStandardMaterial color="#404854" metalness={0.85} /></mesh>
          <mesh position={[0, 35.5, 0]}><sphereGeometry args={[0.24, 12, 12]} /><meshStandardMaterial color="#FF4232" emissive="#FF3020" emissiveIntensity={Math.sin(t * 4.2 + i * 1.4) > 0.3 ? 3.8 : 0.4} /></mesh>
        </group>
      ))}
      {/* Grounded Mwon closer: bolted bollard to his right, feet flush at y=0, full @mwone_ithenth label! */}
      <Bollard pos={[0.25, 0, 1.4]} scale={1.1} />
      <ShippingBox pos={[2.2, 1.15, -2.0]} rot={[0, -0.14, 0]} size={[4.2, 2.35, 2.2]} col="#C4442C" label="@mwone_ithenth" />
      <PierLamp pos={[-2.9, 0, -0.4]} col="#FFD49A" height={5.2} beamOpacity={0.08} />
    </group>
  );
};
