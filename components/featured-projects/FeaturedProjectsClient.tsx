'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Code2 } from 'lucide-react';
import gsap from 'gsap';
import DeviceMockup from './DeviceMockup';
import { StaggerReveal, VIEWPORT_ONCE } from '@/components/motion/StaggerReveal';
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
  const lastPanelRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionSafe();
  const [entered, setEntered] = useState(false);

  // Featured Projects -> How I Engineer transition: last card scales down (0.8) and slides left (-100)
  const { scrollYProgress: lastExitProgress } = useScroll({
    target: lastPanelRef,
    offset: ['center start', 'end start'],
  });
  const lastCardScale = useTransform(lastExitProgress, [0, 1], [1, 0.8]);
  const lastCardX = useTransform(lastExitProgress, [0, 1], [0, -100]);

  // 2. What I Build -> Featured Projects: Center-Out Split Shutter & Velocity Tilt
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion || prefersReducedMotion()) return;

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.fp-panel', sectionEl);
      const firstPanel = panels[0];
      const subsequentPanels = panels.slice(1);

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
      if (firstPanel) {
        gsap.set(firstPanel, {
          y: 44,
          rotationX: 8,
          scale: 0.96,
          opacity: 0,
          transformPerspective: 1200,
          transformOrigin: 'center bottom',
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 86%',
          once: true,
        },
        onComplete: () => {
          // Clear clip-path after shutter snaps open so sticky panels work cleanly
          gsap.set(sectionEl, { clearProps: 'clipPath' });
        },
      });

      // Split-Curtain Snap: inset(0 50% 0 50%) -> inset(0 0% 0 0%) over 650ms expo.out
      tl.to(sectionEl, {
        clipPath: 'inset(0 0% 0 0%)',
        duration: SECTION_TIMING.shutterSnapDuration,
        ease: SECTION_EASE.expoOut,
      });

      // Braking Tilt on Headline & First Card (Soloflow)
      const brakingTargets = [headingRef.current, firstPanel].filter(Boolean);
      if (brakingTargets.length > 0) {
        tl.to(
          brakingTargets,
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

      // Subsequent project cards (index > 0): crisp momentum entries on viewport entry
      subsequentPanels.forEach((panel) => {
        gsap.fromTo(
          panel,
          { y: 36, scale: 0.97, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: SECTION_TIMING.cardEnterDuration,
            ease: SECTION_EASE.power3Out,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: panel,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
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

  const displayProjects = featuredProjects.map(toDisplayProject);
  const totalLabel = String(displayProjects.length).padStart(2, '0');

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

        {/* Mobile / Tablet Quick-Jump Nav */}
        <nav className="fp__quicknav" aria-label="Jump to featured project">
          {displayProjects.map((project) => (
            <a
              key={project.slug}
              href={`#fp-${project.slug}`}
              className="fp__quicknav-pill"
              style={{ ['--panel-accent' as string]: project.accent }}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`fp-${project.slug}`)?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
            >
              <span className="fp__quicknav-num">{project.num}</span>
              <span>{project.title}</span>
            </a>
          ))}
        </nav>

        {/* Sticky Stacking Depth Showcase */}
        <div className="fp__stack">
          {displayProjects.map((project, index) => {
            const isLast = index === displayProjects.length - 1;
            return (
              <motion.article
                key={project.slug}
                ref={isLast ? lastPanelRef : undefined}
                id={`fp-${project.slug}`}
                className="fp-panel"
                style={{
                  ['--panel-accent' as string]: project.accent,
                  ['--panel-index' as string]: index,
                  ...(isLast && !reducedMotion ? { scale: lastCardScale, x: lastCardX } : {}),
                }}
              >
                <div className="fp-panel__topborder" aria-hidden="true" />

                <div className="fp-panel__grid">
                  {/* Left Column: Engineering Proof & Links */}
                  <div className="fp-panel__content">
                    <div className="fp-panel__meta">
                      <span className="fp-panel__num">{project.num} / {totalLabel}</span>
                      <span className="fp-panel__tag">
                        <span className="fp-panel__dot" aria-hidden="true" />
                        {project.tag}
                      </span>
                    </div>

                    <div className="fp-panel__titles">
                      <h3 className="fp-panel__title">{project.title}</h3>
                      <p className="fp-panel__subtitle">{project.subtitle}</p>
                    </div>

                    <p className="fp-panel__line">{project.line}</p>

                    {/* Verified Proof Strip — spring bounce stagger */}
                    <dl className="fp-panel__proof">
                      {project.proofStats.map((stat, statIdx) => (
                        <motion.div
                          key={stat.label}
                          className="fp-panel__stat"
                          initial={reducedMotion ? false : { scale: 0.85, opacity: 0, y: 12 }}
                          whileInView={{ scale: 1, opacity: 1, y: 0 }}
                          viewport={VIEWPORT_ONCE}
                          transition={{
                            type: 'spring',
                            stiffness: 300,
                            damping: 15,
                            delay: reducedMotion ? 0 : 0.25 + statIdx * 0.06,
                          }}
                        >
                          <dt className="fp-panel__stat-label">{stat.label}</dt>
                          <dd className="fp-panel__stat-val">{stat.value}</dd>
                        </motion.div>
                      ))}
                    </dl>

                    {/* Stack Pills */}
                    <ul className="fp-panel__stack" aria-label={`${project.title} tech stack`}>
                      {project.stack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>

                    {/* Action Links */}
                    <div className="fp-panel__actions">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fp-panel__btn-live"
                      >
                        <span>{project.liveLabel}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fp-panel__btn-repo"
                      >
                        <Code2 className="h-4 w-4" aria-hidden="true" />
                        <span>Source</span>
                      </a>

                      <Link href={project.href} className="fp-panel__case">
                        <span>Case study</span>
                        <span className="fp-panel__case-arrow" aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Tailored Device Mockup */}
                  <div className="fp-panel__media">
                    <DeviceMockup project={project} priority={index === 0} isFirst={index === 0} />
                  </div>
                </div>
              </motion.article>
            );
          })}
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
