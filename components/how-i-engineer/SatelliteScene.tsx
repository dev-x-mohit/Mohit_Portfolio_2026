'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import Globe from './Globe';
import Satellite from './Satellite';
import { HIE_TUNABLES, type PartId } from './stages.data';
import type { TimelineSnapshot } from './useStageTimeline';

function Starfield({
  pointerRef,
  lowQuality,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  lowQuality: boolean;
}) {
  const ptsRef = useRef<THREE.Points>(null);

  const { geo, mat } = useMemo(() => {
    const count = lowQuality ? 220 : 480;
    const positions = new Float32Array(count * 3);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 34;
      positions[i * 3 + 1] = (rand() - 0.5) * 22;
      positions[i * 3 + 2] = -4 - rand() * 18;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const m = new THREE.PointsMaterial({
      color: new THREE.Color('#d6d8f5'),
      size: 1.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    return { geo: g, mat: m };
  }, [lowQuality]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(() => {
    if (!ptsRef.current) return;
    ptsRef.current.position.x = THREE.MathUtils.lerp(
      ptsRef.current.position.x,
      pointerRef.current.x * 0.22,
      0.06
    );
    ptsRef.current.position.y = THREE.MathUtils.lerp(
      ptsRef.current.position.y,
      pointerRef.current.y * 0.16,
      0.06
    );
  });

  return <points ref={ptsRef} geometry={geo} material={mat} />;
}

function CameraRig({
  snapshotRef,
  dragRotRef,
  isDraggingRef,
  lastScrollProgressRef,
  onLowQuality,
}: {
  snapshotRef: React.MutableRefObject<TimelineSnapshot>;
  dragRotRef: React.MutableRefObject<{ x: number; y: number }>;
  isDraggingRef: React.MutableRefObject<boolean>;
  lastScrollProgressRef: React.MutableRefObject<number>;
  onLowQuality: () => void;
}) {
  const { camera } = useThree();
  const slowFramesRef = useRef(0);
  const downgradedRef = useRef(false);

  useFrame((_, delta) => {
    // Auto-downgrade quality if frame time exceeds 24ms consistently
    const ms = delta * 1000;
    if (!downgradedRef.current && ms > HIE_TUNABLES.frameTimeDowngradeMs && ms < 250) {
      slowFramesRef.current += 1;
      if (slowFramesRef.current > 18) {
        downgradedRef.current = true;
        onLowQuality();
      }
    } else if (slowFramesRef.current > 0) {
      slowFramesRef.current -= 1;
    }

    const snap = snapshotRef.current;

    // Smoothly snap drag rotation back to camera path when scrolling resumes
    const scrollDelta = Math.abs(snap.progress - lastScrollProgressRef.current);
    if (!isDraggingRef.current && scrollDelta > 0.002) {
      dragRotRef.current.x = THREE.MathUtils.lerp(dragRotRef.current.x, 0, 0.12);
      dragRotRef.current.y = THREE.MathUtils.lerp(dragRotRef.current.y, 0, 0.12);
    }
    lastScrollProgressRef.current = snap.progress;

    // Camera orbit & dolly
    /* eslint-disable react-hooks/immutability -- R3F mutates Three.js camera in useFrame */
    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - snap.fov) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, snap.fov, 0.1);
      persp.updateProjectionMatrix();
    }

    const angle = snap.cameraOrbitAngle;
    const dist = snap.cameraDistance;
    const tx = Math.sin(angle * 0.4) * 1.05;
    const ty = 0.2 + snap.afterglow * 0.8;
    const tz = dist;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, tz, 0.08);

    camera.lookAt(0, 0, -snap.launchProgress * 3.2);
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, snap.cameraRoll, 0.1);
    /* eslint-enable react-hooks/immutability */
  });

  return null;
}

export interface SatelliteSceneProps {
  snapshotRef: React.MutableRefObject<TimelineSnapshot>;
  isInView: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  inspectedPart: PartId | null;
  onInspectPart: (part: PartId | null) => void;
  onAnchorProject: (screen: { x: number; y: number; visible: boolean } | null) => void;
  onDragHoverChange: (hovering: boolean) => void;
}

export default function SatelliteScene({
  snapshotRef,
  isInView,
  isMobile,
  reducedMotion,
  inspectedPart,
  onInspectPart,
  onAnchorProject,
  onDragHoverChange,
}: SatelliteSceneProps) {
  const [lowQuality, setLowQuality] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRotRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const lastScrollProgressRef = useRef(0);

  const dprMax = lowQuality ? 1 : isMobile ? 1.5 : 2;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || reducedMotion) return;
    isDraggingRef.current = true;
    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);

    if (isDraggingRef.current && !isMobile && !reducedMotion) {
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      dragRotRef.current.y += dx * 0.008;
      dragRotRef.current.x = THREE.MathUtils.clamp(
        dragRotRef.current.x + dy * 0.006,
        -0.85,
        0.85
      );
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      className="hie__canvas-inner"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        onDragHoverChange(false);
      }}
      onPointerEnter={() => {
        if (!isMobile && !reducedMotion) onDragHoverChange(true);
      }}
    >
      <Canvas
        dpr={[1, dprMax]}
        frameloop={isInView ? 'always' : 'never'}
        camera={{ position: [0, 0.2, 6.2], fov: HIE_TUNABLES.fovBase, near: 0.1, far: 60 }}
        gl={{ antialias: !lowQuality, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onInspectPart(null)}
      >
        <CameraRig
          snapshotRef={snapshotRef}
          dragRotRef={dragRotRef}
          isDraggingRef={isDraggingRef}
          lastScrollProgressRef={lastScrollProgressRef}
          onLowQuality={() => setLowQuality(true)}
        />

        <Starfield pointerRef={pointerRef} lowQuality={lowQuality} />

        <Globe
          snapshotRef={snapshotRef}
          pointerRef={pointerRef}
          isMobile={isMobile}
          lowQuality={lowQuality}
          reducedMotion={reducedMotion}
        />

        <Satellite
          snapshotRef={snapshotRef}
          dragRotRef={dragRotRef}
          inspectedPart={inspectedPart}
          onInspectPart={onInspectPart}
          onAnchorProject={onAnchorProject}
          isMobile={isMobile}
          lowQuality={lowQuality}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
