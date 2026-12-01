'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  Package,
  Search,
  X,
} from 'lucide-react';
import ProjectCosmicBackdrop from '@/components/projects/ProjectCosmicBackdrop';
import ProjectCommandAtlas from '@/components/projects/ProjectCommandAtlas';
import HeroNavigation from '@/components/hero/HeroNavigation';
import CustomCursor from '@/components/about/CustomCursor';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import {
  getPlatformLabel,
  getScreenshotShortLabel,
  type EnrichedProject,
} from '@/lib/projects';

interface ProjectNavigatorProps {
  projects: EnrichedProject[];
  categories: string[];
}

function getCategoryCharacter(category: string): {
  tag: string;
  motto: string;
} {
  const lower = category.toLowerCase();
  if (lower.includes('all')) {
    return {
      tag: 'EVERY BUILD',
      motto:
        '15 shipped builds. SaaS apps, developer tools, mobile products, and frontends built from scratch.',
    };
  }
  if (lower.includes('web platforms')) {
    return {
      tag: 'FULL-STACK & SAAS',
      motto:
        "Full-stack Next.js and PostgreSQL apps I've taken from schema to production, complete with auth and Razorpay billing.",
    };
  }
  if (lower.includes('algorithms')) {
    return {
      tag: 'DEV TOOLS & LOGIC',
      motto: 'Small, fast TypeScript tools and MCP servers. Zero bloat.',
    };
  }
  if (lower.includes('web & mobile')) {
    return {
      tag: 'CROSS-PLATFORM',
      motto: 'One React core, shipped to both the browser and iOS/Android.',
    };
  }
  if (lower.includes('mobile')) {
    return {
      tag: 'NATIVE MOBILE',
      motto:
        'Native Expo and React Native builds that still work when your signal drops.',
    };
  }
  if (lower.includes('frontend')) {
    return {
      tag: 'INTERFACES',
      motto:
        'Clean layouts, sharp type, and CSS motion that stays out of the way.',
    };
  }
  return {
    tag: 'CATEGORY',
    motto: 'Focused builds from this corner of my work.',
  };
}

const PROJECTS_PER_PAGE = 8;

interface ProjectStepperProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  variant?: 'desktop' | 'mobile';
}

/**
 * Paginated stepper for navigating project slices of 8 items at a time.
 */
