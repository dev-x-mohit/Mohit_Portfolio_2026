'use client';

import React, { useEffect, useRef } from 'react';
import { PREVIEW_TUNABLES } from './about.data';
import { useCountUp } from './useCountUp';

export type RafCallback = (now: number) => void;

interface TestMatrixProps {
  passing: number;
  total: number;
  chip: string;
  active: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  subscribeRaf: (fn: RafCallback) => () => void;
}

/**
 * Tile 4: TESTS ("pass matrix").
 * ~200 cells (20x10 desktop, 12x8 mobile) filling in a diagonal wave,
 * then idling with a faint shimmer via the shared rAF loop.
 */
export default function TestMatrix({
  passing,
  total,
  chip,
  active,
  isMobile,
  reducedMotion,
  subscribeRaf,
}: TestMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<number | null>(null);
  const count = useCountUp(passing, active, 950, reducedMotion);

  const cols = isMobile ? 12 : 20;
  const rows = isMobile ? 8 : 10;

  useEffect(() => {
    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW === 0 || cssH === 0) return;

      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      if (active && startRef.current === null) {
        startRef.current = now;
      }

      const elapsed = startRef.current !== null ? (now - startRef.current) / 1000 : 0;
      const wave = reducedMotion
        ? 2
        : active
        ? elapsed / PREVIEW_TUNABLES.matrixWaveSec
        : 0;

      const gap = 2;
      const cw = (cssW - gap * (cols - 1)) / cols;
      const ch = (cssH - gap * (rows - 1)) / rows;
      const maxDiag = cols + rows - 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const lit = wave >= (c + r) / maxDiag;
          let alpha = lit ? 0.65 : 0.08;
          if (lit && !reducedMotion) {
            alpha += Math.sin(now * 0.0026 + idx * 0.7) * 0.16;
          }
          ctx.fillStyle = lit
            ? `rgba(127, 178, 255, ${Math.max(0.2, Math.min(1, alpha)).toFixed(3)})`
            : 'rgba(127, 178, 255, 0.08)';
          ctx.fillRect(c * (cw + gap), r * (ch + gap), cw, ch);
        }
      }
    };

    draw(performance.now());
    if (reducedMotion) return;
    return subscribeRaf(draw);
  }, [active, cols, rows, isMobile, reducedMotion, subscribeRaf]);

  return (
    <div className="ap-tests__body">
      <canvas ref={canvasRef} className="ap-tests__canvas" aria-hidden="true" />

      <div className="ap-tests__row">
        <span className="ap-tests__counter" aria-hidden="true">
          {count} / {total} PASSING
        </span>
        <span className="ap-tests__chip">{chip}</span>
      </div>

      <span className="sr-only">
        {passing} of {total} tests passing
      </span>
    </div>
  );
}
