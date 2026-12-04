'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import ProjectCommandAtlas from '@/components/projects/ProjectCommandAtlas';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import type { EnrichedProject } from '@/lib/projects';

const CASE_STUDY_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'purpose', label: 'Stack' },
  { id: 'workbench', label: 'Gallery' },
  { id: 'explore', label: 'Related' },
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
        rootMargin: '-20% 0px -60% 0px',
        threshold: [0, 0.25, 0.5],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [project.slug]);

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
      <div className="sticky top-0 z-30 -mx-5 border-b border-[#C9B9FF]/12 bg-[#070B19]/85 px-5 py-3.5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
          {/* Left: Back to Projects + Project Name */}
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2.5 text-sm"
          >
            <Link
              href="/projects"
              className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#EAE9FF] transition-colors hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Projects</span>
            </Link>
            <span aria-hidden="true" className="hidden text-[#A0A8C8]/45 sm:inline">
              /
            </span>
            <span
              className="hidden truncate text-[#A0A8C8] sm:inline"
              aria-current="page"
            >
              {project.title}
            </span>
          </nav>

          {/* Center: Section Jump Links */}
          <nav
            aria-label="Case study sections"
            className="hidden items-center gap-6 md:flex"
          >
            {CASE_STUDY_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToSection(sec.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] ${
                    isActive
                      ? 'font-semibold text-[#EAE9FF]'
                      : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Index Counter + Prev/Next + Command Atlas */}
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="font-mono text-xs tracking-wider text-[#A0A8C8]">
              {project.indexLabel} / {String(allProjects.length).padStart(2, '0')}
            </span>

            <div className="hidden items-center gap-1 sm:flex">
              <Link
                href={`/projects/${prevProject.slug}`}
                aria-label={`Previous project: ${prevProject.title}`}
                title={`Previous: ${prevProject.title} (←)`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#A0A8C8] transition-colors hover:bg-[#151B3B] hover:text-[#EAE9FF]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/projects/${nextProject.slug}`}
                aria-label={`Next project: ${nextProject.title}`}
                title={`Next: ${nextProject.title} (→)`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#A0A8C8] transition-colors hover:bg-[#151B3B] hover:text-[#EAE9FF]"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setAtlasOpen(true)}
              aria-label="Search projects (Cmd+K)"
              title="Switch project (⌘K)"
              className="hidden h-7 items-center gap-1.5 rounded-full border border-[#C9B9FF]/18 bg-[#10162B]/80 px-2.5 font-mono text-[11px] text-[#A0A8C8] transition-colors hover:border-[#FFAA91]/50 hover:text-[#EAE9FF] lg:inline-flex"
            >
              <Search className="h-3 w-3" aria-hidden="true" />
              <span>⌘K</span>
            </button>
          </div>
        </div>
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
