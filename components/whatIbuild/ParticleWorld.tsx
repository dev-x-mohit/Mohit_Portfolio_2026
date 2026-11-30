'use client';

import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* 17^3 so the lattice world fills every point cleanly with 28% fewer GPU vertices */
const COUNT = 4913;

const COLORS = [
  new THREE.Color('#FFAA91'), // world 01 - sunset peach (SaaS & AI)
  new THREE.Color('#91C9FF'), // world 02 - powder blue  (Open Source)
  new THREE.Color('#C9B9FF'), // world 03 - lunar lavender (Web & Mobile)
];

/* ---------- tiny seeded RNG so the shapes are stable ---------- */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Vec3 = [number, number, number];

/* World 01 - SaaS & AI: five stacked data layers + vertical connectors */
function stackShape(i: number, rnd: () => number): Vec3 {
  const layers = 5;
  const gap = 0.62;
  if (rnd() < 0.1) {
    // vertical "pipes" linking the layers
    const k = i % 4;
    const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
    return [Math.cos(ang) * 0.95, (rnd() - 0.5) * gap * (layers - 1), Math.sin(ang) * 0.95];
  }
  const layer = i % layers;
  const y = (layer - (layers - 1) / 2) * gap;
  const a = rnd() * Math.PI * 2;
  const rim = rnd() < 0.32;
  const r = rim ? 1.6 : 1.6 * Math.sqrt(rnd());
  return [Math.cos(a) * r, y + (rnd() - 0.5) * 0.03, Math.sin(a) * r];
}

/* World 02 - Open Source: a clean cubic lattice (modules / functions / tests) */
function latticeShape(i: number): Vec3 {
  const n = 17;
  const x = i % n;
  const y = Math.floor(i / n) % n;
  const z = Math.floor(i / (n * n));
  const s = 1.55 / 8;
  return [(x - 8) * s, (y - 8) * s, (z - 8) * s];
}

/* World 03 - Web & Mobile: a browser plane + a phone plane in front */
function rectPoint(w: number, h: number, border: number, rnd: () => number): [number, number] {
  if (rnd() < border) {
    const p = rnd() * (2 * w + 2 * h);
    if (p < w) return [p - w / 2, h / 2];
    if (p < 2 * w) return [p - w - w / 2, -h / 2];
    if (p < 2 * w + h) return [-w / 2, p - 2 * w - h / 2];
    return [w / 2, p - 2 * w - h - h / 2];
  }
  return [(rnd() - 0.5) * w, (rnd() - 0.5) * h];
}

function devicesShape(rnd: () => number): Vec3 {
  if (rnd() < 0.62) {
    const [x, y] = rectPoint(2.65, 1.7, 0.34, rnd);
    // thin "toolbar" strip across the top of the browser
    const bar = rnd() < 0.08;
    return [x - 0.45, bar ? 0.66 : y + 0.08, -0.22];
  }
  const [x, y] = rectPoint(0.82, 1.58, 0.4, rnd);
  return [x + 1.02, y - 0.14, 0.38];
}

/* ---------- shaders ---------- */
const vertexShader = /* glsl */ `
  attribute vec3 aA;
  attribute vec3 aB;
  attribute vec3 aC;
  attribute float aRand;
  uniform float uProgress;
  uniform float uSize;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    float t = clamp(uProgress, 0.0, 2.0);

    // Plateau 1 (World 01): 0.00 -> 0.35 (solid stack)
    // Transition 1->2:       0.35 -> 0.72 (late destruction, fast construction)
    // Plateau 2 (World 02): 0.72 -> 1.24 (solid middle cube break time)
    // Transition 2->3:       1.24 -> 1.58 (late destruction, fast construction)
    // Plateau 3 (World 03): 1.58 -> 2.00 (solid web + mobile)
    float t12 = smoothstep(0.35, 0.72, t);
    float t23 = smoothstep(1.24, 1.58, t);

    // Quadratic ease-out (fast construction, zero pow(0.0) NaN risk on Windows ANGLE/WebGL)
    float inv12 = 1.0 - t12;
    float inv23 = 1.0 - t23;
    float e12 = 1.0 - inv12 * inv12;
    float e23 = 1.0 - inv23 * inv23;

    vec3 p = mix(aA, aB, e12);
    p = mix(p, aC, e23);

    // Asymmetric scatter: zero on all 3 plateaus, brief flare on transitions
    float s12 = max(0.0, sin(t12 * 3.14159265));
    float s23 = max(0.0, sin(t23 * 3.14159265));
    float b12 = (s12 * s12) * (1.0 - smoothstep(0.42, 0.92, t12));
    float b23 = (s23 * s23) * (1.0 - smoothstep(0.42, 0.92, t23));
    float burst = b12 + b23;

    vec3 dir = normalize(vec3(sin(aRand * 40.0), cos(aRand * 57.0), sin(aRand * 23.0)) + 0.001);
    p += dir * burst * (0.45 + aRand * 1.35);
    p.y += sin(uTime * 0.8 + aRand * 6.2831) * 0.02;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (1.0 / -mv.z) * (0.6 + aRand * 0.8);
    vAlpha = 0.55 + 0.45 * (1.0 - burst * 0.5);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(uColor, a * vAlpha);
  }
`;

