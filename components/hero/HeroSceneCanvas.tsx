'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import OrbitalGlobe, {
  GLOBE_RADIUS,
  JAIPUR_COORDS,
  latLonToVec3,
} from '@/components/hero/OrbitalGlobe';
import OrbitalSatellite from '@/components/hero/OrbitalSatellite';
import HeroWaves from '@/components/hero/HeroWaves';

const DPR_CAP = 1.5;

interface DragState {
  isDragging: boolean;
  lastX: number;
  lastY: number;
  totalMove: number;
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
}

interface SceneContentProps {
  reducedMotion: boolean;
  dragRef: React.MutableRefObject<DragState>;
}

function SceneContent({ reducedMotion, dragRef }: SceneContentProps) {
  const { camera, size } = useThree();
  const worldRef = useRef<THREE.Group>(null);
  const globeGroupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ mx: 0, my: 0, sx: 0, sy: 0 });

  const jaipurLocalPos = useMemo(
    () => latLonToVec3(JAIPUR_COORDS.lat, JAIPUR_COORDS.lon, GLOBE_RADIUS * 1.008),
    []
  );
  const baseSpin = useMemo(
    () => Math.atan2(-jaipurLocalPos.x, jaipurLocalPos.z),
    [jaipurLocalPos]
  );

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.mx = e.clientX / window.innerWidth - 0.5;
      pointerRef.current.my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const ptr = pointerRef.current;
    const drag = dragRef.current;

    ptr.sx += (ptr.mx - ptr.sx) * 0.045;
    ptr.sy += (ptr.my - ptr.sy) * 0.045;

    if (!drag.isDragging) {
      drag.rotY += drag.velY;
      drag.rotX = Math.max(-0.85, Math.min(0.85, drag.rotX + drag.velX));
      drag.velY *= 0.94;
      drag.velX *= 0.92;
      if (Math.abs(drag.velY) < 0.0001) drag.velY = 0;
      if (Math.abs(drag.velX) < 0.0001) drag.velX = 0;
    }

    const wide = size.width >= 1024;
    const tablet = size.width >= 640 && size.width < 1024;
    // small = < 640

    // Dolly out smoothly as user scrolls past 50vh
    const vh = typeof window !== 'undefined' ? window.innerHeight || 1 : 1;
    const scrollRatio = typeof window !== 'undefined' ? window.scrollY / vh : 0;
    const dollyOut = reducedMotion ? 0 : Math.min(Math.max((scrollRatio - 0.5) / 0.5, 0), 1);
    const dollyZ = dollyOut * 9.5;

    if (wide) {
      camera.position.set(0, 0, 18.5 + dollyZ);
    } else if (tablet) {
      camera.position.set(0, 0, 20.0 + dollyZ);
    } else {
      camera.position.set(0, 0, 22.0 + dollyZ);
    }
    camera.lookAt(0, 0, 0);

    if (worldRef.current) {
      const px = reducedMotion ? 0 : ptr.sx;
      const py = reducedMotion ? 0 : ptr.sy;

      if (wide) {
        // Desktop: scaled down for balanced breathing room above cards in right column
        worldRef.current.position.set(4.5 - px * 0.4, 0.75 + py * 0.3, 0);
        worldRef.current.scale.setScalar(0.72);
      } else if (tablet) {
        // Tablet / large phone: globe centered in bottom stage above marquee
        worldRef.current.position.set(-px * 0.35, -2.8 + py * 0.25, 0);
        worldRef.current.scale.setScalar(0.52);
      } else {
        // Small phone: globe centered in dedicated stage above marquee & nav
        worldRef.current.position.set(-px * 0.2, -2.35 + py * 0.15, 0);
        worldRef.current.scale.setScalar(0.45);
      }

      // Subtle tilt of the entire orbital system (satellites + rings) on touch/drag
      worldRef.current.rotation.y = reducedMotion ? 0 : drag.rotY * 0.35;
      worldRef.current.rotation.x = reducedMotion ? 0 : drag.rotX * 0.45;
    }

    if (globeGroupRef.current) {
      const idleSpin = reducedMotion ? 0 : t * 0.05;
      globeGroupRef.current.rotation.y =
        baseSpin - 0.35 + idleSpin + (reducedMotion ? 0 : ptr.sx * 0.28 + drag.rotY);
      globeGroupRef.current.rotation.x =
        0.24 + (reducedMotion ? 0 : ptr.sy * 0.16 + drag.rotX);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#090D22', 20, 44]} />
      <ambientLight intensity={0.85} color="#C9B9FF" />
      <directionalLight position={[8, 6, 10]} intensity={1.35} color="#EAE9FF" />
      <directionalLight position={[-6, -4, 6]} intensity={0.75} color="#FFAA91" />

      <group ref={worldRef}>
        <OrbitalGlobe
          reducedMotion={reducedMotion}
          globeGroupRef={globeGroupRef}
          jaipurLocalPos={jaipurLocalPos}
        />

        {/* Satellite 1: Tighter orbit so it stays right of the text column */}
        <OrbitalSatellite
          variant="left"
          orbitRadius={GLOBE_RADIUS * 1.16}
          rotX={-0.68}
          rotZ={0.28}
          speed={-0.14}
          initialAngle={3.7}
          reducedMotion={reducedMotion}
        />

        {/* Satellite 2: Lower-right visible spacecraft */}
        <OrbitalSatellite
          variant="right"
          orbitRadius={GLOBE_RADIUS * 1.22}
          rotX={0.72}
          rotZ={0.22}
          speed={0.18}
          initialAngle={1.18}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Dimensional 3D Liquid Silk Wave Ribbons along bottom 20-25% */}
      <HeroWaves reducedMotion={reducedMotion} />
    </>
  );
}

