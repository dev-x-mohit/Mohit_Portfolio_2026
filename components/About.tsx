'use client';

import React, { useState } from 'react';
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
        label: 'Origin & Education',
        badge: 'JECRC Jaipur (2026)',
        detail: 'BCA graduate, currently pursuing MCA specializing in Cloud Computing (AWS) at JECRC University, Jaipur.',
        tag: 'ACADEMIC CORE'
    },
    {
        id: 'experience',
        label: 'Engineering Track',
        badge: '4 Mos Fudode → Freelance',
        detail: 'Engineered client platforms at Fudode for 4 months, now architecting full-stack web applications and SaaS backends on freelance contracts.',
        tag: 'INDUSTRY EXPERIENCE'
    },
    {
        id: 'opensource',
        label: 'Open Source',
        badge: 'OptiKit @ NPM',
        detail: 'Created and published OptiKit, a zero-dependency high-speed utility library for modern TypeScript/JavaScript runtimes.',
        tag: 'OPEN SOURCE MAINTAINER'
    }
];

export default function About() {
    const [activePoint, setActivePoint] = useState<string>('origin');

    return (
        <section
            id="about"
            className="relative w-full min-h-screen bg-transparent text-fg flex items-center justify-end py-20 md:py-28 px-4 sm:px-8 md:px-12 lg:px-20 overflow-hidden"
        >
            <div className="w-full max-w-7xl mx-auto z-10 relative flex flex-col lg:flex-row items-center justify-end">

                {/* Left empty spacer on desktop so the 3D globe on the left is completely unobstructed */}
                <div className="hidden lg:block lg:w-5/12 xl:w-2/5 shrink-0 pointer-events-none" />

                {/* Right-Aligned Dossier Card */}
                <div className="w-full lg:w-7/12 xl:w-3/5 ml-auto">

                    {/* Section Tag & Transmission Status */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex items-center gap-3 mb-5"
                    >
                        <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                            02 / ABOUT
                        </span>
                        <span className="text-line">•</span>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-surface/90 text-accent font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm">
                            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                            <span>Telemetry Stream: Jaipur Hub ──► Active Dossier</span>
                        </div>
                    </motion.div>

                    {/* Main Dossier Card Body */}
                    <motion.div
                        id="about-dossier-card"
                        initial={{ opacity: 0, scale: 0.96, x: 20 }}
                        whileInView={{ opacity: 1, scale: 1, x: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        className="p-6 sm:p-9 lg:p-11 rounded-xl border border-line bg-surface/95 backdrop-blur-md relative shadow-2xl"
                    >
                        {/* Telemetry Ingestion Node: Visual Docking Port on Left Edge */}
                        <div className="hidden lg:block absolute -left-1.5 top-12 w-3 h-3 rounded-full bg-accent animate-pulse shadow-[0_0_10px_var(--accent)]" />
                        {/* Top HUD Bar */}
                        <div className="flex items-center justify-between pb-5 mb-6 border-b border-line/60 font-mono text-[11px] text-muted flex-wrap gap-3">
                            <div className="flex items-center gap-2 text-fg font-semibold">
                                <Pin className="w-3.5 h-3.5 text-accent" />
                                <span>BASE: JAIPUR, RAJASTHAN (IST)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="hidden sm:inline text-muted font-mono text-[10px]">SIGNAL: NOMINAL</span>
                                <span className="text-accent font-bold px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                                    MCA CLOUD ’26
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-7 sm:gap-9 mb-7">

                            {/* Portrait Frame inside Targeting Crosshair */}
                            <div className="relative shrink-0 flex flex-col items-center">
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
                            </div>

                            {/* Biography Text & 3-Line Story */}
                            <div className="flex-1 text-left">
                                <h2 className="text-2xl sm:text-4xl lg:text-4xl font-bold font-display tracking-tight mb-4 text-fg">
                                    Bridging design &amp; <em className="font-serif italic font-normal text-accent lowercase">engineering.</em>
                                </h2>

                                <div className="space-y-2.5 text-muted text-xs sm:text-sm leading-relaxed font-sans">
                                    <p>
                                        BCA graduate, pursuing MCA in Cloud Computing (AWS) at JECRC University, Jaipur (2026 batch).
                                    </p>
                                    <p>
                                        4 months at Fudode, now freelancing as a full-stack developer.
                                    </p>
                                    <p>
                                        Creator of <span className="text-fg font-semibold">OptiKit</span>, an open-source utility library on NPM.
                                    </p>
                                </div>
                            </div>

                        </div>

                        {/* Interactive Telemetry Tabs */}
                        <div className="w-full mb-7 pt-4 border-t border-line/60">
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
                        </div>

                        {/* Prominent Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-line/60">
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
                        </div>

                    </motion.div>

                </div>

            </div>
        </section>
    );
}