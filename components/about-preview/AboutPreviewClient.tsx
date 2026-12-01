'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import { SECTION_TIMING } from '@/components/motion/sectionTransitions';
import { ABOUT_PREVIEW_DATA, PREVIEW_TUNABLES } from './about.data';
import Tile from './Tile';
import StoryTile from './StoryTile';
import YearsRings from './YearsRings';
import ShippedGrid from './ShippedGrid';
import TestMatrix, { type RafCallback } from './TestMatrix';
import BeaconTile from './BeaconTile';
import './about-preview.css';

function flySatelliteToBeacon(
  reducedMotion: boolean,
  onDone: () => void
): () => void {
  if (reducedMotion || typeof window === 'undefined') {
    onDone();
    return () => { };
  }

  const from = document.querySelector<HTMLElement>('[data-hie-handoff-dot]');
  const to = document.querySelector<HTMLElement>('[data-ap-beacon-dot]');
  if (!from || !to) {
    onDone();
    return () => { };
  }

  const fr = from.getBoundingClientRect();
  const tr = to.getBoundingClientRect();
  if (fr.width === 0 || tr.width === 0) {
    onDone();
    return () => { };
  }

  const startX = fr.left + fr.width / 2;
  const startY = fr.top + fr.height / 2;
  const targetX = tr.left + tr.width / 2;
  const targetY = tr.top + tr.height / 2;
  const dx = targetX - startX;
  const dy = targetY - startY;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const dot = document.createElement('div');
  dot.setAttribute('aria-hidden', 'true');
  Object.assign(dot.style, {
    position: 'fixed',
    left: `${startX}px`,
    top: `${startY}px`,
    width: '9px',
    height: '9px',
    borderRadius: '999px',
    background: '#FFAA91',
    boxShadow: '0 0 12px rgba(255, 170, 145, 0.8)',
    pointerEvents: 'none',
    zIndex: '60',
    willChange: 'transform, opacity',
  });
  document.body.appendChild(dot);

  let rippleEl: HTMLDivElement | null = null;
  let killed = false;

  gsap.set(dot, {
    xPercent: -50,
    yPercent: -50,
    rotation: angleDeg,
    scaleX: 1,
    scaleY: 1,
  });

  const tl = gsap.timeline({
    onComplete: () => {
      if (killed) return;
      onDone();

      // Spawn #FFAA91 ripple ring on landing in BeaconTile
      rippleEl = document.createElement('div');
      rippleEl.setAttribute('aria-hidden', 'true');
      Object.assign(rippleEl.style, {
        position: 'fixed',
        left: `${targetX}px`,
        top: `${targetY}px`,
        width: '22px',
        height: '22px',
        borderRadius: '999px',
        border: '1.5px solid #FFAA91',
        pointerEvents: 'none',
        zIndex: '60',
        willChange: 'transform, opacity',
      });
      document.body.appendChild(rippleEl);

      gsap.fromTo(
        rippleEl,
        { xPercent: -50, yPercent: -50, scale: 0.5, opacity: 0.9 },
        {
          scale: 2.8,
          opacity: 0,
          duration: 0.48,
          ease: 'power2.out',
          onComplete: () => {
            rippleEl?.remove();
          },
        }
      );

      gsap.to(dot, {
        opacity: 0,
        duration: 0.16,
        onComplete: () => dot.remove(),
      });
    },
  });

  // Slingshot acceleration: stretch along travel vector mid-flight, then snap back on impact
  const dur = SECTION_TIMING.slingshotDuration;
  tl.to(dot, {
    x: dx * 0.55,
    y: dy * 0.55,
    scaleX: 2.0,
    scaleY: 0.65,
    duration: dur * 0.52,
    ease: 'power2.in',
  }).to(dot, {
    x: dx,
    y: dy,
    scaleX: 1,
    scaleY: 1,
    duration: dur * 0.48,
    ease: 'power3.out',
  });

  return () => {
    killed = true;
    tl.kill();
    dot.remove();
    rippleEl?.remove();
  };
}

/**
 * Section 05 — About Preview ("Compact Data Atlas").
 * 5 distinct tiles in ~1 desktop screen, each linking to full detail.
 */
