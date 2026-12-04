'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';

const HeroSceneCanvas = dynamic(() => import('@/components/hero/HeroSceneCanvas'), {
  ssr: false,
});

const EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroMotionShell({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotionSafe();
  const sectionRef = useRef<HTMLElement>(null);
  const inertiaRef = useRef<HTMLDivElement>(null);
  const [mountScene, setMountScene] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const maskSlideX = useTransform(scrollYProgress, [0.45, 0.95], ['0%', '-100%']);
  const canvasFade = useTransform(scrollYProgress, [0.45, 0.92], [1, 0]);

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
      {/* Atmospheric Backdrop */}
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

      {/* Solid Shape Movement (Desktop) */}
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

      {/* Solid Shape Movement (Mobile / Tablet) */}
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

      {/* Dot Texture Layer */}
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

      {/* WebGL Scene */}
      <motion.div
        className="pointer-events-auto absolute inset-0 z-[2]"
        style={{ opacity: shouldReduceMotion ? 1 : canvasFade }}
      >
        {mountScene && <HeroSceneCanvas />}
      </motion.div>

      {/* Server-rendered Hero navigation & content */}
      <div
        ref={inertiaRef}
        className="pointer-events-none relative z-20 flex flex-1 select-none flex-col justify-between will-change-transform"
        style={{ transformOrigin: 'center bottom' }}
      >
        {children}
      </div>
    </section>
  );
}
