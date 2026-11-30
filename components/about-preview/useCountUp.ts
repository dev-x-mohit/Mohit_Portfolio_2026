'use client';

import { useEffect, useState } from 'react';

/**
 * Counts smoothly from 0 to `target` once `active` becomes true.
 * Snaps immediately to `target` when `reducedMotion` is true.
 */
export function useCountUp(
  target: number,
  active: boolean,
  durationMs = 900,
  reducedMotion = false
): number {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (!active || reducedMotion || durationMs <= 0) return;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, durationMs, reducedMotion]);

  return reducedMotion || durationMs <= 0 ? target : value;
}