function Cloud({
  progress,
  dolly,
}: {
  progress: MutableRefObject<number>;
  dolly?: MutableRefObject<number>;
}) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const smooth = useRef(0);
  const spin = useRef(0);
  const tint = useMemo(() => new THREE.Color(), []);

  const geometry = useMemo(() => {
    const rA = mulberry32(11);
    const rB = mulberry32(23);
    const rC = mulberry32(37);
    const rR = mulberry32(101);
    const A = new Float32Array(COUNT * 3);
    const B = new Float32Array(COUNT * 3);
    const C = new Float32Array(COUNT * 3);
    const R = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      A.set(stackShape(i, rA), i * 3);
      B.set(latticeShape(i), i * 3);
      C.set(devicesShape(rC), i * 3);
      R[i] = rR();
    }
    // keep rB referenced for future shape variations
    void rB;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(A.slice(), 3));
    g.setAttribute('aA', new THREE.BufferAttribute(A, 3));
    g.setAttribute('aB', new THREE.BufferAttribute(B, 3));
    g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(R, 1));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uSize: { value: 17 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uColor: { value: COLORS[0].clone() },
    }),
    []
  );

  useFrame((state, dt) => {
    const m = material.current;
    const g = group.current;
    if (!m || !g) return;

    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 6.0, dt);
    const p = smooth.current;

    m.uniforms.uProgress.value = p;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uPixelRatio.value = state.viewport.dpr;

    const i = Math.min(Math.floor(p), 1);
    tint.copy(COLORS[i]).lerp(COLORS[i + 1], THREE.MathUtils.clamp(p - i, 0, 1));
    m.uniforms.uColor.value.copy(tint);

    // worlds 01-02 slowly orbit, world 03 turns cleanly to face the viewer and sways
    const faceFront = THREE.MathUtils.smoothstep(p, 1.24, 1.58);
    spin.current += dt * 0.22 * (1 - faceFront);
    const sway = Math.sin(state.clock.elapsedTime * 0.35) * 0.22;
    const targetY = spin.current * (1 - faceFront) + sway * faceFront;
    const targetX = 0.34 * (1 - faceFront) + 0.04 * faceFront;

    const isWide = state.size.width >= 1024;
    const isMobile = state.size.width < 640;
    const targetScale = isWide ? 1 : isMobile ? 0.56 : 0.74;
    const targetPosY = isWide ? 0 : isMobile ? 1.22 : 0.9;

    g.position.x = THREE.MathUtils.lerp(g.position.x, isWide ? 1.05 : 0, 0.1);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetPosY, 0.1);
    const nextScale = THREE.MathUtils.lerp(g.scale.x, targetScale, 0.1);
    g.scale.setScalar(nextScale);

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY + state.pointer.x * 0.22, 0.1);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX - state.pointer.y * 0.15, 0.1);

    // Exit beat dolly push (0 -> 1): camera pushes forward 6.4 -> 4.6, FOV 45 -> 60
    const d = dolly ? dolly.current : 0;
    const cam = state.camera as THREE.PerspectiveCamera;
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, 6.4 - d * 1.8, 0.14);
    const nextFov = THREE.MathUtils.lerp(cam.fov, 45 + d * 15, 0.14);
    if (Math.abs(cam.fov - nextFov) > 0.02) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    m.uniforms.uSize.value = 17 + d * 4;
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function ParticleWorld({
  progress,
  active,
  dolly,
}: {
  progress: MutableRefObject<number>;
  active: boolean;
  dolly?: MutableRefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.4], fov: 45 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      frameloop={active ? 'always' : 'never'}
      aria-hidden
    >
      <Cloud progress={progress} dolly={dolly} />
    </Canvas>
  );
}