export default function AboutPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const storyCtaRef = useRef<HTMLAnchorElement>(null);
  const rafSubsRef = useRef<Set<RafCallback>>(new Set());

  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewportW, setViewportW] = useState(1440);
  const [inView, setInView] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const [dataActive, setDataActive] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);

    const onResize = () => setViewportW(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Single shared rAF for TestMatrix + BeaconTile, paused off-screen
  useEffect(() => {
    if (!inView || reducedMotion) return;
    let rafId = 0;
    const loop = (now: number) => {
      rafSubsRef.current.forEach((fn) => fn(now));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [inView, reducedMotion]);

  const subscribeRaf = useCallback((fn: RafCallback) => {
    rafSubsRef.current.add(fn);
    return () => {
      rafSubsRef.current.delete(fn);
    };
  }, []);

  const hasAssembledRef = useRef(false);

  // IntersectionObserver for off-screen pause & 04 -> 05 Assemble handoff
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let cleanupFly: (() => void) | undefined;
    let dataTimer: number | undefined;

    const triggerAssemble = () => {
      if (hasAssembledRef.current) return;
      hasAssembledRef.current = true;
      cleanupFly = flySatelliteToBeacon(reducedMotion, () => {
        // Bento Kinetic Cascade launches upon beacon impact
        setAssembled(true);
        dataTimer = window.setTimeout(
          () => setDataActive(true),
          reducedMotion ? 0 : 180
        );
      });
    };

    const checkBounds = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        setInView(true);
        triggerAssemble();
        return true;
      }
      return false;
    };

    checkBounds();

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          triggerAssemble();
        }
      },
      { threshold: 0.05 }
    );

    obs.observe(el);
    window.addEventListener('scroll', checkBounds, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', checkBounds);
      cleanupFly?.();
      if (dataTimer) window.clearTimeout(dataTimer);
    };
  }, [reducedMotion]);

  // Scroll progress for Story word brightening & 05 -> 06 Countdown
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      const travel = rect.height + vh * 0.45;
      const done = vh * 0.85 - rect.top;
      setScrollProgress(Math.max(0, Math.min(1, done / Math.max(1, travel))));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isMobile = viewportW < 768;
  const enableTilt = !isMobile && !reducedMotion;

  const handleGridMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isMobile || reducedMotion || !gridWrapRef.current) return;
      const rect = gridWrapRef.current.getBoundingClientRect();
      gridWrapRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      gridWrapRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);

      if (storyCtaRef.current) {
        const cr = storyCtaRef.current.getBoundingClientRect();
        const cx = cr.left + cr.width / 2;
        const cy = cr.top + cr.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < PREVIEW_TUNABLES.magnetRadiusPx && dist > 0) {
          const pull =
            (1 - dist / PREVIEW_TUNABLES.magnetRadiusPx) * PREVIEW_TUNABLES.magnetMaxPx;
          setMagnet({
            x: Number(((dx / dist) * pull).toFixed(1)),
            y: Number(((dy / dist) * pull).toFixed(1)),
          });
        } else if (magnet.x !== 0 || magnet.y !== 0) {
          setMagnet({ x: 0, y: 0 });
        }
      }
    },
    [isMobile, reducedMotion, magnet.x, magnet.y]
  );

  const handleGridLeave = useCallback(() => {
    setMagnet({ x: 0, y: 0 });
    setActiveId(null);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-ambient-section="about-preview"
      aria-labelledby="about-preview-heading"
      className={`ap ${assembled ? 'is-assembled' : ''}`}
    >
      <div className="ap__inner">
        <header className="ap__header">
          <StaggerReveal variant="tag" className="ap__eyebrow">
            <span className="ap__eyebrow-line" aria-hidden="true" />
            <span>04 — ABOUT</span>
          </StaggerReveal>

          <StaggerReveal variant="title">
            <h2 id="about-preview-heading" className="ap__heading">
              <span className="ap__heading-line">Engineer by craft,</span>
              <span className="ap__heading-line ap__heading-gradient">
                builder by habit.
              </span>
            </h2>
          </StaggerReveal>
        </header>

        <div
          ref={gridWrapRef}
          className="ap__grid-wrap"
          onMouseMove={handleGridMove}
          onMouseLeave={handleGridLeave}
        >
          <div className="ap__spotlight" aria-hidden="true" />

          <div className={`ap__grid ${activeId ? 'has-active' : ''}`}>
            {/* 1. STORY */}
            <Tile
              id="story"
              className="ap-tile--story"
              accent="peach"
              label="Story"
              dockFrom="bottom"
              dockIndex={4}
              activeId={activeId}
              onActiveChange={setActiveId}
              enableTilt={enableTilt}
            >
              <StoryTile
                sentence={ABOUT_PREVIEW_DATA.story.sentence}
                accents={ABOUT_PREVIEW_DATA.story.accents}
                ctaLabel={ABOUT_PREVIEW_DATA.story.ctaLabel}
                ctaHref={ABOUT_PREVIEW_DATA.links.story}
                nextHint={ABOUT_PREVIEW_DATA.story.nextHint}
                scrollProgress={scrollProgress}
                reducedMotion={reducedMotion}
                ctaRef={storyCtaRef}
                magnetOffset={magnet}
              />
            </Tile>

            {/* 2. YEARS */}
            <Tile
              id="years"
              href={ABOUT_PREVIEW_DATA.links.years}
              ariaLabel={`${ABOUT_PREVIEW_DATA.years.count} years building — view experience`}
              className="ap-tile--years"
              accent="lavender"
              label={ABOUT_PREVIEW_DATA.years.label}
              dockFrom="bottom"
              dockIndex={3}
              activeId={activeId}
              onActiveChange={setActiveId}
              enableTilt={enableTilt}
            >
              <YearsRings
                total={ABOUT_PREVIEW_DATA.years.count}
                active={dataActive}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
              />
            </Tile>

            {/* 3. SHIPPED */}
            <Tile
              id="shipped"
              href={ABOUT_PREVIEW_DATA.links.shipped}
              ariaLabel={`${ABOUT_PREVIEW_DATA.shipped.count} products shipped — view projects`}
              className="ap-tile--shipped"
              accent="peach"
              label={ABOUT_PREVIEW_DATA.shipped.label}
              dockFrom="top"
              dockIndex={2}
              activeId={activeId}
              onActiveChange={setActiveId}
              enableTilt={enableTilt}
            >
              <ShippedGrid
                total={ABOUT_PREVIEW_DATA.shipped.count}
                active={dataActive}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
              />
            </Tile>

            {/* 4. TESTS */}
            <Tile
              id="tests"
              href={ABOUT_PREVIEW_DATA.links.tests}
              ariaLabel={`${ABOUT_PREVIEW_DATA.tests.passing} of ${ABOUT_PREVIEW_DATA.tests.total} tests passing — view OptiKit`}
              className="ap-tile--tests"
              accent="blue"
              label="Test suite"
              dockFrom="bottom"
              dockIndex={1}
              activeId={activeId}
              onActiveChange={setActiveId}
              enableTilt={enableTilt}
            >
              <TestMatrix
                passing={ABOUT_PREVIEW_DATA.tests.passing}
                total={ABOUT_PREVIEW_DATA.tests.total}
                chip={ABOUT_PREVIEW_DATA.tests.chip}
                active={dataActive}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                subscribeRaf={subscribeRaf}
              />
            </Tile>

            {/* 5. NOW */}
            <Tile
              id="now"
              href={ABOUT_PREVIEW_DATA.links.now}
              ariaLabel={`Status: ${ABOUT_PREVIEW_DATA.now.status} — ${ABOUT_PREVIEW_DATA.now.line}`}
              className="ap-tile--now"
              accent="peach"
              label="Currently"
              dockFrom="bottom"
              dockIndex={0}
              activeId={activeId}
              onActiveChange={setActiveId}
              enableTilt={enableTilt}
            >
              <BeaconTile
                status={ABOUT_PREVIEW_DATA.now.status}
                line={ABOUT_PREVIEW_DATA.now.line}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                subscribeRaf={subscribeRaf}
              />
            </Tile>
          </div>
        </div>
      </div>
    </section>
  );
}
