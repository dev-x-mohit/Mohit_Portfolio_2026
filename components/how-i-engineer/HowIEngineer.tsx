'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import {
  ENGINEERING_STAGES,
  HIE_TUNABLES,
  type PartId,
} from './stages.data';
import { useStageTimeline } from './useStageTimeline';
import MobileSatelliteStepper from './MobileSatelliteStepper';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';
import './how-i-engineer.css';

const SatelliteScene = dynamic(() => import('./SatelliteScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="h-24 w-24 rounded-full border border-[#C9B9FF]/15 bg-[#151B3B]/40" />
    </div>
  ),
});

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function HowIEngineer() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const satelliteBrakeRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const line3Ref = useRef<HTMLSpanElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [viewportW, setViewportW] = useState(1440);
  const [nearViewport, setNearViewport] = useState(false);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [inspectedPart, setInspectedPart] = useState<PartId | null>(null);
  const [dragHover, setDragHover] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);

    const onResize = () => setViewportW(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);

    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Mount R3F canvas only when near viewport, pause frameloop when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mountObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setNearViewport(entry.isIntersecting);
          if (entry.isIntersecting) setEntered(true);
        }
      },
      { rootMargin: '1400px 0px' }
    );

    const preloadScene = () => {
      import('./SatelliteScene').catch(() => {});
    };
    let idleId: number | null = null;
    let idleTimer: number | null = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(preloadScene);
    } else {
      idleTimer = window.setTimeout(preloadScene, 1200);
    }

    const viewObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );

    const checkBounds = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        setEntered(true);
        setNearViewport(true);
        setInView(true);
      }
    };
    checkBounds();

    mountObs.observe(el);
    viewObs.observe(el);
    window.addEventListener('scroll', checkBounds, { passive: true });
    return () => {
      mountObs.disconnect();
      viewObs.disconnect();
      window.removeEventListener('scroll', checkBounds);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
    };
  }, []);

  const isMobile = viewportW < 768;

  // Featured Projects -> How I Engineer: Kinetic Swing & Satellite Brake
  useEffect(() => {
    if (isMobile) return;
    const sectionEl = sectionRef.current;
    const stickyEl = stickyRef.current;
    if (!sectionEl || !stickyEl || reducedMotion || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      const lines = [line1Ref.current, line2Ref.current, line3Ref.current].filter(Boolean);

      gsap.set(stickyEl, {
        rotation: -2,
        y: 48,
        scale: 0.95,
        transformOrigin: 'center center',
      });

      if (satelliteBrakeRef.current) {
        gsap.set(satelliteBrakeRef.current, {
          rotation: -36,
          scale: 0.88,
          opacity: 0.25,
          transformOrigin: 'center center',
        });
      }

      if (lines.length > 0) {
        gsap.set(lines, { yPercent: 110 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(stickyEl, {
        rotation: 0,
        y: 0,
        scale: 1,
        duration: SECTION_TIMING.kineticSwingDuration,
        ease: SECTION_EASE.power4Out,
        clearProps: 'transform',
      });

      if (satelliteBrakeRef.current) {
        tl.to(
          satelliteBrakeRef.current,
          {
            rotation: 0,
            scale: 1,
            opacity: 1,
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
          0.12
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [isMobile, reducedMotion]);

  const { snapshotRef, uiState, jumpToStage } =
    useStageTimeline(sectionRef, reducedMotion);

  const handleStageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!dragHover || isMobile || reducedMotion) return;
      setCursorPos({ x: e.clientX, y: e.clientY });
    },
    [dragHover, isMobile, reducedMotion]
  );

  const handleInspectPart = useCallback(
    (part: PartId | null) => {
      setInspectedPart(part);
      if (part) {
        const idx = ENGINEERING_STAGES.findIndex((s) => s.partId === part);
        if (idx !== -1) jumpToStage(idx);
      }
    },
    [jumpToStage]
  );

  const handleSkipSection = useCallback(() => {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    const el = sectionRef.current;
    if (el) {
      window.scrollTo({
        top: el.offsetTop + el.offsetHeight,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [reducedMotion]);

  const activeIndex = uiState.stageIndex >= 0 ? uiState.stageIndex : 0;
  const activeStage = ENGINEERING_STAGES[activeIndex] ?? ENGINEERING_STAGES[0];

  // Mobile (<768px): swap pinned 3D scene for zero-lag 2D SVG vertical stepper
  if (isMobile) {
    return <MobileSatelliteStepper />;
  }

  const liveAnnouncement = `Stage ${activeStage.id} ${activeStage.partTitle}: ${activeStage.partDescription}`;

  return (
    <section
      ref={sectionRef}
      id="how-i-engineer"
      data-ambient-section="how-i-engineer"
      aria-labelledby="how-i-engineer-heading"
      onMouseMove={handleStageMouseMove}
      className={`hie ${entered ? 'is-entered' : ''} ${
        uiState.isLive ? 'is-live' : ''
      } ${uiState.afterglow > 0.35 ? 'is-afterglow' : ''}`}
      style={{
        ['--hie-accent' as string]: activeStage.accent,
        ['--hie-pin-desktop' as string]: `${HIE_TUNABLES.pinLengthVhDesktop}vh`,
        ['--hie-pin-mobile' as string]: `${HIE_TUNABLES.pinLengthVhMobile}vh`,
      }}
    >
      {/* Visually hidden accessible stage list + live region */}
      <ol className="sr-only">
        {ENGINEERING_STAGES.map((s) => (
          <li key={s.id}>
            {s.id} {s.partTitle}: {s.partDescription} ({s.tools.join(', ')})
          </li>
        ))}
      </ol>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <div
        ref={stickyRef}
        className="hie__sticky flex flex-col justify-between px-6 py-12 lg:px-12 lg:py-14"
      >
        {/* Subtle blueprint grid */}
        <div className="hie__blueprint-grid" aria-hidden="true" />

        {/* Spacer for balanced vertical centering */}
        <div className="hidden lg:block lg:h-2" aria-hidden="true" />

        {/* 2-Column Editorial Grid */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative & Docked Stage Detail Card */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* 1. Clean Eyebrow */}
            <p className="font-mono text-xs tracking-[0.22em] text-[#A0A8C8]">
              03 — HOW I ENGINEER
            </p>

            {/* 2. Headline (Chakra Petch) */}
            <h2
              id="how-i-engineer-heading"
              className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.02em] text-[#EAE9FF] sm:text-5xl xl:text-[3.35rem]"
            >
              <span className="block overflow-hidden pb-1">
                <span ref={line1Ref} className="block">
                  I don&apos;t just design it.
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span ref={line2Ref} className="block text-[#FFAA91]">
                  I build it.
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span ref={line3Ref} className="block">
                  And ship it.
                </span>
              </span>
            </h2>

            {/* 3. Docked Stage Detail Card */}
            <div
              key={activeStage.id}
              className="hie__stage-snap relative overflow-hidden rounded-2xl border border-[#C9B9FF]/15 bg-[#151B3B]/80 p-6 backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] opacity-80"
                style={{
                  background: `linear-gradient(90deg, ${activeStage.accent}, transparent 75%)`,
                }}
              />

              <div className="flex items-center gap-2.5">
                <span
                  className="font-mono text-xs font-medium tracking-[0.14em]"
                  style={{ color: activeStage.accent }}
                >
                  {activeStage.id}
                </span>
                <span className="text-[#A0A8C8]/50" aria-hidden="true">
                  ·
                </span>
                <h3 className="font-display text-xl font-semibold tracking-[-0.01em] text-[#EAE9FF]">
                  {activeStage.partTitle}
                </h3>
              </div>

              <p className="mt-2.5 text-[15px] leading-relaxed text-[#A0A8C8]">
                {activeStage.partDescription}
              </p>

              <ul
                className="mt-4 flex flex-wrap gap-2"
                aria-label="Technologies used in this phase"
              >
                {activeStage.tools.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-full border border-[#C9B9FF]/18 bg-[#090D22]/60 px-3 py-1 font-mono text-xs text-[#EAE9FF]/90"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Minimal Action Row */}
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 font-body text-sm font-medium text-[#EAE9FF] transition-colors hover:text-[#FFAA91]"
              >
                <span>Read how I work</span>
                <span aria-hidden="true">↗</span>
              </Link>

              <button
                type="button"
                onClick={handleSkipSection}
                className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.08em] text-[#A0A8C8] transition-colors hover:text-[#EAE9FF]"
              >
                <span>Skip section</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </div>

          {/* Right Column: Unobstructed 3D Centerpiece */}
          <div className="relative flex h-[400px] w-full items-center justify-center lg:col-span-7 lg:h-[540px]">
            <div
              ref={satelliteBrakeRef}
              className="h-full w-full will-change-transform"
              aria-hidden="true"
            >
              {reducedMotion || webglFailed ? (
                <div className="grid h-full w-full place-items-center">
                  <div className="w-full max-w-md rounded-2xl border border-[#C9B9FF]/15 bg-[#151B3B]/60 p-6">
                    <p className="font-mono text-xs text-[#A0A8C8]">
                      {activeStage.id} · {activeStage.partTitle}
                    </p>
                    <p className="mt-2 text-sm text-[#EAE9FF]/90">
                      {activeStage.partDescription}
                    </p>
                  </div>
                </div>
              ) : nearViewport ? (
                <CanvasErrorBoundary onError={() => setWebglFailed(true)}>
                  <SatelliteScene
                    snapshotRef={snapshotRef}
                    isInView={inView}
                    isMobile={isMobile}
                    reducedMotion={reducedMotion}
                    inspectedPart={inspectedPart}
                    onInspectPart={handleInspectPart}
                    onAnchorProject={() => {}}
                    onDragHoverChange={setDragHover}
                  />
                </CanvasErrorBoundary>
              ) : null}
            </div>
          </div>
        </div>

        {/* Single Unified Stage Switcher */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl justify-center pt-2">
          <nav
            aria-label="Engineering stages"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C9B9FF]/15 bg-[#151B3B]/75 p-1.5 backdrop-blur-md"
          >
            {ENGINEERING_STAGES.map((stage, index) => {
              const isActive = activeIndex === index;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => jumpToStage(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs transition-all duration-200 ${
                    isActive
                      ? 'bg-[#EAE9FF]/12 text-[#EAE9FF] shadow-[inset_0_1px_0_rgba(234,233,255,0.12)]'
                      : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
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
                      {stage.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Subtle drag lens cursor over the 3D craft */}
        {dragHover && !isMobile && !reducedMotion && (
          <div
            className="hie__drag-lens"
            aria-hidden="true"
            style={{
              transform: `translate3d(${cursorPos.x + 14}px, ${cursorPos.y + 14}px, 0)`,
            }}
          >
            DRAG
          </div>
        )}

        {/* Preserved handoff dot for Section 04 -> 05 slingshot */}
        <div
          className="hie__handoff-dot"
          data-hie-handoff-dot
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
