'use client';

import React, { useEffect, useRef, useState } from 'react';

export const CURSOR_LERP = 0.22;

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTouch || reducedMotion) {
      queueMicrotask(() => setEnabled(false));
      return;
    }

    queueMicrotask(() => setEnabled(true));

    let rafId = 0;
    let visible = false;
    let activeLabel = '';
    const pos = { tx: -100, ty: -100, x: -100, y: -100 };

    const resolveLabel = (target: EventTarget | null): string => {
      if (!(target instanceof Element)) return '';
      const explicit = target.closest('[data-cursor]');
      if (explicit) {
        return explicit.getAttribute('data-cursor') || 'VIEW';
      }
      const anchor = target.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href') || '';
        if (href.startsWith('mailto:')) return 'EMAIL';
        return 'OPEN';
      }
      if (target.closest('button')) return 'VIEW';
      return '';
    };

    const onPointerMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!visible) {
        pos.x = e.clientX;
        pos.y = e.clientY;
        visible = true;
      }

      const nextLabel = resolveLabel(e.target);
      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        const el = cursorRef.current;
        const lbl = labelRef.current;
        if (el && lbl) {
          if (activeLabel) {
            el.dataset.active = 'true';
            lbl.textContent = activeLabel;
          } else {
            el.dataset.active = 'false';
            lbl.textContent = '';
          }
        }
      }
    };

    const onPointerLeave = () => {
      visible = false;
      if (cursorRef.current) {
        cursorRef.current.style.opacity = '0';
      }
    };

    const tick = () => {
      pos.x += (pos.tx - pos.x) * CURSOR_LERP;
      pos.y += (pos.ty - pos.y) * CURSOR_LERP;

      const el = cursorRef.current;
      if (el) {
        el.style.opacity = visible ? '1' : '0';
        el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      data-active="false"
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] flex h-[14px] w-[14px] items-center justify-center rounded-full border border-[var(--ink)] bg-transparent opacity-0 transition-[width,height,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-[active=true]:h-16 data-[active=true]:w-16 data-[active=true]:bg-[var(--peach)]"
    >
      <span
        ref={labelRef}
        className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink)]"
      />
    </div>
  );
}
