'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface WaveLayerConfig {
  yOffset: number;
  zOffset: number;
  rotX: number;
  speed: number;
  phase: number;
  amp: number;
  freq: number;
  opacity: number;
  colorA: string;
  colorB: string;
  crestColor: string;
}

const WAVE_LAYERS: readonly WaveLayerConfig[] = [
  {
    yOffset: -4.45,
    zOffset: -2.4,
    rotX: -0.58,
    speed: 0.36,
    phase: 0.0,
    amp: 0.88,
    freq: 0.24,
    opacity: 0.56,
    colorA: '#151B3B',
    colorB: '#7279F7',
    crestColor: '#C9B9FF',
  },
  {
    yOffset: -4.9,
    zOffset: -0.6,
    rotX: -0.52,
    speed: 0.5,
    phase: 2.2,
    amp: 0.76,
    freq: 0.31,
    opacity: 0.66,
    colorA: '#151B3B',
    colorB: '#91C9FF',
    crestColor: '#FFAA91',
  },
  {
    yOffset: -5.35,
    zOffset: 1.2,
    rotX: -0.46,
    speed: 0.64,
    phase: 4.5,
    amp: 0.64,
    freq: 0.38,
    opacity: 0.74,
    colorA: '#090D22',
    colorB: '#7279F7',
    crestColor: '#EAE9FF',
  },
];

interface HeroWavesProps {
  reducedMotion: boolean;
}

export default function HeroWaves({ reducedMotion }: HeroWavesProps) {
  const { size } = useThree();
  const isMobile = size.width < 768;

  const layers = useMemo(() => {
    const segX = isMobile ? 72 : 128;
    const segY = isMobile ? 16 : 24;
    const geo = new THREE.PlaneGeometry(42, 4.6, segX, segY);

    const items = WAVE_LAYERS.map((cfg) => {
      const uniforms = {
        uTime: { value: 0 },
        uSpeed: { value: cfg.speed },
        uPhase: { value: cfg.phase },
        uAmp: { value: cfg.amp },
        uFreq: { value: cfg.freq },
        uOpacity: { value: cfg.opacity },
        uColorA: { value: new THREE.Color(cfg.colorA) },
        uColorB: { value: new THREE.Color(cfg.colorB) },
        uCrestColor: { value: new THREE.Color(cfg.crestColor) },
      };

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms,
        vertexShader: `
          uniform float uTime;
          uniform float uSpeed;
          uniform float uPhase;
          uniform float uAmp;
          uniform float uFreq;
          varying vec2 vUv;
          varying float vCrest;
          varying float vRightMask;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float t = uTime * uSpeed + uPhase;

            // Keep left side (behind headline/CTAs) calm and low; let crests rise behind globe
            vRightMask = smoothstep(-10.0, 6.0, pos.x);
            float localAmp = uAmp * (0.45 + 0.75 * vRightMask);

            float w1 = sin(pos.x * uFreq + t) * localAmp;
            float w2 = cos(pos.x * (uFreq * 1.55) - t * 0.72 + pos.y * 0.6) * (localAmp * 0.42);
            float disp = (w1 + w2) * sin(uv.y * 3.14159265);

            pos.y += disp + vRightMask * 0.45 * uv.y;
            pos.z += cos(pos.x * uFreq * 0.8 + t) * 0.55 * uv.y;

            vCrest = clamp((disp / max(0.001, localAmp * 1.4)) * 0.5 + 0.5, 0.0, 1.0);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uOpacity;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uCrestColor;
          varying vec2 vUv;
          varying float vCrest;
          varying float vRightMask;

          void main() {
            float ribbonMask = sin(vUv.y * 3.14159265);
            float edgeSheen = smoothstep(0.65, 0.98, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
            float sideFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);

            vec3 baseGrad = mix(uColorA, uColorB, pow(vUv.y, 1.15));
            float travelHighlight = 0.5 + 0.5 * sin(vUv.x * 6.2831 - uTime * 0.55);
            vec3 col = mix(
              baseGrad,
              uCrestColor,
              edgeSheen * (0.55 + 0.45 * vCrest * travelHighlight)
            );

            float alpha = uOpacity * ribbonMask * sideFade * (0.65 + 0.35 * vRightMask);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });

      return { cfg, mat, uniforms };
    });

    return { geo, items };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      layers.geo.dispose();
      layers.items.forEach((item) => item.mat.dispose());
    };
  }, [layers]);

  useFrame((state) => {
    const t = reducedMotion ? 1.2 : state.clock.elapsedTime;
    layers.items.forEach((item) => {
      item.uniforms.uTime.value = t;
    });
  });

  return (
    <group>
      {layers.items.map((item, idx) => (
        <mesh
          key={idx}
          geometry={layers.geo}
          material={item.mat}
          position={[0, item.cfg.yOffset, item.cfg.zOffset]}
          rotation={[item.cfg.rotX, 0, 0]}
        />
      ))}
    </group>
  );
}
