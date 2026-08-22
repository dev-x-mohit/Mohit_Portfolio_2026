'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePathname } from 'next/navigation';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextType {
    lenis: Lenis | null;
    scrollTo: (target: string | number | HTMLElement, options?: { offset?: number; duration?: number; immediate?: boolean }) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({
    lenis: null,
    scrollTo: () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
    const lenisRef = useRef<Lenis | null>(null);
    const pathname = usePathname();

    useEffect(() => {
        // High-precision luxury physics configuration
        const lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential deceleration
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
            infinite: false,
        });

        lenisRef.current = lenis;
        setLenisInstance(lenis);

        // Expose to window for global access & external listeners
        if (typeof window !== 'undefined') {
            (window as unknown as { lenis: Lenis }).lenis = lenis;
        }

        // Synchronize Lenis with GSAP ScrollTrigger
        const onScroll = () => {
            ScrollTrigger.update();
        };
        lenis.on('scroll', onScroll);

        // Drive Lenis directly via GSAP's internal RAF ticker to prevent frame mismatches
        const ticker = (time: number) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);

        // Handle window resizing and layout shifts
        const handleResize = () => {
            lenis.resize();
            ScrollTrigger.refresh();
        };
        window.addEventListener('resize', handleResize);

        // Initial refresh
        ScrollTrigger.refresh();

        return () => {
            window.removeEventListener('resize', handleResize);
            lenis.off('scroll', onScroll);
            gsap.ticker.remove(ticker);
            lenis.destroy();
            lenisRef.current = null;
            setLenisInstance(null);
            if (typeof window !== 'undefined') {
                delete (window as unknown as { lenis?: Lenis }).lenis;
            }
        };
    }, []);

    // Reset scroll and refresh ScrollTrigger on route change
    useEffect(() => {
        if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { immediate: true });
            // Small timeout to allow DOM to mount before recalculating pin offsets
            const timer = setTimeout(() => {
                ScrollTrigger.refresh();
                lenisRef.current?.resize();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [pathname]);

    const scrollTo = (
        target: string | number | HTMLElement,
        options?: { offset?: number; duration?: number; immediate?: boolean }
    ) => {
        if (lenisRef.current) {
            lenisRef.current.scrollTo(target, {
                offset: options?.offset ?? 0,
                duration: options?.duration ?? 1.2,
                immediate: options?.immediate ?? false,
            });
        } else if (typeof target === 'string' && target.startsWith('#')) {
            const el = document.querySelector(target);
            el?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <SmoothScrollContext.Provider value={{ lenis: lenisInstance, scrollTo }}>
            {children}
        </SmoothScrollContext.Provider>
    );
}

