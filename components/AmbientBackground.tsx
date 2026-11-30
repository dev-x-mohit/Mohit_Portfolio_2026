'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export type AmbientSectionId =
  | 'hero'
  | 'what-i-build'
  | 'featured-projects'
  | 'how-i-engineer'
  | 'about-preview'
  | 'lets-build'
  | 'about-arrival'
  | 'about-starmap'
  | 'about-techtree'
  | 'about-loop'
  | 'about-mission'
  | 'about-launch';

interface AmbientBackgroundProps {
  defaultSection?: AmbientSectionId;
}

/**
 * Global "Deep Space" fixed background layered behind all content (z-index: -10).
 * - Base Layer: Solid #020617
 * - Texture Layer: Fixed radial dot grid (opacity 0.03)
 * - Static subtle ambient glow (no section color transitions)
 * - Cursor Spotlight: Tracks mouse via --mouse-x / --mouse-y on desktop
 */
export default function AmbientBackground({}: AmbientBackgroundProps) {
  const reducedMotion = useReducedMotionSafe();
  const [isDesktop, setIsDesktop] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncWidth = () => setIsDesktop(window.innerWidth >= 768);
    syncWidth();
    window.addEventListener('resize', syncWidth, { passive: true });
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

  // Cursor spotlight micro-interaction (--mouse-x, --mouse-y) — disabled on <768px & reduced motion
  useEffect(() => {
    if (!isDesktop || reducedMotion) return;

    let raf = 0;
    let targetX = 50;
    let targetY = 40;
    let currentX = 50;
    let currentY = 40;

    const update = () => {
      raf = 0;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      const el = rootRef.current;
      if (el) {
        el.style.setProperty('--mouse-x', `${currentX.toFixed(2)}%`);
        el.style.setProperty('--mouse-y', `${currentY.toFixed(2)}%`);
      }

      if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
        raf = requestAnimationFrame(update);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / Math.max(window.innerWidth, 1)) * 100;
      targetY = (e.clientY / Math.max(window.innerHeight, 1)) * 100;
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isDesktop, reducedMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#020617]"
      style={
        {
          '--mouse-x': '50%',
          '--mouse-y': '40%',
        } as React.CSSProperties
      }
    >
      {/* Texture Layer: Fixed radial dot grid (opacity 0.03) */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.03,
          backgroundImage: 'radial-gradient(rgba(234, 233, 255, 0.9) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Cursor Spotlight Layer (Desktop only, non-reduced motion) */}
      {isDesktop && !reducedMotion && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(620px circle at var(--mouse-x, 50%) var(--mouse-y, 40%), rgba(79, 70, 229, 0.14) 0%, transparent 65%)',
          }}
        />
      )}
    </div>
  );
}
