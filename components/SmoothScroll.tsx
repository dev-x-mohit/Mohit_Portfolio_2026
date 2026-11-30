'use client';

import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const SCROLL_VELOCITY_EVENT = 'studio:scroll-velocity';
export const LENIS_SCROLL_EVENT = 'studio:lenis-scroll';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isTouchOrMobile =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    if (mq.matches || isTouchOrMobile) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', (e: { scroll: number; limit: number; velocity: number; progress: number }) => {
      ScrollTrigger.update();
      window.dispatchEvent(
        new CustomEvent(SCROLL_VELOCITY_EVENT, { detail: { velocity: e.velocity } })
      );
      window.dispatchEvent(
        new CustomEvent(LENIS_SCROLL_EVENT, {
          detail: {
            scroll: e.scroll,
            limit: e.limit,
            velocity: e.velocity,
            progress: e.progress,
          },
        })
      );
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
