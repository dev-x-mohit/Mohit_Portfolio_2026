'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import gsap from 'gsap';
import DeviceMockup from './DeviceMockup';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import MagneticButton from '@/components/ui/MagneticButton';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import {
  ensureScrollTrigger,
  prefersReducedMotion,
  SECTION_EASE,
  SECTION_TIMING,
} from '@/components/motion/sectionTransitions';
import { FEATURED_PROJECTS, type FeaturedProjectItem, type FrameType, type ProofStat } from './projects.data';
import { featuredProjects, type FeaturedProject } from '@/data/featuredProjectsData';
import './featured-projects.css';

const TRIM_CHAR_LIMIT = 105;
const COLLAPSED_STACK_LIMIT = 4;

function trimAtWord(text: string, limit: number): { short: string; truncated: boolean } {
  if (text.length <= limit) return { short: text, truncated: false };
  const slice = text.slice(0, limit);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > limit * 0.6 ? slice.slice(0, lastSpace) : slice;
  return { short: cut.replace(/[.,;:\s]+$/, ''), truncated: true };
}

const ACCENT_PALETTE = ['#FFAA91', '#91C9FF', '#C9B9FF'] as const;

const PRESENTATION_BY_ID: Record<
  string,
  {
    accent?: string;
    frame?: FrameType;
    mobileScreenshot?: string;
    proofStats?: ProofStat[];
  }
> = {
  soloflow: {
    accent: '#FFAA91',
    frame: 'browser',
    proofStats: [
      { value: 'Next 16', label: 'App Router' },
      { value: 'GPT-4o', label: 'Streaming AI' },
      { value: 'Razorpay', label: 'Webhooks' },
    ],
  },
  optikit: {
    accent: '#91C9FF',
    frame: 'browser',
    proofStats: [
      { value: '1,280+', label: 'Utilities' },
      { value: '641', label: 'Unit Tests' },
      { value: '14 KB', label: 'Min + Gzip' },
      { value: '100/100', label: 'Socket Security' },
    ],
  },
  splitwiser: {
    accent: '#C9B9FF',
    frame: 'dual',
    mobileScreenshot: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/mobile_latest.png',
    proofStats: [
      { value: 'Dual', label: 'Web + Mobile' },
      { value: 'OCR', label: 'Receipt Parser' },
      { value: 'Graph', label: 'Debt Minimizer' },
    ],
  },
};

function toDisplayProject(project: FeaturedProject, index: number): FeaturedProjectItem {
  const preset = PRESENTATION_BY_ID[project.id];
  const richItem = FEATURED_PROJECTS.find((item) => item.slug === project.id);
  const accent = preset?.accent ?? ACCENT_PALETTE[index % ACCENT_PALETTE.length];
  const num = String(index + 1).padStart(2, '0');

  return {
    slug: project.id,
    num,
    type: 'SaaS & AI',
    accent,
    tag: `${project.category} · ${project.year}`,
    title: project.title,
    subtitle: project.subtitle,
    line: project.whatIBuilt,
    proofStats: preset?.proofStats ?? [
      { value: project.year, label: 'Shipped' },
      { value: project.category, label: 'Category' },
    ],
    stack: project.techStack,
    screenshot: project.coverImage,
    screenshots: richItem?.screenshots,
    mobileScreenshot: preset?.mobileScreenshot,
    alt: `${project.title} — ${project.subtitle}`,
    frame: preset?.frame ?? 'browser',
    githubUrl: project.githubLink,
    liveUrl: project.liveLink,
    liveLabel: project.liveLabel ?? 'Live Demo',
    href: `/projects/${project.id}`,
  };
}

