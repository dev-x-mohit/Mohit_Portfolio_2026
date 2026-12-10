'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { CINEMATIC_SPRING, StaggerReveal, VIEWPORT_ONCE } from '@/components/motion/StaggerReveal';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';
import { navigateWithTransition } from '@/components/about/transitions';
import { LETS_BUILD_DATA, LETS_BUILD_TUNABLES } from './lets-build.data';
import './lets-build.css';

const HorizonCanvas = dynamic(() => import('./HorizonCanvas'), { ssr: false });

export default function LetsBuild() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const horizonWrapRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const ctaChipRef = useRef<HTMLSpanElement>(null);
  const ctaBtnRef = useRef<HTMLButtonElement>(null);
  const ringProgressRef = useRef<SVGRectElement>(null);
  const holdProgressRef = useRef<number>(0);

  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isTransmitted, setIsTransmitted] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [beamTrigger, setBeamTrigger] = useState(0);

  const [viewportW, setViewportW] = useState(1440);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [ringSize, setRingSize] = useState({ w: 260, h: 74 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNearViewport(true);
      },
      { rootMargin: '360px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const holdStartValRef = useRef<number>(0);
  const hintTimerRef = useRef<number | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const transmittedLockRef = useRef(false);

  const isMobile = viewportW < 700;
  const isTablet = viewportW >= 700 && viewportW < 1100;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const onResize = () => setViewportW(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // 5. About Preview -> Let's Build: Horizon Surge & Magnetic CTA Drop
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      if (horizonWrapRef.current) {
        gsap.set(horizonWrapRef.current, {
          y: 70,
          scaleY: 0.75,
          opacity: 0.3,
          transformOrigin: 'center bottom',
        });
      }
      if (headlineRef.current) {
        gsap.set(headlineRef.current, { y: 40, opacity: 0 });
      }
      if (ctaWrapRef.current) {
        gsap.set(ctaWrapRef.current, { y: -18, scale: 0.92, opacity: 0 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 85%',
          once: true,
        },
      });

      // Atmospheric Wave Surge
      if (horizonWrapRef.current) {
        tl.to(horizonWrapRef.current, {
          y: 0,
          scaleY: 1,
          opacity: 1,
          duration: SECTION_TIMING.horizonSurgeDuration,
          ease: SECTION_EASE.expoOut,
          clearProps: 'transform',
        });
      }

      // Headline Lift riding the surge
      if (headlineRef.current) {
        tl.to(
          headlineRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: SECTION_EASE.power4Out,
            clearProps: 'transform',
          },
          0.04
        );
      }

      // CTA Kick 120ms later: drop in (y: -18 -> 0, scale: 0.92 -> 1)
      if (ctaWrapRef.current) {
        tl.to(
          ctaWrapRef.current,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.52,
            ease: SECTION_EASE.backOut,
            clearProps: 'transform',
          },
          SECTION_TIMING.ctaDropDelay
        );
      }

      // Single double-arrow badge slide nudge
      if (ctaChipRef.current) {
        tl.to(
          ctaChipRef.current,
          {
            keyframes: [
              { x: 4, y: -3, duration: 0.14, ease: 'power2.out' },
              { x: 0, y: 0, duration: 0.18, ease: 'power2.inOut' },
              { x: 3, y: -2, duration: 0.12, ease: 'power2.out' },
              { x: 0, y: 0, duration: 0.2, ease: 'power2.out' },
            ],
            clearProps: 'transform',
          },
          SECTION_TIMING.ctaDropDelay + 0.32
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Measure CTA button for crisp SVG progress ring perimeter
  useEffect(() => {
    const btn = ctaBtnRef.current;
    if (!btn) return;
    const updateSize = () => {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setRingSize({ w: Math.round(rect.width) + 14, h: Math.round(rect.height) + 14 });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(btn);
    return () => ro.disconnect();
  }, []);

  const navigateToContact = useCallback(() => {
    navigateWithTransition(router, LETS_BUILD_DATA.cta.href);
  }, [router]);

  const completeTransmission = useCallback(
    (shouldNavigate: boolean) => {
      if (transmittedLockRef.current) return;
      if (shouldNavigate) transmittedLockRef.current = true;

      setIsHolding(false);
      holdProgressRef.current = 1;
      setHoldProgress(1);
      setIsTransmitted(true);
      setBeamTrigger((n) => n + 1);

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(10);
      }

      if (shouldNavigate) {
        navTimerRef.current = window.setTimeout(() => {
          navigateToContact();
        }, 420);
      } else {
        // Easter egg: reset visual state after wash & beam finish
        window.setTimeout(() => {
          setIsTransmitted(false);
          holdProgressRef.current = 0;
          setHoldProgress(0);
        }, 1250);
      }
    },
    [navigateToContact]
  );

  // Stop any running hold/drain rAF
  const cancelHoldRaf = () => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
  };

  const startHold = useCallback(() => {
    if (transmittedLockRef.current) return;
    cancelHoldRaf();
    setShowTapHint(false);
    setIsHolding(true);
    holdStartRef.current = performance.now();
    holdStartValRef.current = holdProgressRef.current;

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const next = Math.min(
        1,
        holdStartValRef.current + elapsed / LETS_BUILD_TUNABLES.holdDurationMs
      );
      holdProgressRef.current = next;
      if (ringProgressRef.current) {
        const w = Math.max(1, ringSize.w - 4);
        const h = Math.max(1, ringSize.h - 4);
        const r = h / 2;
        const p = 2 * (w - 2 * r) + 2 * Math.PI * r;
        ringProgressRef.current.style.strokeDashoffset = String(p * (1 - next));
      }

      if (next >= 1) {
        holdRafRef.current = null;
        setHoldProgress(1);
        completeTransmission(true);
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  }, [completeTransmission, ringSize.w, ringSize.h]);

  const releaseHold = useCallback(() => {
    if (transmittedLockRef.current) return;
    cancelHoldRaf();
    setIsHolding(false);

    const heldMs = performance.now() - holdStartRef.current;
    // Plain click / quick tap (< 180ms): show hint shake + still navigate after 600ms
    if (heldMs < 180 && holdProgressRef.current < 1) {
      setShowTapHint(true);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => {
        setShowTapHint(false);
      }, 950);

      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      navTimerRef.current = window.setTimeout(() => {
        navigateToContact();
      }, LETS_BUILD_TUNABLES.quickTapNavDelayMs);
    }

    // Drain ring back smoothly
    const drainStart = performance.now();
    const drainFrom = holdProgressRef.current;
    const drain = (now: number) => {
      const p = Math.min(1, (now - drainStart) / 260);
      const next = drainFrom * (1 - p);
      holdProgressRef.current = next;
      if (ringProgressRef.current) {
        const w = Math.max(1, ringSize.w - 4);
        const h = Math.max(1, ringSize.h - 4);
        const r = h / 2;
        const perim = 2 * (w - 2 * r) + 2 * Math.PI * r;
        ringProgressRef.current.style.strokeDashoffset = String(perim * (1 - next));
      }
      if (p < 1) {
        holdRafRef.current = requestAnimationFrame(drain);
      } else {
        setHoldProgress(0);
        holdRafRef.current = null;
      }
    };
    if (drainFrom > 0) {
      holdRafRef.current = requestAnimationFrame(drain);
    }
  }, [navigateToContact, ringSize.w, ringSize.h]);

  // Keyboard activation on CTA: normal Enter/Space works with no hold required
  const onCtaKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      completeTransmission(true);
    }
  };

  // Magnetic pull within 80px (max 10px) on desktop
  useEffect(() => {
    if (isMobile || reducedMotion) return;
    const section = sectionRef.current;
    const btn = ctaBtnRef.current;
    if (!section || !btn) return;

    const onMove = (e: PointerEvent) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const limit = LETS_BUILD_TUNABLES.magnetRadiusPx + rect.width * 0.35;

      if (dist < limit) {
        const strength = (1 - dist / limit) * LETS_BUILD_TUNABLES.magnetMaxPx;
        setMagnet({
          x: (dx / (dist || 1)) * strength,
          y: (dy / (dist || 1)) * strength,
        });
      } else {
        setMagnet((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
      }
    };

    const onLeave = () => setMagnet({ x: 0, y: 0 });

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, [isMobile, reducedMotion]);

  // Easter egg: typing "hello" while section is in view triggers transmit animation without navigating
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let inView = false;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.25 }
    );
    io.observe(section);

    let buffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      if (!inView || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-5);
        if (buffer === 'hello') {
          buffer = '';
          completeTransmission(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      io.disconnect();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [completeTransmission]);

  useEffect(() => {
    return () => {
      cancelHoldRaf();
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LETS_BUILD_DATA.links.email);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = LETS_BUILD_DATA.links.email;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedEmail(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleResumeClick = () => {
    setPulseTrigger((n) => n + 1);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  // Perimeter calculation for rounded-pill SVG progress ring
  const rx = ringSize.h / 2;
  const straight = Math.max(0, ringSize.w - ringSize.h);
  const perimeter = 2 * straight + 2 * Math.PI * (rx - 2);
  const dashOffset = perimeter * (1 - holdProgress);

  const buttonLabel = isTransmitted
    ? LETS_BUILD_DATA.cta.sentLabel
    : isHolding
      ? LETS_BUILD_DATA.cta.holdingLabel
      : LETS_BUILD_DATA.cta.idleLabel;

  return (
    <section
      ref={sectionRef}
      id="lets-build"
      data-ambient-section="lets-build"
      aria-labelledby="lets-build-heading"
      className={`lb ${isTransmitted ? 'is-transmitted' : ''}`}
    >
      {/* Background Canvas2D planet horizon surges from bottom on entry */}
      <div
        ref={horizonWrapRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        {nearViewport && (
          <HorizonCanvas
            sectionRef={sectionRef}
            holdProgressRef={holdProgressRef}
            pulseTrigger={pulseTrigger}
            beamTrigger={beamTrigger}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* Soft peach wash & 400ms fade curtain */}
      <div className="lb__wash" aria-hidden="true" />
      <div className="lb__fade-curtain" aria-hidden="true" />

      {/* Centered Stage */}
      <div className="lb__stage">
        <StaggerReveal variant="tag" className="lb__eyebrow">
          <span className="lb__eyebrow-line" aria-hidden="true" />
          <span>05 — {LETS_BUILD_DATA.eyebrow}</span>
        </StaggerReveal>

        <h2 id="lets-build-heading" ref={headlineRef} className="lb__headline will-change-transform">
          <span className="lb__headline-top">{LETS_BUILD_DATA.headlineTop}</span>
          <span className="lb__headline-bottom">
            <span className="lb__headline-build">{LETS_BUILD_DATA.headlineBottomPrefix}</span>
            <span className="lb__headline-glow">{LETS_BUILD_DATA.headlineBottomGlow}</span>
          </span>
        </h2>

        <StaggerReveal variant="line">
          <p className="lb__sub">{LETS_BUILD_DATA.subtitle}</p>
        </StaggerReveal>

        {/* Primary Control: Hold to Transmit */}
        <div ref={ctaWrapRef} className="lb__cta-wrap will-change-transform">
          <div
            className="lb__cta-magnet"
            style={{ transform: `translate3d(${magnet.x}px, ${magnet.y}px, 0)` }}
          >
            <button
              ref={ctaBtnRef}
              type="button"
              aria-label={LETS_BUILD_DATA.cta.ariaLabel}
              className={`lb__cta ${isHolding ? 'is-holding' : ''} ${isTransmitted ? 'is-sent' : ''}`}
              onPointerDown={(e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore if pointer capture is unsupported
                }
                startHold();
              }}
              onPointerUp={releaseHold}
              onPointerCancel={releaseHold}
              onKeyDown={onCtaKeyDown}
              onContextMenu={(e) => e.preventDefault()}
            >
              <span>{buttonLabel}</span>
              <span ref={ctaChipRef} className="lb__cta-chip" aria-hidden="true">
                {isTransmitted ? '✓' : '↗'}
              </span>
            </button>

            <svg
              className="lb__ring-svg"
              viewBox={`0 0 ${ringSize.w} ${ringSize.h}`}
              aria-hidden="true"
            >
              <rect
                className="lb__ring-track"
                x="2"
                y="2"
                width={ringSize.w - 4}
                height={ringSize.h - 4}
                rx={(ringSize.h - 4) / 2}
              />
              <rect
                ref={ringProgressRef}
                className="lb__ring-progress"
                x="2"
                y="2"
                width={ringSize.w - 4}
                height={ringSize.h - 4}
                rx={(ringSize.h - 4) / 2}
                strokeDasharray={perimeter}
                strokeDashoffset={dashOffset}
              />
            </svg>
          </div>

          <span
            className={`lb__tap-hint ${showTapHint ? 'is-visible' : ''}`}
            role="status"
            aria-live="polite"
          >
            {LETS_BUILD_DATA.cta.tapHint}
          </span>
        </div>

        {/* Quiet row of mono links with 50ms stagger */}
        <motion.nav
          className="lb__links"
          aria-label="Direct contact and profiles"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ ...CINEMATIC_SPRING, delay: 0.85 }}
        >
          <span
            className={`lb__toast ${copiedEmail ? 'is-visible' : ''}`}
            role="status"
            aria-live="polite"
          >
            copied ✓
          </span>

          <button
            type="button"
            className="lb__link"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${LETS_BUILD_DATA.links.email}`}
          >
            {LETS_BUILD_DATA.links.email}
          </button>

          <span className="lb__link-dot" aria-hidden="true">
            ·
          </span>

          <a href="/services" className="lb__link">
            Services &amp; Scope ↗
          </a>

          <span className="lb__link-dot" aria-hidden="true">
            ·
          </span>

          <a
            href={LETS_BUILD_DATA.links.resumeUrl}
            download={LETS_BUILD_DATA.links.resumeFilename}
            className="lb__link"
            onClick={handleResumeClick}
          >
            Resume ↓
          </a>

          <span className="lb__link-dot" aria-hidden="true">
            ·
          </span>

          <a
            href={LETS_BUILD_DATA.links.cvUrl}
            download={LETS_BUILD_DATA.links.cvFilename}
            className="lb__link"
            onClick={handleResumeClick}
          >
            CV ↓
          </a>

          <span className="lb__link-dot" aria-hidden="true">
            ·
          </span>

          <a
            href={LETS_BUILD_DATA.links.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lb__link"
          >
            GitHub ↗
          </a>

          <span className="lb__link-dot" aria-hidden="true">
            ·
          </span>

          <a
            href={LETS_BUILD_DATA.links.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lb__link"
          >
            LinkedIn ↗
          </a>
        </motion.nav>
      </div>

      {/* Compact Footer — 50ms stagger */}
      <motion.footer
        className="lb__footer"
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ ...CINEMATIC_SPRING, delay: 0.9 }}
      >
        <div className="lb__footer-inner">
          <div className="lb__footer-left">
            <span>{LETS_BUILD_DATA.footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{LETS_BUILD_DATA.footer.stack}</span>
          </div>

          <div className="lb__footer-right">
            <button type="button" className="lb__top-btn" onClick={handleBackToTop}>
              {LETS_BUILD_DATA.footer.backToTop}
            </button>
            <span className="lb__status">
              <span className="lb__status-dot" aria-hidden="true" />
              <span>{LETS_BUILD_DATA.footer.status}</span>
            </span>
          </div>
        </div>
      </motion.footer>
    </section>
  );
}
