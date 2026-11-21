'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Pin, Check } from 'iconoir-react';

interface TelemetryPoint {
    id: string;
    label: string;
    badge: string;
    detail: string;
    tag: string;
}

const telemetryPoints: TelemetryPoint[] = [
    {
        id: 'origin',
        label: 'Academic Foundation',
        badge: 'JECRC Jaipur (MCA ’26)',
        detail: 'Deep academic training in cloud reliability, system architecture, and building fault-tolerant infrastructure.',
        tag: 'ACADEMIC FOUNDATION'
    },
    {
        id: 'experience',
        label: 'Client Partnership',
        badge: 'Full-Stack Freelance Partner',
        detail: 'Partnering directly with founders, agencies, and businesses to deliver production-ready web apps on time and on budget.',
        tag: 'PROVEN CLIENT IMPACT'
    },
    {
        id: 'opensource',
        label: 'Code Quality',
        badge: 'OptiKit Creator (NPM)',
        detail: 'Author of OptiKit, a public speed toolkit trusted by developers globally for peak efficiency and zero bloat.',
        tag: 'PROVEN CODE QUALITY'
    }
];

export default function About() {
    const [activePoint, setActivePoint] = useState<string>('origin');
    const [isAligned, setIsAligned] = useState<boolean>(false);

    useEffect(() => {
        // Fallback for mobile or reduced motion: keep visible
        const checkMode = () => {
            if (
                window.innerWidth < 1024 ||
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
                setIsAligned(true);
            }
        };
        checkMode();

        const onAlign = (e: Event) => {
            const customEvent = e as CustomEvent<{ aligned: boolean }>;
            setIsAligned(!!customEvent.detail?.aligned);
        };

        window.addEventListener('jaipur-aligned', onAlign);
        window.addEventListener('resize', checkMode);

        return () => {
            window.removeEventListener('jaipur-aligned', onAlign);
            window.removeEventListener('resize', checkMode);
        };
    }, []);

    // Stagger container animation
    const containerVariants = {
        locked: {
            opacity: 1,
            scale: 1,
            x: 0,
            filter: 'blur(0px)',
            transition: {
                duration: 0.65,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                staggerChildren: 0.08,
                delayChildren: 0.1
            }
        },
        standby: {
            opacity: 0,
            scale: 0.94,
            x: 40,
            filter: 'blur(8px)',
            transition: {
                duration: 0.45,
                ease: 'easeInOut' as const
            }
        }
    };

    const itemVariants = {
        locked: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
        standby: { opacity: 0, y: 15, transition: { duration: 0.3 } }
    };

    return (
        <section
            id="about"
            className="relative w-full min-h-screen bg-transparent text-fg flex items-center justify-end py-20 md:py-28 px-4 sm:px-8 md:px-12 lg:px-20 overflow-hidden"
        >
            <div className="w-full max-w-7xl mx-auto z-10 relative flex flex-col lg:flex-row items-center justify-end">

                {/* Left empty spacer on desktop so the 3D globe is completely unobstructed */}
                <div className="hidden lg:block lg:w-5/12 xl:w-2/5 shrink-0 pointer-events-none" />

                {/* Right-Aligned Dossier Card Container */}
                <div className="w-full lg:w-7/12 xl:w-3/5 ml-auto">

                    {/* Section Tag & Transmission Status */}
                    <div className="flex items-center gap-3 mb-5">
                        <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                            02 / ABOUT
                        </span>
                        <span className="text-line">•</span>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-surface/90 text-accent font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm transition-all duration-300">
                            <span className={`w-2 h-2 rounded-full ${isAligned ? 'bg-accent animate-pulse shadow-[0_0_8px_var(--accent)]' : 'bg-muted'}`} />
                            <span>
                                {isAligned
                                    ? '● JAIPUR LOCKED // TELEMETRY LINK ESTABLISHED'
                                    : 'AWAITING JAIPUR MERIDIAN ALIGNMENT...'}
                            </span>
                        </div>
                    </div>

                    {/* Main Dossier Card with Alignment Reveal Animation */}
                    <motion.div
                        id="about-dossier-card"
                        variants={containerVariants}
                        initial="standby"
                        animate={isAligned ? "locked" : "standby"}
                        className="p-6 sm:p-9 lg:p-11 rounded-xl border border-line bg-surface/95 backdrop-blur-md relative shadow-2xl overflow-hidden transition-colors duration-500 hover:border-accent/50"
                    >
                        {/* Laser Scanline Sweep Animation on Lock Trigger */}
                        {isAligned && (
                            <motion.div
                                key="scanline"
                                initial={{ top: '-10%', opacity: 0 }}
                                animate={{ top: '110%', opacity: [0, 1, 1, 0] }}
                                transition={{ duration: 1.3, ease: 'easeInOut' }}
                                className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent z-30 pointer-events-none shadow-[0_0_14px_var(--accent)]"
                            />
                        )}

                        {/* Telemetry Ingestion Node: Visual Docking Port on Left Edge where Laser impacts */}
                        <div className="hidden lg:flex absolute -left-2 top-12 items-center justify-center">
                            {isAligned && (
                                <span className="w-5 h-5 rounded-full bg-accent animate-ping absolute opacity-80" />
                            )}
                            <span className="w-3 h-3 rounded-full bg-white border-2 border-accent shadow-[0_0_12px_var(--accent)] relative z-10" />
                        </div>

                        {/* Top HUD Bar */}
                        <motion.div variants={itemVariants} className="flex items-center justify-between pb-5 mb-6 border-b border-line/60 font-mono text-[11px] text-muted flex-wrap gap-3">
                            <div className="flex items-center gap-2 text-fg font-semibold">
                                <Pin className="w-3.5 h-3.5 text-accent" />
                                <span>BASE: JAIPUR, RAJASTHAN (IST)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="hidden sm:inline text-muted font-mono text-[10px]">
                                    {isAligned ? 'SIGNAL: 100% NOMINAL' : 'CONNECTING...'}
                                </span>
                                <span className="text-accent font-bold px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                                    MCA CLOUD ’26
                                </span>
                            </div>
                        </motion.div>

                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-7 sm:gap-9 mb-7">

                            {/* Portrait Frame inside Targeting Crosshair */}
                            <motion.div variants={itemVariants} className="relative shrink-0 flex flex-col items-center">
                                <div className="relative p-2 rounded-full border border-accent/40 bg-bg/60 backdrop-blur-sm">
                                    {/* Crosshair markers */}
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-[2px] bg-accent" />
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-[2px] bg-accent" />
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-[2px] bg-accent" />
                                    <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-4 w-[2px] bg-accent" />

                                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-line bg-surface overflow-hidden">
                                        <Image
                                            src="/mohitlakhara-side-outline.png"
                                            alt="Mohit Lakhara portrait"
                                            fill
                                            sizes="128px"
                                            className="object-contain -scale-x-100"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>

                                <div className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted text-center">
                                    <span className="text-fg font-bold block">Mohit Lakhara</span>
                                    <span>Full Stack Developer</span>
                                </div>
                            </motion.div>

                            {/* Biography Text & 3-Line Story */}
                            <motion.div variants={itemVariants} className="flex-1 text-left">
                                <h2 className="text-2xl sm:text-4xl lg:text-4xl font-bold font-display tracking-tight mb-4 text-fg">
                                    Bridging design &amp; <em className="font-serif italic font-normal text-accent lowercase">engineering.</em>
                                </h2>

                                <div className="space-y-2.5 text-muted text-xs sm:text-sm leading-relaxed font-sans">
                                    <p>
                                        I act as your digital architect and full-stack problem solver. Instead of juggling separate designers and backend engineers, you get one dedicated partner who handles everything from clean, conversion-focused UI to scalable cloud infrastructure.
                                    </p>
                                    <p>
                                        Whether you are launching a new digital product or upgrading an existing platform, I build fast, dependable web experiences that turn your visitors into customers.
                                    </p>
                                    <p>
                                        Based in Jaipur, partnering with ambitious founders, growing businesses, and marketing agencies worldwide.
                                    </p>
                                </div>
                            </motion.div>

                        </div>

                        {/* Interactive Telemetry Tabs */}
                        <motion.div variants={itemVariants} className="w-full mb-7 pt-4 border-t border-line/60">
                            <span className="font-mono text-[10px] uppercase tracking-widest text-muted block mb-3">
                                INTERACTIVE PROFILE TELEMETRY
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {telemetryPoints.map((pt) => {
                                    const isSelected = activePoint === pt.id;
                                    return (
                                        <button
                                            key={pt.id}
                                            onClick={() => setActivePoint(pt.id)}
                                            className={`text-left p-2.5 rounded-lg border font-mono transition-all cursor-pointer ${
                                                isSelected
                                                    ? 'border-accent bg-accent/10 text-fg shadow-xs font-semibold'
                                                    : 'border-line/60 bg-bg/40 text-muted hover:border-line hover:text-fg'
                                            }`}
                                        >
                                            <div className="text-[9px] uppercase tracking-wider text-accent font-bold mb-0.5">
                                                {pt.tag}
                                            </div>
                                            <div className="text-xs text-fg truncate">
                                                {pt.badge}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Active Telemetry Detail Drawer */}
                            <AnimatePresence mode="wait">
                                {activePoint && (
                                    <motion.div
                                        key={activePoint}
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.18 }}
                                        className="mt-3 p-3 rounded-lg bg-bg/70 border border-line text-xs font-sans text-muted leading-relaxed"
                                    >
                                        <span className="font-mono text-accent font-bold mr-2">›</span>
                                        {telemetryPoints.find((p) => p.id === activePoint)?.detail}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Prominent Action Buttons */}
                        <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 pt-2 border-t border-line/60">
                            <Link
                                href="/about"
                                className="btn-primary flex items-center gap-2"
                                aria-label="Read full story about Mohit Lakhara"
                            >
                                <span>READ FULL STORY</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>

                            <a
                                href="#contact"
                                className="btn-outline flex items-center gap-2"
                            >
                                <span>REQUEST FREELANCE AVAILABILITY</span>
                            </a>
                        </motion.div>

                    </motion.div>

                </div>

            </div>
        </section>
    );
}