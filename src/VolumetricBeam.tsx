// Soft-edge GLSL volumetric light shaft (god-ray cone) — subtle, realistic, zero harsh edges.
// Uses Fresnel edge falloff + smooth vertical attenuation so only soft dust-lit air reads.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './cues';

type Props = {
  pos: V3;
  rot?: V3;
  topR?: number;
  botR?: number;
  height?: number;
  color?: string;
  opacity?: number;
};

export const VolumetricBeam: React.FC<Props> = ({
  pos,
  rot = [0, 0, 0],
  topR = 0.22,
  botR = 2.4,
  height = 5.6,
  color = '#FFD8A0',
  opacity = 0.11,
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            float fres = abs(dot(normalize(vNormal), normalize(vViewPos)));
            float edge = pow(fres, 1.85);
            float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
            float alpha = edge * vert * uOpacity;
            gl_FragColor = vec4(uColor * alpha, alpha);
          }
        `,
      }),
    []
  );
  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uOpacity.value = opacity;

  return (
    <mesh position={[pos[0], pos[1] - height / 2, pos[2]]} rotation={rot} userData={{ auditSkip: true }}>
      <cylinderGeometry args={[topR, botR, height, 28, 1, true]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};
