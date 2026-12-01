'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Code2,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Gamepad2,
  Globe,
  Layers,
  Package,
  Palette,
  Search,
  Smartphone,
  Sparkles,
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
        "34 shipped builds. SaaS apps, developer tools, mobile products, and a few weekend games I couldn't stop tweaking.",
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
  if (lower.includes('games')) {
    return {
      tag: 'ARCADE & CANVAS',
      motto:
        'HTML5 Canvas experiments and quick arcade loops built for instant feedback.',
    };
  }
  return {
    tag: 'CATEGORY',
    motto: 'Focused builds from this corner of my work.',
  };
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('all')) return Sparkles;
  if (lower.includes('web & mobile')) return Layers;
  if (lower.includes('web platforms')) return Globe;
  if (lower.includes('algorithms')) return Cpu;
  if (lower.includes('mobile')) return Smartphone;
  if (lower.includes('frontend')) return Palette;
  if (lower.includes('games')) return Gamepad2;
  return Compass;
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
  const [mobileVisibleCount, setMobileVisibleCount] = useState<number>(4);

  const touchStartXRef = useRef<number | null>(null);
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
    setMobileVisibleCount(4);
  }, []);

  const stepPrev = useCallback(() => {
    if (categoryProjects.length <= 1) return;
    setDirection(-1);
    setActiveSurfaceIdx(0);
    setActiveIndex(
      (prev) => (prev - 1 + categoryProjects.length) % categoryProjects.length
    );
  }, [categoryProjects.length]);

  const stepNext = useCallback(() => {
    if (categoryProjects.length <= 1) return;
    setDirection(1);
    setActiveSurfaceIdx(0);
    setActiveIndex((prev) => (prev + 1) % categoryProjects.length);
  }, [categoryProjects.length]);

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

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrev();
      } else if (e.key === 'ArrowRight') {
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

  const mobileVisibleProjects = mobileQuery.trim()
    ? mobileFilteredProjects
    : mobileFilteredProjects.slice(0, mobileVisibleCount);
  const mobileRemainingCount = Math.max(
    0,
    mobileFilteredProjects.length - mobileVisibleProjects.length
  );
  const mobileSubtitle =
    selectedCategory === 'All Projects'
      ? "SaaS apps, developer tools, mobile products, and a few weekend games I couldn't stop tweaking."
      : categoryMeta.motto;

  return (
    <div className="relative flex min-h-[100svh] flex-col bg-transparent text-[#EAE9FF] lg:h-[100svh] lg:overflow-hidden">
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
                if (prev) setMobileQuery('');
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
              onChange={(e) => setMobileQuery(e.target.value)}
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
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EAE9FF] text-[#090D22]'
                    : 'border border-[#C9B9FF]/20 bg-[#151B3B]/45 text-[#EAE9FF]/85 hover:border-[#C9B9FF]/40'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono text-[11px] ${
                    isActive ? 'text-[#090D22]/70' : 'text-[#A0A8C8]/75'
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

        {/* Show More Button */}
        {mobileRemainingCount > 0 && (
          <button
            type="button"
            onClick={() => setMobileVisibleCount(mobileFilteredProjects.length)}
            className="mt-3 w-full rounded-2xl border border-dashed border-[#C9B9FF]/25 bg-transparent py-4 font-mono text-xs uppercase tracking-[0.2em] text-[#A0A8C8] transition-colors hover:border-[#FFAA91]/50 hover:text-[#EAE9FF]"
          >
            SHOW {mobileRemainingCount} MORE
          </button>
        )}
      </div>

      {/* DESKTOP PROJECTS NAVIGATOR (lg+) */}
      <div className="relative z-10 mx-auto hidden w-full max-w-[1440px] flex-1 flex-col px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:flex lg:flex-row lg:gap-8 lg:px-10 lg:pt-24 lg:pb-6">
        {/* LEFT PERSISTENT VERTICAL CATEGORY NAVIGATOR (Desktop) / HORIZONTAL (Mobile) */}
        <aside
          aria-label="Project categories"
          className="relative flex shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#C9B9FF]/16 bg-[#090D22]/65 p-4 backdrop-blur-md lg:w-[270px] lg:p-5 xl:w-[300px]"
        >
          {/* Cosmic Luxury Marble Texture Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[url('https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099166/portfolio_2026/images/cosmic-marble-bg.jpg')] bg-cover bg-center opacity-[0.42]"
            style={{
              maskImage:
                'radial-gradient(ellipse at 20% 25%, black 0%, transparent 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse at 20% 25%, black 0%, transparent 80%)',
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C9B9FF]">
                <Compass className="h-4 w-4 text-[#FFAA91]" aria-hidden="true" />
                <span>BROWSE</span>
              </div>
              <span className="font-mono text-xs text-[#91C9FF]">
                {projects.length} PROJECTS
              </span>
            </div>

            {/* Category Rail */}
            <nav
              aria-label="Category territories"
              className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:mt-6 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
            >
              {normalizedCategories.map((category) => {
                const isActive = selectedCategory === category;
                const count = categoryCounts[category] ?? 0;
                const CategoryIcon = getCategoryIcon(category);

                return (
                  <button
                    key={category}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleSelectCategory(category)}
                    className={`group relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] lg:w-full ${isActive
                        ? 'text-[#EAE9FF]'
                        : 'text-[#A0A8C8] hover:bg-[#151B3B]/40 hover:text-[#EAE9FF]'
                      }`}
                  >
                    {/* Expressive animated indicator */}
                    {isActive && (
                      <motion.span
                        layoutId="category-rail-indicator"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 380, damping: 32 }
                        }
                        className="absolute inset-0 -z-10 rounded-xl border border-[#FFAA91]/40 bg-[#151B3B]/85"
                      >
                        <span
                          className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#FFAA91] to-[#91C9FF]"
                          aria-hidden="true"
                        />
                      </motion.span>
                    )}

                    <span className="flex items-center gap-2.5">
                      <CategoryIcon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#FFAA91]'
                            : 'text-[#91C9FF]/75 group-hover:text-[#91C9FF]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-display text-[15px] font-semibold tracking-tight sm:text-base">
                        {category}
                      </span>
                    </span>

                    <span
                      className={`font-mono text-xs ${isActive ? 'text-[#FFAA91]' : 'text-[#A0A8C8]/70'
                        }`}
                    >
                      {String(count).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Rail Footer: Quick Atlas Search */}
          <div className="relative z-10 mt-4 hidden border-t border-[#C9B9FF]/14 pt-4 lg:block">
            <button
              type="button"
              onClick={() => setAtlasOpen(true)}
              className="group flex w-full items-center justify-between rounded-xl border border-[#C9B9FF]/20 bg-[#090D22]/80 px-3.5 py-3 font-mono text-[13px] text-[#A0A8C8] transition-colors hover:border-[#FFAA91]/55 hover:text-[#EAE9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Search
                  className="h-4 w-4 text-[#91C9FF] transition-colors group-hover:text-[#FFAA91]"
                  aria-hidden="true"
                />
                <span>Search Atlas</span>
              </span>
              <kbd className="rounded border border-[#C9B9FF]/20 bg-[#151B3B]/80 px-1.5 py-0.5 text-[11px] text-[#C9B9FF]">
                ⌘K
              </kbd>
            </button>
          </div>
        </aside>

        {/* RIGHT MAIN DYNAMIC STAGE */}
        <main
        id="main-content"
        tabIndex={-1}
          className="flex min-w-0 flex-1 flex-col justify-between gap-4 pt-4 lg:pt-0"
          onTouchStart={(e) => {
            touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartXRef.current;
            const end = e.changedTouches[0]?.clientX ?? null;
            touchStartXRef.current = null;
            if (start === null || end === null) return;
            const delta = end - start;
            if (Math.abs(delta) > 52) {
              if (delta > 0) stepPrev();
              else stepNext();
            }
          }}
        >
          {/* Animated Category Territory Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#C9B9FF]/14 pb-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedCategory}
                initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: 8 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
              >
                <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#91C9FF]">
                  {categoryMeta.tag}
                </div>
                <p className="mt-0.5 text-sm text-[#A0A8C8] sm:text-[15px]">
                  {categoryMeta.motto}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Territory Progress Pips & Stepper */}
            <div className="flex items-center gap-3">
              {categoryProjects.length > 1 && categoryProjects.length <= 14 && (
                <div
                  role="tablist"
                  aria-label={`Projects in ${selectedCategory}`}
                  className="hidden items-center gap-1 sm:flex"
                >
                  {categoryProjects.map((proj, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Jump to ${proj.title}`}
                        title={`${proj.indexLabel} · ${proj.title}`}
                        onClick={() => {
                          if (idx === safeIndex) return;
                          setDirection(idx > safeIndex ? 1 : -1);
                          setActiveSurfaceIdx(0);
                          setActiveIndex(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] ${
                          isCurrent
                            ? 'w-6 bg-[#FFAA91]'
                            : 'w-2 bg-[#C9B9FF]/25 hover:bg-[#91C9FF]/70'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {categoryProjects.length > 14 && (
                <div
                  aria-hidden="true"
                  className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#C9B9FF]/15 sm:block"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFAA91] to-[#91C9FF] transition-all duration-300"
                    style={{
                      width: `${((safeIndex + 1) / categoryProjects.length) * 100}%`,
                    }}
                  />
                </div>
              )}

              <span className="font-mono text-sm text-[#C9B9FF]">
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(categoryProjects.length).padStart(2, '0')}
              </span>
              {categoryProjects.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={stepPrev}
                    aria-label="Previous project in category"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#090D22]/80 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] lg:h-9 lg:w-9"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={stepNext}
                    aria-label="Next project in category"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9B9FF]/22 bg-[#090D22]/80 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] lg:h-9 lg:w-9"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setAtlasOpen(true)}
                aria-label="Search all projects"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C9B9FF]/22 bg-[#151B3B]/70 px-3.5 font-mono text-xs text-[#EAE9FF] lg:hidden"
              >
                <Search className="h-3.5 w-3.5 text-[#91C9FF]" aria-hidden="true" />
                <span>Atlas</span>
              </button>
            </div>
          </div>

          {/* Dominant Active Project Composition */}
          {activeProject && (
            <div className="flex flex-1 items-center py-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={`${selectedCategory}-${activeProject.id}`}
                  aria-live="polite"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: direction * 20 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: direction * -20 }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
                  }
                  className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8"
                >
                  {/* Visual Surface (7 cols) */}
                  <div className="lg:col-span-7">
                    <div className="relative overflow-hidden rounded-2xl border border-[#C9B9FF]/20 bg-[#090D22]/85 p-2 sm:p-3">
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                        style={{
                          backgroundColor: activeProject.accentColor || '#FFAA91',
                        }}
                        aria-hidden="true"
                      />

                      <Link
                        href={`/projects/${activeProject.slug}`}
                        aria-label={`Open ${activeProject.title} case study`}
                        className="group relative block overflow-hidden rounded-xl bg-[#020617] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
                      >
                        {isMobileSurface ? (
                          <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#020617] py-4">
                            <div className="relative aspect-[9/16] h-full overflow-hidden rounded-lg border border-[#C9B9FF]/20">
                              <Image
                                src={activeSurface}
                                alt={`${activeProject.title} interface`}
                                fill
                                priority
                                unoptimized={activeSurface.startsWith('https://opengraph.githubassets.com')}
                                sizes="(max-width: 1023px) 90vw, 380px"
                                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <Image
                              src={activeSurface}
                              alt={`${activeProject.title} interface`}
                              fill
                              priority
                              unoptimized={activeSurface.startsWith('https://opengraph.githubassets.com')}
                              sizes="(max-width: 1023px) 100vw, 52vw"
                              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                          </div>
                        )}
                      </Link>

                      {surfaces.length > 1 && (
                        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {surfaces.map((shot, idx) => {
                              const active = idx === activeSurfaceIdx;
                              return (
                                <button
                                  key={shot}
                                  type="button"
                                  onClick={() => setActiveSurfaceIdx(idx)}
                                  className={`min-h-[38px] rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] lg:min-h-0 lg:px-2.5 lg:py-0.5 ${active
                                      ? 'bg-[#7279F7]/35 text-[#EAE9FF]'
                                      : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                                    }`}
                                >
                                  {getScreenshotShortLabel(shot)}
                                </button>
                              );
                            })}
                          </div>
                          <span className="hidden font-mono text-[10px] text-[#A0A8C8] sm:inline">
                            {activeSurfaceIdx + 1} / {surfaces.length}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Editorial Detail Panel (5 cols) */}
                  <div className="flex flex-col justify-between lg:col-span-5">
                    <div>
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

                      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl lg:text-[3rem] lg:leading-[1.05]">
                        {activeProject.title}
                      </h1>

                      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A0A8C8] sm:text-base">
                        {activeProject.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-1.5">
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

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/projects/${activeProject.slug}`}
                        className="btn-primary"
                      >
                        <span>Open Case Study</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {activeProject.liveLink && (
                          <a
                            href={activeProject.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${activeProject.title} live demo`}
                            title="Live Demo"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#151B3B]/60 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91]"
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
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#151B3B]/60 text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF]"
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
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#151B3B]/60 text-[#EAE9FF] transition-colors hover:border-[#91C9FF] hover:text-[#91C9FF]"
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
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#151B3B]/60 text-[#EAE9FF] transition-colors hover:border-[#C9B9FF] hover:text-[#C9B9FF]"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          )}

          {/* Orbital Project Dock (All projects in active category) */}
          {categoryProjects.length > 1 && (
            <div className="min-w-0 border-t border-[#C9B9FF]/14 pt-3">
              <div className="mb-2.5 flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-[#A0A8C8]">
                <span className="inline-flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-[#91C9FF]" aria-hidden="true" />
                  <span>
                    {selectedCategory} ({categoryProjects.length})
                  </span>
                </span>
                <span className="hidden sm:inline">← / → to step · ⌘K to search</span>
              </div>

              <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {categoryProjects.map((project, index) => {
                  const isCurrent = index === safeIndex;
                  return (
                    <button
                      key={project.id}
                      ref={(el) => {
                        dockItemRefs.current[index] = el;
                      }}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => {
                        if (index === safeIndex) return;
                        setDirection(index > safeIndex ? 1 : -1);
                        setActiveSurfaceIdx(0);
                        setActiveIndex(index);
                      }}
                      className={`group relative flex w-[210px] shrink-0 snap-start items-center gap-3 rounded-xl border p-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:w-[228px] ${
                        isCurrent
                          ? 'border-[#FFAA91]/65 bg-[#151B3B]/90 shadow-[0_0_20px_rgba(255,170,145,0.12)]'
                          : 'border-[#C9B9FF]/16 bg-[#090D22]/75 hover:border-[#91C9FF]/45 hover:bg-[#151B3B]/65'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded-md border border-[#C9B9FF]/16 bg-[#020617]">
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
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`font-mono text-[11px] ${
                            isCurrent ? 'text-[#FFAA91]' : 'text-[#C9B9FF]'
                          }`}
                        >
                          {project.indexLabel} · {project.year}
                        </div>
                        <div
                          className={`mt-0.5 truncate font-display text-[15px] font-semibold ${
                            isCurrent
                              ? 'text-[#EAE9FF]'
                              : 'text-[#EAE9FF]/85 group-hover:text-[#FFAA91]'
                          }`}
                        >
                          {project.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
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
        }}
      />
    </div>
  );
}
