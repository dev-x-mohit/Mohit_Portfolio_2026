'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LAND_MASK_BASE64, LAND_MASK_W, LAND_MASK_H } from '@/lib/landMask';
import { HIE_TUNABLES } from './stages.data';
import type { TimelineSnapshot } from './useStageTimeline';

function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function createDotTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.88)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(cv);
}

export interface GlobeProps {
  snapshotRef: React.MutableRefObject<TimelineSnapshot>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  lowQuality: boolean;
  reducedMotion: boolean;
}

export const GLOBE_CENTER = new THREE.Vector3(0.35, -1.1, -10.5);
export const ORBIT_RADIUS = HIE_TUNABLES.globeRadius * 1.42;

export default function Globe({
  snapshotRef,
  pointerRef,
  isMobile,
  lowQuality,
  reducedMotion,
}: GlobeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const R = HIE_TUNABLES.globeRadius;
    const sprite = createDotTexture();

    // Dimensional Fresnel sphere (softly lit in background)
    const sphereGeo = new THREE.SphereGeometry(R * 0.994, 48, 36);
    const sphereMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uOpacity: { value: 0.92 },
        uRimColor: { value: new THREE.Color('#7fb2ff') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uRimColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.4, 0.5, 0.75));
          float ndotl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
          vec3 base = mix(vec3(0.10, 0.14, 0.34), vec3(0.24, 0.30, 0.62), ndotl);
          vec3 col = base + uRimColor * fresnel * 0.72;
          gl_FragColor = vec4(col, uOpacity * mix(0.88, 0.98, fresnel));
        }
      `,
    });

    // Subtle outer atmospheric halo (toned down for architectural clarity)
    const haloGeo = new THREE.SphereGeometry(R * 1.07, 36, 28);
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0.16 },
        uColor: { value: new THREE.Color('#b7a6f5') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 3.0);
          gl_FragColor = vec4(uColor, rim * uOpacity);
        }
      `,
    });

    // Reuse Hero's Fibonacci-sphere dotted world map
    const bin = atob(LAND_MASK_BASE64);
    const isLandAt = (lat: number, lon: number): boolean => {
      const y = Math.min(LAND_MASK_H - 1, Math.max(0, Math.floor((90 - lat) / 2)));
      const normLon = (((lon + 180) % 360) + 360) % 360;
      const x = Math.min(LAND_MASK_W - 1, Math.max(0, Math.floor(normLon / 2)));
      const k = y * LAND_MASK_W + x;
      return ((bin.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1) === 1;
    };

    const landPts: number[] = [];
    const landColors: number[] = [];
    const cMist = new THREE.Color('#f2f0ff');
    const cBlue = new THREE.Color('#7fb2ff');
    const cLav = new THREE.Color('#b7a6f5');
    const cPeach = new THREE.Color('#ffa287');

    const totalSamples = isMobile || lowQuality ? 6500 : 11000;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < totalSamples; i++) {
      const yUnit = 1 - (i / (totalSamples - 1)) * 2;
      const theta = goldenAngle * i;
      const lat = (Math.asin(yUnit) * 180) / Math.PI;
      const lon = (Math.atan2(Math.sin(theta), Math.cos(theta)) * 180) / Math.PI;

      if (isLandAt(lat, lon)) {
        const p = latLonToVec3(lat, lon, R * 1.005);
        landPts.push(p.x, p.y, p.z);
        const hash = (i * 2654435761) & 255;
        const c =
          hash < 18 ? cPeach : hash < 110 ? cMist : hash < 195 ? cBlue : cLav;
        landColors.push(c.r, c.g, c.b);
      }
    }

    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPts, 3));
    landGeo.setAttribute('color', new THREE.Float32BufferAttribute(landColors, 3));
    const landMat = new THREE.PointsMaterial({
      size: isMobile ? 3.0 : 3.6,
      sizeAttenuation: false,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      alphaTest: 0.1,
      depthWrite: false,
    });

    return {
      sprite,
      sphereGeo,
      sphereMat,
      haloGeo,
      haloMat,
      landGeo,
      landMat,
    };
  }, [isMobile, lowQuality]);

  useEffect(() => {
    return () => {
      assets.sprite.dispose();
      assets.sphereGeo.dispose();
      assets.sphereMat.dispose();
      assets.haloGeo.dispose();
      assets.haloMat.dispose();
      assets.landGeo.dispose();
      assets.landMat.dispose();
    };
  }, [assets]);

  const targetRim = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const snap = snapshotRef.current;

    if (spinRef.current && !reducedMotion) {
      spinRef.current.rotation.y += dt * 0.045;
    }

    // Subtle mouse parallax (4-8px equivalent)
    if (groupRef.current) {
      const baseX = isMobile ? 0.35 : GLOBE_CENTER.x;
      const baseY = isMobile ? -1.8 : GLOBE_CENTER.y;
      const px = pointerRef.current.x * 0.14;
      const py = pointerRef.current.y * 0.1;
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        baseX + px,
        0.08
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        baseY + py,
        0.08
      );
      groupRef.current.position.z = GLOBE_CENTER.z;
    }

    // Dim globe during afterglow (04 -> 05)
    const dim = 1 - snap.afterglow * 0.55;
    /* eslint-disable react-hooks/immutability -- R3F mutates Three.js shader uniforms in useFrame */
    assets.sphereMat.uniforms.uOpacity.value = 0.94 * dim;
    assets.haloMat.uniforms.uOpacity.value = 0.56 * dim;
    assets.landMat.opacity = 0.94 * dim;

    targetRim.set(snap.accent);
    assets.sphereMat.uniforms.uRimColor.value.lerp(targetRim, 0.08);
    assets.haloMat.uniforms.uColor.value.lerp(targetRim, 0.08);
    /* eslint-enable react-hooks/immutability */
  });

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0.35 : GLOBE_CENTER.x, isMobile ? -1.8 : GLOBE_CENTER.y, GLOBE_CENTER.z]}
    >
      <group ref={spinRef}>
        <mesh geometry={assets.sphereGeo} material={assets.sphereMat} />
        <mesh geometry={assets.haloGeo} material={assets.haloMat} />
        <points geometry={assets.landGeo} material={assets.landMat} />
      </group>
    </group>
  );
}
