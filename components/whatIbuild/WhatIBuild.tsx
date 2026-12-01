'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import gsap from 'gsap';
import WorldIllustrations from './WorldIllustrations';
import {
  EASE_IN_OUT,
  EASE_OUT,
  WORLD_MOTION_PROFILES,
  cardShellVariants,
} from './worldMotion';
import { CINEMATIC_SPRING, StaggerReveal } from '@/components/motion/StaggerReveal';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';
import MagneticButton from '@/components/ui/MagneticButton';
import { computeDockingState } from '@/components/featured-projects/useDockingTransition';
import { HANGAR_CONFIG } from '@/components/featured-projects/projects.data';
import './what-i-build.css';

const ParticleWorld = dynamic(() => import('./ParticleWorld'), { ssr: false });

const WORLDS = [
  {
    id: '01',
    tag: 'SaaS & AI',
    title: 'SaaS & AI',
    line: 'I build multi-tenant SaaS like Soloflow and Nexus, with streaming AI workflows wired straight from Postgres schema to production.',
    stack: ['Next.js', 'PostgreSQL', 'Prisma', 'OpenAI'],
    href: '/projects?type=saas-ai',
    accent: '#FFAA91',
  },
  {
    id: '02',
    tag: 'Open Source',
    title: 'Open Source',
    line: 'I maintain OptiKit on NPM, packing 770+ zero-dependency functions, 592 tests, 29 MCP tools, and a 100/100 Socket Security score.',
    stack: ['TypeScript', 'Vitest', '770+ functions', '592 tests'],
    href: '/projects?type=open-source',
    accent: '#91C9FF',
  },
  {
    id: '03',
    tag: 'Web & Mobile',
    title: 'Web & Mobile',
    line: 'I ship apps like Splitwiser and Stitch across desktop browsers and native mobile screens.',
    stack: ['React', 'React Native', 'Expo', 'Three.js'],
    href: '/projects?type=web-mobile',
    accent: '#C9B9FF',
  },
] as const;

