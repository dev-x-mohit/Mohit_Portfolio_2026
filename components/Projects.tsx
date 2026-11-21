'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, OpenNewWindow, Github } from 'iconoir-react';
import { featuredProjects, FeaturedProject } from '@/data/featuredProjectsData';

export default function Projects() {
    return (
        <section id="projects" className="relative w-full bg-transparent py-24 px-6 md:px-12 lg:px-20 text-fg">
            <div className="max-w-6xl mx-auto z-10 relative">

                {/* Section Header */}
                <div className="mb-16 text-left">
                    <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase block mb-3">
                        03 / WORK
                    </span>
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-fg">
                        Selected <em className="font-serif italic font-normal text-accent lowercase">work.</em>
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-muted mt-3 max-w-xl">
                        Built to scale. Products used from anywhere, shipped worldwide.
                    </p>
                </div>

                {/* 3 Featured Projects Deck */}
                <div className="space-y-12">
                    {featuredProjects.map((project, index) => (
                        <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                </div>

                {/* Explore Archives CTA */}
                <div className="mt-16 pt-10 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div>
                        <h3 className="font-display font-bold text-xl text-fg">Looking for more experiments?</h3>
                        <p className="font-sans text-sm text-muted mt-1">
                            Browse full portfolio history, earlier templates, and open-source repos in the archives.
                        </p>
                    </div>
                    <Link
                        href="/projects"
                        className="btn-outline flex items-center gap-2"
                        aria-label="Explore the Archives"
                    >
                        <span>EXPLORE THE ARCHIVES</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

            </div>
        </section>
    );
}

function ProjectCard({ project, index }: { project: FeaturedProject; index: number }) {
    const formattedIndex = (index + 1).toString().padStart(2, '0');

    return (
        <article className="card-flat p-6 sm:p-8 lg:p-10 rounded border border-line bg-surface flex flex-col lg:flex-row gap-8 lg:gap-12 items-start justify-between">
            {/* Left Content Column */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between h-full space-y-6">
                <div>
                    {/* Index & Category */}
                    <div className="flex items-center gap-3 mb-4">
                        <span className="font-mono text-xs font-bold text-accent">
                            #{formattedIndex}
                        </span>
                        <span className="text-line">•</span>
                        <span className="font-mono text-[11px] text-muted uppercase tracking-wider">
                            {project.category}
                        </span>
                    </div>

                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-fg mb-1 tracking-tight">
                        {project.title}
                    </h3>
                    <p className="font-mono text-xs text-muted mb-6">
                        {project.subtitle}
                    </p>

                    {/* Problem / What I Built / Result Structure */}
                    <div className="space-y-4 text-xs sm:text-sm font-sans border-t border-line pt-5">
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

                {/* Tech Stack Chips & Action Links */}
                <div className="space-y-5 pt-4">
                    <div className="flex flex-wrap gap-2">
                        {project.techStack.map((tech) => (
                            <span
                                key={tech}
                                className="px-2.5 py-1 text-[11px] font-mono bg-bg border border-line text-muted rounded"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>

                    <div className="flex items-center gap-4 pt-2">
                        {project.liveLink && (
                            <Link
                                href={project.liveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-outline flex items-center gap-2"
                                aria-label={`View live demo for ${project.title}`}
                            >
                                <span>{project.liveLabel || "Live Demo"}</span>
                                <OpenNewWindow className="w-3.5 h-3.5" />
                            </Link>
                        )}
                        {project.githubLink && (
                            <Link
                                href={project.githubLink}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-outline flex items-center gap-2"
                                aria-label={`View GitHub repository for ${project.title}`}
                            >
                                <Github className="w-4 h-4" />
                                <span>Source</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Media Frame - Sized with optimal weights (640w mobile, 1200w desktop) */}
            <div className="w-full lg:w-1/2 rounded border border-line overflow-hidden bg-bg/50 aspect-video relative">
                <Image
                    src={project.coverImage}
                    alt={`${project.title} Preview`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 640px"
                    className="object-cover object-top"
                    loading="lazy"
                />
            </div>
        </article>
    );
}
