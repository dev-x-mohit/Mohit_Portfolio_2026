'use client';

import React from 'react';
import { PREVIEW_TUNABLES } from './about.data';
import { useCountUp } from './useCountUp';

interface ShippedGridProps {
  total: number;
  active: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Tile 3: SHIPPED ("launch grid").
 * Small squares igniting one by one in peach with a tiny upward tick.
 */
export default function ShippedGrid({
  total,
  active,
  isMobile,
  reducedMotion,
}: ShippedGridProps) {
  const count = useCountUp(total, active, 850, reducedMotion);
  const visibleSquares = isMobile ? Math.min(8, total) : total;
  const ignited = active || reducedMotion;

  return (
    <div className="ap-shipped__body">
      <div className="ap-shipped__grid" aria-hidden="true">
        {Array.from({ length: visibleSquares }, (_, idx) => (
          <span
            key={idx}
            className={`ap-shipped__sq ${ignited ? 'is-ignited' : ''}`}
            style={{
              transitionDelay: reducedMotion
                ? '0ms'
                : `${idx * PREVIEW_TUNABLES.shippedStaggerMs}ms`,
            }}
          >
            ↑
          </span>
        ))}
      </div>

      <span className="ap-shipped__count" aria-hidden="true">
        [{count}]
      </span>

      <span className="sr-only">{total} products shipped</span>
    </div>
  );
}