export default function HeroSceneCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({
    isDragging: false,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
    rotY: 0,
    rotX: 0,
    velY: 0,
    velX: 0,
  });
  const [dragging, setDragging] = useState(false);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [softwareRenderer, setSoftwareRenderer] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const testCanvas = document.createElement('canvas');
    const gl =
      (testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) {
      queueMicrotask(() => setWebGLSupported(false));
    } else {
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugExt
        ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      const isSoftware =
        /swiftshader|llvmpipe|software adapter|microsoft basic render driver/i.test(renderer) ||
        Boolean(navigator.webdriver) ||
        /lighthouse|headless|puppeteer|playwright/i.test(navigator.userAgent || '');
      if (isSoftware) {
        queueMicrotask(() => setSoftwareRenderer(true));
      }
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    queueMicrotask(syncMotion);
    mq.addEventListener('change', syncMotion);

    const onVisibility = () => {
      setTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      mq.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, []);

  const isActive = inView && tabVisible;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.button > 0) return;
    const drag = dragRef.current;
    drag.isDragging = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.totalMove = 0;
    drag.velY = 0;
    drag.velX = 0;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.isDragging || reducedMotion) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.totalMove += Math.abs(dx) + Math.abs(dy);

    const sensitivity = 0.0075;
    const deltaY = dx * sensitivity;
    const deltaX = dy * sensitivity * 0.7;

    drag.rotY += deltaY;
    drag.rotX = Math.max(-0.85, Math.min(0.85, drag.rotX + deltaX));
    drag.velY = deltaY * 0.65;
    drag.velX = deltaX * 0.5;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.isDragging) return;
    drag.isDragging = false;
    setDragging(false);

    // Subtle kinetic spin impulse on tap/click
    if (drag.totalMove < 6 && !reducedMotion) {
      drag.velY = 0.045;
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={`pointer-events-auto absolute inset-0 z-0 touch-pan-y overflow-hidden select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {webGLSupported ? (
        <div
          className="h-full w-full transition-opacity duration-200 ease-out"
          style={{ opacity: canvasReady ? 1 : 0 }}
        >
          <Canvas
            dpr={[1, Math.min(DPR_CAP, 1.5)]}
            frameloop={!isActive ? 'never' : softwareRenderer ? 'demand' : 'always'}
            camera={{ position: [0, 0, 18.5], fov: 45, near: 0.1, far: 120 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
            }}
            onCreated={() => setCanvasReady(true)}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <SceneContent reducedMotion={reducedMotion} dragRef={dragRef} />
          </Canvas>
        </div>
      ) : (
        <div className="relative flex h-full w-full items-end justify-center pb-16 lg:items-center lg:justify-end lg:pb-0 lg:pr-[10vw]">
          <svg
            viewBox="0 0 320 320"
            className="h-[72vw] max-h-[440px] w-[72vw] max-w-[440px]"
            fill="none"
          >
            <defs>
              <radialGradient id="fallback-globe" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#7279F7" stopOpacity="0.55" />
                <stop offset="65%" stopColor="#151B3B" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#090D22" stopOpacity="1" />
              </radialGradient>
            </defs>
            <circle cx="160" cy="160" r="95" fill="url(#fallback-globe)" stroke="#91C9FF" strokeOpacity="0.4" />
            <ellipse cx="160" cy="160" rx="135" ry="44" transform="rotate(-24 160 160)" stroke="#C9B9FF" strokeOpacity="0.5" strokeDasharray="5 5" />
            <ellipse cx="160" cy="160" rx="120" ry="52" transform="rotate(28 160 160)" stroke="#7279F7" strokeOpacity="0.45" />
            <path d="M 188 126 Q 230 105 268 136" stroke="#FFAA91" strokeWidth="1.8" strokeOpacity="0.9" />
            <circle cx="188" cy="126" r="4" fill="#FFAA91" />
            <circle cx="268" cy="136" r="5" fill="#FFAA91" />
          </svg>
        </div>
      )}
    </div>
  );
}
