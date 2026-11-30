'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ENGINEERING_STAGES } from './stages.data';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';

/**
 * Lightweight 2D SVG vertical stepper for HowIEngineer on mobile (<700px).
 * Zero WebGL, zero pinning — instant 60fps assembly interaction.
 */
export default function MobileSatelliteStepper() {
  const sectionRef = useRef<HTMLElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);
  const schematicRef = useRef<SVGSVGElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const line3Ref = useRef<HTMLSpanElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const current = ENGINEERING_STAGES[activeIdx];

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const swingEl = swingRef.current;
    if (!sectionEl || !swingEl || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      const lines = [line1Ref.current, line2Ref.current, line3Ref.current].filter(Boolean);

      gsap.set(swingEl, { rotation: -2, y: 48, scale: 0.95, transformOrigin: 'center center' });
      if (schematicRef.current) {
        gsap.set(schematicRef.current, { rotation: -36, scale: 0.88, transformOrigin: 'center center' });
      }
      if (lines.length > 0) gsap.set(lines, { yPercent: 110 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 86%',
          once: true,
        },
      });

      tl.to(swingEl, {
        rotation: 0,
        y: 0,
        scale: 1,
        duration: SECTION_TIMING.kineticSwingDuration,
        ease: SECTION_EASE.power4Out,
        clearProps: 'transform',
      });

      if (schematicRef.current) {
        tl.to(
          schematicRef.current,
          {
            rotation: 0,
            scale: 1,
            duration: SECTION_TIMING.satelliteBrakeDuration,
            ease: SECTION_EASE.backOut,
            clearProps: 'transform',
          },
          0
        );
      }

      if (lines.length > 0) {
        tl.to(
          lines,
          {
            yPercent: 0,
            duration: SECTION_TIMING.lineWhipDuration,
            ease: SECTION_EASE.power4Out,
            stagger: SECTION_TIMING.lineWhipStagger,
            clearProps: 'transform',
          },
          0.1
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-i-engineer"
      aria-labelledby="how-i-engineer-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#0a0e29] via-[#0c1233] to-[#0a0e29] px-5 py-16 text-[#f2f0ff]"
    >
      <div ref={swingRef} className="mx-auto flex max-w-xl flex-col gap-6 will-change-transform">
        <p className="font-mono text-xs tracking-[0.22em] text-[#A0A8C8]">
          03 — HOW I ENGINEER
        </p>

        <h2
          id="how-i-engineer-heading"
          className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#EAE9FF]"
        >
          <span className="block overflow-hidden">
            <span ref={line1Ref} className="block">I don&apos;t just design it.</span>
          </span>
          <span className="block overflow-hidden">
            <span ref={line2Ref} className="block text-[#FFAA91]">I build it.</span>
          </span>
          <span className="block overflow-hidden">
            <span ref={line3Ref} className="block">And ship it.</span>
          </span>
        </h2>

        {/* Lightweight 2D SVG Schematic */}
        <div className="rounded-2xl border border-[#C9B9FF]/15 bg-[#151B3B]/60 p-5">
          <svg ref={schematicRef} viewBox="0 0 280 110" className="h-28 w-full will-change-transform" fill="none" aria-hidden="true">
            {/* Left Solar Wing (03 INTERFACE_) */}
            <rect
              x="16"
              y="34"
              width="66"
              height="42"
              rx="4"
              stroke={activeIdx >= 2 ? '#b7a6f5' : 'rgba(160,170,255,0.25)'}
              strokeWidth="1.5"
              fill={activeIdx >= 2 ? 'rgba(183,166,245,0.16)' : 'transparent'}
            />
            <line x1="38" y1="34" x2="38" y2="76" stroke="rgba(183,166,245,0.35)" strokeWidth="1" />
            <line x1="60" y1="34" x2="60" y2="76" stroke="rgba(183,166,245,0.35)" strokeWidth="1" />

            {/* Right Solar Wing (03 INTERFACE_) */}
            <rect
              x="198"
              y="34"
              width="66"
              height="42"
              rx="4"
              stroke={activeIdx >= 2 ? '#b7a6f5' : 'rgba(160,170,255,0.25)'}
              strokeWidth="1.5"
              fill={activeIdx >= 2 ? 'rgba(183,166,245,0.16)' : 'transparent'}
            />
            <line x1="220" y1="34" x2="220" y2="76" stroke="rgba(183,166,245,0.35)" strokeWidth="1" />
            <line x1="242" y1="34" x2="242" y2="76" stroke="rgba(183,166,245,0.35)" strokeWidth="1" />

            {/* API Conduits (02 API_) */}
            <line
              x1="82"
              y1="55"
              x2="110"
              y2="55"
              stroke={activeIdx >= 1 ? '#7fb2ff' : 'rgba(160,170,255,0.25)'}
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
            <line
              x1="170"
              y1="55"
              x2="198"
              y2="55"
              stroke={activeIdx >= 1 ? '#7fb2ff' : 'rgba(160,170,255,0.25)'}
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />

            {/* Core Chassis (01 SCHEMA_) */}
            <rect
              x="110"
              y="26"
              width="60"
              height="58"
              rx="10"
              stroke={activeIdx >= 0 ? '#ffa287' : 'rgba(160,170,255,0.35)'}
              strokeWidth="2"
              fill="rgba(21,26,74,0.85)"
            />

            {/* Diagnostic Scanner Ring (04 TESTS_) */}
            <circle
              cx="140"
              cy="55"
              r="14"
              stroke={activeIdx >= 3 ? '#6ee7b7' : 'rgba(160,170,255,0.25)'}
              strokeWidth="2"
              strokeDasharray={activeIdx >= 3 ? 'none' : '3 3'}
            />

            {/* Thruster Plume (05 DEPLOY_) */}
            <path
              d="M 132 84 L 140 104 L 148 84 Z"
              fill={activeIdx >= 4 ? '#ffa287' : 'rgba(160,170,255,0.18)'}
            />
          </svg>
        </div>

        {/* Docked Stage Detail Card */}
        <div className="relative overflow-hidden rounded-2xl border border-[#C9B9FF]/15 bg-[#151B3B]/80 p-5 backdrop-blur-md">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] opacity-80"
            style={{
              background: `linear-gradient(90deg, ${current.accent}, transparent 75%)`,
            }}
          />
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-xs font-medium tracking-[0.14em]"
              style={{ color: current.accent }}
            >
              {current.id}
            </span>
            <span className="text-[#A0A8C8]/50" aria-hidden="true">·</span>
            <h3 className="font-display text-lg font-semibold text-[#EAE9FF]">
              {current.partTitle}
            </h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#A0A8C8]">
            {current.partDescription}
          </p>
          <ul className="mt-3.5 flex flex-wrap gap-2" aria-label="Technologies used">
            {current.tools.map((tool) => (
              <li
                key={tool}
                className="rounded-full border border-[#C9B9FF]/18 bg-[#090D22]/60 px-3 py-1 font-mono text-xs text-[#EAE9FF]/90"
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>

        {/* Single Unified Stage Switcher */}
        <nav
          aria-label="Engineering stages"
          className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C9B9FF]/15 bg-[#151B3B]/75 p-1.5"
        >
          {ENGINEERING_STAGES.map((stage, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-current={isActive ? 'step' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors ${
                  isActive ? 'bg-[#EAE9FF]/12 text-[#EAE9FF]' : 'text-[#A0A8C8]'
                }`}
              >
                <span
                  className="font-mono text-[11px] font-medium"
                  style={{ color: isActive ? stage.accent : undefined }}
                >
                  {stage.id}
                </span>
                {isActive && (
                  <span className="font-body text-xs font-medium text-[#EAE9FF]">
                    {stage.shortTitle}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-6">
          <Link
            href="/about"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-body text-sm font-medium text-[#EAE9FF]"
          >
            <span>Read how I work</span>
            <span aria-hidden="true">↗</span>
          </Link>
          <a
            href="#about"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs tracking-[0.08em] text-[#A0A8C8]"
          >
            <span>Skip section</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
