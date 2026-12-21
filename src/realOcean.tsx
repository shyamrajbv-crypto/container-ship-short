// Realistic animated GLSL multi-wave ocean with Fresnel sky reflection, sun specular glitter, & foam crests.
// Works deterministically as a pure function of time `t` on headless WebGL2 (swangle/ANGLE).
import React, { useMemo } from 'react';
import * as THREE from 'three';

type Props = {
  t: number;
  skyTop: string;
  skyHor: string;
  sunCol: string;
  sunDir: [number, number, number];
  deepCol: string;
  shallowCol: string;
  y?: number;
};

export const RealOcean: React.FC<Props> = ({
  t, skyTop, skyHor, sunCol, sunDir, deepCol, shallowCol, y = -0.55,
}) => {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSkyTop: { value: new THREE.Color(skyTop) },
        uSkyHor: { value: new THREE.Color(skyHor) },
        uSunCol: { value: new THREE.Color(sunCol) },
        uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
        uDeep: { value: new THREE.Color(deepCol) },
        uShallow: { value: new THREE.Color(shallowCol) },
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float x = wp.x;
          float z = wp.z;
          float w1 = sin(x * 0.14 + uTime * 1.15) * 0.14;
          float w2 = cos(z * 0.21 + uTime * 0.92 + x * 0.08) * 0.11;
          float w3 = sin((x * 0.37 - z * 0.29) + uTime * 1.65) * 0.05;
          wp.y += w1 + w2 + w3;
          float dx = cos(x * 0.14 + uTime * 1.15) * 0.14 * 0.14 - sin(z * 0.21 + uTime * 0.92 + x * 0.08) * 0.11 * 0.08;
          float dz = -sin(z * 0.21 + uTime * 0.92 + x * 0.08) * 0.11 * 0.21 - cos((x * 0.37 - z * 0.29) + uTime * 1.65) * 0.05 * 0.29;
          vNormal = normalize(vec3(-dx, 1.0, -dz));
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyHor;
        uniform vec3 uSunCol;
        uniform vec3 uSunDir;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec2 uv = vWorldPos.xz;
          float n1 = noise(uv * 0.55 + vec2(uTime * 0.22, uTime * 0.14));
          float n2 = noise(uv * 1.45 - vec2(uTime * 0.31, -uTime * 0.24));
          float n3 = noise(uv * 3.1 + vec2(-uTime * 0.4, uTime * 0.35));
          vec3 N = normalize(vNormal + vec3((n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.14 + (n3 - 0.5) * 0.08, 0.0, (n2 - 0.5) * 0.22 + (n3 - 0.5) * 0.12));
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
          vec3 R = reflect(-V, N);
          vec3 skyRef = mix(uSkyHor, uSkyTop, pow(clamp(R.y * 1.4, 0.0, 1.0), 0.7));
          vec3 baseWater = mix(uDeep, uShallow, clamp(n1 * 0.6 + n2 * 0.4, 0.0, 1.0));
          vec3 col = mix(baseWater, skyRef, clamp(0.18 + fres * 0.82, 0.0, 0.96));
          vec3 H = normalize(V + uSunDir);
          float spec = pow(max(dot(N, H), 0.0), 180.0);
          float broadSpec = pow(max(dot(N, H), 0.0), 28.0);
          col += uSunCol * (spec * 3.2 + broadSpec * 0.38);
          float foam = smoothstep(0.76, 0.92, n1 * 0.55 + n2 * 0.45);
          col = mix(col, vec3(0.86, 0.91, 0.96), foam * 0.22);
          float dist = length(cameraPosition - vWorldPos);
          float fogF = smoothstep(35.0, 260.0, dist);
          col = mix(col, uSkyHor, fogF * 0.78);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  mat.uniforms.uTime.value = t;
  mat.uniforms.uSkyTop.value.set(skyTop);
  mat.uniforms.uSkyHor.value.set(skyHor);
  mat.uniforms.uSunCol.value.set(sunCol);
  mat.uniforms.uSunDir.value.set(...sunDir).normalize();
  mat.uniforms.uDeep.value.set(deepCol);
  mat.uniforms.uShallow.value.set(shallowCol);

  return (
    <mesh position={[0, y, -24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[900, 900, 96, 96]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};
