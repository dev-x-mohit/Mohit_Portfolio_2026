'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let scrollTriggerRegistered = false;

/**
 * Registers GSAP ScrollTrigger once on the client.
 */
export function ensureScrollTrigger(): typeof ScrollTrigger {
  if (typeof window !== 'undefined' && !scrollTriggerRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
  return ScrollTrigger;
}

/**
 * Returns true if the user has requested reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Shared Cosmic Luxury momentum curves & timings.
 * Every boundary uses fast initial acceleration + crisp deceleration / overshoot.
 */
export const SECTION_EASE = {
  /** Weighted monolith overshoot settle */
  monolithOvershoot: 'cubic-bezier(0.22, 1.24, 0.36, 1)',
  /** Bento energetic spring settle */
  bentoSpring: 'cubic-bezier(0.34, 1.35, 0.64, 1)',
  /** GSAP curves */
  power3Out: 'power3.out',
  power4Out: 'power4.out',
  expoOut: 'expo.out',
  backOut: 'back.out(1.4)',
} as const;

export const SECTION_TIMING = {
  heroYieldDuration: 0.65,
  monolithRiseDuration: 0.75,
  monolithStagger: 0.055,
  shutterSnapDuration: 0.65,
  brakingTiltDuration: 0.7,
  cardEnterDuration: 0.55,
  kineticSwingDuration: 0.7,
  satelliteBrakeDuration: 0.75,
  lineWhipDuration: 0.55,
  lineWhipStagger: 0.045,
  slingshotDuration: 0.44,
  bentoCascadeStaggerMs: 65,
  horizonSurgeDuration: 0.8,
  ctaDropDelay: 0.12,
} as const;
