'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ENGINEERING_STAGES, STAGE_BY_PART, type PartId } from './stages.data';

export interface PartCalloutProps {
  inspectedPart: PartId | null;
  anchorScreen: { x: number; y: number; visible: boolean } | null;
  onInspectPart: (part: PartId | null) => void;
  isDesktop: boolean;
}

const PART_ORDER: readonly PartId[] = [
  'chassis',
  'conduits',
  'panels',
  'scanner',
  'thruster',
];

export default function PartCallout({
  inspectedPart,
  anchorScreen,
  onInspectPart,
  isDesktop,
}: PartCalloutProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inspectedPart) {
        onInspectPart(null);
      } else if (
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
        inspectedPart
      ) {
        const idx = PART_ORDER.indexOf(inspectedPart);
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % PART_ORDER.length
            : (idx - 1 + PART_ORDER.length) % PART_ORDER.length;
        onInspectPart(PART_ORDER[nextIdx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedPart, onInspectPart]);

  const stage = inspectedPart ? STAGE_BY_PART[inspectedPart] : null;

  return (
    <>
      {/* Keyboard-accessible part inspector bar */}
      <div className="hie__part-keys" role="group" aria-label="Inspect satellite parts">
        {ENGINEERING_STAGES.map((s) => {
          const active = inspectedPart === s.partId;
          return (
            <button
              key={s.partId}
              type="button"
              onClick={() => onInspectPart(active ? null : s.partId)}
              aria-pressed={active}
              className={`hie__part-key ${active ? 'is-active' : ''}`}
              style={{ ['--stage-accent' as string]: s.accent }}
            >
              <span>{s.id}</span>
              <span className="hie__part-key-name">{s.partId.toUpperCase()}</span>
            </button>
          );
        })}
      </div>

      {/* Leader line + Glass Callout */}
      {stage && (() => {
        const hasAnchor = isDesktop && anchorScreen && anchorScreen.visible;
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
        const placeLeft = hasAnchor && anchorScreen.x > vw * 0.56;
        const cardW = 280;
        const elbowX = hasAnchor
          ? placeLeft
            ? anchorScreen.x - 42
            : anchorScreen.x + 42
          : 0;
        const endX = hasAnchor
          ? placeLeft
            ? anchorScreen.x - 96
            : anchorScreen.x + 96
          : 0;
        const endY = hasAnchor ? Math.max(104, anchorScreen.y - 32) : 0;
        const cardLeft = hasAnchor
          ? placeLeft
            ? Math.max(520, Math.min(endX - cardW, vw - cardW - 96))
            : Math.min(Math.max(endX, 520), vw - cardW - 96)
          : undefined;
        const cardTop = hasAnchor
          ? Math.min(Math.max(endY - 48, 88), vh - 220)
          : undefined;

        return (
          <div
            className="hie__callout-layer"
            style={{ ['--stage-accent' as string]: stage.accent }}
          >
            {hasAnchor && (
              <svg className="hie__leader-svg" aria-hidden="true">
                <circle
                  cx={anchorScreen.x}
                  cy={anchorScreen.y}
                  r="4"
                  fill={stage.accent}
                />
                <polyline
                  points={`${anchorScreen.x},${anchorScreen.y} ${elbowX},${endY} ${endX},${endY}`}
                  fill="none"
                  stroke={stage.accent}
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                />
              </svg>
            )}

            <aside
              className="hie__callout"
              role="dialog"
              aria-label={stage.partTitle}
              style={
                hasAnchor
                  ? {
                      left: `${cardLeft}px`,
                      top: `${cardTop}px`,
                      right: 'auto',
                      transform: 'none',
                    }
                  : undefined
              }
            >
            <div className="hie__callout-head">
              <span className="hie__callout-tag">{stage.id} · {stage.label}</span>
              <button
                type="button"
                onClick={() => onInspectPart(null)}
                aria-label="Close part inspection"
                className="hie__callout-close"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <h3 className="hie__callout-title">{stage.partTitle}</h3>
            <p className="hie__callout-desc">{stage.partDescription}</p>
            <ul className="hie__callout-chips" aria-label="Tools used">
              {stage.tools.map((tool) => (
                <li key={tool} className="hie__callout-chip">
                  {tool}
                </li>
              ))}
            </ul>
          </aside>
        </div>
        );
      })()}
    </>
  );
}
