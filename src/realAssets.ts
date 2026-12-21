// Real photorealistic CC0 Poly Haven asset manager (GLTF models, PBR texture sets, 360° HDRIs).
// Guarantees everything is downloaded & cached cleanly via staticFile() before Remotion captures frame 0.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { staticFile } from 'remotion';

export const HDRI_IDS = ['dusk', 'hoboken', 'night', 'dawn', 'twilight'] as const;
export type HdriId = (typeof HDRI_IDS)[number];

export const TEX_IDS = [
  'container_side',
  'corrugated_iron_02',
  'blue_metal_plate',
  'rusty_metal_02',
  'cobblestone_floor_04',
  'weathered_planks',
  'concrete_pavers_02',
  'asphalt_02',
  'metal_plate_02',
] as const;
export type TexId = (typeof TEX_IDS)[number];

export const MODEL_IDS = [
  'wooden_barrels_01',
  'wine_barrel_01',
  'wooden_crate_01',
  'wooden_crate_02',
  'wooden_military_crate',
  'cement_bag',
  'street_lamp_01',
  'caged_hanging_light',
  'desk_lamp_arm_01',
  'standing_chalkboard_01',
  'flood_lights',
  'portable_welding_cart',
  'modular_industrial_pipes_01',
  'modular_wooden_pier',
  'wine_bottles_01',
  'wooden_ladder',
] as const;
export type ModelId = (typeof MODEL_IDS)[number];

export type PbrTexSet = {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  aoMap?: THREE.Texture;
};

type ModelEntry = { scene: THREE.Group; size: THREE.Vector3; minY: number; cx: number; cz: number };

const gltfCache = new Map<string, ModelEntry>();
const texCache = new Map<string, PbrTexSet>();
const hdrCache = new Map<string, THREE.DataTexture>();
let loadedPromise: Promise<void> | null = null;

function configureTex(t: THREE.Texture, isColor: boolean, rx = 1, ry = 1) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

function loadTex(url: string, isColor: boolean): Promise<THREE.Texture | undefined> {
  const loader = new THREE.TextureLoader();
  return new Promise((resolve) => {
    loader.load(
      url,
      (t) => resolve(configureTex(t, isColor)),
      undefined,
      () => resolve(undefined)
    );
  });
}

async function loadPbrSet(id: TexId) {
  const base = `assets/tex/${id}`;
  const [map, normalMap, roughnessMap, aoMap] = await Promise.all([
    loadTex(staticFile(`${base}/diff.jpg`), true),
    loadTex(staticFile(`${base}/nor.jpg`), false),
    loadTex(staticFile(`${base}/rough.jpg`), false),
    loadTex(staticFile(`${base}/ao.jpg`), false),
  ]);
  if (map) {
    texCache.set(id, { map, normalMap, roughnessMap, aoMap });
  }
}

async function loadModel(id: ModelId) {
  const loader = new GLTFLoader();
  const url = staticFile(`assets/models/${id}/${id}.gltf`);
  return new Promise<void>((resolve) => {
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
          }
        });
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        gltfCache.set(id, { scene: root, size, minY: box.min.y, cx: center.x, cz: center.z });
        resolve();
      },
      undefined,
      () => resolve()
    );
  });
}

async function loadHdri(id: HdriId) {
  const loader = new RGBELoader();
  const url = staticFile(`assets/hdri/${id}.hdr`);
  return new Promise<void>((resolve) => {
    loader.load(
      url,
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        hdrCache.set(id, tex);
        resolve();
      },
      undefined,
      () => resolve()
    );
  });
}

export function ensureRealAssets(): Promise<void> {
  if (loadedPromise) return loadedPromise;
  loadedPromise = Promise.all([
    ...HDRI_IDS.map((id) => loadHdri(id)),
    ...TEX_IDS.map((id) => loadPbrSet(id)),
    ...MODEL_IDS.map((id) => loadModel(id)),
  ]).then(() => undefined);
  return loadedPromise;
}

export function getHdri(id: HdriId): THREE.DataTexture | undefined {
  return hdrCache.get(id);
}

export function clonePbrSet(id: TexId, rx = 1, ry = 1): PbrTexSet | undefined {
  const src = texCache.get(id);
  if (!src) return undefined;
  const dup = (t?: THREE.Texture, isColor = false) => {
    if (!t) return undefined;
    const c = t.clone();
    c.wrapS = c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.anisotropy = 8;
    c.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    c.needsUpdate = true;
    return c;
  };
  return {
    map: dup(src.map, true)!,
    normalMap: dup(src.normalMap, false),
    roughnessMap: dup(src.roughnessMap, false),
    aoMap: dup(src.aoMap, false),
  };
}

export function cloneModel(id: ModelId, targetHeight?: number): THREE.Group | null {
  const entry = gltfCache.get(id);
  if (!entry) return null;
  const wrapper = new THREE.Group();
  const clone = entry.scene.clone(true);
  const scale = targetHeight && entry.size.y > 0.001 ? targetHeight / entry.size.y : 1;
  clone.scale.setScalar(scale);
  // Center X/Z AND flush-ground Y so multi-part kits NEVER offset poles into camera rays or float!
  clone.position.set(-entry.cx * scale, -entry.minY * scale, -entry.cz * scale);
  wrapper.add(clone);
  return wrapper;
}
