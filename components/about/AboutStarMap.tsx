'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import MagneticButton from '@/components/ui/MagneticButton';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { ABOUT_DATA } from './about.data';

interface ArcChapter {
  id: string;
  indexLabel: string;
  shortLabel: string;
  year: string;
  status: 'COMPLETED' | 'ACTIVE' | 'OPEN_SLOT';
  role: string;
  org: string;
  impact: string;
  accent: string;
  secondaryAccent: string;
  altitude: string;
  velocity: string;
  telemetry: [string, string, string];
  t: number;
}

const ARC_CHAPTERS: ArcChapter[] = [
  {
    id: 'lachoo',
    indexLabel: '01',
    shortLabel: '2023',
    year: '2023 — 2026',
    status: 'COMPLETED',
    role: 'BCA Graduate',
    org: 'Lachoo Memorial College',
    impact:
      'Built core foundations in algorithms, relational SQL, and system design while shipping 6 early full-stack web apps.',
    accent: '#91C9FF',
    secondaryAccent: '#7279F7',
    altitude: '120 KM',
    velocity: 'MACH 2.4',
    telemetry: ['Algorithms & SQL', '6 Early Web Apps', 'Core Systems'],
    t: 0.08,
  },
  {
    id: 'optikit',
    indexLabel: '02',
    shortLabel: '2025',
    year: '2025',
    status: 'COMPLETED',
    role: 'Open Source Author',
    org: 'OptiKit on NPM',
    impact:
      'Published 770+ zero-dependency TypeScript utilities backed by 592 passing tests and 29 production MCP tools.',
    accent: '#7279F7',
    secondaryAccent: '#91C9FF',
    altitude: '280 KM',
    velocity: 'MACH 4.8',
    telemetry: ['770+ Utilities', '592 Tests Passing', '29 MCP Tools'],
    t: 0.29,
  },
  {
    id: 'fudode',
    indexLabel: '03',
    shortLabel: '2026',
    year: '2026',
    status: 'COMPLETED',
    role: 'Full Stack Developer',
    org: 'Fudode · 4-Month Sprint',
    impact:
      'Architected end-to-end Next.js and PostgreSQL features, tightening CI pipelines and cutting deploy friction by 40%.',
    accent: '#C9B9FF',
    secondaryAccent: '#91C9FF',
    altitude: '410 KM',
    velocity: 'MACH 7.2',
    telemetry: ['Next.js & Postgres', '-40% Deploy Friction', '4-Month Sprint'],
    t: 0.5,
  },
  {
    id: 'freelance',
    indexLabel: '04',
    shortLabel: 'NOW',
    year: '2026 — NOW',
    status: 'ACTIVE',
    role: 'Freelance Dev & MCA Candidate',
    org: 'JECRC University & Clients · Jaipur',
    impact:
      'Shipping production SaaS and AI platforms with sub-200ms API latency while pursuing an MCA in Cloud Computing.',
    accent: '#FFAA91',
    secondaryAccent: '#FF7E8A',
    altitude: '540 KM',
    velocity: 'ORBITAL',
    telemetry: ['Sub-200ms APIs', 'Production SaaS & AI', 'AWS MCA Track'],
    t: 0.72,
  },
  {
    id: 'next',
    indexLabel: '05',
    shortLabel: 'NEXT',
    year: 'NEXT',
    status: 'OPEN_SLOT',
    role: 'Your Team / Product',
    org: 'Next Sprint',
    impact:
      'From database schema and typed API contracts to deployed, fast UI — shipping reliably without hand-holding.',
    accent: '#FF7E8A',
    secondaryAccent: '#FFAA91',
    altitude: 'DEEP SPACE',
    velocity: 'ESCAPE_VEL',
    telemetry: ['Schema → Deploy', 'Strict TypeScript', 'Zero Hand-Holding'],
    t: 0.92,
  },
];

// Sweeping full-width parabolic orbital horizon in 1000x160 SVG space
const P0 = { x: 40, y: 122 };
const P1 = { x: 300, y: 18 };
const P2 = { x: 700, y: 18 };
const P3 = { x: 960, y: 122 };
const HORIZON_ARC_D = `M ${P0.x} ${P0.y} C ${P1.x} ${P1.y}, ${P2.x} ${P2.y}, ${P3.x} ${P3.y}`;

