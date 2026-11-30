'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { HIE_COLORS, type PartId } from './stages.data';
import type { TimelineSnapshot } from './useStageTimeline';
import { GLOBE_CENTER, ORBIT_RADIUS } from './Globe';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function subRange(val: number, start: number, end: number): number {
  const t = clamp01((val - start) / Math.max(end - start, 1e-5));
  return t * t * (3 - 2 * t);
}

function createSoftHaloTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.48)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(cv);
}

function createFresnelMaterial(colorHex: string, opacity = 0.72) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uDim: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uDim;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.0);
        vec3 base = uColor * 0.24;
        vec3 col = base + uColor * fresnel * 1.15;
        gl_FragColor = vec4(col, (0.28 + fresnel * 0.72) * uOpacity * uDim);
      }
    `,
  });
}

export interface SatelliteProps {
  snapshotRef: React.MutableRefObject<TimelineSnapshot>;
  dragRotRef: React.MutableRefObject<{ x: number; y: number }>;
  inspectedPart: PartId | null;
  onInspectPart: (part: PartId | null) => void;
  onAnchorProject: (screen: { x: number; y: number; visible: boolean } | null) => void;
  isMobile: boolean;
  lowQuality: boolean;
  reducedMotion: boolean;
}

export default function Satellite({
  snapshotRef,
  dragRotRef,
  inspectedPart,
  onInspectPart,
  onAnchorProject,
  isMobile,
  lowQuality,
  reducedMotion,
}: SatelliteProps) {
  const rootRef = useRef<THREE.Group>(null);

  // 01 SCHEMA_ sub-assemblies
  const chassisGroupRef = useRef<THREE.Group>(null);
  const coreModuleRef = useRef<THREE.Mesh>(null);
  const dishAssemblyRef = useRef<THREE.Group>(null);
  const antennaMastRef = useRef<THREE.Group>(null);
  const bracketRefs = useRef<Array<THREE.Mesh | null>>([]);

  // 02 API_ sub-assemblies
  const conduitsGroupRef = useRef<THREE.Group>(null);
  const collarRef = useRef<THREE.Mesh>(null);

  // 03 INTERFACE_ articulated 3-segment accordion wings
  const topRootRef = useRef<THREE.Group>(null);
  const topSeg1Ref = useRef<THREE.Group>(null);
  const topSeg2Ref = useRef<THREE.Group>(null);
  const topSeg3Ref = useRef<THREE.Group>(null);
  const botRootRef = useRef<THREE.Group>(null);
  const botSeg1Ref = useRef<THREE.Group>(null);
  const botSeg2Ref = useRef<THREE.Group>(null);
  const botSeg3Ref = useRef<THREE.Group>(null);

  // 04 TESTS_ scanner & verification ticks
  const scannerGroupRef = useRef<THREE.Group>(null);
  const scanBeamRef = useRef<THREE.Group>(null);
  const tickRefs = useRef<Array<THREE.Mesh | null>>([]);

  // 05 DEPLOY_ thruster & flight transformation
  const thrusterGroupRef = useRef<THREE.Group>(null);
  const nozzleConeRef = useRef<THREE.Mesh>(null);
  const plumeConeRef = useRef<THREE.Mesh>(null);
  const plumeSpriteRef = useRef<THREE.Sprite>(null);
  const finRefs = useRef<Array<THREE.Mesh | null>>([]);

  const { camera, size } = useThree();
  const tempAnchor = useMemo(() => new THREE.Vector3(), []);
  const orbitAngleRef = useRef(0.35);

  const orbitEuler = useMemo(() => new THREE.Euler(0.36, 0.12, -0.18), []);
  const orbitPointVec = useMemo(() => new THREE.Vector3(), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);
  const INITIAL_ORBIT_ANGLE = 0.55;

  const launchCurve = useMemo(() => {
    const startX = isMobile ? 0 : 0.65;
    const startY = isMobile ? 0.28 : 0.0;
    const orbitEntry = new THREE.Vector3(
      Math.cos(INITIAL_ORBIT_ANGLE) * ORBIT_RADIUS,
      0,
      Math.sin(INITIAL_ORBIT_ANGLE) * ORBIT_RADIUS
    )
      .applyEuler(orbitEuler)
      .add(GLOBE_CENTER);

    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(startX, startY, 0),
        new THREE.Vector3(startX + 0.75, startY + 0.85, -1.9),
        new THREE.Vector3(startX + 2.1, startY + 1.45, -4.8),
        orbitEntry,
      ],
      false,
      'catmullrom',
      0.5
    );
  }, [isMobile, orbitEuler]);

  const assets = useMemo(() => {
    const haloTex = createSoftHaloTexture();

    // 01 SCHEMA_ — Structural Bus Cage + Inner Core + Corner Brackets + Dish + Mast
    const chassisGeo = new THREE.BoxGeometry(0.72, 0.66, 1.1);
    const chassisEdges = new THREE.EdgesGeometry(chassisGeo);
    const coreGeo = new THREE.BoxGeometry(0.42, 0.38, 0.66);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    const bracketGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const dishGeo = new THREE.ConeGeometry(0.34, 0.24, 24, 1, true);
    const dishEdges = new THREE.EdgesGeometry(dishGeo);
    const mastGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.34, 8);
    const antennaGeo = new THREE.SphereGeometry(0.085, 12, 12);

    const chassisMat = createFresnelMaterial('#353F7E', 0.85);
    const coreMat = createFresnelMaterial(HIE_COLORS.peach, 0.78);
    const chassisEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(HIE_COLORS.peach),
      transparent: true,
      opacity: 0.95,
    });
    const antennaMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(HIE_COLORS.peach),
      transparent: true,
      opacity: 0.95,
    });

    // 02 API_ — Glowing Conduits + Docking Collar
    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.24, -0.46),
      new THREE.Vector3(-0.5, 0.0, 0.0),
      new THREE.Vector3(-0.36, -0.24, 0.46),
    ]);
    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, 0.24, -0.46),
      new THREE.Vector3(0.5, 0.0, 0.0),
      new THREE.Vector3(0.36, -0.24, 0.46),
    ]);
    const curve3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.36, -0.48),
      new THREE.Vector3(0, 0.48, 0),
      new THREE.Vector3(0, 0.36, 0.48),
    ]);
    const t1 = new THREE.TubeGeometry(curve1, 24, 0.018, 6, false);
    const t2 = new THREE.TubeGeometry(curve2, 24, 0.018, 6, false);
    const t3 = new THREE.TubeGeometry(curve3, 24, 0.018, 6, false);
    const collarGeo = new THREE.TorusGeometry(0.28, 0.022, 8, 28);

    const conduitMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uDraw: { value: 0 },
        uColor: { value: new THREE.Color(HIE_COLORS.blue) },
        uDim: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uDraw;
        uniform vec3 uColor;
        uniform float uDim;
        varying vec2 vUv;
        void main() {
          if (vUv.x > uDraw) discard;
          float pulse = pow(0.5 + 0.5 * sin((vUv.x - uTime * 0.95) * 20.0), 4.0);
          vec3 col = uColor * (0.55 + pulse * 1.45);
          gl_FragColor = vec4(col, (0.45 + pulse * 0.55) * uDim);
        }
      `,
    });

    // 03 INTERFACE_ — 3-Segment Articulated Solar Glass Wings
    const strutGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
    const hingeGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10);
    const segGeo = new THREE.BoxGeometry(0.042, 0.62, 0.92);
    const segEdges = new THREE.EdgesGeometry(segGeo);

    const panelMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(HIE_COLORS.lavender) },
        uLatch: { value: 0 },
        uDim: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uLatch;
        uniform float uDim;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.1);
          float gridX = smoothstep(0.92, 0.98, abs(sin(vUv.x * 3.14159 * 6.0)));
          float gridY = smoothstep(0.92, 0.98, abs(sin(vUv.y * 3.14159 * 3.0)));
          float grid = max(gridX, gridY) * 0.48;
          float scan = exp(-pow((vUv.y - fract(uTime * 0.42)) * 9.0, 2.0)) * 0.45;
          vec3 col = mix(vec3(0.08, 0.11, 0.30), uColor, 0.28 + fresnel * 0.55 + grid + scan + uLatch * 0.5);
          gl_FragColor = vec4(col, (0.44 + fresnel * 0.42 + grid * 0.25) * uDim);
        }
      `,
    });
    const panelEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#f2f0ff'),
      transparent: true,
      opacity: 0.88,
    });

    // 04 TESTS_ — Diagnostic Scan Plane + Reticle Ring + 6 Green Ticks
    const scanRingGeo = new THREE.RingGeometry(0.84, 0.9, 44);
    const scanDiscGeo = new THREE.RingGeometry(0.02, 0.84, 32);
    const scanBeamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(HIE_COLORS.green),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanDiscMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(HIE_COLORS.green),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tickGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const tickMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(HIE_COLORS.green),
      transparent: true,
      opacity: 0,
    });

    // 05 DEPLOY_ — Extending Thruster Nozzle + Flaring Iris Fins + Volumetric Plume
    const thrusterGeo = new THREE.CylinderGeometry(0.13, 0.24, 0.34, 18, 1, true);
    const thrusterEdges = new THREE.EdgesGeometry(thrusterGeo);
    const finGeo = new THREE.BoxGeometry(0.18, 0.03, 0.09);
    const plumeConeGeo = new THREE.ConeGeometry(0.22, 1.15, 16, 1, true);
    const thrusterMat = createFresnelMaterial(HIE_COLORS.peach, 0.88);
    const thrusterEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(HIE_COLORS.peach),
      transparent: true,
      opacity: 0.92,
    });
    const plumeConeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(HIE_COLORS.peach),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const plumeMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: new THREE.Color(HIE_COLORS.peach),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return {
      haloTex,
      chassisGeo,
      chassisEdges,
      coreGeo,
      coreEdges,
      bracketGeo,
      dishGeo,
      dishEdges,
      mastGeo,
      antennaGeo,
      chassisMat,
      coreMat,
      chassisEdgeMat,
      antennaMat,
      t1,
      t2,
      t3,
      collarGeo,
      conduitMat,
      strutGeo,
      hingeGeo,
      segGeo,
      segEdges,
      panelMat,
      panelEdgeMat,
      scanRingGeo,
      scanDiscGeo,
      scanBeamMat,
      scanDiscMat,
      tickGeo,
      tickMat,
      thrusterGeo,
      thrusterEdges,
      finGeo,
      plumeConeGeo,
      thrusterMat,
      thrusterEdgeMat,
      plumeConeMat,
      plumeMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.haloTex.dispose();
      assets.chassisGeo.dispose();
      assets.chassisEdges.dispose();
      assets.coreGeo.dispose();
      assets.coreEdges.dispose();
      assets.bracketGeo.dispose();
      assets.dishGeo.dispose();
      assets.dishEdges.dispose();
      assets.mastGeo.dispose();
      assets.antennaGeo.dispose();
      assets.chassisMat.dispose();
      assets.coreMat.dispose();
      assets.chassisEdgeMat.dispose();
      assets.antennaMat.dispose();
      assets.t1.dispose();
      assets.t2.dispose();
      assets.t3.dispose();
      assets.collarGeo.dispose();
      assets.conduitMat.dispose();
      assets.strutGeo.dispose();
      assets.hingeGeo.dispose();
      assets.segGeo.dispose();
      assets.segEdges.dispose();
      assets.panelMat.dispose();
      assets.panelEdgeMat.dispose();
      assets.scanRingGeo.dispose();
      assets.scanDiscGeo.dispose();
      assets.scanBeamMat.dispose();
      assets.scanDiscMat.dispose();
      assets.tickGeo.dispose();
      assets.tickMat.dispose();
      assets.thrusterGeo.dispose();
      assets.thrusterEdges.dispose();
      assets.finGeo.dispose();
      assets.plumeConeGeo.dispose();
      assets.thrusterMat.dispose();
      assets.thrusterEdgeMat.dispose();
      assets.plumeConeMat.dispose();
      assets.plumeMat.dispose();
    };
  }, [assets]);

  const handlePartClick = (part: PartId) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onInspectPart(inspectedPart === part ? null : part);
  };

  const handlePointerOver = (part: PartId) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!isMobile) onInspectPart(part);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const snap = snapshotRef.current;
    const t = state.clock.elapsedTime;

    /* eslint-disable react-hooks/immutability -- R3F mutates Three.js shader uniforms in useFrame */
    assets.conduitMat.uniforms.uTime.value = t;
    assets.conduitMat.uniforms.uDraw.value = snap.conduitDraw;
    assets.panelMat.uniforms.uTime.value = t;

    const dimFor = (p: PartId) =>
      inspectedPart === null ? 1.0 : inspectedPart === p ? 1.15 : 0.22;

    assets.chassisMat.uniforms.uDim.value = dimFor('chassis') * Math.max(0.32, snap.chassisDraw);
    assets.coreMat.uniforms.uDim.value = dimFor('chassis') * Math.max(0.4, snap.assembleMix);
    assets.chassisEdgeMat.opacity = 0.95 * dimFor('chassis') * (0.28 + 0.72 * snap.chassisDraw);
    assets.antennaMat.opacity = 0.95 * dimFor('chassis');
    assets.conduitMat.uniforms.uDim.value = dimFor('conduits');
    /* eslint-enable react-hooks/immutability */

    // 01 SCHEMA_ — Staged mechanical joining (Core docks up, Dish extends forward, Corner brackets lock in)
    const explode = 1 - snap.assembleMix;
    const coreDock = subRange(snap.assembleMix, 0.15, 0.75);
    const dishLock = subRange(snap.assembleMix, 0.35, 0.95);
    const bracketLock = subRange(snap.assembleMix, 0.55, 1.0);

    if (chassisGroupRef.current) {
      chassisGroupRef.current.position.set(0, explode * 0.42, 0);
    }
    if (coreModuleRef.current) {
      coreModuleRef.current.position.set(0, (1 - coreDock) * -0.95, 0);
      coreModuleRef.current.rotation.y = (1 - coreDock) * Math.PI * 0.5;
    }
    if (dishAssemblyRef.current) {
      dishAssemblyRef.current.position.set(-0.48 - (1 - dishLock) * 0.85, 0, 0);
      dishAssemblyRef.current.rotation.z = -Math.PI / 2 + snap.launchProgress * 0.22;
    }
    if (antennaMastRef.current) {
      const mastExt = 0.2 + 0.8 * dishLock;
      antennaMastRef.current.scale.set(1, mastExt, 1);
      antennaMastRef.current.position.set(-0.24, 0.33 + 0.14 * dishLock, 0);
    }
    const cornerSigns: [number, number, number][] = [
      [1, 1, 1],
      [1, 1, -1],
      [1, -1, 1],
      [1, -1, -1],
      [-1, 1, 1],
      [-1, 1, -1],
      [-1, -1, 1],
      [-1, -1, -1],
    ];
    bracketRefs.current.forEach((b, i) => {
      if (!b) return;
      const [sx, sy, sz] = cornerSigns[i];
      const spread = (1 - bracketLock) * 0.42;
      b.position.set(sx * (0.35 + spread), sy * (0.32 + spread), sz * (0.54 + spread));
    });

    // 02 API_ — Conduits + Rotating Docking Collar
    if (conduitsGroupRef.current) {
      conduitsGroupRef.current.position.set(explode * -0.85, explode * -0.28, 0);
      conduitsGroupRef.current.visible = snap.conduitDraw > 0.01;
    }
    if (collarRef.current) {
      collarRef.current.rotation.z = snap.conduitDraw * Math.PI * 0.75;
      collarRef.current.position.x = 0.36 + (1 - snap.conduitDraw) * 0.45;
    }

    // 03 INTERFACE_ — 3-Segment Accordion Solar Wing Deployment
    const rootDeploy = subRange(snap.panelUnfold, 0.0, 0.42);
    const seg1Fold = subRange(snap.panelUnfold, 0.18, 0.65);
    const seg2Fold = subRange(snap.panelUnfold, 0.38, 0.85);
    const seg3Fold = subRange(snap.panelUnfold, 0.55, 1.0);
    const latchFlash =
      snap.panelUnfold > 0.88 && snap.panelUnfold < 0.99
        ? Math.sin(((snap.panelUnfold - 0.88) / 0.11) * Math.PI)
        : 0;

    assets.panelMat.uniforms.uDim.value = dimFor('panels') * Math.min(1, snap.panelUnfold * 2.2);
    assets.panelMat.uniforms.uLatch.value = latchFlash;
    assets.panelEdgeMat.opacity = 0.88 * dimFor('panels') * Math.min(1, snap.panelUnfold * 2.2);

    if (topRootRef.current && botRootRef.current) {
      const visible = snap.panelUnfold > 0.01;
      topRootRef.current.visible = visible;
      botRootRef.current.visible = visible;

      // Root yoke extends from bus & rotates out
      topRootRef.current.position.set(0, 0.34 + rootDeploy * 0.16, 0);
      topRootRef.current.rotation.z = (1 - rootDeploy) * (Math.PI * 0.48);

      botRootRef.current.position.set(0, -0.34 - rootDeploy * 0.16, 0);
      botRootRef.current.rotation.z = -(1 - rootDeploy) * (Math.PI * 0.48);
    }

    // Accordion Z-fold angles (folded +-155deg -> 0deg flat)
    if (topSeg1Ref.current && topSeg2Ref.current && topSeg3Ref.current) {
      topSeg1Ref.current.rotation.y = (1 - seg1Fold) * 0.65;
      topSeg2Ref.current.rotation.x = (1 - seg2Fold) * 2.65;
      topSeg3Ref.current.rotation.x = -(1 - seg3Fold) * 2.65;
    }
    if (botSeg1Ref.current && botSeg2Ref.current && botSeg3Ref.current) {
      botSeg1Ref.current.rotation.y = -(1 - seg1Fold) * 0.65;
      botSeg2Ref.current.rotation.x = -(1 - seg2Fold) * 2.65;
      botSeg3Ref.current.rotation.x = (1 - seg3Fold) * 2.65;
    }

    // 04 TESTS_ — Diagnostic Scan Plane & 6 Verification Ticks
    const scanning = snap.scanSweep > 0.01 && snap.scanSweep < 0.99;
    if (scanBeamRef.current) {
      scanBeamRef.current.visible = scanning;
      scanBeamRef.current.position.y = THREE.MathUtils.lerp(2.4, -2.4, snap.scanSweep);
      scanBeamRef.current.rotation.y = t * 1.8;
      const beamAlpha = scanning ? Math.sin(snap.scanSweep * Math.PI) : 0;
      assets.scanBeamMat.opacity = beamAlpha * 0.9;
      assets.scanDiscMat.opacity = beamAlpha * 0.18;
    }
    const ticksVisible = snap.scanSweep > 0.16;
    assets.tickMat.opacity = ticksVisible
      ? Math.min(1, (snap.scanSweep - 0.16) * 2.5) * dimFor('scanner')
      : 0;
    tickRefs.current.forEach((m, idx) => {
      if (!m) return;
      const threshold = 0.18 + idx * 0.12;
      m.scale.setScalar(snap.scanSweep >= threshold ? 1 : 0.001);
    });

    // 05 DEPLOY_ — Flight Mode Transformation (Nozzle extends, Iris fins flare, Plume ignites)
    const flightTransform = subRange(snap.launchProgress, 0.0, 0.25);
    if (thrusterGroupRef.current) {
      thrusterGroupRef.current.position.set(0.46 + explode * 0.85 + flightTransform * 0.18, 0, 0);
    }
    if (nozzleConeRef.current) {
      nozzleConeRef.current.scale.setScalar(0.92 + flightTransform * 0.22);
    }
    finRefs.current.forEach((f, idx) => {
      if (!f) return;
      const angle = (idx / 4) * Math.PI * 2;
      const flare = 0.22 + flightTransform * 0.42;
      f.rotation.set(0, 0, Math.cos(angle) * flare);
    });

    const thrustPower =
      snap.launchProgress > 0.02 && snap.launchProgress < 0.92
        ? Math.sin(snap.launchProgress * Math.PI)
        : snap.isLive
        ? 0.28
        : 0;

    assets.thrusterMat.uniforms.uDim.value = dimFor('thruster');
    assets.thrusterEdgeMat.opacity = 0.92 * dimFor('thruster');

    if (plumeConeRef.current) {
      plumeConeRef.current.visible = thrustPower > 0.02;
      const flicker = reducedMotion ? 1 : 0.9 + 0.18 * Math.sin(t * 32);
      plumeConeRef.current.scale.set(
        0.7 + thrustPower * 0.7,
        (0.5 + thrustPower * 1.4) * flicker,
        0.7 + thrustPower * 0.7
      );
      assets.plumeConeMat.opacity = thrustPower * 0.68;
    }

    if (plumeSpriteRef.current) {
      plumeSpriteRef.current.visible = thrustPower > 0.01;
      const flicker = reducedMotion ? 1 : 0.88 + 0.22 * Math.sin(t * 28);
      const scale = (0.75 + thrustPower * 2.0) * flicker * (lowQuality ? 0.75 : 1);
      plumeSpriteRef.current.scale.set(scale * 1.5, scale, 1);
      assets.plumeMat.opacity = Math.min(0.92, thrustPower * 0.95);
    }

    // Satellite root position & trajectory
    if (rootRef.current) {
      const centerX = isMobile ? 0 : 0.65;
      const centerY = isMobile ? 0.28 : 0.0;

      if (snap.launchProgress <= 0.001) {
        orbitAngleRef.current = INITIAL_ORBIT_ANGLE;
        const hoverY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.05;
        rootRef.current.position.set(centerX, centerY + hoverY, 0);
        rootRef.current.scale.setScalar(isMobile ? 0.82 : 1.0);
        rootRef.current.rotation.set(
          0.18 + dragRotRef.current.x,
          -0.42 + dragRotRef.current.y + (reducedMotion ? 0 : Math.sin(t * 0.4) * 0.06),
          -0.12
        );
      } else if (snap.launchProgress < 0.98) {
        orbitAngleRef.current = INITIAL_ORBIT_ANGLE;
        const pt = launchCurve.getPointAt(snap.launchProgress);
        launchCurve.getTangentAt(snap.launchProgress, tangentVec);
        rootRef.current.position.copy(pt);
        const s = THREE.MathUtils.lerp(isMobile ? 0.82 : 1.0, 0.44, snap.launchProgress);
        rootRef.current.scale.setScalar(s);

        // Orient craft along its trajectory tangent with subtle launch bank
        lookTargetVec.copy(pt).add(tangentVec);
        rootRef.current.lookAt(lookTargetVec);
        rootRef.current.rotateY(Math.PI * 0.5);
        rootRef.current.rotateZ(-Math.sin(snap.launchProgress * Math.PI) * 0.24);
      } else {
        if (!reducedMotion) {
          orbitAngleRef.current += dt * 0.32;
        }
        const a = orbitAngleRef.current;
        orbitPointVec
          .set(Math.cos(a) * ORBIT_RADIUS, 0, Math.sin(a) * ORBIT_RADIUS)
          .applyEuler(orbitEuler)
          .add(GLOBE_CENTER);

        rootRef.current.position.set(
          orbitPointVec.x + snap.afterglow * 1.8,
          orbitPointVec.y + snap.afterglow * 2.1,
          orbitPointVec.z
        );
        const s = THREE.MathUtils.lerp(0.44, 0.16, snap.afterglow);
        rootRef.current.scale.setScalar(s);
        rootRef.current.rotation.set(0.2, -a, -0.15);
      }
    }

    // Project inspected part anchor to 2D screen coordinates
    if (inspectedPart && rootRef.current) {
      const localAnchors: Record<PartId, [number, number, number]> = {
        chassis: [0, 0.25, 0.35],
        conduits: [0.46, 0, 0.22],
        panels: [0, 1.45, 0],
        scanner: [0, -0.5, 0.4],
        thruster: [0.72, 0, 0],
      };
      const [ax, ay, az] = localAnchors[inspectedPart];
      tempAnchor.set(ax, ay, az);
      rootRef.current.localToWorld(tempAnchor);
      tempAnchor.project(camera);
      const visible = tempAnchor.z < 1;
      onAnchorProject({
        x: (tempAnchor.x * 0.5 + 0.5) * size.width,
        y: (-tempAnchor.y * 0.5 + 0.5) * size.height,
        visible,
      });
    } else {
      onAnchorProject(null);
    }
  });

  return (
    <group ref={rootRef}>
      {/* 01 SCHEMA_ — Bus Cage, Docking Core, Corner Brackets, Extending Dish & Mast */}
      <group
        ref={chassisGroupRef}
        onClick={handlePartClick('chassis')}
        onPointerOver={handlePointerOver('chassis')}
      >
        <mesh geometry={assets.chassisGeo} material={assets.chassisMat}>
          <lineSegments geometry={assets.chassisEdges} material={assets.chassisEdgeMat} />
        </mesh>

        <mesh ref={coreModuleRef} geometry={assets.coreGeo} material={assets.coreMat}>
          <lineSegments geometry={assets.coreEdges} material={assets.chassisEdgeMat} />
        </mesh>

        {Array.from({ length: 8 }).map((_, i) => (
          <mesh
            key={i}
            ref={(el) => {
              bracketRefs.current[i] = el;
            }}
            geometry={assets.bracketGeo}
            material={assets.chassisMat}
          />
        ))}

        <group ref={dishAssemblyRef} position={[-0.48, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh geometry={assets.dishGeo} material={assets.chassisMat}>
            <lineSegments geometry={assets.dishEdges} material={assets.chassisEdgeMat} />
          </mesh>
        </group>

        <group ref={antennaMastRef} position={[-0.24, 0.47, 0]}>
          <mesh geometry={assets.mastGeo} material={assets.chassisMat} />
          <mesh position={[0, 0.2, 0]} geometry={assets.antennaGeo} material={assets.antennaMat} />
        </group>
      </group>

      {/* 02 API_ — Glowing Conduits + Docking Collar */}
      <group
        ref={conduitsGroupRef}
        onClick={handlePartClick('conduits')}
        onPointerOver={handlePointerOver('conduits')}
      >
        <mesh geometry={assets.t1} material={assets.conduitMat} />
        <mesh geometry={assets.t2} material={assets.conduitMat} />
        <mesh geometry={assets.t3} material={assets.conduitMat} />
        <mesh
          ref={collarRef}
          position={[0.36, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          geometry={assets.collarGeo}
          material={assets.conduitMat}
        />
      </group>

      {/* 03 INTERFACE_ — 3-Segment Accordion Solar Glass Wings */}
      <group
        onClick={handlePartClick('panels')}
        onPointerOver={handlePointerOver('panels')}
      >
        {/* Top Wing */}
        <group ref={topRootRef} position={[0, 0.5, 0]}>
          <mesh position={[0, 0.08, 0]} geometry={assets.strutGeo} material={assets.chassisMat} />
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={assets.hingeGeo} material={assets.chassisMat} />
          <group ref={topSeg1Ref} position={[0, 0.24, 0]}>
            <mesh position={[0, 0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
              <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
            </mesh>
            <group ref={topSeg2Ref} position={[0, 0.64, 0]}>
              <mesh position={[0, 0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
                <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
              </mesh>
              <group ref={topSeg3Ref} position={[0, 0.64, 0]}>
                <mesh position={[0, 0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
                  <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Bottom Wing */}
        <group ref={botRootRef} position={[0, -0.5, 0]}>
          <mesh position={[0, -0.08, 0]} geometry={assets.strutGeo} material={assets.chassisMat} />
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={assets.hingeGeo} material={assets.chassisMat} />
          <group ref={botSeg1Ref} position={[0, -0.24, 0]}>
            <mesh position={[0, -0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
              <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
            </mesh>
            <group ref={botSeg2Ref} position={[0, -0.64, 0]}>
              <mesh position={[0, -0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
                <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
              </mesh>
              <group ref={botSeg3Ref} position={[0, -0.64, 0]}>
                <mesh position={[0, -0.32, 0]} geometry={assets.segGeo} material={assets.panelMat}>
                  <lineSegments geometry={assets.segEdges} material={assets.panelEdgeMat} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* 04 TESTS_ — Diagnostic Scan Ring + Plane + 6 Verification Ticks */}
      <group
        ref={scannerGroupRef}
        onClick={handlePartClick('scanner')}
        onPointerOver={handlePointerOver('scanner')}
      >
        <group ref={scanBeamRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} geometry={assets.scanRingGeo} material={assets.scanBeamMat} />
          <mesh rotation={[Math.PI / 2, 0, 0]} geometry={assets.scanDiscGeo} material={assets.scanDiscMat} />
        </group>
        {[
          [-0.4, 0.36, 0.56],
          [0.4, 0.36, 0.56],
          [-0.58, 0.0, 0.0],
          [0, 2.05, 0.38],
          [0, -2.05, 0.38],
          [0.62, 0, 0],
        ].map((pos, i) => (
          <mesh
            key={i}
            ref={(el) => {
              tickRefs.current[i] = el;
            }}
            position={pos as [number, number, number]}
            geometry={assets.tickGeo}
            material={assets.tickMat}
          />
        ))}
      </group>

      {/* 05 DEPLOY_ — Extending Thruster Nozzle, Iris Fins & Volumetric Plume */}
      <group
        ref={thrusterGroupRef}
        onClick={handlePartClick('thruster')}
        onPointerOver={handlePointerOver('thruster')}
      >
        <mesh
          ref={nozzleConeRef}
          rotation={[0, 0, Math.PI / 2]}
          geometry={assets.thrusterGeo}
          material={assets.thrusterMat}
        >
          <lineSegments geometry={assets.thrusterEdges} material={assets.thrusterEdgeMat} />
        </mesh>

        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh
              key={i}
              ref={(el) => {
                finRefs.current[i] = el;
              }}
              position={[0.14, Math.sin(a) * 0.22, Math.cos(a) * 0.22]}
              geometry={assets.finGeo}
              material={assets.thrusterMat}
            />
          );
        })}

        <mesh
          ref={plumeConeRef}
          position={[0.76, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          geometry={assets.plumeConeGeo}
          material={assets.plumeConeMat}
        />
        <sprite ref={plumeSpriteRef} position={[0.56, 0, 0]} material={assets.plumeMat} />
      </group>
    </group>
  );
}
