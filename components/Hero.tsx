'use client';

import React from 'react';
import { ArrowRight } from 'iconoir-react';
import { motion } from 'framer-motion';
import { useSmoothScroll } from './SmoothScroll';

export default function Hero() {
    const { scrollTo } = useSmoothScroll();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
    };
    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } }
    };

    return (
        <section
            id="home"
            className="relative min-h-[100svh] w-full bg-transparent flex items-center justify-center overflow-hidden px-6 md:px-12 lg:px-20"
        >
            <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col justify-center pointer-events-none">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col items-start text-left gap-6 max-w-2xl pointer-events-auto"
                >
                    {/* Badge & Section tag */}
                    <motion.div variants={itemVariants} className="flex items-center gap-3">
                        <span className="font-mono text-xs font-medium tracking-[0.25em] text-accent uppercase">
                            01 / HOME
                        </span>
                        <span className="text-line">•</span>
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-line bg-surface/80 text-muted font-mono text-[10px] uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                            <span>Open for freelance · Jaipur IST</span>
                        </div>
                    </motion.div>

                    {/* Main Headline */}
                    <motion.h1
                        variants={itemVariants}
                        className="font-display font-bold text-4xl sm:text-6xl md:text-7xl lg:text-[6.5rem] leading-[0.95] tracking-tight uppercase text-fg"
                    >
                        Designing<br />
                        <em className="font-serif italic font-normal text-accent lowercase tracking-normal text-[1.12em]">
                            &amp; developing
                        </em>
                    </motion.h1>

                    {/* Sublines */}
                    <motion.div variants={itemVariants} className="space-y-2 mt-1">
                        <p className="font-display font-medium text-lg sm:text-xl text-fg leading-snug">
                            Based in Jaipur. Building for businesses worldwide.
                        </p>
                        <p className="font-sans text-sm sm:text-base text-muted max-w-lg leading-relaxed">
                            Fast, conversion-focused websites and reliable web applications that turn your ideas into revenue.
                        </p>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        variants={itemVariants}
                        className="flex flex-wrap items-center gap-4 pt-2"
                    >
                        <button
                            onClick={() => scrollTo('#projects', { offset: -30, duration: 1.2 })}
                            className="btn-primary flex items-center gap-2"
                            aria-label="Explore Projects"
                        >
                            <span>EXPLORE PROJECTS</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                            onClick={() => scrollTo('#contact', { offset: -30, duration: 1.2 })}
                            className="btn-outline flex items-center gap-2"
                            aria-label="Contact Mohit"
                        >
                            <span>CONTACT ME</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
