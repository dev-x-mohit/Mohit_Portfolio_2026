'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LAND_MASK_BASE64, LAND_MASK_W, LAND_MASK_H } from '@/lib/landMask';

export const GLOBE_RADIUS = 5.2;
export const JAIPUR_COORDS = { lat: 26.91, lon: 75.79 } as const;

const CITIES: readonly [string, number, number][] = [
  ['LONDON', 51.5, -0.1],
  ['NEW YORK', 40.7, -74],
  ['SINGAPORE', 1.35, 103.8],
  ['TOKYO', 35.7, 139.7],
  ['SYDNEY', -33.9, 151.2],
];

export function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function createCrispDotTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.92)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(cv);
}

interface OrbitalGlobeProps {
  reducedMotion: boolean;
  globeGroupRef: React.RefObject<THREE.Group | null>;
  jaipurLocalPos: THREE.Vector3;
}

export default function OrbitalGlobe({
  reducedMotion,
  globeGroupRef,
  jaipurLocalPos,
}: OrbitalGlobeProps) {
  const globeMeshRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const travelerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const resources = useMemo(() => {
    const sprite = createCrispDotTexture();

    // 1. Dimensional indigo-lavender sphere with directional lighting & Fresnel rim
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 0.996, 64, 48);
    const globeUniforms = {
      uTime: { value: 0 },
      uShadowColor: { value: new THREE.Color('#13193B') },
      uMidColor: { value: new THREE.Color('#283370') },
      uLitColor: { value: new THREE.Color('#424E9E') },
      uRimPeriwinkle: { value: new THREE.Color('#7279F7') },
      uRimPowder: { value: new THREE.Color('#91C9FF') },
      uRimPeach: { value: new THREE.Color('#FFAA91') },
    };

    const globeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: globeUniforms,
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
        uniform float uTime;
        uniform vec3 uShadowColor;
        uniform vec3 uMidColor;
        uniform vec3 uLitColor;
        uniform vec3 uRimPeriwinkle;
        uniform vec3 uRimPowder;
        uniform vec3 uRimPeach;
        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.45, 0.55, 0.7));

          float ndotl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
          float ndotv = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.2);

          // Rich dimensional surface shading
          vec3 body = mix(uShadowColor, uMidColor, smoothstep(0.15, 0.65, ndotl));
          body = mix(body, uLitColor, smoothstep(0.6, 1.0, ndotl) * 0.65);

          // Specular sheen
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.22;
          body += uRimPowder * spec;

          // Atmospheric blue-violet rim + controlled peach reflection on lower-right limb
          float peachBias = smoothstep(0.05, 0.85, N.x * 0.7 - N.y * 0.45);
          vec3 rimColor = mix(uRimPeriwinkle, uRimPowder, ndotl * 0.65);
          rimColor = mix(rimColor, uRimPeach, peachBias * 0.45);

          float pulse = 0.95 + 0.05 * sin(uTime * 0.6);
          vec3 col = body + rimColor * fresnel * 1.25 * pulse;

          gl_FragColor = vec4(col, mix(0.92, 0.99, fresnel));
        }
      `,
    });

    // 2. Restrained outer atmospheric halo
    const haloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.075, 48, 36);
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColorA: { value: new THREE.Color('#7279F7') },
        uColorB: { value: new THREE.Color('#91C9FF') },
        uColorC: { value: new THREE.Color('#FFAA91') },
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
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.8);
          float warm = smoothstep(-0.1, 0.85, N.x - N.y * 0.4);
          vec3 col = mix(uColorA, uColorB, 0.45);
          col = mix(col, uColorC, warm * 0.35);
          gl_FragColor = vec4(col, rim * 0.42);
        }
      `,
    });

    // 3. Visible latitude & longitude graticules
    const gratPts: THREE.Vector3[] = [];
    const seg = 96;
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let i = 0; i < seg; i++) {
        gratPts.push(
          latLonToVec3(lat, (i / seg) * 360 - 180, GLOBE_RADIUS * 1.002),
          latLonToVec3(lat, ((i + 1) / seg) * 360 - 180, GLOBE_RADIUS * 1.002)
        );
      }
    }
    for (let lon = -180; lon < 180; lon += 30) {
      for (let i = 0; i < 48; i++) {
        gratPts.push(
          latLonToVec3(-90 + (i / 48) * 180, lon, GLOBE_RADIUS * 1.002),
          latLonToVec3(-90 + ((i + 1) / 48) * 180, lon, GLOBE_RADIUS * 1.002)
        );
      }
    }
    const gratGeo = new THREE.BufferGeometry().setFromPoints(gratPts);
    const gratMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#91C9FF'),
      transparent: true,
      opacity: 0.2,
    });

    // 4. Uniform Fibonacci-sphere dotted world-map continents (even spacing, no polar bunching)
    const bin = atob(LAND_MASK_BASE64);
    const isLandAt = (lat: number, lon: number): boolean => {
      const y = Math.min(LAND_MASK_H - 1, Math.max(0, Math.floor((90 - lat) / 2)));
      const normLon = ((((lon + 180) % 360) + 360) % 360);
      const x = Math.min(LAND_MASK_W - 1, Math.max(0, Math.floor(normLon / 2)));
      const k = y * LAND_MASK_W + x;
      return ((bin.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1) === 1;
    };

    const landPts: number[] = [];
    const landColors: number[] = [];
    const cMist = new THREE.Color('#EAE9FF');
    const cPowder = new THREE.Color('#91C9FF');
    const cLavender = new THREE.Color('#C9B9FF');
    const cPeach = new THREE.Color('#FFAA91');

    const TOTAL_SAMPLES = 13500;
    const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      const yUnit = 1 - (i / (TOTAL_SAMPLES - 1)) * 2; // +1 to -1
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = GOLDEN_ANGLE * i;

      const lat = (Math.asin(yUnit) * 180) / Math.PI;
      const lon = ((Math.atan2(Math.sin(theta), Math.cos(theta)) * 180) / Math.PI);

      if (isLandAt(lat, lon)) {
        const px = -GLOBE_RADIUS * 1.006 * radiusAtY * Math.cos(theta);
        const py = GLOBE_RADIUS * 1.006 * yUnit;
        const pz = GLOBE_RADIUS * 1.006 * radiusAtY * Math.sin(theta);
        // Align lon with latLonToVec3: theta = (lon + 180) * PI / 180
        const p = latLonToVec3(lat, lon, GLOBE_RADIUS * 1.006);
        void px;
        void py;
        void pz;
        landPts.push(p.x, p.y, p.z);

        const hash = (i * 2654435761) & 255;
        const c =
          hash < 16
            ? cPeach
            : hash < 115
            ? cMist
            : hash < 205
            ? cPowder
            : cLavender;
        landColors.push(c.r, c.g, c.b);
      }
    }
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPts, 3));
    landGeo.setAttribute('color', new THREE.Float32BufferAttribute(landColors, 3));
    const landMat = new THREE.PointsMaterial({
      size: 3.1,
      sizeAttenuation: false,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      alphaTest: 0.12,
      depthWrite: false,
    });

    // 5. Great-circle arcs + traveling peach markers
    const arcMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#C9B9FF'),
      transparent: true,
      opacity: 0.52,
    });
    const endpointPts: THREE.Vector3[] = [];
    const arcCurves: THREE.QuadraticBezierCurve3[] = [];
    const arcLines = CITIES.map(([, lat, lon]) => {
      const dest = latLonToVec3(lat, lon, GLOBE_RADIUS * 1.006);
      endpointPts.push(dest);
      const mid = jaipurLocalPos
        .clone()
        .add(dest)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + jaipurLocalPos.distanceTo(dest) * 0.36);
      const curve = new THREE.QuadraticBezierCurve3(jaipurLocalPos, mid, dest);
      arcCurves.push(curve);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
      return new THREE.Line(geo, arcMat);
    });

    const endpointGeo = new THREE.BufferGeometry().setFromPoints(endpointPts);
    const endpointMat = new THREE.PointsMaterial({
      color: new THREE.Color('#91C9FF'),
      size: 5.0,
      sizeAttenuation: false,
      map: sprite,
      transparent: true,
      alphaTest: 0.12,
      depthWrite: false,
    });

    const travelerGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const travelerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFAA91') });

    // 6. Jaipur pin + pulsing peach ring
    const pinDotGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const pinDotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFAA91') });
    const pulseRingGeo = new THREE.RingGeometry(0.16, 0.23, 36);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFAA91'),
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    return {
      sprite,
      globeGeo,
      globeMat,
      haloGeo,
      haloMat,
      gratGeo,
      gratMat,
      landGeo,
      landMat,
      arcLines,
      arcMat,
      arcCurves,
      endpointGeo,
      endpointMat,
      travelerGeo,
      travelerMat,
      pinDotGeo,
      pinDotMat,
      pulseRingGeo,
      pulseRingMat,
    };
  }, [jaipurLocalPos]);

  useEffect(() => {
    if (pulseRingRef.current) {
      const normal = jaipurLocalPos.clone().normalize();
      pulseRingRef.current.position.copy(normal.clone().multiplyScalar(GLOBE_RADIUS * 1.014));
      pulseRingRef.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        normal
      );
    }
  }, [jaipurLocalPos]);

  useEffect(() => {
    return () => {
      resources.sprite.dispose();
      resources.globeGeo.dispose();
      resources.globeMat.dispose();
      resources.haloGeo.dispose();
      resources.haloMat.dispose();
      resources.gratGeo.dispose();
      resources.gratMat.dispose();
      resources.landGeo.dispose();
      resources.landMat.dispose();
      resources.arcLines.forEach((l) => l.geometry.dispose());
      resources.arcMat.dispose();
      resources.endpointGeo.dispose();
      resources.endpointMat.dispose();
      resources.travelerGeo.dispose();
      resources.travelerMat.dispose();
      resources.pinDotGeo.dispose();
      resources.pinDotMat.dispose();
      resources.pulseRingGeo.dispose();
      resources.pulseRingMat.dispose();
    };
  }, [resources]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (globeMeshRef.current) {
      const mat = globeMeshRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = reducedMotion ? 0 : t;
    }

    if (pulseRingRef.current) {
      const ringMat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      if (reducedMotion) {
        pulseRingRef.current.scale.setScalar(1.2);
        ringMat.opacity = 0.72;
      } else {
        const k = (t * 0.55) % 1;
        pulseRingRef.current.scale.setScalar(1 + k * 0.95);
        ringMat.opacity = 0.88 * (1 - k);
      }
    }

    resources.arcCurves.forEach((curve, i) => {
      const mesh = travelerRefs.current[i];
      if (!mesh) return;
      const u = reducedMotion ? 0.5 : (t * 0.24 + i * 0.21) % 1;
      curve.getPointAt(u, tempVec);
      mesh.position.copy(tempVec);
    });
  });

  return (
    <group ref={globeGroupRef}>
      <mesh ref={globeMeshRef} geometry={resources.globeGeo} material={resources.globeMat} />
      <mesh geometry={resources.haloGeo} material={resources.haloMat} />
      <lineSegments geometry={resources.gratGeo} material={resources.gratMat} />
      <points geometry={resources.landGeo} material={resources.landMat} />

      {resources.arcLines.map((line, i) => (
        <primitive key={CITIES[i][0]} object={line} />
      ))}
      <points geometry={resources.endpointGeo} material={resources.endpointMat} />

      {resources.arcCurves.map((_, i) => (
        <mesh
          key={`tr-${CITIES[i][0]}`}
          ref={(el) => {
            travelerRefs.current[i] = el;
          }}
          geometry={resources.travelerGeo}
          material={resources.travelerMat}
        />
      ))}

      <mesh position={jaipurLocalPos} geometry={resources.pinDotGeo} material={resources.pinDotMat} />
      <mesh
        ref={pulseRingRef}
        geometry={resources.pulseRingGeo}
        material={resources.pulseRingMat}
      />
    </group>
  );
}