export default function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotionSafe();
  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const displayProjects = featuredProjects.map(toDisplayProject);
  const totalCount = displayProjects.length;
  const totalLabel = String(totalCount).padStart(2, '0');
  const activeProject = displayProjects[activeIndex] ?? displayProjects[0];

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const normalized = ((nextIdx % totalCount) + totalCount) % totalCount;
      if (normalized === activeIndex) return;
      setDirection(nextIdx > activeIndex ? 1 : -1);
      setActiveIndex(normalized);
    },
    [activeIndex, totalCount]
  );

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + totalCount) % totalCount);
  }, [totalCount]);

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % totalCount);
  }, [totalCount]);

  const toggleExpanded = useCallback((slug: string) => {
    setExpandedMap((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }, []);

  // Section entrance: Center-Out Split Shutter & Braking Tilt on Headline + Carousel
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      const panelEl = carouselRef.current;

      gsap.set(sectionEl, { clipPath: 'inset(0 50% 0 50%)' });
      if (headingRef.current) {
        gsap.set(headingRef.current, {
          y: 44,
          rotationX: 8,
          scale: 0.96,
          opacity: 0,
          transformPerspective: 1200,
          transformOrigin: 'center bottom',
        });
      }
      if (panelEl) {
        gsap.set(panelEl, {
          y: 36,
          scale: 0.97,
          opacity: 0,
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 86%',
          once: true,
        },
        onComplete: () => {
          gsap.set(sectionEl, { clearProps: 'clipPath' });
        },
      });

      tl.to(sectionEl, {
        clipPath: 'inset(0 0% 0 0%)',
        duration: SECTION_TIMING.shutterSnapDuration,
        ease: SECTION_EASE.expoOut,
      });

      const targets = [headingRef.current, panelEl].filter(Boolean);
      if (targets.length > 0) {
        tl.to(
          targets,
          {
            y: 0,
            rotationX: 0,
            scale: 1,
            opacity: 1,
            duration: SECTION_TIMING.brakingTiltDuration,
            ease: SECTION_EASE.power3Out,
            stagger: 0.08,
            clearProps: 'transform',
          },
          0.08
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        setEntered(true);
        return true;
      }
      return false;
    };

    if (checkVisible()) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) || checkVisible()) {
          setEntered(true);
          obs.disconnect();
          document.removeEventListener('scroll', onScroll, true);
        }
      },
      { threshold: 0 }
    );
    const onScroll = () => {
      if (checkVisible()) {
        obs.disconnect();
        document.removeEventListener('scroll', onScroll, true);
      }
    };
    obs.observe(el);
    el.querySelectorAll('.fp__header, .fp-panel').forEach((child) => obs.observe(child));
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    const timer = window.setTimeout(checkVisible, 350);
    return () => {
      obs.disconnect();
      document.removeEventListener('scroll', onScroll, true);
      window.clearTimeout(timer);
    };
  }, []);

  const { short: trimmedLine, truncated } = trimAtWord(activeProject.line, TRIM_CHAR_LIMIT);
  const isExpanded = Boolean(expandedMap[activeProject.slug]);
  const visibleStack = isExpanded
    ? activeProject.stack
    : activeProject.stack.slice(0, COLLAPSED_STACK_LIMIT);
  const hiddenStackCount = Math.max(0, activeProject.stack.length - COLLAPSED_STACK_LIMIT);

  return (
    <section
      ref={sectionRef}
      id="featured-projects"
      data-ambient-section="featured-projects"
      aria-labelledby="featured-projects-heading"
      className={`fp ${entered ? 'is-entered' : ''}`}
    >
      <div className="fp__stars" aria-hidden="true" />
      <div className="fp__ambient" aria-hidden="true" />

      <div className="fp__container">
        {/* Section Header — Global On-Visit Sequence */}
        <header className="fp__header">
          <StaggerReveal variant="tag" className="fp__eyebrow">
            <span className="fp__eyebrow-line" aria-hidden="true" />
            <span>02 — SELECTED WORK</span>
          </StaggerReveal>

          <h2 id="featured-projects-heading" ref={headingRef} className="fp__heading">
            <span className="fp__heading-mask">
              <span className="fp__heading-line fp__heading-line--1">
                Shipped to production.
              </span>
            </span>
            <span className="fp__heading-mask">
              <span className="fp__heading-line fp__heading-line--2 fp__heading-gradient">
                Built to hold up.
              </span>
            </span>
          </h2>

          <div className="fp__underline" aria-hidden="true" />

          <StaggerReveal variant="line">
            <p className="fp__sub">
              Three flagship builds across SaaS, open-source tooling, and mobile — backed by real code on GitHub.
            </p>
          </StaggerReveal>
        </header>

        {/* Carousel Controls Bar */}
        <div className="fp-carousel__bar">
          <div className="fp-carousel__tabs" role="tablist" aria-label="Select featured project">
            {displayProjects.map((project, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={project.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => goToIndex(idx)}
                  className={`fp__quicknav-pill ${isSelected ? 'is-active' : ''}`}
                  style={{ ['--panel-accent' as string]: project.accent }}
                >
                  <span className="fp__quicknav-num">{project.num}</span>
                  <span>{project.title}</span>
                </button>
              );
            })}
          </div>

          <div className="fp-carousel__arrows">
            <span className="fp-carousel__counter" aria-live="polite">
              {activeProject.num} / {totalLabel}
            </span>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              className="fp-carousel__nav-btn"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              className="fp-carousel__nav-btn"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Single-Card Interactive Carousel */}
        <div
          ref={carouselRef}
          className="fp-carousel"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') goPrev();
            if (e.key === 'ArrowRight') goNext();
          }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 45) {
              if (delta < 0) goNext();
              else goPrev();
            }
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={activeProject.slug}
              id={`fp-${activeProject.slug}`}
              role="tabpanel"
              className="fp-panel"
              style={{ ['--panel-accent' as string]: activeProject.accent }}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, x: direction * 28 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, x: direction * -28 }
              }
              transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="fp-panel__topborder" aria-hidden="true" />

              <div className="fp-panel__grid">
                {/* Left Column: Engineering Proof & Links */}
                <div className="fp-panel__content">
                  <div className="fp-panel__meta">
                    <span className="fp-panel__num">{activeProject.num} / {totalLabel}</span>
                    <span className="fp-panel__tag">
                      <span className="fp-panel__dot" aria-hidden="true" />
                      {activeProject.tag}
                    </span>
                  </div>

                  <div className="fp-panel__titles">
                    <h3 className="fp-panel__title">{activeProject.title}</h3>
                    <p className="fp-panel__subtitle">{activeProject.subtitle}</p>
                  </div>

                  <p className="fp-panel__line">
                    {isExpanded || !truncated ? activeProject.line : `${trimmedLine}... `}
                    {truncated && (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(activeProject.slug)}
                        className="fp-panel__readmore"
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? ' Show less' : 'Read more'}
                      </button>
                    )}
                  </p>

                  {/* Verified Proof Strip */}
                  <dl className="fp-panel__proof">
                    {activeProject.proofStats.map((stat) => (
                      <div key={stat.label} className="fp-panel__stat">
                        <dt className="fp-panel__stat-label">{stat.label}</dt>
                        <dd className="fp-panel__stat-val">{stat.value}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Stack Pills */}
                  <ul className="fp-panel__stack" aria-label={`${activeProject.title} tech stack`}>
                    {visibleStack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                    {!isExpanded && hiddenStackCount > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => toggleExpanded(activeProject.slug)}
                          className="fp-panel__stack-more"
                        >
                          +{hiddenStackCount}
                        </button>
                      </li>
                    )}
                  </ul>

                  {/* Action Links */}
                  <div className="fp-panel__actions">
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fp-panel__btn-live"
                    >
                      <span>{activeProject.liveLabel}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fp-panel__btn-repo"
                    >
                      <Code2 className="h-4 w-4" aria-hidden="true" />
                      <span>Source</span>
                    </a>

                    <Link href={activeProject.href} className="fp-panel__case">
                      <span>Case study</span>
                      <span className="fp-panel__case-arrow" aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>

                {/* Right Column: Tailored Device Mockup */}
                <div className="fp-panel__media">
                  <DeviceMockup
                    project={activeProject}
                    priority={activeIndex === 0}
                    isFirst={activeIndex === 0}
                  />
                </div>
              </div>
            </motion.article>
          </AnimatePresence>

          {/* Carousel Dots */}
          <div className="fp-carousel__dots" aria-label="Project slides">
            {displayProjects.map((project, idx) => (
              <button
                key={project.slug}
                type="button"
                aria-label={`Show ${project.title}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={() => goToIndex(idx)}
                className={`fp-carousel__dot ${idx === activeIndex ? 'is-active' : ''}`}
                style={{ ['--panel-accent' as string]: project.accent }}
              />
            ))}
          </div>
        </div>

        {/* Section Footer CTA */}
        <StaggerReveal variant="action" className="fp__footer">
          <MagneticButton>
            <Link href="/projects" className="btn-primary group min-w-[12.5rem] !pr-2">
              <span>Explore all projects</span>
              <span
                aria-hidden="true"
                className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#090D22]/15 transition-colors duration-300 group-hover:bg-[#090D22]"
              >
                <ArrowUpRight className="h-[18px] w-[18px] text-[#090D22] transition-all duration-300 group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:text-[#EAE9FF]" />
                <ArrowUpRight className="absolute h-[18px] w-[18px] -translate-x-5 translate-y-5 text-[#EAE9FF] transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
              </span>
            </Link>
          </MagneticButton>

          <span className="fp__next-hud">[ 48+ PUBLIC REPOS ON GITHUB ]</span>
        </StaggerReveal>
      </div>
    </section>
  );
}
