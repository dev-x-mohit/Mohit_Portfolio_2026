'use client';

import React from 'react';
import { PREVIEW_TUNABLES } from './about.data';
import { useCountUp } from './useCountUp';

interface YearsRingsProps {
  total: number;
  active: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Tile 2: YEARS ("tree rings").
 * Concentric SVG rings drawn from center outward on enter.
 */
export default function YearsRings({
  total,
  active,
  isMobile,
  reducedMotion,
}: YearsRingsProps) {
  const count = useCountUp(total, active, 780, reducedMotion);
  const ringCount = isMobile ? Math.min(3, total) : total;
  const drawn = active || reducedMotion;

  return (
    <div className="ap-years__body">
      <svg className="ap-years__svg" viewBox="0 0 120 120" aria-hidden="true">
        {/* Star Map constellation path connecting milestone nodes */}
        <polyline
          points="18,30 42,18 82,22 102,48 92,94 34,98"
          fill="none"
          stroke="rgba(183, 166, 245, 0.28)"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        {[
          [18, 30, '#ffa287'],
          [42, 18, '#7fb2ff'],
          [82, 22, '#b7a6f5'],
          [102, 48, '#ffa287'],
          [92, 94, '#7fb2ff'],
          [34, 98, '#b7a6f5'],
        ].map(([cx, cy, fill], i) => (
          <circle
            key={`star-${i}`}
            cx={Number(cx)}
            cy={Number(cy)}
            r={i === 3 ? 2.4 : 1.7}
            fill={String(fill)}
            opacity={drawn ? 0.9 : 0.25}
          />
        ))}
        {Array.from({ length: ringCount }, (_, idx) => {
          const r = 24 + idx * (isMobile ? 11 : 9.5);
          const c = 2 * Math.PI * r;
          return (
            <circle
              key={idx}
              cx={60}
              cy={60}
              r={r}
              className="ap-years__ring"
              strokeDasharray={c}
              strokeDashoffset={drawn ? 0 : c}
              style={{
                transitionDelay: reducedMotion
                  ? '0ms'
                  : `${idx * PREVIEW_TUNABLES.ringStaggerMs}ms`,
              }}
            />
          );
        })}
        <text x={60} y={66} textAnchor="middle" className="ap-years__num">
          {count}+
        </text>
      </svg>

      <span className="sr-only">{total} years building</span>
    </div>
  );
}
