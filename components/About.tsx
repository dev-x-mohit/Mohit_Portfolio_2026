'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'iconoir-react';

export default function About() {
    return (
        <section
            id="about"
            className="relative w-full min-h-screen bg-transparent text-fg flex items-center justify-center py-24 px-6 md:px-12 lg:px-20"
        >
            <div className="w-full max-w-7xl mx-auto z-10 relative">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">

                    {/* Left: Compact Portrait Outline & Section Label */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: "-80px" }}
                        transition={{ duration: 0.6 }}
                        className="w-full lg:w-1/3 flex flex-col items-center lg:items-start"
                    >
                        {/* Portrait Frame: Sized small, flat 1px border, no heavy glowing blur */}
                        <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-line bg-surface flex items-center justify-center p-3 mb-6">
                            <div className="relative w-full h-full overflow-hidden rounded-full">
                                <Image
                                    src="/mohitlakhara-side-outline.png"
                                    alt="Mohit Lakhara portrait"
                                    fill
                                    sizes="176px"
                                    className="object-contain -scale-x-100"
                                    loading="lazy"
                                />
                            </div>
                        </div>

                        <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                            02 / ABOUT
                        </span>
                        <span className="font-mono text-[10px] text-muted uppercase tracking-wider">
                            Engineering & Architecture
                        </span>
                    </motion.div>

                    {/* Right: Story (3 lines max) & Stats Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-80px" }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="w-full lg:w-2/3 flex flex-col items-start text-left"
                    >
                        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight mb-6 text-fg">
                            Bridging design &amp; <em className="font-serif italic font-normal text-accent lowercase">engineering.</em>
                        </h2>

                        {/* 3 lines max copy */}
                        <div className="space-y-3 text-muted text-base sm:text-lg leading-relaxed max-w-2xl font-sans mb-8">
                            <p>
                                BCA graduate, pursuing MCA in Cloud Computing (AWS) at JECRC University, Jaipur (2026 batch).
                            </p>
                            <p>
                                4 months at Fudode, now freelancing as a full-stack developer.
                            </p>
                            <p>
                                Creator of <span className="text-fg font-medium">OptiKit</span>, an open-source utility library on NPM.
                            </p>
                        </div>

                        {/* Stats Row with placeholders marked TODO */}
                        <div className="grid grid-cols-3 gap-3 sm:gap-6 w-full max-w-xl mb-8 border-y border-line py-5">
                            <div className="flex flex-col">
                                <span className="font-mono text-base sm:text-2xl font-bold text-fg">
                                    [TODO: NPM Downloads]
                                </span>
                                <span className="font-mono text-[10px] sm:text-xs text-muted uppercase tracking-wider mt-1">
                                    NPM Downloads
                                </span>
                            </div>

                            <div className="flex flex-col border-l border-line pl-3 sm:pl-6">
                                <span className="font-mono text-base sm:text-2xl font-bold text-fg">
                                    [TODO: GitHub Contributions]
                                </span>
                                <span className="font-mono text-[10px] sm:text-xs text-muted uppercase tracking-wider mt-1">
                                    GitHub Contributions
                                </span>
                            </div>

                            <div className="flex flex-col border-l border-line pl-3 sm:pl-6">
                                <span className="font-mono text-base sm:text-2xl font-bold text-fg">
                                    [TODO: Projects Shipped]
                                </span>
                                <span className="font-mono text-[10px] sm:text-xs text-muted uppercase tracking-wider mt-1">
                                    Projects Shipped
                                </span>
                            </div>
                        </div>

                        {/* Read Full Story Button */}
                        <Link
                            href="/about"
                            className="btn-outline flex items-center gap-2"
                        >
                            <span>READ FULL STORY</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
