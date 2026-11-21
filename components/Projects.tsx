'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { ArrowRight, OpenNewWindow, Github, LayoutLeft, Lock, ArrowUpRight } from 'iconoir-react';
import { featuredProjects, FeaturedProject } from '@/data/featuredProjectsData';

export default function Projects() {
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end']
    });

    return (
        <section
            id="projects"
            ref={containerRef}
            className="relative w-full bg-transparent text-fg px-4 sm:px-8 md:px-12 lg:px-20 py-20"
        >
            <div className="max-w-6xl mx-auto z-10 relative">

                {/* Section Header */}
                <div className="mb-12 md:mb-16 text-left">
                    <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase block mb-3">
                        03 / WORK
                    </span>
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-fg">
                        Selected <em className="font-serif italic font-normal text-accent lowercase">work.</em>
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-muted mt-3 max-w-xl">
                        Proven client solutions: transforming complex workflows into intuitive, high-converting digital products.
                    </p>
                </div>

                {/* Sticky 3D Stacking Deck Container */}
                <div className="relative space-y-24 md:space-y-32 pb-24">
                    {featuredProjects.map((project, index) => {
                        const targetScale = 1 - (featuredProjects.length - index) * 0.04;
                        return (
                            <StickyProjectCard
                                key={project.id}
                                project={project}
                                index={index}
                                progress={scrollYProgress}
                                range={[index * 0.25, 1]}
                                targetScale={targetScale}
                            />
                        );
                    })}

                    {/* Finale Card: Explore the Archives */}
                    <ArchivesCard
                        index={featuredProjects.length}
                        progress={scrollYProgress}
                        range={[0.75, 1]}
                    />
                </div>

            </div>
        </section>
    );
}

interface StickyCardProps {
    project: FeaturedProject;
    index: number;
    progress: MotionValue<number>;
    range: number[];
    targetScale: number;
}

function StickyProjectCard({ project, index, progress, range, targetScale }: StickyCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const scale = useTransform(progress, range, [1, targetScale]);
    const formattedIndex = (index + 1).toString().padStart(2, '0');

    return (
        <div
            ref={cardRef}
            className="sticky top-20 sm:top-24 md:top-28 w-full flex items-center justify-center origin-top pt-4"
        >
            <motion.article
                style={{ scale }}
                className="w-full bg-surface/95 backdrop-blur-md rounded-xl border border-line p-6 sm:p-8 lg:p-10 shadow-2xl flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch justify-between relative overflow-hidden group"
            >
                {/* Accent top border strip */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />

                {/* Left Content Column */}
                <div className="w-full lg:w-1/2 flex flex-col justify-between space-y-6">
                    <div>
                        {/* Index & Category Header */}
                        <div className="flex items-center gap-3 mb-3">
                            <span className="font-mono text-xs font-bold text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                                #{formattedIndex}
                            </span>
                            <span className="text-line">•</span>
                            <span className="font-mono text-[11px] text-muted uppercase tracking-wider">
                                {project.category}
                            </span>
                            <span className="text-line">•</span>
                            <span className="font-mono text-[11px] text-muted">
                                {project.year}
                            </span>
                        </div>

                        <h3 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-fg mb-1 tracking-tight">
                            {project.title}
                        </h3>
                        <p className="font-mono text-xs text-muted mb-6">
                            {project.subtitle}
                        </p>

                        {/* Structured Problem / What I Built / Result */}
                        <div className="space-y-4 text-xs sm:text-sm font-sans border-t border-line/60 pt-5">
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-accent font-semibold block mb-1">
                                    Problem
                                </span>
                                <p className="text-muted leading-relaxed">
                                    {project.problem}
                                </p>
                            </div>

                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-accent font-semibold block mb-1">
                                    What I Built
                                </span>
                                <p className="text-muted leading-relaxed">
                                    {project.whatIBuilt}
                                </p>
                            </div>

                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-accent font-semibold block mb-1">
                                    Result
                                </span>
                                <p className="text-fg font-medium leading-relaxed">
                                    {project.result}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tech Stack Chips & Bold Action Buttons */}
                    <div className="space-y-5 pt-4 border-t border-line/60">
                        <div className="flex flex-wrap gap-2">
                            {project.techStack.map((tech) => (
                                <span
                                    key={tech}
                                    className="px-2.5 py-1 text-[11px] font-mono bg-bg border border-line text-muted rounded hover:border-accent/50 hover:text-fg transition-colors"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>

                        {/* Prominent Visible Buttons */}
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <a
                                href={project.liveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-primary flex items-center gap-2"
                                aria-label={`Open ${project.title} ${project.liveLabel || 'Live Demo'}`}
                            >
                                <span>{project.liveLabel || 'LIVE DEMO'}</span>
                                <OpenNewWindow className="w-3.5 h-3.5" />
                            </a>

                            <a
                                href={project.githubLink}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-outline flex items-center gap-2"
                                aria-label={`View ${project.title} source code on GitHub`}
                            >
                                <Github className="w-3.5 h-3.5" />
                                <span>VIEW SOURCE</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Right Device Browser Chrome Mockup Column */}
                <div className="w-full lg:w-1/2 flex items-center justify-center">
                    <div className="w-full rounded-lg border border-line bg-bg overflow-hidden shadow-xl transition-transform duration-500 group-hover:scale-[1.02]">
                        {/* Browser Chrome Header */}
                        <div className="h-9 bg-surface border-b border-line px-3.5 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                            </div>

                            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-bg border border-line font-mono text-[10px] text-muted max-w-[200px] truncate">
                                <Lock className="w-2.5 h-2.5 text-accent" />
                                <span>{project.liveLink.replace('https://', '')}</span>
                            </div>

                            <div className="w-10" />
                        </div>

                        {/* Image Frame */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                            <Image
                                src={project.coverImage}
                                alt={`${project.title} screenshot`}
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                loading="lazy"
                            />
                        </div>
                    </div>
                </div>

            </motion.article>
        </div>
    );
}

function ArchivesCard({ index, progress, range }: { index: number; progress: MotionValue<number>; range: number[] }) {
    const scale = useTransform(progress, range, [1, 1]);

    return (
        <div className="sticky top-20 sm:top-24 md:top-28 w-full flex items-center justify-center origin-top pt-4">
            <motion.article
                style={{ scale }}
                className="w-full bg-surface/95 backdrop-blur-md rounded-xl border border-line p-8 sm:p-12 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden"
            >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent" />

                <div className="w-16 h-16 rounded-full border border-accent/40 bg-accent/10 flex items-center justify-center mb-6 text-accent">
                    <LayoutLeft className="w-8 h-8" />
                </div>

                <h3 className="font-display font-bold text-2xl sm:text-4xl text-fg mb-3 tracking-tight">
                    Explore the <em className="font-serif italic font-normal text-accent lowercase">archives.</em>
                </h3>

                <p className="font-sans text-sm sm:text-base text-muted max-w-lg mb-8 leading-relaxed">
                    Explore 20+ additional web applications, mobile platforms, and experimental interfaces built for diverse business needs.
                </p>

                <Link
                    href="/projects"
                    className="btn-primary flex items-center gap-2"
                    aria-label="View all projects in the archives"
                >
                    <span>BROWSE ALL ARCHIVED WORK</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </motion.article>
        </div>
    );
}