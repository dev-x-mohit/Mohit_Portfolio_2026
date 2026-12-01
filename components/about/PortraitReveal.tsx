'use client';

import React, { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface PortraitRevealProps {
  /** Ref to the outer About section that drives the ScrollTrigger timeline */
  triggerRef?: React.RefObject<HTMLElement | null>;
  /** Optional callback to attach synchronized section tweens onto the shared ScrollTrigger timeline */
  onBuildTimeline?: (tl: gsap.core.Timeline, meta: { isDesktop: boolean }) => void;
  /** Optional callback invoked when prefers-reduced-motion is active */
  onReducedMotion?: () => void;
  /** Optional className for sizing/placement */
  className?: string;
}

/**
 * Anatomical contour paths (935x1024 coordinate space) ordered for part-by-part reveal:
 * 1. Hair silhouette & crown
 * 2. Brows, eyes & cheekbones
 * 3. Nose, lips & jawline
 * 4. Neck & shirt collar
 * 5. Jacket lapels, zipper & shoulders
 */
const CONTOUR_PARTS = [
  {
    id: 'hair-crown',
    d: 'M 285 245 C 275 130, 360 35, 470 32 C 590 30, 675 120, 665 250 M 325 140 C 410 75, 535 75, 620 150 M 355 210 Q 470 185 585 210',
    width: 175,
  },
  {
    id: 'brows-eyes',
    d: 'M 365 290 Q 415 268 455 292 M 490 292 Q 535 268 585 290 M 372 322 Q 415 314 452 324 M 492 324 Q 535 314 578 322',
    width: 115,
  },
  {
    id: 'face-features',
    d: 'M 470 295 L 470 405 M 415 445 Q 470 468 525 445 M 335 340 C 338 475, 405 555, 470 558 C 535 555, 602 475, 605 340',
    width: 140,
  },
  {
    id: 'neck-collar',
    d: 'M 390 545 L 385 695 M 550 545 L 555 695 M 330 675 Q 470 765 610 675',
    width: 175,
  },
  {
    id: 'jacket-shoulders',
    d: 'M 275 565 L 245 785 L 285 1005 M 665 565 L 695 785 L 655 1005 M 255 655 C 125 705, 55 810, 30 1005 M 685 655 C 815 705, 885 810, 905 1005 M 340 760 Q 470 865 600 760 L 580 1005 L 360 1005 Z',
    width: 250,
  },
] as const;

const WATERCOLOR_SPLASH_PATH =
  'M 120 350 L 260 470 M 80 610 L 290 520 M 870 250 L 635 610 M 145 785 L 470 740 L 795 775';

/**
 * Scroll-driven portrait transformation using transparent SVG stroke-path masks:
 * 1. Emerges as subtle white linework (`https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/mohit-outline.webp`).
 * 2. Renders part-by-part along anatomical SVG contour paths (hair -> eyes -> face -> neck -> jacket).
 * 3. Holds complete outline with restrained powder-blue / lunar-lavender glow.
 * 4. Colorizes `https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099163/portfolio_2026/images/mohit-watercolor.webp` part-by-part along the same SVG paths + splash sweep.
 * 5. Holds final watercolor portrait with subtle 3px ambient float.
 */
export default function PortraitReveal({
  triggerRef,
  onBuildTimeline,
  onReducedMotion,
  className = '',
}: PortraitRevealProps) {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLElement>(null);
  const floatWrapRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const outlineLayerRef = useRef<HTMLDivElement>(null);
  const watercolorLayerRef = useRef<HTMLDivElement>(null);
  const traceOverlayRef = useRef<SVGGElement>(null);

  const outlineMaskPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const tracePathRefs = useRef<Array<SVGPathElement | null>>([]);
  const wcMaskPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const wcSplashPathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const triggerEl = triggerRef?.current ?? root;
    let ambientTween: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Reduced motion: static clean watercolor portrait, no pinning or scrub
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(outlineLayerRef.current, { opacity: 0 });
        gsap.set(traceOverlayRef.current, { opacity: 0 });
        gsap.set(watercolorLayerRef.current, { opacity: 1 });
        wcMaskPathRefs.current.forEach((p) => {
          if (p) gsap.set(p, { attr: { 'stroke-dashoffset': 0, 'stroke-opacity': 1 } });
        });
        if (wcSplashPathRef.current) {
          gsap.set(wcSplashPathRef.current, { attr: { 'stroke-dashoffset': 0, 'stroke-opacity': 1 } });
        }
        gsap.set(glowRef.current, { opacity: 0.26 });
        onReducedMotion?.();
      });

      // Standard motion: desktop (pinned) & mobile/tablet (compact non-pinned scrub)
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

        // Initial states — subtle ghosted linework visible immediately before scroll drawing begins
        gsap.set(outlineLayerRef.current, { opacity: 0.9 });
        gsap.set(traceOverlayRef.current, { opacity: 0.55 });
        gsap.set(watercolorLayerRef.current, { opacity: 1 });
        gsap.set(glowRef.current, { opacity: 0.08, scale: 0.95 });

        outlineMaskPathRefs.current.forEach((p) => {
          if (p) gsap.set(p, { attr: { 'stroke-dashoffset': 1, 'stroke-opacity': 0 } });
        });
        tracePathRefs.current.forEach((p) => {
          if (p) gsap.set(p, { attr: { 'stroke-dashoffset': 1, 'stroke-opacity': 0 } });
        });
        wcMaskPathRefs.current.forEach((p) => {
          if (p) gsap.set(p, { attr: { 'stroke-dashoffset': 1, 'stroke-opacity': 0 } });
        });
        if (wcSplashPathRef.current) {
          gsap.set(wcSplashPathRef.current, { attr: { 'stroke-dashoffset': 1, 'stroke-opacity': 0 } });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerEl,
            start: isDesktop ? 'top top' : 'top 80%',
            end: isDesktop ? '+=160%' : 'bottom 55%',
            scrub: 0.65,
            pin: isDesktop ? triggerEl : false,
            anticipatePin: isDesktop ? 1 : 0,
            invalidateOnRefresh: true,
          },
        });

        // Phase 1 (0% -> 10%): Subtle silhouette emergence
        tl.to(
          outlineLayerRef.current,
          { opacity: 0.94, duration: 0.1, ease: 'power1.out' },
          0
        ).to(
          glowRef.current,
          { opacity: 0.22, scale: 1, duration: 0.1, ease: 'power1.out' },
          0
        );

        // Phase 2 (10% -> 45%): Part-by-part SVG path reveal of the B&W outline
        const partStep = 0.065;
        CONTOUR_PARTS.forEach((_, idx) => {
          const at = 0.1 + idx * partStep;
          const maskPath = outlineMaskPathRefs.current[idx];
          const tracePath = tracePathRefs.current[idx];
          if (maskPath) {
            tl.to(
              maskPath,
              { attr: { 'stroke-opacity': 1 }, duration: 0.02, ease: 'none' },
              at
            ).to(
              maskPath,
              { attr: { 'stroke-dashoffset': 0 }, duration: 0.11, ease: 'power1.inOut' },
              at
            );
          }
          if (tracePath) {
            tl.to(
              tracePath,
              { attr: { 'stroke-opacity': 0.28 }, duration: 0.02, ease: 'none' },
              at
            ).to(
              tracePath,
              { attr: { 'stroke-dashoffset': 0 }, duration: 0.11, ease: 'power1.inOut' },
              at
            );
          }
        });

        // Phase 3 (45% -> 55%): Complete white outline hold + restrained powder-blue/lavender glow
        tl.to(
          glowRef.current,
          { opacity: 0.36, scale: 1.03, duration: 0.1, ease: 'sine.inOut' },
          0.45
        ).to(
          traceOverlayRef.current,
          { opacity: 0.12, duration: 0.1, ease: 'power1.out' },
          0.45
        );

        // Phase 4 (55% -> 90%): Part-by-part watercolor colorization along the same SVG paths
        const colorStep = 0.055;
        CONTOUR_PARTS.forEach((_, idx) => {
          const at = 0.55 + idx * colorStep;
          const wcPath = wcMaskPathRefs.current[idx];
          if (wcPath) {
            tl.to(
              wcPath,
              { attr: { 'stroke-opacity': 1 }, duration: 0.02, ease: 'none' },
              at
            ).to(
              wcPath,
              { attr: { 'stroke-dashoffset': 0 }, duration: 0.12, ease: 'power2.inOut' },
              at
            );
          }
        });

        if (wcSplashPathRef.current) {
          tl.to(
            wcSplashPathRef.current,
            { attr: { 'stroke-opacity': 1 }, duration: 0.02, ease: 'none' },
            0.74
          ).to(
            wcSplashPathRef.current,
            { attr: { 'stroke-dashoffset': 0 }, duration: 0.16, ease: 'power2.out' },
            0.74
          );
        }

        tl.to(
          outlineLayerRef.current,
          { opacity: 0.08, duration: 0.25, ease: 'power1.out' },
          0.65
        ).to(
          glowRef.current,
          { opacity: 0.28, scale: 1, duration: 0.28, ease: 'power1.out' },
          0.65
        );

        // Phase 5 (90% -> 100%): Final hold
        tl.to(
          outlineLayerRef.current,
          { opacity: 0, duration: 0.1, ease: 'none' },
          0.9
        ).to(
          traceOverlayRef.current,
          { opacity: 0, duration: 0.1, ease: 'none' },
          0.9
        );

        // Attach synchronized content tweens from parent AboutArrival onto the same timeline
        onBuildTimeline?.(tl, { isDesktop });

        // Subtle 3px ambient float
        if (floatWrapRef.current) {
          ambientTween = gsap.to(floatWrapRef.current, {
            y: -3,
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      });

      return () => {
        mm.revert();
        ambientTween?.kill();
      };
    }, root);

    return () => {
      ambientTween?.kill();
      ctx.revert();
    };
  }, [triggerRef, onBuildTimeline, onReducedMotion]);

  const outlineMaskId = `outline-path-mask-${uid}`;
  const wcMaskId = `wc-path-mask-${uid}`;

  return (
    <figure
      ref={rootRef}
      className={`relative mx-auto w-full max-w-[420px] select-none ${className}`}
    >
      {/* Transparent SVG defs: feathered stroke-path masks for part-by-part outline & color */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {/* Mask 1: Part-by-part B&W outline reveal */}
          <mask id={outlineMaskId}>
            <rect x="0" y="0" width="935" height="1024" fill="black" />
            <g>
              {CONTOUR_PARTS.map((part, idx) => (
                <path
                  key={part.id}
                  ref={(el) => {
                    outlineMaskPathRefs.current[idx] = el;
                  }}
                  d={part.d}
                  fill="none"
                  stroke="white"
                  strokeWidth={part.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={0}
                />
              ))}
            </g>
          </mask>

          {/* Mask 2: Part-by-part watercolor colorization along the same contour paths */}
          <mask id={wcMaskId}>
            <rect x="0" y="0" width="935" height="1024" fill="black" />
            <g>
              {CONTOUR_PARTS.map((part, idx) => (
                <path
                  key={part.id}
                  ref={(el) => {
                    wcMaskPathRefs.current[idx] = el;
                  }}
                  d={part.d}
                  fill="none"
                  stroke="white"
                  strokeWidth={part.width + 55}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={0}
                />
              ))}
              <path
                ref={wcSplashPathRef}
                d={WATERCOLOR_SPLASH_PATH}
                fill="none"
                stroke="white"
                strokeWidth={270}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={0}
              />
            </g>
          </mask>
        </defs>
      </svg>

      {/* Restrained atmospheric glow (disabled) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="hidden"
      />

      {/* Shared 1:1 aligned portrait stage */}
      <div
        ref={floatWrapRef}
        className="relative aspect-[935/1024] w-full overflow-visible"
      >
        {/* Layer 1: Part-by-part B&W outline portrait */}
        <div ref={outlineLayerRef} className="absolute inset-0">
          <svg viewBox="0 0 935 1024" className="h-full w-full" aria-hidden="true">
            {/* Subtle base blueprint silhouette visible before scroll drawing starts */}
            <image
              href="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/mohit-outline.webp"
              width="935"
              height="1024"
              preserveAspectRatio="xMidYMid meet"
              opacity="0.22"
            />
            <image
              href="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/mohit-outline.webp"
              width="935"
              height="1024"
              preserveAspectRatio="xMidYMid meet"
              mask={`url(#${outlineMaskId})`}
            />
            {/* Transparent subtle contour trace guide */}
            <g ref={traceOverlayRef}>
              {CONTOUR_PARTS.map((part, idx) => (
                <path
                  key={part.id}
                  ref={(el) => {
                    tracePathRefs.current[idx] = el;
                  }}
                  d={part.d}
                  fill="none"
                  stroke="#91C9FF"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Layer 2: Part-by-part watercolor portrait */}
        <div ref={watercolorLayerRef} className="absolute inset-0">
          <svg
            viewBox="0 0 935 1024"
            className="h-full w-full"
            role="img"
            aria-label="Portrait of Mohit Lakhara rendering part by part in linework and transforming into a cosmic watercolor illustration"
          >
            <image
              href="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099163/portfolio_2026/images/mohit-watercolor.webp"
              width="935"
              height="1024"
              preserveAspectRatio="xMidYMid meet"
              mask={`url(#${wcMaskId})`}
            />
          </svg>
        </div>
      </div>

      <figcaption className="sr-only">
        Scroll-driven portrait of Mohit Lakhara rendering part by part from white linework into a full watercolor illustration.
      </figcaption>
    </figure>
  );
}