function cubicBezierPoint(t: number) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x: uuu * P0.x + 3 * uu * t * P1.x + 3 * u * tt * P2.x + ttt * P3.x,
    y: uuu * P0.y + 3 * uu * t * P1.y + 3 * u * tt * P2.y + ttt * P3.y,
  };
}

const STATUS_LABELS: Record<ArcChapter['status'], string> = {
  COMPLETED: 'LOGGED',
  ACTIVE: 'ACTIVE_ORBIT',
  OPEN_SLOT: 'NEXT_HORIZON',
};

const AUTO_ORBIT_MS = 5000;

/**
 * About Section 02 — Developer Arc
 * Full-bleed cosmic orbital ribbon + interactive 3D fanned holographic card deck.
 */
export default function AboutStarMap() {
  const reducedMotion = useReducedMotionSafe();
  const [activeIndex, setActiveIndex] = useState(3); // Default to "NOW"
  const [isAutoOrbit, setIsAutoOrbit] = useState(false);
  const [viewportTier, setViewportTier] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  useEffect(() => {
    const syncTier = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportTier('mobile');
      else if (w < 1024) setViewportTier('tablet');
      else setViewportTier('desktop');
    };
    syncTier();
    window.addEventListener('resize', syncTier, { passive: true });
    return () => window.removeEventListener('resize', syncTier);
  }, []);

  const activeCardRef = useRef<HTMLDivElement>(null);

  // Holographic 3D tilt & specular sheen on the center active card
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const tiltX = useTransform(smoothY, [0, 1], [7, -7]);
  const tiltY = useTransform(smoothX, [0, 1], [-8, 8]);
  const sheenX = useTransform(smoothX, (v) => `${(v * 100).toFixed(1)}%`);
  const sheenY = useTransform(smoothY, (v) => `${(v * 100).toFixed(1)}%`);

  const activeChapter = ARC_CHAPTERS[activeIndex];
  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.14), ${activeChapter.accent}1a 38%, transparent 72%)`;

  const horizonNodes = useMemo(
    () =>
      ARC_CHAPTERS.map((chapter) => ({
        ...chapter,
        pos: cubicBezierPoint(chapter.t),
      })),
    []
  );

  const selectChapter = useCallback((idx: number) => {
    setActiveIndex(idx);
    setIsAutoOrbit(false);
  }, []);

  const handlePrev = useCallback(() => {
    setIsAutoOrbit(false);
    setActiveIndex((prev) => (prev - 1 + ARC_CHAPTERS.length) % ARC_CHAPTERS.length);
  }, []);

  const handleNext = useCallback(() => {
    setIsAutoOrbit(false);
    setActiveIndex((prev) => (prev + 1) % ARC_CHAPTERS.length);
  }, []);

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.x < -55 || info.velocity.x < -300) {
        handleNext();
      } else if (info.offset.x > 55 || info.velocity.x > 300) {
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  const handleCardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || !activeCardRef.current) return;
      const rect = activeCardRef.current.getBoundingClientRect();
      mouseX.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
      mouseY.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
    },
    [mouseX, mouseY, reducedMotion]
  );

  const handleCardPointerLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [mouseX, mouseY]);

  useEffect(() => {
    if (!isAutoOrbit || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ARC_CHAPTERS.length);
    }, AUTO_ORBIT_MS);
    return () => window.clearInterval(id);
  }, [isAutoOrbit, reducedMotion]);

  return (
    <section
      id="star-map"
      data-ambient-section="about-starmap"
      aria-labelledby="about-starmap-heading"
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden py-24 sm:py-32"
    >
      {/* Morphing Plasma Aura Behind the Entire Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[560px] w-[min(1100px,96vw)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[130px] transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${activeChapter.accent}55, ${activeChapter.secondaryAccent}22 45%, transparent 72%)`,
        }}
      />

      <div className="mx-auto w-full max-w-6xl px-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <StaggerReveal
              variant="tag"
              className="mb-3 flex items-center gap-3 font-mono text-sm uppercase tracking-[0.18em] text-[#FFAA91]"
            >
              <span className="h-px w-6 bg-[#FFAA91]" aria-hidden="true" />
              <span>02 — JOURNEY</span>
            </StaggerReveal>

            <StaggerReveal variant="title">
              <h2
                id="about-starmap-heading"
                className="font-display text-3xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl"
              >
                Developer Arc &amp;{' '}
                <span
                  className="bg-clip-text text-transparent transition-all duration-500"
                  style={{
                    backgroundImage: `linear-gradient(115deg, ${activeChapter.accent}, ${activeChapter.secondaryAccent})`,
                  }}
                >
                  Trajectory
                </span>
              </h2>
            </StaggerReveal>

            <StaggerReveal variant="line">
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A0A8C8] sm:text-base">
                Swipe the deck, click any orbiting node, or engage auto-orbit to warp through five
                chapters.
              </p>
            </StaggerReveal>
          </div>

          <StaggerReveal variant="action" className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAutoOrbit((v) => !v)}
              aria-pressed={isAutoOrbit}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/80 px-4 py-2 font-mono text-xs tracking-wider text-[#EAE9FF] backdrop-blur-md transition-all hover:border-[#C9B9FF]/50"
              style={
                isAutoOrbit
                  ? {
                      borderColor: `${activeChapter.accent}99`,
                      color: activeChapter.accent,
                    }
                  : undefined
              }
            >
              {isAutoOrbit ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isAutoOrbit ? 'ORBITING' : 'AUTO ORBIT'}</span>
            </button>

            <MagneticButton>
              <a
                href={ABOUT_DATA.resume.href}
                download={ABOUT_DATA.resume.filename}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#FFAA91]/40 bg-[#090D22]/80 px-5 py-2 font-mono text-xs tracking-wider text-[#EAE9FF] backdrop-blur-md transition-all hover:border-[#FFAA91] hover:text-[#FFAA91]"
              >
                <Download className="h-3.5 w-3.5 text-[#FFAA91]" aria-hidden="true" />
                <span>{ABOUT_DATA.resume.label}</span>
              </a>
            </MagneticButton>

            <MagneticButton>
              <a
                href={ABOUT_DATA.cv.href}
                download={ABOUT_DATA.cv.filename}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#FFAA91]/30 bg-[#090D22]/80 px-5 py-2 font-mono text-xs tracking-wider text-[#EAE9FF] backdrop-blur-md transition-all hover:border-[#FFAA91] hover:text-[#FFAA91]"
              >
                <Download className="h-3.5 w-3.5 text-[#FFAA91]" aria-hidden="true" />
                <span>{ABOUT_DATA.cv.label}</span>
              </a>
            </MagneticButton>
          </StaggerReveal>
        </div>

        {/* FULL-WIDTH SWEEPING COSMIC ORBITAL RIBBON */}
        <div className="relative mt-10 select-none">
          <div className="relative h-36 w-full sm:h-40">
            <svg
              viewBox="0 0 1000 160"
              className="h-full w-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="horizon-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#91C9FF" />
                  <stop offset="28%" stopColor="#7279F7" />
                  <stop offset="52%" stopColor="#C9B9FF" />
                  <stop offset="76%" stopColor="#FFAA91" />
                  <stop offset="100%" stopColor="#FF7E8A" />
                </linearGradient>
                <filter id="horizon-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Base Ghost Ribbon */}
              <path
                d={HORIZON_ARC_D}
                stroke="rgba(201,185,255,0.16)"
                strokeWidth="2"
                strokeDasharray="4 8"
              />

              {/* Illuminated Progress Ribbon */}
              <motion.path
                d={HORIZON_ARC_D}
                stroke="url(#horizon-arc-grad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: activeChapter.t }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 120, damping: 22 }
                }
              />

              {/* Flowing Comet Particle */}
              {!reducedMotion && (
                <circle r="3.5" fill="#FFFFFF">
                  <animateMotion dur="5s" repeatCount="indefinite" path={HORIZON_ARC_D} />
                </circle>
              )}

              {/* Orbital Star Nodes */}
              {horizonNodes.map((node, idx) => {
                const isActive = idx === activeIndex;
                const isPast = idx <= activeIndex;
                return (
                  <g key={node.id}>
                    {isActive && !reducedMotion && (
                      <motion.circle
                        cx={node.pos.x}
                        cy={node.pos.y}
                        r={14}
                        stroke={node.accent}
                        strokeWidth="1.5"
                        initial={{ scale: 0.75, opacity: 0.9 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                        style={{ transformOrigin: `${node.pos.x}px ${node.pos.y}px` }}
                      />
                    )}
                    <circle
                      cx={node.pos.x}
                      cy={node.pos.y}
                      r={isActive ? 10 : 6}
                      fill={isPast ? node.accent : '#090D22'}
                      stroke={isActive ? '#FFFFFF' : node.accent}
                      strokeWidth={isActive ? 2.5 : 1.5}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Clickable Waypoint Satellites */}
            {horizonNodes.map((node, idx) => {
              const isActive = idx === activeIndex;
              const leftPct = (node.pos.x / 1000) * 100;
              const topPct = (node.pos.y / 160) * 100;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => selectChapter(idx)}
                  aria-pressed={isActive}
                  aria-label={`Chapter ${node.indexLabel}: ${node.role}`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className="group absolute min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-4 focus:outline-none"
                >
                  <span
                    className={`pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-xs tracking-wider backdrop-blur-md transition-all duration-200 sm:top-9 sm:px-2.5 sm:text-xs ${
                      isActive
                        ? 'scale-105 bg-[#090D22]/95 font-semibold shadow-lg'
                        : 'border-[#C9B9FF]/15 bg-[#090D22]/80 text-[#A0A8C8] group-hover:border-[#C9B9FF]/50 group-hover:text-[#EAE9FF]'
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: `${node.accent}aa`,
                            color: node.accent,
                          }
                        : undefined
                    }
                  >
                    {node.indexLabel}
                    <span className="hidden sm:inline"> · {node.shortLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D INTERACTIVE FANNED CARD STAGE */}
        <div
          className="relative mt-8 flex min-h-[440px] items-center justify-center sm:mt-4 sm:min-h-[410px]"
          style={{ perspective: '1400px' }}
        >
          {/* Oversized Kinetic Ghost Chapter Number in Deep Background */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`ghost-${activeChapter.id}`}
              aria-hidden="true"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 0.06, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 1.08, y: -20 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute select-none font-display text-[150px] font-semibold leading-none tracking-tighter sm:text-[240px]"
              style={{ color: activeChapter.accent }}
            >
              {activeChapter.indexLabel}
            </motion.div>
          </AnimatePresence>

          {/* Fanned 3D Card Stack */}
          {ARC_CHAPTERS.map((chapter, idx) => {
            const offset = idx - activeIndex;
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;

            // Hide cards more than 2 steps away (or > 1 on mobile for clean framing)
            if (absOffset > (viewportTier === 'mobile' ? 1 : 2)) return null;

            const xStep = viewportTier === 'mobile' ? 12 : viewportTier === 'tablet' ? 120 : 210;
            const xShift = offset * xStep;
            const scale = isActive
              ? 1
              : absOffset === 1
                ? viewportTier === 'mobile'
                  ? 0.93
                  : 0.85
                : 0.72;
            const rotateYVal = viewportTier === 'mobile' ? offset * -4 : offset * -14;
            const rotateZVal = viewportTier === 'mobile' ? offset * 1.5 : offset * 2.5;
            const zIndex = 30 - absOffset * 10;
            const opacity = isActive ? 1 : absOffset === 1 ? (viewportTier === 'mobile' ? 0.35 : 0.58) : 0.25;

            return (
              <motion.div
                key={chapter.id}
                style={{
                  zIndex,
                  transformStyle: 'preserve-3d',
                }}
                initial={false}
                animate={{
                  x: xShift,
                  scale,
                  rotateY: reducedMotion ? 0 : rotateYVal,
                  rotateZ: reducedMotion ? 0 : rotateZVal,
                  opacity,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 210, damping: 24 }
                }
                drag={isActive && !reducedMotion ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={isActive ? handleDragEnd : undefined}
                onClick={() => {
                  if (!isActive) selectChapter(idx);
                }}
                className={`absolute w-full max-w-[540px] ${
                  isActive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                }`}
              >
                {/* 3D Pointer-Tilted Inner Holo Card (tilt active only on center card) */}
                <motion.div
                  ref={isActive ? activeCardRef : undefined}
                  onPointerMove={isActive ? handleCardPointerMove : undefined}
                  onPointerLeave={isActive ? handleCardPointerLeave : undefined}
                  style={
                    isActive && !reducedMotion
                      ? {
                          rotateX: tiltX,
                          rotateY: tiltY,
                          transformStyle: 'preserve-3d',
                        }
                      : undefined
                  }
                  className="group/card relative overflow-hidden rounded-3xl p-[1.5px]"
                >
                  {/* Neon Gradient Border Rim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl transition-all duration-500"
                    style={{
                      background: isActive
                        ? `linear-gradient(135deg, ${chapter.accent}, rgba(255,255,255,0.18) 45%, ${chapter.secondaryAccent})`
                        : `linear-gradient(135deg, ${chapter.accent}44, transparent 70%)`,
                      boxShadow: isActive
                        ? '0 28px 80px rgba(3,5,18,0.85)'
                        : '0 16px 40px rgba(3,5,18,0.6)',
                    }}
                  />

                  {/* Card Body */}
                  <div className="relative overflow-hidden rounded-[22.5px] bg-[#070B1E]/95 p-6 backdrop-blur-2xl sm:p-8">
                    {/* Specular Holographic Foil Sheen */}
                    {isActive && !reducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                        style={{ background: sheenBg }}
                      />
                    )}

                    {/* Top Meta Strip */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.14em]"
                        style={{
                          borderColor: `${chapter.accent}55`,
                          backgroundColor: `${chapter.accent}18`,
                          color: chapter.accent,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: chapter.accent,
                          }}
                        />
                        {chapter.indexLabel} {'//'} {STATUS_LABELS[chapter.status]}
                      </span>

                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#A0A8C8]">
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: chapter.secondaryAccent }}
                        >
                          <Zap className="h-3 w-3" />
                          {chapter.velocity}
                        </span>
                        <span className="opacity-30">|</span>
                        <span>{chapter.year}</span>
                      </div>
                    </div>

                    {/* Title & Org */}
                    <div className="relative z-10 mt-6">
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl">
                        {chapter.role}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs tracking-wide text-[#A0A8C8]">
                        <span>{chapter.org}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 opacity-60"
                          style={{ color: chapter.accent }}
                        />
                      </p>
                    </div>

                    {/* Narrative */}
                    <p className="relative z-10 mt-5 text-sm leading-relaxed text-[#EAE9FF]/85 sm:text-base">
                      {chapter.impact}
                    </p>

                    {/* Signal Chips */}
                    <div className="relative z-10 mt-6 flex flex-wrap gap-2">
                      {chapter.telemetry.map((signal) => (
                        <span
                          key={signal}
                          className="rounded-xl border border-[#C9B9FF]/15 bg-[#0F172A]/85 px-3 py-1.5 font-mono text-xs text-[#EAE9FF]/90"
                        >
                          {signal}
                        </span>
                      ))}
                    </div>

                    {/* Auto-orbit live timer bar */}
                    {isActive && isAutoOrbit && !reducedMotion && (
                      <div className="relative z-10 mt-6 h-0.5 w-full overflow-hidden rounded-full bg-[#C9B9FF]/15">
                        <motion.div
                          key={`card-timer-${activeIndex}`}
                          className="h-full"
                          style={{ backgroundColor: chapter.accent }}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: AUTO_ORBIT_MS / 1000, ease: 'linear' }}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Floating Control Pill */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#A0A8C8]">
            <Sparkles className="h-3.5 w-3.5" style={{ color: activeChapter.accent }} />
            Drag center card, click side cards, or use ← / →
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous chapter"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/85 text-[#EAE9FF] backdrop-blur-md transition-all hover:scale-105 hover:border-[#FFAA91]/60 hover:text-[#FFAA91]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 rounded-full border border-[#C9B9FF]/15 bg-[#090D22]/85 px-3 py-2 backdrop-blur-md">
              {ARC_CHAPTERS.map((ch, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => selectChapter(idx)}
                    aria-label={`Jump to chapter ${ch.indexLabel}`}
                    className="h-2 cursor-pointer rounded-full transition-all duration-300"
                    style={{
                      width: active ? '24px' : '8px',
                      backgroundColor: active ? ch.accent : 'rgba(201,185,255,0.25)',
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next chapter"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/85 text-[#EAE9FF] backdrop-blur-md transition-all hover:scale-105 hover:border-[#FFAA91]/60 hover:text-[#FFAA91]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
