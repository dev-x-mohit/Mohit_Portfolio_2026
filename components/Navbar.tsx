'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home,
    User,
    Folder,
    SunLight,
    HalfMoon,
    Menu,
    Xmark,
    ArrowUpRight,
    NavArrowRight
} from 'iconoir-react';
import { useTheme } from '@/hooks/use-theme';
import { useSmoothScroll } from '@/components/SmoothScroll';
import { cn } from '@/lib/utils';
import Logo from '@/components/Logo';

interface NavLinkItem {
    name: string;
    num: string;
    href: string;
    sectionId: string;
    icon: any;
}

const navLinks: NavLinkItem[] = [
    { name: 'Home', num: '01', href: '/', sectionId: '#home', icon: Home },
    { name: 'About', num: '02', href: '/about', sectionId: '#about', icon: User },
    { name: 'Work', num: '03', href: '/projects', sectionId: '#projects', icon: Folder },
];

export default function Navbar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { scrollTo } = useSmoothScroll();
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        setMounted(true);
        const handleScroll = () => {
            setScrolled(window.scrollY > 30);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isDark = theme === 'dark';

    const handleNavClick = (e: React.MouseEvent, link: NavLinkItem) => {
        if (pathname === '/') {
            e.preventDefault();
            setIsOpen(false);
            scrollTo(link.sectionId, { offset: -30, duration: 1.2 });
        } else {
            setIsOpen(false);
        }
    };

    const handleContactClick = (e: React.MouseEvent) => {
        if (pathname === '/') {
            e.preventDefault();
            setIsOpen(false);
            scrollTo('#contact', { offset: -30, duration: 1.2 });
        } else {
            setIsOpen(false);
        }
    };

    return (
        <>
            {/* ── Desktop Floating Cyber Dock ───────────────────────────── */}
            <motion.header
                initial={{ y: -80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                    "fixed top-4 left-1/2 -translate-x-1/2 z-50",
                    "hidden md:block transition-all duration-300"
                )}
            >
                {/* Outer Glow & Gradient Rim Frame */}
                <div className="relative rounded-full p-[1px] bg-gradient-to-r from-line/80 via-accent/50 to-line/80 shadow-[0_8px_30px_-6px_rgba(255,61,139,0.22)] backdrop-blur-2xl">
                    <nav className={cn(
                        "flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-full",
                        "bg-surface/90 backdrop-blur-xl transition-colors",
                        scrolled ? "bg-surface/95" : "bg-surface/85"
                    )}>
                        {/* Brand Unique Sexy Logo Only */}
                        <Link
                            href="/"
                            onClick={(e) => handleNavClick(e, navLinks[0])}
                            className="flex items-center justify-center pl-1 pr-2.5 py-0.5 mr-1 border-r border-line/60 group"
                            aria-label="Mohit Lakhara - Home"
                        >
                            <Logo className="w-8 h-8" />
                        </Link>

                        {/* Navigation Links with Active Sliding Spring Pill */}
                        <div className="flex items-center gap-1">
                            {navLinks.map((link) => {
                                const isActive =
                                    pathname === link.href ||
                                    (link.href !== '/' && pathname?.startsWith(link.href));
                                const Icon = link.icon;

                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={(e) => handleNavClick(e, link)}
                                        className={cn(
                                            "relative px-3.5 py-1.5 rounded-full flex items-center gap-1.5",
                                            "font-mono text-xs uppercase tracking-wider transition-colors duration-200",
                                            isActive
                                                ? "text-accent font-bold"
                                                : "text-muted hover:text-fg hover:bg-surface/60"
                                        )}
                                    >
                                        {/* Animated Sliding Active Capsule */}
                                        {isActive && (
                                            <motion.div
                                                layoutId="navbar-active-pill"
                                                className="absolute inset-0 rounded-full bg-accent/10 border border-accent/40 shadow-[0_0_12px_rgba(255,61,139,0.2)] -z-10"
                                                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                                            />
                                        )}
                                        <Icon className="w-3.5 h-3.5 shrink-0" />
                                        <span>{link.name}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Divider */}
                        <div className="w-[1px] h-4 bg-line/60 mx-1" />

                        {/* Integrated Theme Toggle Pill */}
                        {mounted && (
                            <button
                                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                                className="p-2 rounded-full text-muted hover:text-accent hover:bg-accent/10 transition-all cursor-pointer relative"
                                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                                title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={isDark ? 'sun' : 'moon'}
                                        initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
                                        animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                        exit={{ rotate: 90, opacity: 0, scale: 0.8 }}
                                        transition={{ duration: 0.2 }}
                                        className="flex items-center justify-center"
                                    >
                                        {isDark ? (
                                            <SunLight className="w-4 h-4 text-accent" />
                                        ) : (
                                            <HalfMoon className="w-4 h-4 text-accent" />
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </button>
                        )}

                        {/* Quick CTA Action Button with right curvature concentric to navbar */}
                        <Link
                            href="/contact"
                            onClick={handleContactClick}
                            className={cn(
                                "relative inline-flex items-center gap-1.5 pl-3.5 pr-4 py-1.5 ml-0.5",
                                "rounded-l-lg rounded-r-full",
                                "bg-accent hover:bg-accent/90 text-white font-mono text-[11px] font-bold tracking-wider uppercase",
                                "border border-accent/80 shadow-[0_0_12px_rgba(255,61,139,0.35)] hover:shadow-[0_0_20px_rgba(255,61,139,0.65)]",
                                "transition-all duration-200 cursor-pointer group shrink-0 overflow-hidden"
                            )}
                        >
                            <span className="relative z-10">LET’S TALK</span>
                            <ArrowUpRight className="relative z-10 w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            {/* Subtle inner gloss highlight along the curved right border */}
                            <div className="absolute inset-y-0 right-0 w-3.5 rounded-r-full bg-gradient-to-l from-white/25 to-transparent pointer-events-none" />
                        </Link>
                    </nav>
                </div>
            </motion.header>

            {/* ── Mobile Top Cyber Bar ──────────────────────────────────── */}
            <div className="fixed top-3 inset-x-4 z-50 md:hidden flex items-center justify-between pointer-events-none">
                {/* Mobile Brand Pill: Logo Only */}
                <div className="pointer-events-auto p-[1px] rounded-full bg-gradient-to-r from-line/80 via-accent/40 to-line/80 shadow-lg">
                    <Link
                        href="/"
                        className="flex items-center justify-center p-1.5 rounded-full bg-surface/95 backdrop-blur-xl border border-line/40 text-fg group"
                        aria-label="Mohit Lakhara Home"
                    >
                        <Logo className="w-7 h-7" />
                    </Link>
                </div>

                {/* Mobile Controls Group: Theme Toggle & Menu Hamburger */}
                <div className="flex items-center gap-2 pointer-events-auto">
                    {mounted && (
                        <div className="p-[1px] rounded-full bg-gradient-to-r from-line/80 via-accent/40 to-line/80 shadow-md">
                            <button
                                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                                className="p-2.5 rounded-full bg-surface/95 backdrop-blur-xl border border-line/40 text-muted hover:text-accent transition-colors cursor-pointer flex items-center justify-center"
                                aria-label="Toggle theme"
                            >
                                {isDark ? (
                                    <SunLight className="w-4 h-4 text-accent" />
                                ) : (
                                    <HalfMoon className="w-4 h-4 text-accent" />
                                )}
                            </button>
                        </div>
                    )}

                    <div className="p-[1px] rounded-full bg-gradient-to-r from-line/80 via-accent/50 to-line/80 shadow-lg">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={cn(
                                "p-2.5 rounded-full bg-surface/95 backdrop-blur-xl border border-line/40",
                                "text-fg hover:text-accent transition-colors cursor-pointer flex items-center justify-center",
                                isOpen && "text-accent border-accent/50"
                            )}
                            aria-label="Toggle navigation menu"
                        >
                            {isOpen ? <Xmark className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Mobile Fullscreen Holographic Cyber Drawer ────────────── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-40 bg-bg/95 backdrop-blur-2xl md:hidden flex flex-col justify-between p-6 pt-24 overflow-hidden"
                    >
                        {/* Ambient Atmosphere Radial Blur */}
                        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] bg-accent/10 blur-[100px] rounded-full pointer-events-none -z-10" />

                        {/* Top System Status Ribbon */}
                        <div className="w-full flex items-center justify-between border-b border-line/60 pb-4 font-mono text-[10px] text-muted">
                            <div className="flex items-center gap-2 text-fg">
                                <Logo className="w-5 h-5" withGlow={false} />
                                <span>NAVIGATION // JAIPUR (IST)</span>
                            </div>
                            <span className="text-accent font-bold">100% ONLINE</span>
                        </div>

                        {/* Staggered Navigation Cards */}
                        <nav className="flex flex-col gap-3 my-auto w-full max-w-sm mx-auto">
                            {navLinks.map((link, idx) => {
                                const isActive =
                                    pathname === link.href ||
                                    (link.href !== '/' && pathname?.startsWith(link.href));
                                const Icon = link.icon;

                                return (
                                    <motion.div
                                        key={link.name}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.07, duration: 0.35, ease: 'easeOut' }}
                                    >
                                        <Link
                                            href={link.href}
                                            onClick={(e) => handleNavClick(e, link)}
                                            className={cn(
                                                "flex items-center justify-between p-4 rounded-xl border transition-all duration-200 group",
                                                isActive
                                                    ? "bg-accent/10 border-accent text-fg shadow-[0_0_15px_rgba(255,61,139,0.2)] font-bold"
                                                    : "bg-surface/80 border-line/60 text-muted hover:border-line hover:text-fg hover:bg-surface"
                                            )}
                                        >
                                            <div className="flex items-center gap-3.5">
                                                <div className={cn(
                                                    "w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs border transition-colors",
                                                    isActive
                                                        ? "border-accent bg-accent/20 text-accent font-bold"
                                                        : "border-line/60 bg-bg/50 text-muted group-hover:text-fg group-hover:border-line"
                                                )}>
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <span className="font-mono text-[10px] text-muted block -mb-0.5">
                                                        {link.num} //
                                                    </span>
                                                    <span className="font-display font-bold text-lg text-fg group-hover:text-accent transition-colors">
                                                        {link.name}
                                                    </span>
                                                </div>
                                            </div>

                                            <NavArrowRight className={cn(
                                                "w-4 h-4 transition-transform group-hover:translate-x-1",
                                                isActive ? "text-accent" : "text-muted"
                                            )} />
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </nav>

                        {/* Bottom Actions & Freelance Availability Banner */}
                        <div className="w-full pt-4 border-t border-line/60 flex flex-col gap-3 font-mono">
                            <Link
                                href="/contact"
                                onClick={handleContactClick}
                                className="btn-primary w-full py-3.5 text-xs flex items-center justify-center gap-2 rounded-xl shadow-lg"
                            >
                                <span>START A PROJECT</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </Link>

                            <div className="text-center text-[10px] text-muted uppercase tracking-wider pt-1">
                                Available for freelance worldwide · IST Timezone
                            </div>
                        </div>

                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}