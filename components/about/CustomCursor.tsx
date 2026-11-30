'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ABOUT_TUNABLES } from './about.data';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

type CursorMode = 'default' | 'text' | 'link' | 'drag' | 'marquee';

const MODE_LABEL: Record<CursorMode, string> = {
  default: '',
  text: '',
  link: '↗',
  drag: 'DRAG',
  marquee: '◀▶',
};

/**
 * Context-morphing custom cursor for pointer devices only.
 * Native cursor stays intact over inputs, textareas, and selects.
 */
export default function CustomCursor() {
  const reducedMotion = useReducedMotionSafe();
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0;
    const isSmall = window.innerWidth < 700;

    if (isTouch || isSmall || reducedMotion) {
      queueMicrotask(() => setEnabled(false));
      return;
    }

    queueMicrotask(() => setEnabled(true));

    let rafId = 0;
    let visible = false;
    let activeMode: CursorMode = 'default';
    const pos = { tx: -120, ty: -120, x: -120, y: -120 };

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('input, textarea, select')) return 'default';

      const explicit = target.closest('[data-cursor]');
      if (explicit) {
        const val = explicit.getAttribute('data-cursor') as CursorMode | null;
        if (val && val in MODE_LABEL) return val;
      }

      if (target.closest('a, button, [role="button"]')) return 'link';
      if (target.closest('p, h1, h2, h3, blockquote')) return 'text';
      return 'default';
    };

    const applyMode = (mode: CursorMode) => {
      if (mode === activeMode) return;
      activeMode = mode;
      const dot = dotRef.current;
      const ring = ringRef.current;
      const lbl = labelRef.current;
      if (!dot || !ring || !lbl) return;
      dot.dataset.mode = mode;
      ring.dataset.mode = mode;
      lbl.textContent = MODE_LABEL[mode];
    };

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!visible) {
        pos.x = e.clientX;
        pos.y = e.clientY;
        visible = true;
      }
      if (dotRef.current) dotRef.current.style.opacity = '1';
      if (ringRef.current) ringRef.current.style.opacity = '1';
      applyMode(resolveMode(e.target));
    };

    const onLeave = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const tick = () => {
      pos.x += (pos.tx - pos.x) * ABOUT_TUNABLES.cursorLag;
      pos.y += (pos.ty - pos.y) * ABOUT_TUNABLES.cursorLag;
      if (visible) {
        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${pos.tx}px, ${pos.ty}px, 0)`;
        }
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true">
      <div ref={dotRef} className="ab-cursor-dot" data-mode="default" style={{ opacity: 0 }} />
      <div ref={ringRef} className="ab-cursor-ring" data-mode="default" style={{ opacity: 0 }}>
        <span ref={labelRef} />
      </div>
    </div>
  );
}