function ProjectStepper({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  variant = 'desktop',
}: ProjectStepperProps) {
  if (totalPages <= 1) return null;

  const startItem = page * pageSize + 1;
  const endItem = Math.min((page + 1) * pageSize, totalItems);
  const isMobile = variant === 'mobile';
  const btnSize = isMobile ? 'h-9 min-w-9 text-xs' : 'h-7 min-w-7 text-[11px]';

  return (
    <nav
      aria-label="Projects pagination"
      className={
        isMobile
          ? 'mt-4 flex flex-col gap-3 rounded-2xl border border-[#C9B9FF]/16 bg-[#0D122A]/80 p-3.5'
          : 'mt-3 flex flex-col gap-2.5 border-t border-[#C9B9FF]/14 pt-3'
      }
    >
      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#A0A8C8]">
        <span>
          {String(startItem).padStart(2, '0')}–{String(endItem).padStart(2, '0')} OF{' '}
          {String(totalItems).padStart(2, '0')}
        </span>
        <span className="text-[#FFAA91]">
          STEP {page + 1} / {totalPages}
        </span>
      </div>

      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(0, page - 1))}
          disabled={page === 0}
          aria-label="Previous 8 projects"
          className={`inline-flex ${btnSize} items-center justify-center rounded-lg border border-[#C9B9FF]/20 bg-[#090D22]/75 px-2 font-mono text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/55 hover:text-[#FFAA91] disabled:cursor-not-allowed disabled:opacity-35`}
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1">
          {Array.from({ length: totalPages }, (_, idx) => {
            const isCurrent = idx === page;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onPageChange(idx)}
                aria-label={`Projects page ${idx + 1}`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex ${btnSize} items-center justify-center rounded-lg px-2 font-mono transition-colors ${isCurrent
                    ? 'bg-[#FFAA91] font-semibold text-[#090D22]'
                    : 'border border-[#C9B9FF]/16 bg-[#090D22]/60 text-[#A0A8C8] hover:border-[#C9B9FF]/40 hover:text-[#EAE9FF]'
                  }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
          disabled={page >= totalPages - 1}
          aria-label="Next 8 projects"
          className={`inline-flex ${btnSize} items-center justify-center rounded-lg border border-[#C9B9FF]/20 bg-[#090D22]/75 px-2 font-mono text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/55 hover:text-[#FFAA91] disabled:cursor-not-allowed disabled:opacity-35`}
        >
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default function ProjectNavigator({
  projects,
  categories,
}: ProjectNavigatorProps) {
  const reducedMotion = useReducedMotionSafe();

  // Normalize "All work" -> "All Projects" for display while matching dataset
  const normalizedCategories = useMemo(
    () => categories.map((c) => (c === 'All work' ? 'All Projects' : c)),
    [categories]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All Projects');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [activeSurfaceIdx, setActiveSurfaceIdx] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [atlasOpen, setAtlasOpen] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);
  const [mobileQuery, setMobileQuery] = useState<string>('');
  const [mobilePage, setMobilePage] = useState<number>(0);
  const [desktopPage, setDesktopPage] = useState<number>(0);

  const dockItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 'All Projects': projects.length };
    for (const p of projects) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [projects]);

  const categoryProjects = useMemo(() => {
    if (selectedCategory === 'All Projects') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const safeIndex =
    categoryProjects.length > 0
      ? Math.min(activeIndex, categoryProjects.length - 1)
      : 0;
  const activeProject = categoryProjects[safeIndex] ?? null;

  const handleSelectCategory = useCallback((cat: string) => {
    setSelectedCategory(cat);
    setActiveIndex(0);
    setActiveSurfaceIdx(0);
    setDirection(1);
    setMobilePage(0);
    setDesktopPage(0);
  }, []);

  const stepPrev = useCallback(() => {
    if (categoryProjects.length <= 1) return;
    const nextIdx = (safeIndex - 1 + categoryProjects.length) % categoryProjects.length;
    setDirection(-1);
    setActiveSurfaceIdx(0);
    setActiveIndex(nextIdx);
    setDesktopPage(Math.floor(nextIdx / PROJECTS_PER_PAGE));
  }, [categoryProjects.length, safeIndex]);

  const stepNext = useCallback(() => {
    if (categoryProjects.length <= 1) return;
    const nextIdx = (safeIndex + 1) % categoryProjects.length;
    setDirection(1);
    setActiveSurfaceIdx(0);
    setActiveIndex(nextIdx);
    setDesktopPage(Math.floor(nextIdx / PROJECTS_PER_PAGE));
  }, [categoryProjects.length, safeIndex]);

  // Keyboard navigation: ArrowLeft/Right for projects, Escape for Atlas, Cmd/Ctrl+K for Atlas
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && atlasOpen) {
        e.preventDefault();
        setAtlasOpen(false);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAtlasOpen((prev) => !prev);
        return;
      }
      if (atlasOpen) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepPrev();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [atlasOpen, stepPrev, stepNext]);

  useEffect(() => {
    const activeDockBtn = dockItemRefs.current[safeIndex];
    if (activeDockBtn) {
      activeDockBtn.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [safeIndex, selectedCategory, reducedMotion]);

  const surfaces = useMemo(() => {
    if (!activeProject) return [];
    if (activeProject.screenshots && activeProject.screenshots.length > 0) {
      return activeProject.screenshots;
    }
    return activeProject.coverImage ? [activeProject.coverImage] : [];
  }, [activeProject]);

  const activeSurface =
    surfaces[activeSurfaceIdx] ?? activeProject?.coverImage ?? '';
  const isMobileSurface =
    activeSurface.toLowerCase().includes('mobile') ||
    activeSurface.toLowerCase().includes('-app.');

  const categoryMeta = getCategoryCharacter(selectedCategory);

  const mobileFilteredProjects = useMemo(() => {
    const q = mobileQuery.trim().toLowerCase();
    if (!q) return categoryProjects;
    return categoryProjects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
    );
  }, [categoryProjects, mobileQuery]);

  const mobileTotalPages = Math.max(
    1,
    Math.ceil(mobileFilteredProjects.length / PROJECTS_PER_PAGE)
  );
  const safeMobilePage = Math.min(mobilePage, mobileTotalPages - 1);
  const mobilePageStart = safeMobilePage * PROJECTS_PER_PAGE;
  const mobileVisibleProjects = mobileFilteredProjects.slice(
    mobilePageStart,
    mobilePageStart + PROJECTS_PER_PAGE
  );
  const mobileSubtitle =
    selectedCategory === 'All Projects'
      ? 'SaaS apps, developer tools, mobile products, and frontends built from scratch.'
      : categoryMeta.motto;

  const desktopTotalPages = Math.max(
    1,
    Math.ceil(categoryProjects.length / PROJECTS_PER_PAGE)
  );
  const safeDesktopPage = Math.min(desktopPage, desktopTotalPages - 1);
  const desktopPageStart = safeDesktopPage * PROJECTS_PER_PAGE;
  const desktopVisibleProjects = categoryProjects.slice(
    desktopPageStart,
    desktopPageStart + PROJECTS_PER_PAGE
  );

  return (
    <div className="relative flex min-h-[100svh] flex-col bg-transparent text-[#EAE9FF]">
      <ProjectCosmicBackdrop />
      <HeroNavigation />
      <CustomCursor />

      {/* MOBILE PROJECTS UI (< lg) */}
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col px-4 pt-5 pb-28 lg:hidden">
        {/* Top Bar: Projects + Count + Search Icon */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-[#EAE9FF]">
              Projects
            </span>
            <span className="font-mono text-xs text-[#FFAA91]">
              {projects.length}
            </span>
          </div>

          <button
            type="button"
            aria-label={mobileSearchOpen ? 'Close search' : 'Search projects'}
            onClick={() => {
              setMobileSearchOpen((prev) => {
                if (prev) {
                  setMobileQuery('');
                  setMobilePage(0);
                }
                return !prev;
              });
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9B9FF]/20 bg-[#151B3B]/60 text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/50"
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Inline Search Input */}
        {mobileSearchOpen && (
          <div className="mt-3">
            <input
              type="search"
              autoFocus
              value={mobileQuery}
              onChange={(e) => {
                setMobileQuery(e.target.value);
                setMobilePage(0);
              }}
              placeholder="Search projects, stack, category..."
              className="w-full rounded-xl border border-[#C9B9FF]/22 bg-[#0D122A]/90 px-4 py-2.5 text-sm text-[#EAE9FF] placeholder:text-[#A0A8C8]/60 outline-none focus:border-[#FFAA91]"
            />
          </div>
        )}

        {/* Eyebrow + Headline + Subtitle */}
        <div className="mt-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFAA91]">
            {categoryMeta.tag}
          </p>
          <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.08] tracking-tight text-[#EAE9FF]">
            {selectedCategory === 'All Projects'
              ? `${projects.length} shipped builds.`
              : `${categoryProjects.length} ${selectedCategory.toLowerCase()}.`}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#A0A8C8]">
            {mobileSubtitle}
          </p>
        </div>

        {/* Category Pills */}
        <div
          role="tablist"
          aria-label="Project categories"
          className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {normalizedCategories.map((category) => {
            const isActive = selectedCategory === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(category)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive
                    ? 'bg-[#EAE9FF] text-[#090D22]'
                    : 'border border-[#C9B9FF]/20 bg-[#151B3B]/45 text-[#EAE9FF]/85 hover:border-[#C9B9FF]/40'
                  }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono text-[11px] ${isActive ? 'text-[#090D22]/70' : 'text-[#A0A8C8]/75'
                    }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* List Header */}
        <div className="mt-6 mb-3 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A0A8C8]">
            {selectedCategory.toUpperCase()} ({mobileFilteredProjects.length})
          </span>
        </div>

        {/* Compact Project Cards */}
        <div className="flex flex-col gap-3">
          {mobileVisibleProjects.length === 0 ? (
            <div className="rounded-2xl border border-[#C9B9FF]/15 bg-[#0D122A]/75 p-6 text-center text-sm text-[#A0A8C8]">
              No projects match &ldquo;{mobileQuery}&rdquo;.
            </div>
          ) : (
            mobileVisibleProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group flex items-center gap-3.5 rounded-2xl border border-[#C9B9FF]/14 bg-[#0D122A]/85 p-3.5 transition-colors hover:border-[#FFAA91]/35 active:scale-[0.99]"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#C9B9FF]/15 bg-[#090D22]">
                  {project.coverImage ? (
                    <Image
                      src={project.coverImage}
                      alt={project.title}
                      fill
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px] text-[#FFAA91]">
                    {project.indexLabel} · {project.year}
                  </div>
                  <div className="mt-0.5 truncate font-display text-base font-semibold text-[#EAE9FF]">
                    {project.title}
                  </div>
                </div>

                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#A0A8C8]/70 transition-transform group-hover:translate-x-0.5 group-hover:text-[#FFAA91]"
                  aria-hidden="true"
                />
              </Link>
            ))
          )}
        </div>

        {/* Stepper for next 8 projects */}
        <ProjectStepper
          page={safeMobilePage}
          totalPages={mobileTotalPages}
          totalItems={mobileFilteredProjects.length}
          pageSize={PROJECTS_PER_PAGE}
          onPageChange={setMobilePage}
          variant="mobile"
        />
      </div>

      {/* DESKTOP PROJECTS NAVIGATOR (lg+) */}
      <div className="relative z-10 mx-auto hidden w-full max-w-[1360px] flex-1 flex-col px-8 pt-24 pb-12 lg:flex">
        {/* Top Hero Header Row */}
        <div className="flex items-end justify-between gap-8">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFAA91]">
              {categoryMeta.tag}
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#EAE9FF] xl:text-[2.75rem] xl:leading-[1.05]">
              {selectedCategory === 'All Projects'
                ? `${projects.length} shipped builds.`
                : `${categoryProjects.length} ${selectedCategory.toLowerCase()}.`}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#A0A8C8]">
              {mobileSubtitle}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setAtlasOpen(true)}
              className="group inline-flex items-center gap-6 rounded-full border border-[#C9B9FF]/20 bg-[#0D122A]/85 px-4 py-2.5 font-mono text-xs text-[#A0A8C8] transition-colors hover:border-[#FFAA91]/55 hover:text-[#EAE9FF]"
            >
              <span className="inline-flex items-center gap-2">
                <Search
                  className="h-3.5 w-3.5 text-[#91C9FF] transition-colors group-hover:text-[#FFAA91]"
                  aria-hidden="true"
                />
                <span>Search Atlas</span>
              </span>
              <kbd className="rounded border border-[#C9B9FF]/20 bg-[#151B3B]/90 px-1.5 py-0.5 text-[10px] text-[#C9B9FF]">
                ⌘K
              </kbd>
            </button>

            <span className="font-mono text-xs tracking-wider text-[#A0A8C8]">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(categoryProjects.length).padStart(2, '0')}
            </span>

            {categoryProjects.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={stepPrev}
                  aria-label="Previous project in category"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#0D122A]/85 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={stepNext}
                  aria-label="Next project in category"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFAA91] text-[#090D22] transition-transform hover:scale-105"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Category territories"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {normalizedCategories.map((category) => {
            const isActive = selectedCategory === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${isActive
                    ? 'bg-[#EAE9FF] text-[#090D22]'
                    : 'border border-[#C9B9FF]/20 bg-[#0D122A]/75 text-[#EAE9FF]/85 hover:border-[#C9B9FF]/40'
                  }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono text-[11px] ${isActive ? 'text-[#090D22]/70' : 'text-[#A0A8C8]/75'
                    }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Main Stage */}
        <div className="mt-6 grid grid-cols-[290px_minmax(0,1fr)] items-start gap-6 xl:grid-cols-[310px_minmax(0,1fr)]">
          {/* Left Project List Card */}
          <aside
            aria-label="Projects list"
            className="rounded-2xl border border-[#C9B9FF]/16 bg-[#0D122A]/80 p-4 backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#A0A8C8]">
              <span>
                {selectedCategory.toUpperCase()} ({categoryProjects.length})
              </span>
              <span className="text-[#A0A8C8]/70">↑ ↓ TO STEP</span>
            </div>

            <div className="flex flex-col gap-2.5">
              {desktopVisibleProjects.map((project, index) => {
                const globalIndex = desktopPageStart + index;
                const isCurrent = globalIndex === safeIndex;
                return (
                  <button
                    key={project.id}
                    ref={(el) => {
                      dockItemRefs.current[globalIndex] = el;
                    }}
                    type="button"
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => {
                      if (globalIndex === safeIndex) return;
                      setDirection(globalIndex > safeIndex ? 1 : -1);
                      setActiveSurfaceIdx(0);
                      setActiveIndex(globalIndex);
                    }}
                    className={`group flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${isCurrent
                        ? 'border-[#FFAA91]/55 bg-[#151B3B]/90'
                        : 'border-[#C9B9FF]/14 bg-[#090D22]/65 hover:border-[#C9B9FF]/35 hover:bg-[#151B3B]/55'
                      }`}
                  >
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#C9B9FF]/15 bg-[#020617]">
                      {project.coverImage ? (
                        <Image
                          src={project.coverImage}
                          alt=""
                          fill
                          unoptimized={project.coverImage.startsWith(
                            'https://opengraph.githubassets.com'
                          )}
                          sizes="64px"
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-mono text-[10.5px] ${isCurrent ? 'text-[#FFAA91]' : 'text-[#A0A8C8]'
                          }`}
                      >
                        {project.indexLabel} · {project.year}
                      </div>
                      <div className="mt-0.5 truncate font-display text-[15px] font-semibold text-[#EAE9FF]">
                        {project.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <ProjectStepper
              page={safeDesktopPage}
              totalPages={desktopTotalPages}
              totalItems={categoryProjects.length}
              pageSize={PROJECTS_PER_PAGE}
              onPageChange={setDesktopPage}
              variant="desktop"
            />
          </aside>

          {/* Right Stage: Preview Frame + Split Details */}
          <main id="main-content" tabIndex={-1} className="min-w-0">
            {activeProject && (
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={`${selectedCategory}-${activeProject.id}`}
                  aria-live="polite"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: direction * 18 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: direction * -18 }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                  }
                >
                  {/* Screenshot Browser Frame */}
                  <div className="overflow-hidden rounded-2xl border border-[#C9B9FF]/18 bg-[#0B0F24]/90 shadow-[0_24px_60px_rgba(2,6,23,0.7)]">
                    {/* Browser Top Chrome */}
                    <div className="grid grid-cols-[52px_1fr_52px] items-center border-b border-[#C9B9FF]/12 bg-[#111735]/80 px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF7676]/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FFC86C]/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#72E09C]/60" />
                      </div>
                      <span className="truncate text-center font-mono text-[11px] text-[#A0A8C8]">
                        {activeProject.title}
                      </span>
                      <span />
                    </div>

                    {/* Preview Image */}
                    <Link
                      href={`/projects/${activeProject.slug}`}
                      aria-label={`Open ${activeProject.title} case study`}
                      className="group relative block bg-[#020617]"
                    >
                      {isMobileSurface ? (
                        <div className="flex aspect-[16/9.5] w-full items-center justify-center bg-[#020617] py-4">
                          <div className="relative aspect-[9/16] h-full overflow-hidden rounded-lg border border-[#C9B9FF]/20">
                            <Image
                              src={activeSurface}
                              alt={`${activeProject.title} interface`}
                              fill
                              priority
                              unoptimized={activeSurface.startsWith(
                                'https://opengraph.githubassets.com'
                              )}
                              sizes="380px"
                              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="relative aspect-[16/9.5] w-full overflow-hidden">
                          <Image
                            src={activeSurface}
                            alt={`${activeProject.title} interface`}
                            fill
                            priority
                            unoptimized={activeSurface.startsWith(
                              'https://opengraph.githubassets.com'
                            )}
                            sizes="60vw"
                            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        </div>
                      )}
                    </Link>

                    {/* Surface Switcher Footer */}
                    {surfaces.length > 1 && (
                      <div className="flex items-center justify-between gap-3 border-t border-[#C9B9FF]/12 bg-[#0D122A]/95 px-4 py-2.5">
                        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {surfaces.map((shot, idx) => {
                            const active = idx === activeSurfaceIdx;
                            return (
                              <button
                                key={shot}
                                type="button"
                                onClick={() => setActiveSurfaceIdx(idx)}
                                className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${active
                                    ? 'bg-[#7279F7]/30 text-[#EAE9FF] ring-1 ring-[#91C9FF]/35'
                                    : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                                  }`}
                              >
                                {String(idx + 1).padStart(2, '0')}{' '}
                                {getScreenshotShortLabel(shot)}
                              </button>
                            );
                          })}
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-[#A0A8C8]">
                          {activeSurfaceIdx + 1} / {surfaces.length}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Details + Stack & CTAs Split */}
                  <div className="mt-6 flex items-start justify-between gap-8">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A0A8C8]">
                        <span className="text-[#FFAA91]">
                          {activeProject.indexLabel}
                        </span>
                        <span aria-hidden="true" className="text-[#C9B9FF]/30">
                          /
                        </span>
                        <span className="text-[#C9B9FF]">
                          {activeProject.category}
                        </span>
                        <span aria-hidden="true" className="text-[#C9B9FF]/30">
                          ·
                        </span>
                        <span>{activeProject.year}</span>
                        <span aria-hidden="true" className="text-[#C9B9FF]/30">
                          ·
                        </span>
                        <span className="text-[#91C9FF]">
                          {getPlatformLabel(activeProject.type)}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#EAE9FF] xl:text-[2.25rem]">
                        {activeProject.title}
                      </h2>

                      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#A0A8C8] xl:text-[15px]">
                        {activeProject.summary}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-4">
                      <div className="flex flex-col items-end gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A0A8C8]">
                          STACK
                        </span>
                        <div className="flex max-w-[300px] flex-wrap justify-end gap-1.5">
                          {activeProject.techStack.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[#C9B9FF]/18 bg-[#151B3B]/65 px-2.5 py-1 font-mono text-[11px] text-[#EAE9FF]/90"
                            >
                              {tech}
                            </span>
                          ))}
                          {activeProject.techStack.length > 5 && (
                            <span className="rounded-md border border-[#C9B9FF]/14 bg-[#090D22]/60 px-2 py-1 font-mono text-[11px] text-[#A0A8C8]">
                              +{activeProject.techStack.length - 5}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/projects/${activeProject.slug}`}
                          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FFAA91] px-6 text-sm font-semibold text-[#090D22] transition-transform hover:-translate-y-0.5"
                        >
                          <span>Open Case Study</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>

                        {activeProject.liveLink && (
                          <a
                            href={activeProject.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${activeProject.title} live demo`}
                            title="Live Demo"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#0D122A]/85 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        {activeProject.githubLink && (
                          <a
                            href={activeProject.githubLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${activeProject.title} GitHub repository`}
                            title="GitHub Source"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#0D122A]/85 text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF]"
                          >
                            <Code2 className="h-4 w-4" />
                          </a>
                        )}
                        {activeProject.npmLink && (
                          <a
                            href={activeProject.npmLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${activeProject.title} on NPM`}
                            title="NPM Package"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#0D122A]/85 text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF]"
                          >
                            <Package className="h-4 w-4" />
                          </a>
                        )}
                        {activeProject.apkLink && (
                          <a
                            href={activeProject.apkLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${activeProject.title} Android APK`}
                            title="Download APK"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#0D122A]/85 text-[#EAE9FF] transition-colors hover:border-[#C9B9FF] hover:text-[#C9B9FF]"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>

      <ProjectCommandAtlas
        open={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        projects={projects}
        activeProjectId={activeProject?.id}
        onSelectProject={(_project, idx) => {
          setSelectedCategory('All Projects');
          setActiveIndex(idx);
          setActiveSurfaceIdx(0);
          setDesktopPage(Math.floor(idx / PROJECTS_PER_PAGE));
        }}
      />
    </div>
  );
}
