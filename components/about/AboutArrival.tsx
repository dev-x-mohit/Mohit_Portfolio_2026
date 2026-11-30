'use client';

import React, { useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowDownRight } from 'lucide-react';
import gsap from 'gsap';
import PortraitReveal from './PortraitReveal';
import WatercolorNameArtwork from './WatercolorNameArtwork';

/**
 * About Section 01 — Bold Editorial Introduction + Combined Portrait & Name Artwork
 * Synchronized with PortraitReveal's five-phase GSAP ScrollTrigger timeline.
 */
export default function AboutArrival() {
  const sectionRef = useRef<HTMLElement>(null);

  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const handleReducedMotion = useCallback(() => {
    gsap.set(
      [eyebrowRef.current, headlineRef.current, bodyRef.current, ctaRef.current],
      { opacity: 1, y: 0 }
    );
  }, []);

  const handleBuildTimeline = useCallback(
    (tl: gsap.core.Timeline, { isDesktop }: { isDesktop: boolean }) => {
      if (!isDesktop) {
        gsap.set(
          [eyebrowRef.current, headlineRef.current, bodyRef.current, ctaRef.current],
          { opacity: 1, y: 0 }
        );
        return;
      }

      // Initial desktop states — bold headline stays legible from frame 0
      gsap.set(eyebrowRef.current, { opacity: 0.78, y: 6 });
      gsap.set(headlineRef.current, { opacity: 0.9, y: 10 });
      gsap.set(bodyRef.current, { opacity: 0.62, y: 8 });
      gsap.set(ctaRef.current, { opacity: 0.68, y: 6 });

      // Phase 1 (0% -> 10%): Headline & eyebrow settle cleanly
      tl.to(
        eyebrowRef.current,
        { opacity: 1, y: 0, duration: 0.1, ease: 'power1.out' },
        0
      ).to(
        headlineRef.current,
        { opacity: 1, y: 0, duration: 0.12, ease: 'power1.out' },
        0
      );

      // Phase 2 (10% -> 45%): Supporting paragraph settles while outline draws
      tl.to(
        bodyRef.current,
        { opacity: 1, y: 0, duration: 0.18, ease: 'power1.out' },
        0.16
      );

      // Phase 4 (55% -> 90%): CTA settles as watercolor fills portrait & name
      tl.to(
        ctaRef.current,
        { opacity: 1, y: 0, duration: 0.2, ease: 'power1.out' },
        0.62
      );
    },
    []
  );

  return (
    <section
      ref={sectionRef}
      id="arrival"
      data-ambient-section="about-arrival"
      aria-labelledby="about-arrival-heading"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip px-6 pt-10 pb-24 sm:px-10 sm:pt-12 lg:px-12 lg:pt-28 lg:pb-14"
    >
      {/* Subtle Cosmic-Navy / Midnight-Indigo atmospheric field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(64% 58% at 72% 48%, rgba(21, 27, 59, 0.56) 0%, rgba(9, 13, 34, 0.18) 58%, transparent 82%)',
        }}
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-10">
        {/* LEFT SIDE — Bold Editorial Introduction */}
        <div className="flex min-w-0 flex-col items-start text-left lg:col-span-5">
          <div
            ref={eyebrowRef}
            className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A0A8C8]"
          >
            <span className="h-px w-7 shrink-0 bg-[#91C9FF]" aria-hidden="true" />
            <span>THE MIND BEHIND THE BUILDS</span>
          </div>

          <h1
            ref={headlineRef}
            id="about-arrival-heading"
            className="font-display text-[clamp(1.52rem,7.2vw,4.5rem)] font-semibold uppercase leading-[1.02] tracking-[-0.02em] text-[#EAE9FF] sm:text-6xl xl:text-[4.5rem]"
          >
            I TURN
            <span className="block text-[#7279F7]">COMPLEX IDEAS</span>
            INTO{' '}
            <span className="text-[#91C9FF]">DIGITAL</span>
            <span className="block text-[#C9B9FF]">EXPERIENCES.</span>
          </h1>

          <p
            ref={bodyRef}
            className="mt-6 max-w-md text-base leading-[1.7] text-[#A0A8C8]"
          >
            I combine full-stack TypeScript engineering, cloud architecture, and
            thoughtful interaction design to build software that is reliable under
            the hood and effortless on the surface.
          </p>

          <div ref={ctaRef} className="mt-9">
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2.5 border-b border-[#91C9FF]/50 pb-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF]"
            >
              <span>View selected work</span>
              <ArrowDownRight
                className="h-4 w-4 text-[#91C9FF] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* RIGHT SIDE — Portrait + Static Name Artwork Below */}
        <div className="flex min-w-0 w-full flex-col items-center justify-center lg:col-span-7">
          <PortraitReveal
            triggerRef={sectionRef}
            onBuildTimeline={handleBuildTimeline}
            onReducedMotion={handleReducedMotion}
            className="mx-auto w-full max-w-[300px] sm:max-w-[350px] lg:max-w-[400px]"
          />

          <WatercolorNameArtwork className="-mt-4 w-full max-w-[360px] sm:max-w-[460px] lg:max-w-[540px]" />
        </div>
      </div>
    </section>
  );
}
