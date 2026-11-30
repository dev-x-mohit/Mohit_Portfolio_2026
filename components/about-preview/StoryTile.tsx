'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { PreviewAccent } from './about.data';
import { navigateWithTransition } from '@/components/about/transitions';

interface StoryTileProps {
  sentence: string;
  accents: Record<string, PreviewAccent>;
  ctaLabel: string;
  ctaHref: string;
  nextHint: string;
  scrollProgress: number;
  reducedMotion: boolean;
  ctaRef: React.RefObject<HTMLAnchorElement | null>;
  magnetOffset: { x: number; y: number };
}

const ACCENT_COLOR: Record<PreviewAccent, string> = {
  peach: 'var(--ap-peach)',
  blue: 'var(--ap-blue)',
  lavender: 'var(--ap-lavender)',
};

/**
 * Tile 1: STORY.
 * One-sentence statement (<= 20 words) that brightens 25% -> 100% on scroll,
 * with a secondary magnetic "Read my story ↗" link in the footer.
 */
export default function StoryTile({
  sentence,
  accents,
  ctaLabel,
  ctaHref,
  nextHint,
  scrollProgress,
  reducedMotion,
  ctaRef,
  magnetOffset,
}: StoryTileProps) {
  const router = useRouter();
  const [zooming, setZooming] = useState(false);
  const words = useMemo(() => sentence.split(/\s+/), [sentence]);
  const total = words.length;

  const handleStoryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!reducedMotion) {
      setZooming(true);
    }
    navigateWithTransition(router, ctaHref);
  };

  return (
    <div
      className="relative flex h-full flex-col justify-between transition-transform duration-300 ease-out"
      style={{
        transform: zooming ? 'scale(1.06)' : undefined,
        opacity: zooming ? 0.85 : 1,
      }}
    >
      {/* Subtle Star Map constellation watermark hinting at /about */}
      <svg
        viewBox="0 0 260 110"
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-0 h-24 w-52 opacity-35"
        fill="none"
      >
        <polyline
          points="12,84 58,48 112,62 162,24 214,42 246,16"
          stroke="rgba(183, 166, 245, 0.45)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        {[
          [12, 84, '#ffa287'],
          [58, 48, '#7fb2ff'],
          [112, 62, '#b7a6f5'],
          [162, 24, '#ffa287'],
          [214, 42, '#7fb2ff'],
          [246, 16, '#ffa287'],
        ].map(([cx, cy, fill], i) => (
          <circle key={i} cx={Number(cx)} cy={Number(cy)} r={i === 5 ? 3 : 2} fill={String(fill)} />
        ))}
      </svg>

      <p className="ap-story__sentence relative z-10">
        {words.map((token, idx) => {
          const clean = token.replace(/[.,]/g, '');
          const accent = accents[clean];
          const start = (idx / total) * 0.65;
          const local = reducedMotion
            ? 1
            : Math.max(0, Math.min(1, (scrollProgress - start) / 0.18));
          const opacity = 0.25 + local * 0.75;

          return (
            <React.Fragment key={`${token}-${idx}`}>
              <span
                className="ap-story__word"
                style={{
                  opacity,
                  color: accent ? ACCENT_COLOR[accent] : undefined,
                }}
              >
                {token}
              </span>{' '}
            </React.Fragment>
          );
        })}
      </p>

      <div className="ap-story__footer relative z-10">
        <Link
          ref={ctaRef}
          href={ctaHref}
          onClick={handleStoryClick}
          className="ap-story__cta"
          style={{
            transform: `translate3d(${magnetOffset.x}px, ${magnetOffset.y}px, 0)`,
          }}
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">↗</span>
        </Link>

        <span className="ap-story__next" aria-hidden="true">
          {nextHint}
        </span>
      </div>
    </div>
  );
}
