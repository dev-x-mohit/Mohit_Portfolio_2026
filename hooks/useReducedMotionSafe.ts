'use client';

import { useEffect, useState } from 'react';

/**
 * SSR-safe hook that subscribes to `(prefers-reduced-motion: reduce)`.
 * Defaults to `false` on the server and syncs on mount.
 */
export function useReducedMotionSafe(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}
