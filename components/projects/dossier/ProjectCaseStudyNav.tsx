'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Cpu,
  Eye,
  GitBranch,
  Layers,
  Search,
} from 'lucide-react';
import ProjectCommandAtlas from '@/components/projects/ProjectCommandAtlas';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import type { EnrichedProject } from '@/lib/projects';

const CASE_STUDY_SECTIONS = [
  { id: 'overview', num: '01', label: 'Overview', icon: Eye },
  { id: 'purpose', num: '02', label: 'Purpose & Stack', icon: Layers },
  { id: 'workbench', num: '03', label: 'Workbench', icon: Cpu },
  { id: 'explore', num: '04', label: 'Connected', icon: GitBranch },
] as const;

interface ProjectCaseStudyNavProps {
  project: EnrichedProject;
  allProjects: EnrichedProject[];
  prevProject: EnrichedProject;
  nextProject: EnrichedProject;
}

export default function ProjectCaseStudyNav({
  project,
  allProjects,
  prevProject,
  nextProject,
}: ProjectCaseStudyNavProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotionSafe();
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('overview');

  // Track active section on scroll via IntersectionObserver
  useEffect(() => {
    const elements = CASE_STUDY_SECTIONS.map((s) =>
      document.getElementById(s.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          );
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0, 0.25, 0.5],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [project.slug]);

  // Keyboard shortcuts: Cmd/Ctrl+K for Atlas, ArrowLeft/Right for Prev/Next project
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAtlasOpen((prev) => !prev);
        return;
      }
      if (atlasOpen) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [role="tablist"]')) return;

      if (e.key === 'ArrowLeft' && prevProject.slug !== project.slug) {
        e.preventDefault();
        router.push(`/projects/${prevProject.slug}`);
      } else if (e.key === 'ArrowRight' && nextProject.slug !== project.slug) {
        e.preventDefault();
        router.push(`/projects/${nextProject.slug}`);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [atlasOpen, prevProject.slug, nextProject.slug, project.slug, router]);

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    setActiveSection(sectionId);
    el.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <>
      {/* Top Observatory Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9B9FF]/18 bg-[#090D22]/75 px-3.5 py-3 backdrop-blur-md sm:px-5">
        {/* Left: Back to Projects + Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2.5 font-mono text-xs sm:text-[13px]"
        >
          <Link
            href="/projects"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C9B9FF]/22 bg-[#151B3B]/75 px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/60 hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Projects</span>
          </Link>

          <span aria-hidden="true" className="hidden text-[#C9B9FF]/35 sm:inline">
            /
          </span>
          <span className="hidden items-center gap-1.5 truncate uppercase tracking-[0.12em] text-[#A0A8C8] md:inline-flex">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#91C9FF]/75" aria-hidden="true" />
            <span className="truncate">{project.category}</span>
          </span>
          <span aria-hidden="true" className="hidden text-[#C9B9FF]/35 md:inline">
            /
          </span>
          <span
            className="hidden truncate font-semibold uppercase tracking-[0.12em] text-[#EAE9FF] sm:inline"
            aria-current="page"
          >
            {project.title}
          </span>
        </nav>

        {/* Right: System Telemetry + Atlas Trigger + Prev/Next */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#A0A8C8] xl:flex">
            <span className="text-[#C9B9FF]">
              {project.indexLabel} / {String(allProjects.length).padStart(2, '0')}
            </span>
            {project.status && (
              <>
                <span aria-hidden="true" className="text-[#C9B9FF]/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#91C9FF]">
                  <span
                    className="h-2 w-2 rounded-full bg-[#91C9FF]"
                    aria-hidden="true"
                  />
                  {project.status}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setAtlasOpen(true)}
            aria-label="Open project atlas"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[#C9B9FF]/22 bg-[#151B3B]/70 px-3.5 font-mono text-xs text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/60 hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
          >
            <Search className="h-3.5 w-3.5 text-[#91C9FF]" aria-hidden="true" />
            <span className="hidden sm:inline">Switch</span>
            <kbd className="hidden rounded border border-[#C9B9FF]/20 bg-[#090D22]/80 px-1.5 py-0.5 text-[10px] text-[#A0A8C8] md:inline">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/projects/${prevProject.slug}`}
              aria-label={`Previous system: ${prevProject.title}`}
              title={`Previous: ${prevProject.title} (←)`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#090D22]/85 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href={`/projects/${nextProject.slug}`}
              aria-label={`Next system: ${nextProject.title}`}
              title={`Next: ${nextProject.title} (→)`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#090D22]/85 text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Section Jump Rail */}
      <div className="sticky top-3 z-30 mt-3.5 flex justify-center lg:top-22">
        <nav
          aria-label="Case study sections"
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/85 p-1.5 backdrop-blur-xl shadow-[0_12px_32px_rgba(2,6,23,0.45)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <span className="hidden items-center gap-1.5 pl-3 pr-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#A0A8C8] sm:inline-flex">
            <Compass className="h-3.5 w-3.5 text-[#FFAA91]" aria-hidden="true" />
            <span>Sections</span>
          </span>

          {CASE_STUDY_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const SectionIcon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpToSection(sec.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:text-[13px] ${
                  isActive
                    ? 'text-[#EAE9FF]'
                    : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="dossier-section-pill"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 -z-10 rounded-full border border-[#FFAA91]/45 bg-[#151B3B]/95 shadow-[inset_0_1px_0_rgba(234,233,255,0.14)]"
                  />
                )}
                <SectionIcon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-[#FFAA91]' : 'text-[#91C9FF]/70'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[11px] text-[#FFAA91]">
                  {sec.num}
                </span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <ProjectCommandAtlas
        open={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        projects={allProjects}
        activeProjectId={project.id}
      />
    </>
  );
}
