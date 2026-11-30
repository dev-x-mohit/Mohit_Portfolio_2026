'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search, Sparkles, X } from 'lucide-react';
import type { EnrichedProject } from '@/lib/projects';

interface ProjectCommandAtlasProps {
  open: boolean;
  onClose: () => void;
  projects: EnrichedProject[];
  activeProjectId?: string;
  /**
   * Optional callback when used inside the /projects navigator stage.
   * When omitted (e.g. on /projects/[slug]), selecting a project navigates to its case study.
   */
  onSelectProject?: (project: EnrichedProject, indexInAll: number) => void;
}

export default function ProjectCommandAtlas(props: ProjectCommandAtlasProps) {
  if (!props.open) return null;
  return <ProjectCommandAtlasContent {...props} />;
}

function ProjectCommandAtlasContent({
  onClose,
  projects,
  activeProjectId,
  onSelectProject,
}: ProjectCommandAtlasProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [highlightedIdx, setHighlightedIdx] = useState<number>(0);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .map((project, indexInAll) => ({ project, indexInAll }))
      .filter(({ project }) => {
        if (categoryFilter !== 'All' && project.category !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          project.title.toLowerCase().includes(q) ||
          project.category.toLowerCase().includes(q) ||
          project.year.toLowerCase().includes(q) ||
          project.summary.toLowerCase().includes(q) ||
          project.techStack.some((t) => t.toLowerCase().includes(q))
        );
      });
  }, [projects, query, categoryFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSelect = (project: EnrichedProject, indexInAll: number) => {
    onClose();
    if (onSelectProject) {
      onSelectProject(project, indexInAll);
    } else {
      router.push(`/projects/${project.slug}`);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIdx((prev) =>
          filteredProjects.length > 0 ? (prev + 1) % filteredProjects.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIdx((prev) =>
          filteredProjects.length > 0
            ? (prev - 1 + filteredProjects.length) % filteredProjects.length
            : 0
        );
      } else if (e.key === 'Enter' && filteredProjects.length > 0) {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        const chosen = filteredProjects[highlightedIdx] ?? filteredProjects[0];
        if (chosen) {
          handleSelect(chosen.project, chosen.indexInAll);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project Command Atlas"
      className="bg-cosmic-marble-overlay fixed inset-0 z-[100] flex items-start justify-center p-4 pt-10 backdrop-blur-md sm:items-center sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-cosmic-marble-card flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#C9B9FF]/25 shadow-[0_24px_80px_rgba(2,6,23,0.85)]">
        {/* Header & Search */}
        <div className="border-b border-[#C9B9FF]/16 px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C9B9FF]">
              <Sparkles className="h-4 w-4 text-[#FFAA91]" aria-hidden="true" />
              <span>ALL PROJECTS // {projects.length} BUILDS</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project atlas"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#151B3B] text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#91C9FF]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlightedIdx(0);
              }}
              placeholder="Find a project by name, stack, or year..."
              aria-label="Search projects"
              className="w-full rounded-xl border border-[#C9B9FF]/22 bg-[#090D22]/85 py-3 pr-16 pl-10 font-body text-base text-[#EAE9FF] placeholder:text-[#A0A8C8]/65 focus:border-[#FFAA91]/65 focus:outline-none"
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-[#C9B9FF]/20 bg-[#151B3B]/80 px-2 py-0.5 font-mono text-[11px] text-[#A0A8C8]">
              ESC
            </span>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setHighlightedIdx(0);
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[#FFAA91]/60 bg-[#FFAA91]/15 text-[#FFAA91]'
                      : 'border-[#C9B9FF]/16 bg-[#090D22]/60 text-[#A0A8C8] hover:border-[#C9B9FF]/35 hover:text-[#EAE9FF]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 gap-2.5 overflow-y-auto p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full py-12 text-center">
              <p className="font-display text-base font-medium text-[#EAE9FF]">
                Nothing matches that
              </p>
              <p className="mt-1 font-mono text-xs text-[#A0A8C8]">
                Clear your search or try another category.
              </p>
            </div>
          ) : (
            filteredProjects.map(({ project, indexInAll }, idx) => {
              const isCurrent = activeProjectId === project.id;
              const isHighlighted = idx === highlightedIdx;
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setHighlightedIdx(idx)}
                  onClick={() => handleSelect(project, indexInAll)}
                  className={`group flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] ${
                    isCurrent
                      ? 'border-[#FFAA91] bg-[#151B3B]'
                      : isHighlighted
                        ? 'border-[#91C9FF]/55 bg-[#151B3B]/80'
                        : 'border-[#C9B9FF]/16 bg-[#090D22]/80 hover:border-[#91C9FF]/50 hover:bg-[#151B3B]/60'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-md border border-[#C9B9FF]/16 bg-[#020617]">
                    <Image
                      src={project.coverImage}
                      alt=""
                      fill
                      unoptimized={project.coverImage.startsWith(
                        'https://opengraph.githubassets.com'
                      )}
                      sizes="72px"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#91C9FF]">
                      <span className="truncate">
                        {project.indexLabel} · {project.category}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <div className="mt-0.5 truncate font-display text-[15px] font-semibold text-[#EAE9FF] group-hover:text-[#FFAA91]">
                      {project.title}
                    </div>
                    <div className="mt-1 truncate font-mono text-[11px] text-[#A0A8C8]/80">
                      {project.techStack.slice(0, 3).join(' · ')}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Telemetry */}
        <div className="hidden items-center justify-between border-t border-[#C9B9FF]/14 bg-[#090D22]/75 px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#A0A8C8] sm:flex">
          <span>
            Showing {filteredProjects.length} of {projects.length} projects
          </span>
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
