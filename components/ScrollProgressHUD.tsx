'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useSmoothScroll } from './SmoothScroll';
import { NavArrowUp } from 'iconoir-react';

const HOME_SECTIONS = [
    { id: 'home', label: 'Intro' },
    { id: 'about', label: 'About' },
    { id: 'tech', label: 'Tech Tree' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
];

export default function ScrollProgressHUD() {
    const { scrollTo } = useSmoothScroll();
    const pathname = usePathname();
    const isHome = pathname === '/';

    const [scrollPercent, setScrollPercent] = useState(0);
    const [activeSection, setActiveSection] = useState('home');
    const [isVisible, setIsVisible] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        let rafId: number;

        const updateScroll = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
            
            setScrollPercent(Math.round(progress));
            setIsVisible(scrollTop > 200);

            if (isHome) {
                const wh = window.innerHeight;
                const scrollCenter = scrollTop + wh / 2;

                let current = 'home';
                for (const section of HOME_SECTIONS) {
                    const el = document.getElementById(section.id);
                    if (el) {
                        const top = el.offsetTop;
                        const height = el.offsetHeight;
                        if (scrollCenter >= top && scrollCenter < top + height) {
                            current = section.id;
                            break;
                        }
                    }
                }
                setActiveSection(current);
            }
        };

        const onScroll = () => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(updateScroll);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        updateScroll();

        return () => {
            window.removeEventListener('scroll', onScroll);
            cancelAnimationFrame(rafId);
        };
    }, [isHome]);

    const handleScrollToSection = (id: string) => {
        if (id === 'home') {
            scrollTo(0, { duration: 1.2 });
        } else {
            scrollTo(`#${id}`, { offset: -30, duration: 1.2 });
        }
    };

    const handleScrollToTop = () => {
        scrollTo(0, { duration: 1.2 });
    };

    // Calculate SVG circle progress
    const radius = 18;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (scrollPercent / 100) * circumference;

    return (
        <>
            {/* ── Top Golden Aurora Scroll Progress Bar ── */}
            <div 
                className="fixed top-0 left-0 right-0 h-[2.5px] z-[9999] pointer-events-none origin-left"
                style={{
                    transform: `scaleX(${scrollPercent / 100})`,
                    transformOrigin: 'left',
                    transition: 'transform 0.1s linear',
                    background: 'linear-gradient(90deg, var(--gold-dark) 0%, var(--gold-primary) 50%, var(--gold-light) 80%, #FFF0C0 100%)',
                    boxShadow: '0 0 10px rgba(225, 193, 122, 0.7), 0 0 20px rgba(200, 154, 60, 0.4)',
                }}
            />

            {/* ── Floating Cybernetic Scroll HUD & Back-to-Top ── */}
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 pointer-events-auto"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        {/* Section Waypoints Navigation (Desktop only, Home page only) */}
                        {isHome && (
                            <motion.div
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ 
                                    width: isHovered ? 'auto' : 0,
                                    opacity: isHovered ? 1 : 0 
                                }}
                                transition={{ duration: 0.3 }}
                                className="hidden lg:flex items-center gap-1.5 px-3 py-2 bg-background/80 backdrop-blur-xl border border-white/10 shadow-2xl rounded-full overflow-hidden mr-1"
                            >
                                {HOME_SECTIONS.map((sec) => {
                                    const isActive = activeSection === sec.id;
                                    return (
                                        <button
                                            key={sec.id}
                                            onClick={() => handleScrollToSection(sec.id)}
                                            className="group/item relative px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-1"
                                            style={{
                                                color: isActive ? 'var(--gold-light)' : 'var(--text-secondary)',
                                                backgroundColor: isActive ? 'rgba(225, 193, 122, 0.15)' : 'transparent',
                                            }}
                                            title={`Scroll to ${sec.label}`}
                                        >
                                            <span 
                                                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                                                    isActive 
                                                        ? 'bg-[var(--gold-primary)] scale-125 shadow-[0_0_8px_var(--gold-primary)]' 
                                                        : 'bg-foreground/20 group-hover/item:bg-[var(--gold-light)]'
                                                }`} 
                                            />
                                            <span>{sec.label}</span>
                                        </button>
                                    );
                                })}
                            </motion.div>
                        )}

                        {/* Circular Progress & Back-to-Top Action Button */}
                        <button
                            onClick={handleScrollToTop}
                            className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-background/85 backdrop-blur-2xl border border-white/15 shadow-[0_4px_30px_rgba(0,0,0,0.4),0_0_20px_rgba(225,193,122,0.15)] hover:border-[var(--gold-primary)]/60 hover:shadow-[0_0_25px_rgba(225,193,122,0.4)] transition-all duration-300 overflow-hidden"
                            title="Scroll to Top"
                            aria-label="Scroll to top of page"
                        >
                            {/* Ambient inner glow */}
                            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,193,122,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                            {/* SVG Radial Gauge */}
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 48 48">
                                <circle
                                    cx="24"
                                    cy="24"
                                    r={radius}
                                    className="stroke-foreground/10"
                                    strokeWidth="2.5"
                                    fill="none"
                                />
                                <circle
                                    cx="24"
                                    cy="24"
                                    r={radius}
                                    className="stroke-[var(--gold-primary)] transition-all duration-150"
                                    strokeWidth="2.5"
                                    fill="none"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    style={{
                                        filter: 'drop-shadow(0 0 4px var(--gold-primary))',
                                    }}
                                />
                            </svg>

                            {/* Center Content: Swaps between scroll percentage and arrow on hover */}
                            <div className="relative z-10 flex flex-col items-center justify-center">
                                <div className="transition-transform duration-300 group-hover:-translate-y-6">
                                    <span className="font-mono text-[10px] font-extrabold text-[var(--gold-light)] leading-none">
                                        {scrollPercent}
                                        <span className="text-[8px] opacity-70">%</span>
                                    </span>
                                </div>
                                <div className="absolute transition-transform duration-300 translate-y-6 group-hover:translate-y-0 text-[var(--gold-light)] drop-shadow-[0_0_8px_var(--gold-light)]">
                                    <NavArrowUp className="w-5 h-5 stroke-[2.5]" />
                                </div>
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