export default function WhatIBuild() {
  const reducedMotion = useReducedMotionSafe();

  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const uiWrapRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // 0 → 2 across the 3 worlds
  const dolly = useRef(0); // 0 → 1 during exit

  const [active, setActive] = useState(0);
  const prevActiveRef = useRef(0);
  const [direction, setDirection] = useState(1);
  const [inView, setInView] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [enteredState, setEntered] = useState(false);
  const entered = enteredState || reducedMotion;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNearViewport(true);
      },
      { rootMargin: '1200px 0px' }
    );
    obs.observe(el);

    const preload = () => {
      import('./ParticleWorld').catch(() => {});
    };
    const idleTimer = window.setTimeout(preload, 350);

    return () => {
      obs.disconnect();
      window.clearTimeout(idleTimer);
    };
  }, []);

  // Track navigation direction cleanly whenever active world changes
  const setWorldWithDirection = useCallback((nextIdx: number) => {
    setActive((prev) => {
      if (prev === nextIdx) return prev;
      setDirection(nextIdx > prev ? 1 : -1);
      prevActiveRef.current = prev;
      return nextIdx;
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;

    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight, 1);
      const runwayPx = (HANGAR_CONFIG.runwayVh / 100) * window.innerHeight;
      const worldsSpan = Math.max(total - runwayPx, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);

      // 0 -> 2 over the main 400vh span; hold 2.0 while exitBeat runs 0 -> 1 over +40vh runway
      const p = Math.min((scrolled / worldsSpan) * 2, 2);
      progress.current = p;
      const idx = Math.min(2, Math.round(p));
      setWorldWithDirection(idx);

      const exitRaw = scrolled > worldsSpan ? (scrolled - worldsSpan) / Math.max(runwayPx, 1) : 0;
      const dock = computeDockingState(exitRaw, {
        reducedMotion: mq.matches,
        lowPowerOrMobile: window.innerWidth < 768,
      });
      dolly.current = dock.dollyProgress;

      if (canvasWrapRef.current) {
        canvasWrapRef.current.style.opacity = `${dock.canvasOpacity}`;
        canvasWrapRef.current.style.transform = `scale(${dock.canvasScale})`;
        canvasWrapRef.current.style.filter = dock.canvasBlur > 0.05 ? `blur(${dock.canvasBlur.toFixed(1)}px)` : 'none';
      }
      if (uiWrapRef.current) {
        uiWrapRef.current.style.opacity = '1';
        uiWrapRef.current.style.transform = 'none';
      }

      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      setInView((prev) => (prev === visible ? prev : visible));

      // Trigger one-shot section entrance when section reaches viewport
      if (rect.top < window.innerHeight * 0.8 && rect.bottom > 0) {
        setEntered(true);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [setWorldWithDirection]);

  // 1. Hero -> What I Build: Weighted Monolith Rise & Whip-Settle
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const deckEl = deckRef.current;
    if (!sectionEl || !deckEl) return;

    if (reducedMotion || prefersReducedMotion()) {
      return;
    }

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      const staggerTargets = [
        eyebrowRef.current,
        line1Ref.current,
        line2Ref.current,
        canvasWrapRef.current,
      ].filter(Boolean);

      gsap.set(deckEl, { y: 64, scale: 0.97, transformOrigin: 'center top' });
      if (eyebrowRef.current) gsap.set(eyebrowRef.current, { y: 14, opacity: 0 });
      if (line1Ref.current) gsap.set(line1Ref.current, { y: 24, opacity: 0 });
      if (line2Ref.current) gsap.set(line2Ref.current, { y: 24, opacity: 0 });
      if (canvasWrapRef.current) gsap.set(canvasWrapRef.current, { scale: 0.94, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 86%',
          once: true,
        },
        onStart: () => setEntered(true),
      });

      // Incoming Deck Surge: y 64 -> -4 -> 0, scale 0.97 -> 1 (~750ms)
      tl.to(deckEl, {
        keyframes: [
          { y: -4, scale: 1, duration: 0.52, ease: SECTION_EASE.power3Out },
          { y: 0, duration: 0.23, ease: 'power2.out' },
        ],
      });

      // Threshold #FFAA91 hairline brightness pulse (1.6 -> 1) on dock
      if (hairlineRef.current) {
        tl.fromTo(
          hairlineRef.current,
          { filter: 'brightness(1.6)', opacity: 1 },
          { filter: 'brightness(1)', opacity: 0.78, duration: 0.45, ease: 'power2.out' },
          0.18
        );
      }

      // Eyebrow, "Three worlds. One engineer." lines, and ParticleWorld staggered at 55ms
      if (staggerTargets.length > 0) {
        tl.to(
          staggerTargets,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.46,
            ease: SECTION_EASE.power3Out,
            stagger: SECTION_TIMING.monolithStagger,
            clearProps: 'y',
          },
          0.2
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  const jumpTo = useCallback((idx: number) => {
    setWorldWithDirection(idx);
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const runwayPx = (HANGAR_CONFIG.runwayVh / 100) * window.innerHeight;
    const worldsSpan = Math.max(el.offsetHeight - window.innerHeight - runwayPx, 1);
    window.scrollTo({
      top: top + (idx / 2) * worldsSpan,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [reducedMotion, setWorldWithDirection]);

  const world = WORLDS[active];
  const profile = WORLD_MOTION_PROFILES[active] ?? WORLD_MOTION_PROFILES[0];
  const innerContentVariants = {
    initial: reducedMotion
      ? { opacity: 0 }
      : {
          opacity: 0,
          x: 50,
          scale: 0.98,
          filter: 'blur(0px)',
        },
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: {
        ...CINEMATIC_SPRING,
        staggerChildren: reducedMotion ? 0 : 0.05,
      },
    },
    exit: reducedMotion
      ? { opacity: 0, transition: { duration: 0.15 } }
      : {
          opacity: 0,
          scale: 0.95,
          filter: 'blur(10px)',
          transition: {
            duration: 0.28,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        },
  };

  const childItemVariants = {
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: reducedMotion ? { duration: 0.15 } : CINEMATIC_SPRING,
    },
  };

  return (
    <section
      ref={sectionRef}
      id="what-i-build"
      data-ambient-section="what-i-build"
      className={`wib wib--world-${world.id}`}
      style={{ ['--accent' as string]: world.accent }}
      aria-label="What I build"
    >
      <div ref={deckRef} className="wib__sticky">
        <div ref={hairlineRef} className="wib__threshold-hairline" aria-hidden="true" />
        <div className="wib__glow" />

        <WorldIllustrations
          active={active}
          direction={direction}
          entered={entered}
          reducedMotion={reducedMotion}
        />

        {/* Protected 3D Visualization — mounted near viewport */}
        <div ref={canvasWrapRef} className="wib__canvas">
          {nearViewport && <ParticleWorld progress={progress} active={inView} dolly={dolly} />}
        </div>

        <div ref={uiWrapRef} className="wib__inner">
          <div className="wib__left">
            {/* Eyebrow */}
            <div ref={eyebrowRef} className="wib__eyebrow">
              <span className="wib__eyebrow-line" aria-hidden="true" />
              <span>01 — WHAT I BUILD</span>
            </div>

            {/* Title Reveal with Cyan accent on "worlds" and "engineer" */}
            <h2 className="wib__h2">
              <span className="block overflow-hidden pb-3 -mb-3">
                <span ref={line1Ref} className="block">
                  Three <span className="text-[#91C9FF]">worlds</span>.
                </span>
              </span>
              <span className="block overflow-hidden pb-3 -mb-3">
                <span ref={line2Ref} className="block">
                  One <span className="text-[#91C9FF]">engineer</span>.
                </span>
              </span>
            </h2>

            {/* C. Main Information Card — shell stays stable; inner content exchanges */}
            <motion.div
              className="wib__card-shell"
              variants={reducedMotion ? undefined : cardShellVariants}
              initial={reducedMotion ? false : 'hidden'}
              animate={entered ? 'visible' : 'hidden'}
            >
              {/* Top accent border drawn left-to-right on initial entry */}
              <motion.span
                aria-hidden="true"
                className="wib__card-topborder"
                initial={reducedMotion ? false : { scaleX: 0 }}
                animate={entered ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.6, delay: reducedMotion ? 0 : 0.36, ease: EASE_OUT }}
              />

              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={world.id}
                  variants={innerContentVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="wib__card-inner"
                >
                  {/* World Identifier */}
                  <motion.div variants={childItemVariants} className="wib__card-tag">
                    <span className="wib__dot" aria-hidden="true" />
                    <span>{world.id} / 03 · {world.tag}</span>
                  </motion.div>

                  {/* Title */}
                  <motion.h3 variants={childItemVariants} className="wib__card-title">
                    {world.title}
                  </motion.h3>

                  {/* E. Description */}
                  <motion.p variants={childItemVariants} className="wib__card-line">
                    {world.line}
                  </motion.p>

                  {/* F. Technology Tags (staggered per world personality) */}
                  <ul className="wib__chips">
                    {world.stack.map((s, idx) => (
                      <motion.li
                        key={s}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: reducedMotion ? 0.15 : 0.22,
                          delay: reducedMotion ? 0 : 0.08 + idx * profile.chipStagger,
                          ease: profile.ease,
                        }}
                      >
                        {s}
                      </motion.li>
                    ))}
                  </ul>

                  {/* G. Project Link */}
                  <motion.div variants={childItemVariants}>
                    <Link href={world.href} className="wib__textlink">
                      <span>See {world.title} projects</span>
                      <span className="wib__textlink-arrow" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </motion.div>
                </motion.article>
              </AnimatePresence>
            </motion.div>

            {/* Step 5 (0.8s): Main CTA with Magnetic Pull */}
            <StaggerReveal variant="action" className="wib__foot">
              <MagneticButton>
                <Link href="/projects" className="btn-primary group min-w-[11.5rem] !pr-2">
                  <span>View all projects</span>
                  <span
                    aria-hidden="true"
                    className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#090D22]/15 transition-colors duration-300 group-hover:bg-[#090D22]"
                  >
                    <span className="text-base leading-none text-[#090D22] transition-all duration-300 group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:text-[#EAE9FF]">
                      ↗
                    </span>
                    <span className="absolute -translate-x-5 translate-y-5 text-base leading-none text-[#EAE9FF] transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0">
                      ↗
                    </span>
                  </span>
                </Link>
              </MagneticButton>
            </StaggerReveal>
          </div>

          {/* I. Right-Side World Navigation (smooth layoutId indicator) */}
          <motion.nav
            className="wib__rail"
            aria-label="Switch world"
            initial={reducedMotion ? false : { opacity: 0, x: 12 }}
            animate={entered ? { opacity: 1, x: 0 } : { opacity: 0, x: 12 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.5, delay: reducedMotion ? 0 : 0.36, ease: EASE_OUT }}
          >
            {WORLDS.map((w, i) => {
              const isActive = i === active;
              return (
                <button
                  key={w.id}
                  type="button"
                  className={`wib__rail-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => jumpTo(i)}
                  style={{ ['--item' as string]: w.accent }}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wib-rail-indicator"
                      className="wib__rail-indicator"
                      transition={
                        reducedMotion
                          ? { duration: 0.15 }
                          : { duration: 0.34, ease: EASE_IN_OUT }
                      }
                    />
                  )}
                  <span className="wib__rail-num">{w.id}</span>
                  <span className="wib__rail-name">{w.tag}</span>
                </button>
              );
            })}
          </motion.nav>

          {/* Bottom Scroll Indicator */}
          <motion.button
            type="button"
            onClick={() => jumpTo((active + 1) % WORLDS.length)}
            className="wib__hud"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.42, delay: reducedMotion ? 0 : 0.58, ease: EASE_OUT }}
            aria-label="Scroll or advance to next world"
          >
            <span className="wib__dot wib__dot--idle" aria-hidden="true" />
            <span>Scroll to switch</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
