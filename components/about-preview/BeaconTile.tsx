'use client';

import React, { useEffect, useRef } from 'react';
import { PREVIEW_TUNABLES } from './about.data';
import type { RafCallback } from './TestMatrix';

interface BeaconTileProps {
  status: string;
  line: string;
  isMobile: boolean;
  reducedMotion: boolean;
  subscribeRaf: (fn: RafCallback) => () => void;
}

/**
 * Tile 5: NOW ("beacon").
 * Canvas2D pulsing radar rings around a center dot (shared rAF with TestMatrix),
 * status label, and ONE mono line.
 */
export default function BeaconTile({
  status,
  line,
  isMobile,
  reducedMotion,
  subscribeRaf,
}: BeaconTileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

      const cx = cssW / 2;
      const cy = cssH / 2;
      const maxR = Math.min(cx, cy) - 2;
      const periodMs = PREVIEW_TUNABLES.beaconPulseSec * 1000;

      // 3 staggered radar rings
      for (let i = 0; i < 3; i++) {
        const phase = reducedMotion
          ? (i + 1) / 3
          : ((now + (i * periodMs) / 3) % periodMs) / periodMs;
        const r = 5 + phase * (maxR - 5);
        const alpha = reducedMotion ? 0.25 : (1 - phase) * 0.65;

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 162, 135, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Center dot
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffa287';
      ctx.fill();
    };

    draw(performance.now());
    if (reducedMotion) return;
    return subscribeRaf(draw);
  }, [isMobile, reducedMotion, subscribeRaf]);

  return (
    <div className="ap-now__body">
      <canvas
        ref={canvasRef}
        className="ap-now__canvas"
        data-ap-beacon-dot
        aria-hidden="true"
      />
      <span className="ap-now__status">{status}</span>
      <p className="ap-now__line">{line}</p>
    </div>
  );
}
