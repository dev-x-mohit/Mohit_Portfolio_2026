'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import HeroNavigation from '@/components/hero/HeroNavigation';
import MagneticButton from '@/components/ui/MagneticButton';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';

const HeroSceneCanvas = dynamic(() => import('@/components/hero/HeroSceneCanvas'), {
  ssr: false,
});

const MARQUEE_ROW_A = [
  'Full Stack',
  'UI / UX',
  'Production SaaS',
  'AI Tools',
  'Open Source',
  'Next.js',
  'React Three Fiber',
  'Edge Computing',
];

const HIGHLIGHTS = [
  {
    label: 'SaaS & AI',
    detail: 'Next.js, PostgreSQL, Prisma, OpenAI.',
    accentText: 'text-[#FFAA91]',
    accentBorder: 'border-t-[#FFAA91]/70',
    dotClass: 'bg-[#FFAA91]',
  },
  {
    label: 'Open Source',
    detail: 'Creator of OptiKit (770+ functions, 592 tests, 29 MCP tools).',
    accentText: 'text-[#91C9FF]',
    accentBorder: 'border-t-[#91C9FF]/70',
    dotClass: 'bg-[#91C9FF]',
  },
  {
    label: 'Web & Mobile',
    detail: 'React, React Native, Expo, Three.js.',
    accentText: 'text-[#C9B9FF]',
    accentBorder: 'border-t-[#C9B9FF]/70',
    dotClass: 'bg-[#C9B9FF]',
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const shouldReduceMotion = useReducedMotionSafe();
  const sectionRef = useRef<HTMLElement>(null);
  const inertiaRef = useRef<HTMLDivElement>(null);
  const [mountScene, setMountScene] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Hero -> What I Build transition past 50vh:
  // Left curved mask slides left out of view, 3D globe fades to 0
  const maskSlideX = useTransform(scrollYProgress, [0.45, 0.95], ['0%', '-100%']);
  const canvasFade = useTransform(scrollYProgress, [0.45, 0.92], [1, 0]);

  // Outgoing Hero Inertia: yield physical space as WhatIBuild enters
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const inertiaEl = inertiaRef.current;
    if (!sectionEl || !inertiaEl || shouldReduceMotion || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        inertiaEl,
        { scale: 1, y: 0, opacity: 1 },
        {
          scale: 0.94,
          y: -24,
          opacity: 0.45,
          duration: SECTION_TIMING.heroYieldDuration,
          ease: SECTION_EASE.power3Out,
          scrollTrigger: {
            trigger: sectionEl,
            start: 'bottom 90%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionEl);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let idleHandle: number | null = null;
    let timerHandle: number | null = null;
    let obs: IntersectionObserver | null = null;

    const startObserving = () => {
      setMountScene(true);
      obs = new IntersectionObserver(
        ([entry]) => {
          if (entry) setMountScene(entry.isIntersecting);
        },
        { rootMargin: '300px 0px' }
      );
      obs.observe(el);
    };

    // Defer 3D WebGL scene until after initial paint & LCP settle
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(startObserving, { timeout: 600 });
    } else {
      timerHandle = window.setTimeout(startObserving, 150);
    }

    return () => {
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
      obs?.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-ambient-section="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-transparent text-[#EAE9FF]"
    >
      {/* Stage 2b: Atmospheric Backdrop — radial cosmic bloom on arrival */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: shouldReduceMotion ? 0 : 0.04, ease: EASE }}
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: [
            'radial-gradient(52% 52% at 75% 48%, rgba(79, 70, 229, 0.25) 0%, rgba(139, 92, 246, 0.12) 52%, rgba(2, 6, 23, 0) 80%)',
            'radial-gradient(30% 30% at 78% 54%, rgba(255, 170, 145, 0.15) 0%, rgba(2, 6, 23, 0) 76%)',
          ].join(', '),
        }}
      />

      {/* Stage 1a: Solid Shape Movement — sweeps from 150vw full-coverage down to 65vw, slides left past 50vh */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { width: '65vw' } : { width: '150vw' }}
        animate={{ width: '65vw' }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.56, ease: EASE }}
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden lg:block"
        style={{
          x: shouldReduceMotion ? 0 : maskSlideX,
          maskImage: 'linear-gradient(to bottom, black 0%, black 72%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 72%, transparent 100%)',
        }}
      >
        <svg viewBox="0 0 540 900" preserveAspectRatio="none" className="h-full w-full" fill="none">
          <path d="M 0 0 L 490 0 C 525 165, 428 310, 422 450 C 416 595, 515 735, 468 900 L 0 900 Z" fill="#1D244D" fillOpacity="0.45" />
          <path d="M 0 0 L 474 0 C 508 165, 412 310, 406 450 C 400 595, 498 735, 452 900 L 0 900 Z" fill="#151B3B" />
          <path d="M 474 0 C 508 165, 412 310, 406 450 C 400 595, 498 735, 452 900" stroke="#C9B9FF" strokeOpacity="0.32" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </motion.div>

      {/* Stage 1b: Solid Shape Movement (Mobile / Tablet) */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { width: '100%' } : { width: '150vw' }}
        animate={{ width: '100%' }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.72, ease: EASE }}
        className="pointer-events-none absolute left-0 top-0 z-[1] h-[62%] sm:h-[58%] lg:hidden"
      >
        <svg viewBox="0 0 400 600" preserveAspectRatio="none" className="h-full w-full" fill="none">
          <path d="M 0 0 L 400 0 L 400 540 C 310 590, 210 520, 120 568 C 65 592, 25 582, 0 572 Z" fill="#151B3B" />
          <path d="M 400 540 C 310 590, 210 520, 120 568 C 65 592, 25 582, 0 572" stroke="#C9B9FF" strokeOpacity="0.3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </motion.div>

      {/* Dot Texture Layer — GPU-promoted above crescent & canvas so it never flickers or hides on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          opacity: 0.085,
          backgroundImage: 'radial-gradient(rgba(201, 185, 255, 0.85) 1.25px, transparent 1.25px)',
          backgroundSize: '28px 28px',
          transform: 'translateZ(0)',
          willChange: 'transform',
        }}
      />

      {/* 3. WebGL Scene — dollies out & fades past 50vh, mounted near viewport */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ opacity: shouldReduceMotion ? 1 : canvasFade }}
      >
        {mountScene && <HeroSceneCanvas />}
      </motion.div>

      {/* 4. Sticky Nav (bottom on mobile/tablet, top on lg+) */}
      <HeroNavigation />

      {/* Outgoing inertia wrapper — yields backward (scale 0.94, y -24, opacity 0.45) as WhatIBuild docks */}
      <div
        ref={inertiaRef}
        className="relative z-20 flex flex-1 flex-col justify-between will-change-transform"
        style={{ transformOrigin: 'center bottom' }}
      >
      {/* 5. Two-column Hero Grid on lg+ (~46% text / ~54% globe + cards) */}
      <div className="relative z-20 mx-auto grid w-full max-w-[90rem] flex-1 items-center gap-4 px-4 pt-5 pb-4 sm:gap-6 sm:px-8 sm:pt-8 lg:grid-cols-[46fr_54fr] lg:gap-8 lg:px-12 lg:pt-20 lg:pb-4">
        <div className="flex min-w-0 flex-col">
          {/* Stage 2a: Tag Appearance + Background Shift */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(9, 13, 34, 0.55)' }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.45,
              delay: shouldReduceMotion ? 0 : 0.1,
              ease: EASE,
            }}
            className="relative mb-2.5 inline-flex w-fit items-center gap-2.5 overflow-hidden rounded-full border border-[#C9B9FF]/25 px-3.5 py-1.5 backdrop-blur-md"
          >
            {!shouldReduceMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-120%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#C9B9FF]/25 to-transparent"
              />
            )}
            <span className="h-px w-5 shrink-0 bg-[#FFAA91]" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#C9B9FF] sm:text-sm">
              Full Stack &amp; UI/UX Engineer
            </span>
          </motion.div>

          {/* Stage 3: Title Content Reveal */}
          <h1
            id="hero-heading"
            className="w-full font-display font-semibold tracking-[-0.02em] text-soft-mist"
            style={{
              fontSize: 'clamp(2.35rem, 5.8vw, 6.25rem)',
              lineHeight: 1.05,
            }}
          >
            {/* "I build" */}
            <motion.span
              className="mb-2 block font-display font-semibold tracking-[-0.02em] text-lunar-lavender"
              style={{ fontSize: 'clamp(1.4rem, 3.2vw, 2.125rem)', lineHeight: 1.2 }}
              initial={shouldReduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.4,
                ease: EASE,
              }}
            >
              I build
            </motion.span>

            {/* "Software" inside 2px sunset-peach box with 4x 10px corner selection handles */}
            <motion.span
              className="relative mb-2 inline-block overflow-visible whitespace-nowrap rounded-[6px] border-2 border-sunset-peach px-4 pt-[4px] pb-[10px] shadow-[0_0_28px_rgba(255,170,145,0.16)] sm:px-[26px]"
              initial={shouldReduceMotion ? false : { y: 12, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.42,
                ease: EASE,
              }}
            >
              {!shouldReduceMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-110%', opacity: 0 }}
                  animate={{ x: '130%', opacity: [0, 0.7, 0] }}
                  transition={{ duration: 0.75, delay: 0.28, ease: EASE }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFAA91]/25 to-transparent"
                />
              )}
              <span aria-hidden="true" className="absolute -left-[6px] -top-[6px] h-[10px] w-[10px] border-2 border-sunset-peach bg-midnight-indigo" />
              <span aria-hidden="true" className="absolute -right-[6px] -top-[6px] h-[10px] w-[10px] border-2 border-sunset-peach bg-midnight-indigo" />
              <span aria-hidden="true" className="absolute -bottom-[6px] -left-[6px] h-[10px] w-[10px] border-2 border-sunset-peach bg-midnight-indigo" />
              <span aria-hidden="true" className="absolute -bottom-[6px] -right-[6px] h-[10px] w-[10px] border-2 border-sunset-peach bg-midnight-indigo" />
              Software
            </motion.span>

            {/* "that ships." on next line */}
            <motion.span
              className="block whitespace-nowrap"
              initial={shouldReduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.4,
                ease: EASE,
              }}
            >
              that ships
              <span className="text-sunset-peach">.</span>
            </motion.span>

            {/* Title continuation: "Engineered for scale. / Built for production." */}
            <motion.span
              className="mt-3.5 flex items-stretch gap-3.5"
              initial={shouldReduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.4,
                ease: EASE,
              }}
            >
              <span
                aria-hidden="true"
                className="w-[3px] shrink-0 rounded-full bg-gradient-to-b from-sunset-peach via-lunar-lavender to-powder-blue shadow-[0_0_14px_rgba(255,170,145,0.45)]"
              />
              <span
                className="flex flex-col gap-1 font-display font-semibold tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.45rem, 2.85vw, 2.3rem)', lineHeight: 1.15 }}
              >
                <span className="block">
                  <span className="text-soft-mist/80">Engineered for </span>
                  <span className="relative inline-block text-sunset-peach">
                    <span className="relative z-10">scale.</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-[2px] h-[6px] rounded-sm bg-sunset-peach/25"
                    />
                  </span>
                </span>
                <span className="block">
                  <span className="text-soft-mist/80">Built for </span>
                  <span className="relative inline-block text-powder-blue">
                    <span className="relative z-10">production.</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-[2px] h-[6px] rounded-sm bg-powder-blue/25"
                    />
                  </span>
                </span>
              </span>
            </motion.span>
          </h1>

          {/* Stage 4: 2-Line Description Reveal */}
          <p className="mt-3 w-full max-w-[640px] text-[0.95rem] leading-[1.55] text-[#A0A8C8] sm:mt-4 sm:text-[1.125rem] sm:leading-[1.6] lg:text-[1.2rem]">
            <span className="inline sm:block sm:overflow-hidden">
              <motion.span
                className="inline sm:block"
                initial={shouldReduceMotion ? false : { y: 8 }}
                animate={{ y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.36, ease: EASE }}
              >
                I&apos;m{' '}
                <span className="text-[1.05rem] font-semibold text-[#EAE9FF] sm:text-[1.28rem] lg:text-[1.38rem]">
                  Mohit Lakhara
                </span>
                . I work with teams to take SaaS platforms,{' '}
              </motion.span>
            </span>
            <span className="inline sm:block sm:overflow-hidden">
              <motion.span
                className="inline sm:block"
                initial={shouldReduceMotion ? false : { y: 8 }}
                animate={{ y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.36, delay: shouldReduceMotion ? 0 : 0.05, ease: EASE }}
              >
                AI tools, and mobile apps from database schema to live deployment.
              </motion.span>
            </span>
          </p>

          {/* CTAs — side-by-side on mobile, inline on sm+ */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.42,
              delay: shouldReduceMotion ? 0 : 0.42,
              ease: EASE,
            }}
            className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:flex sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
          >
            <MagneticButton className="w-full sm:w-auto">
              <Link href="/projects" className="btn-primary group w-full !px-3.5 !pr-1.5 !text-[0.84rem] sm:w-auto sm:min-w-[11.5rem] sm:!px-7 sm:!pr-2 sm:!text-[0.92rem]">
                <span>Explore Work</span>
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#090D22]/15 transition-colors duration-300 group-hover:bg-[#090D22] sm:h-8 sm:w-8"
              >
                <ArrowUpRight className="h-[16px] w-[16px] text-[#090D22] transition-all duration-300 group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:text-[#EAE9FF] sm:h-[18px] sm:w-[18px]" />
                <ArrowUpRight className="absolute h-[16px] w-[16px] -translate-x-5 translate-y-5 text-[#EAE9FF] transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 sm:h-[18px] sm:w-[18px]" />
              </span>
            </Link>
            </MagneticButton>

            <a href="mailto:dev@mohitlakhara.pro" className="btn-ghost group w-full !px-3.5 !pr-1.5 !text-[0.84rem] sm:w-auto sm:min-w-[11.5rem] sm:!px-7 sm:!pr-2 sm:!text-[0.92rem]">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#FFAA91] transition-transform duration-300 group-hover:scale-125"
              />
              <span>Let&apos;s Connect</span>
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C9B9FF]/12 transition-colors duration-300 group-hover:bg-[#C9B9FF]/22 sm:h-8 sm:w-8"
              >
                <ArrowUpRight className="h-[16px] w-[16px] text-[#C9B9FF] transition-all duration-300 group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:text-[#FFAA91] sm:h-[18px] sm:w-[18px]" />
                <ArrowUpRight className="absolute h-[16px] w-[16px] -translate-x-5 translate-y-5 text-[#FFAA91] transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 sm:h-[18px] sm:w-[18px]" />
              </span>
            </a>
          </motion.div>

          {/* 3 Telemetry Micro-Cards — horizontal snap rail on mobile, 3-col grid on sm+ */}
          <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:hidden">
            {HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.label}
                data-marble-slot={idx}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.45,
                  delay: shouldReduceMotion ? 0 : 0.56 + idx * 0.06,
                  ease: EASE,
                }}
                className={`bg-cosmic-marble-card group w-[72vw] max-w-[260px] shrink-0 snap-start rounded-xl border border-[#C9B9FF]/15 border-t-2 ${item.accentBorder} px-3.5 py-2.5 backdrop-blur-md transition-colors duration-200 hover:border-[#C9B9FF]/35 sm:w-auto sm:max-w-none`}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <span
                    className={`font-mono text-xs font-semibold uppercase tracking-[0.12em] ${item.accentText}`}
                  >
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[#EAE9FF]/85">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Mobile/tablet stage spacer so the 3D globe & silk waves breathe cleanly */}
          <div className="h-[235px] sm:h-[260px] lg:hidden" aria-hidden="true" />
        </div>

        {/* Right ~54% column: 3D Globe breathing space + 3 equal-width cards centered under globe + HUD */}
        <div className="hidden lg:flex lg:min-h-[calc(100svh-8.5rem)] lg:flex-col lg:justify-end lg:pb-4">
          <div className="mx-auto flex w-full max-w-[560px] flex-col items-end gap-3">
            <div className="grid w-full grid-cols-3 gap-2.5">
              {HIGHLIGHTS.map((item, idx) => (
                <motion.div
                  key={item.label}
                  data-marble-slot={idx}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.45,
                    delay: shouldReduceMotion ? 0 : 0.56 + idx * 0.06,
                    ease: EASE,
                  }}
                  className={`bg-cosmic-marble-card group rounded-xl border border-[#C9B9FF]/15 border-t-2 ${item.accentBorder} px-3.5 py-2.5 backdrop-blur-md transition-colors duration-200 hover:border-[#C9B9FF]/35`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotClass}`}
                    />
                    <span
                      className={`font-mono text-xs font-semibold uppercase tracking-[0.12em] ${item.accentText}`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-[#EAE9FF]/85">
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Bottom-Right Mission Control Scroll HUD aligned with cards' right edge */}
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.75, delay: shouldReduceMotion ? 0 : 0.65, ease: EASE }}
              className="pointer-events-none flex flex-col items-end gap-1.5"
            >
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#91C9FF]/75">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFAA91]" />
                <span>Available for work</span>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] text-[#EAE9FF]/90">
                <motion.span
                  animate={shouldReduceMotion ? undefined : { y: [0, 3, 0], opacity: [0.6, 1, 0.6] }}
                  transition={shouldReduceMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[#FFAA91]"
                >
                  ▼
                </motion.span>
                <span>Scroll to explore</span>
                <motion.span
                  animate={shouldReduceMotion ? undefined : { y: [0, 3, 0], opacity: [0.6, 1, 0.6] }}
                  transition={shouldReduceMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[#FFAA91]"
                >
                  ▼
                </motion.span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 7. Marquee Peek Strip — single-row edge-faded pill band breaking the bottom fold */}
      <div
        aria-hidden="true"
        className="relative z-30 w-full translate-y-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))] select-none lg:pb-0"
      >
        <div
          className="relative overflow-hidden border-y border-lunar-lavender/15 bg-gradient-to-r from-cosmic-navy/90 via-midnight-indigo/70 to-cosmic-navy/90 py-3 backdrop-blur-md"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          }}
        >
          <div className="flex w-max items-center whitespace-nowrap">
            <div
              className={`flex shrink-0 items-center ${shouldReduceMotion ? '' : 'hero-marquee-track'}`}
            >
              {[0, 1].map((pass) => (
                <div key={pass} className="flex shrink-0 items-center">
                  {[...MARQUEE_ROW_A, ...MARQUEE_ROW_A].map((item, i) => {
                    const dotColor =
                      i % 3 === 0
                        ? 'bg-sunset-peach shadow-[0_0_8px_rgba(255,170,145,0.65)]'
                        : i % 3 === 1
                          ? 'bg-powder-blue shadow-[0_0_8px_rgba(145,201,255,0.65)]'
                          : 'bg-lunar-lavender shadow-[0_0_8px_rgba(201,185,255,0.65)]';
                    return (
                      <span key={`${pass}-${i}`} className="flex items-center">
                        <span className="inline-flex items-center gap-2.5 rounded-full border border-lunar-lavender/18 bg-cosmic-navy/75 px-4 py-1.5 shadow-[inset_0_1px_0_rgba(201,185,255,0.08)]">
                          <span
                            className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
                            aria-hidden="true"
                          />
                          <span className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-soft-mist/85 sm:text-[13px]">
                            {item}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="mx-3 h-px w-4 shrink-0 bg-gradient-to-r from-transparent via-lunar-lavender/35 to-transparent"
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
