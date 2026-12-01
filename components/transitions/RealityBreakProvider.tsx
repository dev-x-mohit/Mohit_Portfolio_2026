'use client';

import React, {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { isModifiedClick, parseNavigationTarget } from './realityBreakUtils';
import './reality-break.css';

gsap.registerPlugin(ScrollTrigger);

type TransitionPhase = 'idle' | 'disrupting' | 'waiting' | 'reconstructing';

export interface RealityBreakContextValue {
  navigate: (href: string) => void;
  isTransitioning: boolean;
  phase: TransitionPhase;
}

const RealityBreakContext = createContext<RealityBreakContextValue | null>(null);

let activeNavigator: ((href: string) => void) | null = null;

export function triggerRealityBreakNavigation(href: string): boolean {
  if (activeNavigator) {
    activeNavigator(href);
    return true;
  }
  return false;
}

export function useRealityBreak(): RealityBreakContextValue {
  const ctx = useContext(RealityBreakContext);
  if (!ctx) {
    throw new Error('useRealityBreak must be used within a RealityBreakProvider');
  }
  return ctx;
}

// Total cover duration: snappy transition without blocking INP
const COVER_DURATION_MS = 180;
const REDUCED_COVER_MS = 60;
const SAFETY_TIMEOUT_MS = 7000;

function RouteObserver({
  onRouteChange,
}: {
  onRouteChange: (routeKey: string, pathname: string) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchStr = searchParams.toString();
  const routeKey = searchStr ? `${pathname}?${searchStr}` : pathname;

  useEffect(() => {
    onRouteChange(routeKey, pathname);
  }, [routeKey, pathname, onRouteChange]);

  return null;
}

export function RealityBreakProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [loaderActive, setLoaderActive] = useState(false);

  const phaseRef = useRef<TransitionPhase>('idle');
  const navTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const pendingRouteKeyRef = useRef<string | null>(null);
  const pendingHashRef = useRef<string>('');
  const currentRouteKeyRef = useRef<string>(pathname);
  const isPopstateRef = useRef<boolean>(false);

  const setPhaseSync = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  // Pre-decode marble texture on idle so the first transition has zero decode hitch
  useEffect(() => {
    const preload = () => {
      const img = new window.Image();
      img.src = 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099163/portfolio_2026/images/cosmic-marble-transition.webp';
      if (typeof img.decode === 'function') {
        img.decode().catch(() => { });
      }
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload);
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(preload, 400);
    return () => window.clearTimeout(timer);
  }, []);

  const scrollToDestination = useCallback((hash: string) => {
    if (hash) {
      const id = hash.replace(/^#/, '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const finishTransition = useCallback(() => {
    clearAllTimers();
    setLoaderActive(false);
    pendingHrefRef.current = null;
    pendingRouteKeyRef.current = null;
    pendingHashRef.current = '';
    isPopstateRef.current = false;
    setPhaseSync('idle');
    ScrollTrigger.refresh();
  }, [clearAllTimers, setPhaseSync]);

  const runReveal = useCallback(() => {
    clearAllTimers();
    setPhaseSync('reconstructing');
    scrollToDestination(pendingHashRef.current);

    // Removing loader--active triggers logo fade-out then 5-tile retract
    setLoaderActive(false);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    revealTimerRef.current = window.setTimeout(
      () => {
        finishTransition();
      },
      reducedMotion ? REDUCED_COVER_MS : COVER_DURATION_MS
    );
  }, [clearAllTimers, finishTransition, scrollToDestination, setPhaseSync]);

  const handleRouteChange = useCallback(
    (routeKey: string) => {
      const prevKey = currentRouteKeyRef.current;
      currentRouteKeyRef.current = routeKey;

      if (phaseRef.current === 'waiting' || phaseRef.current === 'disrupting') {
        if (
          pendingRouteKeyRef.current === routeKey ||
          (isPopstateRef.current && prevKey !== routeKey)
        ) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (
                phaseRef.current === 'waiting' ||
                phaseRef.current === 'disrupting'
              ) {
                runReveal();
              }
            });
          });
        }
      }
    },
    [runReveal]
  );

  const navigate = useCallback(
    (rawHref: string) => {
      if (typeof window === 'undefined') return;

      const parsed = parseNavigationTarget(rawHref, pathname, window.location.search);

      if (!parsed.isInternal) {
        window.location.assign(rawHref);
        return;
      }

      if (parsed.isSamePageHash) {
        const id = parsed.hash.replace(/^#/, '');
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (parsed.isSameRoute && !parsed.hash) {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
        return;
      }

      if (
        phaseRef.current !== 'idle' &&
        pendingRouteKeyRef.current === parsed.routeKey
      ) {
        return;
      }

      if (phaseRef.current === 'disrupting' || phaseRef.current === 'waiting') {
        pendingHrefRef.current = parsed.href;
        pendingRouteKeyRef.current = parsed.routeKey;
        pendingHashRef.current = parsed.hash;
        router.prefetch(parsed.href);
        if (phaseRef.current === 'waiting') {
          router.push(parsed.href);
        }
        return;
      }

      clearAllTimers();

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      pendingHrefRef.current = parsed.href;
      pendingRouteKeyRef.current = parsed.routeKey;
      pendingHashRef.current = parsed.hash;
      isPopstateRef.current = false;

      router.prefetch(parsed.href);
      setPhaseSync('disrupting');
      setLoaderActive(true);

      navTimerRef.current = window.setTimeout(
        () => {
          setPhaseSync('waiting');
          const dest = pendingHrefRef.current;
          if (dest) router.push(dest);
        },
        reducedMotion ? REDUCED_COVER_MS : COVER_DURATION_MS
      );

      safetyTimerRef.current = window.setTimeout(() => {
        if (phaseRef.current === 'waiting' || phaseRef.current === 'disrupting') {
          const dest = pendingHrefRef.current;
          if (dest && currentRouteKeyRef.current !== pendingRouteKeyRef.current) {
            window.location.assign(dest);
            return;
          }
          runReveal();
        }
      }, SAFETY_TIMEOUT_MS);
    },
    [clearAllTimers, pathname, router, runReveal, setPhaseSync]
  );

  useEffect(() => {
    activeNavigator = navigate;
    return () => {
      if (activeNavigator === navigate) {
        activeNavigator = null;
      }
    };
  }, [navigate]);

  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || isModifiedClick(e)) return;
      const target = e.target as Element | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;

      const parsed = parseNavigationTarget(
        rawHref,
        pathname,
        window.location.search,
        anchor
      );

      if (!parsed.isInternal || parsed.isSamePageHash) return;

      e.preventDefault();
      navigate(parsed.href);
    };

    document.addEventListener('click', onDocumentClick, { capture: true });
    return () => {
      document.removeEventListener('click', onDocumentClick, { capture: true });
    };
  }, [navigate, pathname]);

  useEffect(() => {
    const onPopState = () => {
      if (phaseRef.current !== 'idle') return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      isPopstateRef.current = true;
      pendingRouteKeyRef.current = null;
      pendingHashRef.current = window.location.hash;

      setLoaderActive(true);
      setPhaseSync('waiting');

      clearAllTimers();
      safetyTimerRef.current = window.setTimeout(() => {
        if (phaseRef.current === 'waiting') {
          runReveal();
        }
      }, 900);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [clearAllTimers, runReveal, setPhaseSync]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const contextValue = useMemo<RealityBreakContextValue>(
    () => ({
      navigate,
      isTransitioning: phase !== 'idle',
      phase,
    }),
    [navigate, phase]
  );

  return (
    <RealityBreakContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <RouteObserver onRouteChange={handleRouteChange} />
      </Suspense>

      <div className="reality-stage" data-testid="reality-stage">
        {children}
      </div>

      <div
        className={`loader${loaderActive ? ' loader--active' : ''}`}
        aria-hidden="true"
        data-testid="loader-transition"
      >
        <div className="loader__tile" />
        <div className="loader__tile" />
        <div className="loader__tile" />
        <div className="loader__tile" />
        <div className="loader__tile" />
        <div className="loader__icon">
          <Image
            src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
            alt=""
            width={72}
            height={72}
            className="loader__img"
          />
        </div>
      </div>
    </RealityBreakContext.Provider>
  );
}
