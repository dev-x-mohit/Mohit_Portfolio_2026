'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Globe, Code, Cpu, Pin } from 'iconoir-react';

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
        label: 'Engineering Experience',
        badge: '4 Mos Fudode → Freelance',
        detail: 'Engineered client platforms at Fudode for 4 months, now architecting full-stack web applications and SaaS backends on freelance contracts.',
        tag: 'INDUSTRY TRACK'
    },
    {
        id: 'opensource',
        label: 'Open Source',
        badge: 'OptiKit @ NPM',
        detail: 'Created and published OptiKit, a zero-dependency high-speed utility library for modern TypeScript/JavaScript runtimes.',
        tag: 'ECOSYSTEM'
    }
];

export default function About() {
    const [activePoint, setActivePoint] = useState<string>('origin');

    return (
        <section
            id="about"
            className="relative w-full min-h-screen bg-transparent text-fg flex items-center justify-center py-20 md:py-28 px-6 md:px-12 lg:px-20 overflow-hidden"
        >
            {/* Visual Jaipur Telemetry Projection Line (Desktop only: connects 3D Globe at right to About dossier at left) */}
            <div className="hidden lg:block absolute top-1/2 right-[18%] -translate-y-1/2 pointer-events-none z-0">
                <div className="relative flex items-center">
                    {/* Origin Reticle Pulse at Jaipur point */}
                    <div className="relative flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full border border-accent/40 animate-ping absolute" />
                        <div className="w-6 h-6 rounded-full border border-accent/70 bg-accent/20 flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-accent" />
                        </div>
                    </div>

                    {/* Laser line pointing to dossier */}
                    <div className="w-48 xl:w-64 h-[1px] bg-gradient-to-l from-accent via-accent/50 to-transparent relative">
                        <div className="absolute -top-6 right-0 font-mono text-[9px] text-accent tracking-widest uppercase bg-surface/80 px-2 py-0.5 rounded border border-accent/30 whitespace-nowrap">
                            JAIPUR HUB: 26.9°N, 75.8°E
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-6xl mx-auto z-10 relative">

                {/* Telemetry Header Badge: Broadcast Origin */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 mb-6"
                >
                    <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                        02 / ABOUT
                    </span>
                    <span className="text-line">•</span>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-surface/90 text-accent font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        <span>Transmitted live from Jaipur Hub · 26.9124°N, 75.7873°E</span>
                    </div>
                </motion.div>

                {/* Main Dossier Card: Unfolding from Jaipur coordinates */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96, x: -20 }}
                    whileInView={{ opacity: 1, scale: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="p-6 sm:p-10 lg:p-12 rounded-lg border-1.5 border-line bg-surface/90 backdrop-blur-md relative shadow-lg"
                    style={{ border: '1.5px solid var(--line)' }}
                >
                    {/* Top HUD Bar */}
                    <div className="flex items-center justify-between pb-6 mb-8 border-b border-line/60 font-mono text-[11px] text-muted flex-wrap gap-3">
                        <div className="flex items-center gap-2 text-fg font-semibold">
                            <Pin className="w-3.5 h-3.5 text-accent" />
                            <span>BASE: JAIPUR, RAJASTHAN (IST)</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="hidden sm:inline text-muted">SIGNAL: 100% NOMINAL</span>
                            <span className="text-accent font-bold">MCA CLOUD ’26</span>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-10 lg:gap-14">

                        {/* Portrait Frame inside Targeting Crosshair */}
                        <div className="w-full lg:w-auto flex flex-col items-center">
                            <div className="relative p-2.5 rounded-full border border-accent/40 bg-bg/50 backdrop-blur-sm">
                                {/* Crosshair markers */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-[2px] bg-accent" />
                                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-[2px] bg-accent" />
                                <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-[2px] bg-accent" />
                                <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-4 w-[2px] bg-accent" />

                                <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full border border-line bg-surface overflow-hidden">
                                    <Image
                                        src="/mohitlakhara-side-outline.png"
                                        alt="Mohit Lakhara portrait"
                                        fill
                                        sizes="160px"
                                        className="object-contain -scale-x-100"
                                        loading="lazy"
                                    />
                                </div>
                            </div>

                            <span className="mt-4 font-mono text-[10px] uppercase tracking-wider text-muted text-center">
                                Mohit Lakhara<br />
                                <span className="text-fg font-bold">Full Stack Engineer</span>
                            </span>
                        </div>

                        {/* Content & 3-Line Story */}
                        <div className="flex-1 flex flex-col items-start text-left">
                            <h2 className="text-3xl sm:text-5xl lg:text-5xl font-bold font-display tracking-tight mb-5 text-fg">
                                Bridging design &amp; <em className="font-serif italic font-normal text-accent lowercase">engineering.</em>
                            </h2>

                            {/* Clean 3 Lines Story */}
                            <div className="space-y-3 text-muted text-sm sm:text-base leading-relaxed font-sans mb-8">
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

                            {/* Interactive Telemetry Tabs: Click to inspect origin breakdown */}
                            <div className="w-full mb-8 pt-4 border-t border-line/60">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-muted block mb-3">
                                    INTERACTIVE PROFILE TELEMETRY
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {telemetryPoints.map((pt) => {
                                        const isSelected = activePoint === pt.id;
                                        return (
                                            <button
                                                key={pt.id}
                                                onClick={() => setActivePoint(pt.id)}
                                                className={`text-left p-3 rounded border font-mono transition-all duration-200 cursor-pointer ${
                                                    isSelected
                                                        ? 'border-accent bg-accent/10 text-fg shadow-sm'
                                                        : 'border-line bg-bg/50 text-muted hover:border-line hover:text-fg'
                                                }`}
                                            >
                                                <div className="text-[9px] uppercase tracking-wider text-accent font-bold mb-1">
                                                    {pt.tag}
                                                </div>
                                                <div className="text-xs font-semibold text-fg truncate">
                                                    {pt.badge}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Active Telemetry Details Drawer */}
                                <AnimatePresence mode="wait">
                                    {activePoint && (
                                        <motion.div
                                            key={activePoint}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            transition={{ duration: 0.2 }}
                                            className="mt-3 p-3.5 rounded bg-bg border border-line text-xs font-sans text-muted leading-relaxed"
                                        >
                                            <span className="font-mono text-accent font-bold mr-2">›</span>
                                            {telemetryPoints.find((p) => p.id === activePoint)?.detail}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Action CTA */}
                            <div className="flex flex-wrap items-center gap-4">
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

                        </div>

                    </div>
                </motion.div>

            </div>
        </section>
    );
}