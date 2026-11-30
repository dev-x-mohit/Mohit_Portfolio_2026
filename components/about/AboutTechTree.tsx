'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SiAmazonwebservices,
  SiC,
  SiCplusplus,
  SiDocker,
  SiExpo,
  SiFramer,
  SiGithub,
  SiLinux,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenai,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVitest,
} from 'react-icons/si';
import { Cpu, KeyRound, Workflow } from 'lucide-react';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface TechLeaf {
  id: string;
  name: string;
  level: number;
  note: string;
  iconColor: string;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  /** Angle in degrees from the category hub (0 = right, 90 = down, -90 = up, 180 = left) */
  angleDeg: number;
  /** Radial distance in SVG 1000x640 units */
  radius: number;
}

interface TechQuadrant {
  id: string;
  label: string;
  accent: string;
  hubPos: { x: number; y: number };
  /** Control point for the curve from Core Stack (500,320) to this hub */
  trunkCtrl: { x: number; y: number };
  leaves: TechLeaf[];
}

const CORE_CENTER = { x: 500, y: 330 };

const QUADRANTS: TechQuadrant[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    accent: '#FFAA91',
    hubPos: { x: 365, y: 235 },
    trunkCtrl: { x: 420, y: 310 },
    leaves: [
      {
        id: 'nextjs',
        name: 'Next.js 16',
        level: 96,
        note: 'App Router, RSC streaming & edge middleware',
        iconColor: '#EAE9FF',
        Icon: SiNextdotjs,
        angleDeg: -176,
        radius: 170,
      },
      {
        id: 'react',
        name: 'React 19',
        level: 95,
        note: 'Concurrent UI, optimistic mutations & hooks',
        iconColor: '#61DAFB',
        Icon: SiReact,
        angleDeg: -154,
        radius: 118,
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        level: 95,
        note: 'Design tokens, responsive systems & Tailwind v4',
        iconColor: '#38BDF8',
        Icon: SiTailwindcss,
        angleDeg: -135,
        radius: 176,
      },
      {
        id: 'framer',
        name: 'Framer Motion',
        level: 92,
        note: 'Spring physics, layoutId transitions & gestures',
        iconColor: '#0055FF',
        Icon: SiFramer,
        angleDeg: -115,
        radius: 118,
      },
      {
        id: 'threejs',
        name: 'Three.js / R3F',
        level: 85,
        note: 'WebGL shaders & instanced 60fps particle fields',
        iconColor: '#EAE9FF',
        Icon: SiThreedotjs,
        angleDeg: -95,
        radius: 168,
      },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    accent: '#91C9FF',
    hubPos: { x: 635, y: 235 },
    trunkCtrl: { x: 580, y: 310 },
    leaves: [
      {
        id: 'nodejs',
        name: 'Node.js',
        level: 92,
        note: 'Sub-200ms APIs, webhook pipelines & workers',
        iconColor: '#68A063',
        Icon: SiNodedotjs,
        angleDeg: -88,
        radius: 164,
      },
      {
        id: 'postgres',
        name: 'PostgreSQL',
        level: 91,
        note: 'Normalized schemas, indexing & ACID queries',
        iconColor: '#4169E1',
        Icon: SiPostgresql,
        angleDeg: -62,
        radius: 122,
      },
      {
        id: 'prisma',
        name: 'Prisma 7',
        level: 90,
        note: 'Typed migrations & connection-pooled queries',
        iconColor: '#2DD4BF',
        Icon: SiPrisma,
        angleDeg: -42,
        radius: 176,
      },
      {
        id: 'redis',
        name: 'Redis',
        level: 82,
        note: 'Rate limiting, session stores & caching',
        iconColor: '#DC382D',
        Icon: SiRedis,
        angleDeg: -18,
        radius: 120,
      },
      {
        id: 'auth',
        name: 'Auth & REST/tRPC',
        level: 91,
        note: 'NextAuth v5, Zod contracts & strict validation',
        iconColor: '#FFAA91',
        Icon: KeyRound,
        angleDeg: 4,
        radius: 168,
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tools & Cloud',
    accent: '#C9B9FF',
    hubPos: { x: 365, y: 425 },
    trunkCtrl: { x: 420, y: 350 },
    leaves: [
      {
        id: 'aws',
        name: 'AWS (MCA)',
        level: 84,
        note: 'S3, Lambda, RDS, CloudFront & cloud architecture',
        iconColor: '#FF9900',
        Icon: SiAmazonwebservices,
        angleDeg: 186,
        radius: 172,
      },
      {
        id: 'linux',
        name: 'Linux',
        level: 88,
        note: 'Shell scripting, systemd, SSH & server hardening',
        iconColor: '#FCC624',
        Icon: SiLinux,
        angleDeg: 166,
        radius: 120,
      },
      {
        id: 'docker',
        name: 'Docker',
        level: 86,
        note: 'Reproducible multi-stage builds & containers',
        iconColor: '#2496ED',
        Icon: SiDocker,
        angleDeg: 146,
        radius: 178,
      },
      {
        id: 'github',
        name: 'GitHub & CI/CD',
        level: 90,
        note: 'Automated checks, preview deploys & PR workflows',
        iconColor: '#EAE9FF',
        Icon: SiGithub,
        angleDeg: 126,
        radius: 120,
      },
      {
        id: 'vitest',
        name: 'Vitest & E2E',
        level: 89,
        note: '641+ unit tests & Playwright browser suites',
        iconColor: '#A3E635',
        Icon: SiVitest,
        angleDeg: 106,
        radius: 174,
      },
      {
        id: 'expo',
        name: 'React Native / Expo',
        level: 85,
        note: 'Cross-platform iOS & Android mobile apps',
        iconColor: '#4630EB',
        Icon: SiExpo,
        angleDeg: 86,
        radius: 124,
      },
    ],
  },
  {
    id: 'ai-code',
    label: 'AI & Code',
    accent: '#7279F7',
    hubPos: { x: 635, y: 425 },
    trunkCtrl: { x: 580, y: 350 },
    leaves: [
      {
        id: 'typescript',
        name: 'TypeScript',
        level: 95,
        note: 'Strict mode, zero any & shared Zod schemas',
        iconColor: '#3178C6',
        Icon: SiTypescript,
        angleDeg: -8,
        radius: 174,
      },
      {
        id: 'python',
        name: 'Python',
        level: 88,
        note: 'AI pipelines, scripting & backend automation',
        iconColor: '#3776AB',
        Icon: SiPython,
        angleDeg: 10,
        radius: 120,
      },
      {
        id: 'cpp',
        name: 'C++',
        level: 86,
        note: 'Data structures, algorithms & competitive problem solving',
        iconColor: '#00599C',
        Icon: SiCplusplus,
        angleDeg: 28,
        radius: 180,
      },
      {
        id: 'c',
        name: 'C',
        level: 84,
        note: 'Memory model, pointers & systems fundamentals',
        iconColor: '#A8B9CC',
        Icon: SiC,
        angleDeg: 46,
        radius: 122,
      },
      {
        id: 'openai',
        name: 'Streaming AI',
        level: 90,
        note: 'Structured outputs, tool-calling & agent UIs',
        iconColor: '#10A37F',
        Icon: SiOpenai,
        angleDeg: 64,
        radius: 180,
      },
      {
        id: 'mcp',
        name: 'MCP Tools',
        level: 88,
        note: '29 production MCP tools shipped in OptiKit',
        iconColor: '#C9B9FF',
        Icon: Workflow,
        angleDeg: 80,
        radius: 122,
      },
      {
        id: 'systems',
        name: 'System Design',
        level: 89,
        note: 'Schema-to-deploy architecture & sub-200ms perf',
        iconColor: '#FFAA91',
        Icon: Cpu,
        angleDeg: 96,
        radius: 170,
      },
    ],
  },
];

const TOTAL_NODES = QUADRANTS.reduce((sum, q) => sum + q.leaves.length, 0);

function polarPoint(origin: { x: number; y: number }, angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: origin.x + Math.cos(rad) * radius,
    y: origin.y + Math.sin(rad) * radius,
  };
}

/**
 * About Section 03 — The Tech Tree
 * Radial "Core Stack" constellation mind-map with 4 diagonal domain hubs,
 * curved filament branches, interactive tech-icon orbs, and a live node inspector.
 */
export default function AboutTechTree() {
  const reducedMotion = useReducedMotionSafe();
  const [activeQuadrantId, setActiveQuadrantId] = useState<string | null>(null);
  const [mobileTabId, setMobileTabId] = useState<string>('frontend');
  const [hoveredLeaf, setHoveredLeaf] = useState<{
    quadrant: TechQuadrant;
    leaf: TechLeaf;
  } | null>(null);
  const [mobileSelectedLeaf, setMobileSelectedLeaf] = useState<{
    quadrant: TechQuadrant;
    leaf: TechLeaf;
  }>({
    quadrant: QUADRANTS[0],
    leaf: QUADRANTS[0].leaves[0],
  });

  // Precompute all leaf positions & curved filament SVG paths once
  const computedQuadrants = useMemo(
    () =>
      QUADRANTS.map((q) => ({
        ...q,
        trunkPath: `M ${CORE_CENTER.x} ${CORE_CENTER.y} Q ${q.trunkCtrl.x} ${q.trunkCtrl.y}, ${q.hubPos.x} ${q.hubPos.y}`,
        computedLeaves: q.leaves.map((leaf) => {
          const pos = polarPoint(q.hubPos, leaf.angleDeg, leaf.radius);
          // Gentle curved filament from hub to leaf
          const midX = (q.hubPos.x + pos.x) / 2;
          const midY = (q.hubPos.y + pos.y) / 2;
          const ctrlX = midX + (pos.y - q.hubPos.y) * 0.12;
          const ctrlY = midY - (pos.x - q.hubPos.x) * 0.12;
          return {
            ...leaf,
            pos,
            filamentPath: `M ${q.hubPos.x} ${q.hubPos.y} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)}, ${pos.x.toFixed(1)} ${pos.y.toFixed(1)}`,
          };
        }),
      })),
    []
  );

  const activeMobileQuadrant =
    computedQuadrants.find((q) => q.id === mobileTabId) ?? computedQuadrants[0];

  return (
    <section
      id="tech-tree"
      data-ambient-section="about-techtree"
      aria-labelledby="about-techtree-heading"
      className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <StaggerReveal
              variant="tag"
              className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#91C9FF]"
            >
              <span className="h-px w-6 bg-[#91C9FF]" aria-hidden="true" />
              <span>03 — TECH STACK</span>
            </StaggerReveal>

            <StaggerReveal variant="title">
              <h2
                id="about-techtree-heading"
                className="font-display text-3xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl"
              >
                Core Stack &amp;{' '}
                <span className="text-[#91C9FF]">Constellation</span>
              </h2>
            </StaggerReveal>
          </div>

          <StaggerReveal variant="line" className="max-w-sm">
            <p className="text-sm leading-relaxed text-[#A0A8C8]">
              Hover or tap any orbiting tech node to inspect proficiency and production context.
            </p>
          </StaggerReveal>
        </div>

        {/* DESKTOP / TABLET RADIAL CONSTELLATION MAP (md+) */}
        <div className="relative mt-10 hidden md:block">
          <div className="relative mx-auto aspect-[1000/660] w-full max-w-[980px] select-none">
            {/* SVG Filaments & Diagonal Trunks */}
            <svg
              viewBox="0 0 1000 660"
              className="h-full w-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {/* Subtle Orbital Reference Rings */}
              <circle
                cx={CORE_CENTER.x}
                cy={CORE_CENTER.y}
                r="185"
                stroke="rgba(201,185,255,0.06)"
                strokeDasharray="3 8"
              />
              <circle
                cx={CORE_CENTER.x}
                cy={CORE_CENTER.y}
                r="310"
                stroke="rgba(201,185,255,0.04)"
                strokeDasharray="2 10"
              />

              {computedQuadrants.map((q) => {
                const isQuadDimmed = activeQuadrantId !== null && activeQuadrantId !== q.id;
                const isQuadSelected =
                  activeQuadrantId === q.id || hoveredLeaf?.quadrant.id === q.id;

                return (
                  <g key={q.id}>
                    {/* Primary Diagonal Trunk from Core Stack to Category Hub */}
                    <path
                      d={q.trunkPath}
                      stroke={q.accent}
                      strokeWidth={isQuadSelected ? 3 : 2}
                      strokeOpacity={isQuadDimmed ? 0.16 : isQuadSelected ? 0.85 : 0.45}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />

                    {/* Outer Curved Filaments to Each Tech Leaf */}
                    {q.computedLeaves.map((leaf) => {
                      const isLeafActive = hoveredLeaf?.leaf.id === leaf.id;
                      return (
                        <path
                          key={leaf.id}
                          d={leaf.filamentPath}
                          stroke={isLeafActive ? leaf.iconColor : q.accent}
                          strokeWidth={isLeafActive ? 2.2 : 1.15}
                          strokeOpacity={
                            isQuadDimmed ? 0.12 : isLeafActive ? 0.95 : 0.35
                          }
                          strokeLinecap="round"
                          className="transition-all duration-200"
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {/* CENTER HUB: Core Stack */}
            <div
              style={{
                left: `${(CORE_CENTER.x / 1000) * 100}%`,
                top: `${(CORE_CENTER.y / 660) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <button
                type="button"
                onClick={() => setActiveQuadrantId(null)}
                title="Reset focus to all branches"
                className="group relative flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#FFAA91]/60 bg-[#090D22]/95 text-center transition-transform duration-300 hover:scale-105 lg:h-28 lg:w-28"
              >
                <span className="font-display text-xs font-semibold tracking-tight text-[#EAE9FF] lg:text-sm">
                  Core Stack
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-[#FFAA91]/85">
                  {activeQuadrantId ? 'SHOW ALL' : `${TOTAL_NODES} NODES`}
                </span>
              </button>
            </div>

            {/* 4 CATEGORY HUB ORBS */}
            {computedQuadrants.map((q) => {
              const isSelected = activeQuadrantId === q.id || hoveredLeaf?.quadrant.id === q.id;
              const isDimmed = activeQuadrantId !== null && activeQuadrantId !== q.id;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() =>
                    setActiveQuadrantId((prev) => (prev === q.id ? null : q.id))
                  }
                  style={{
                    left: `${(q.hubPos.x / 1000) * 100}%`,
                    top: `${(q.hubPos.y / 660) * 100}%`,
                    borderColor: isSelected ? q.accent : `${q.accent}77`,
                    opacity: isDimmed ? 0.45 : 1,
                  }}
                  className="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 bg-[#070B1E]/95 px-2 text-center transition-all duration-300 hover:scale-110 lg:h-[74px] lg:w-[74px]"
                >
                  <span className="font-display text-[11px] font-semibold leading-tight text-[#EAE9FF] lg:text-xs">
                    {q.label}
                  </span>
                </button>
              );
            })}

            {/* OUTER TECH ICON LEAF ORBS WITH CIRCULAR EFFICIENCY BORDER + HOVER TOOLTIP */}
            {computedQuadrants.map((q) => {
              const isDimmed = activeQuadrantId !== null && activeQuadrantId !== q.id;
              const isRightSide = q.hubPos.x > CORE_CENTER.x;
              const isTopSide = q.hubPos.y < CORE_CENTER.y;

              return q.computedLeaves.map((leaf) => {
                const isLeafActive = hoveredLeaf?.leaf.id === leaf.id;
                const LeafIcon = leaf.Icon;
                const ringRadius = 21;
                const circumference = 2 * Math.PI * ringRadius;
                const dashOffset = circumference * (1 - leaf.level / 100);

                return (
                  <div
                    key={leaf.id}
                    style={{
                      left: `${(leaf.pos.x / 1000) * 100}%`,
                      top: `${(leaf.pos.y / 660) * 100}%`,
                      opacity: isDimmed ? 0.3 : 1,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${
                      isLeafActive ? 'z-30' : 'z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredLeaf({ quadrant: q, leaf })}
                      onMouseLeave={() => setHoveredLeaf(null)}
                      onFocus={() => setHoveredLeaf({ quadrant: q, leaf })}
                      onBlur={() => setHoveredLeaf(null)}
                      aria-label={`${leaf.name} (${leaf.level}%): ${leaf.note}`}
                      style={{
                        boxShadow: '0 6px 18px rgba(3,5,18,0.65)',
                      }}
                      className={`group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#0B1126]/95 transition-transform duration-200 focus:outline-none lg:h-[52px] lg:w-[52px] ${
                        isLeafActive ? 'scale-115' : 'hover:scale-110'
                      }`}
                    >
                      {/* Circular Efficiency Border Progress Ring */}
                      <svg
                        viewBox="0 0 48 48"
                        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(201,185,255,0.14)"
                          strokeWidth="2.2"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r={ringRadius}
                          fill="none"
                          stroke={isLeafActive ? leaf.iconColor : q.accent}
                          strokeOpacity={isLeafActive ? 1 : 0.65}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="transition-all duration-300"
                        />
                      </svg>

                      <LeafIcon
                        className="relative z-10 h-5 w-5 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: leaf.iconColor }}
                      />
                    </button>

                    {/* Floating Hover / Focus Detail Card */}
                    <AnimatePresence>
                      {isLeafActive && (
                        <motion.div
                          initial={reducedMotion ? false : { opacity: 0, y: isTopSide ? -6 : 6, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0, y: isTopSide ? -4 : 4, scale: 0.96 }}
                          transition={{ duration: 0.16 }}
                          style={{
                            borderColor: `${leaf.iconColor}66`,
                            boxShadow: '0 16px 36px rgba(3,5,18,0.85)',
                          }}
                          className={`pointer-events-none absolute z-40 w-60 rounded-2xl border bg-[#070B1E]/95 p-3.5 backdrop-blur-xl ${
                            isTopSide ? 'top-14' : 'bottom-14'
                          } ${isRightSide ? 'right-0' : 'left-0'}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-[#EAE9FF]">
                              {leaf.name}
                            </span>
                            <span
                              className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                              style={{
                                backgroundColor: `${leaf.iconColor}20`,
                                color: leaf.iconColor,
                              }}
                            >
                              {leaf.level}%
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#A0A8C8]">
                            {leaf.note}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              });
            })}
          </div>
        </div>

        {/* MOBILE COMPACT RADIAL CLUSTER (< 768px) */}
        <div className="mt-8 md:hidden">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#FFAA91]/30 bg-[#090D22]/90 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FFAA91]/60 bg-[#FFAA91]/15 font-mono text-[10px] font-bold text-[#FFAA91]">
                CS
              </span>
              <span className="font-display text-sm font-semibold text-[#EAE9FF]">Core Stack</span>
            </div>
            <span className="font-mono text-[10px] tracking-wider text-[#A0A8C8]">
              4 BRANCHES · {TOTAL_NODES} NODES
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {computedQuadrants.map((q) => {
              const isTabActive = q.id === activeMobileQuadrant.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setMobileTabId(q.id);
                    setMobileSelectedLeaf({ quadrant: q, leaf: q.leaves[0] });
                  }}
                  style={
                    isTabActive
                      ? {
                          borderColor: q.accent,
                          backgroundColor: `${q.accent}18`,
                          color: q.accent,
                        }
                      : undefined
                  }
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 font-display text-xs font-semibold transition-all ${
                    isTabActive
                      ? ''
                      : 'border-[#C9B9FF]/15 bg-[#070B1E]/75 text-[#A0A8C8]'
                  }`}
                >
                  {q.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Leaf Orbs Grid with Circular Efficiency Rings */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {activeMobileQuadrant.leaves.map((leaf) => {
              const isLeafActive = mobileSelectedLeaf.leaf.id === leaf.id;
              const LeafIcon = leaf.Icon;
              const r = 18;
              const circ = 2 * Math.PI * r;
              const offset = circ * (1 - leaf.level / 100);

              return (
                <button
                  key={leaf.id}
                  type="button"
                  onClick={() =>
                    setMobileSelectedLeaf({ quadrant: activeMobileQuadrant, leaf })
                  }
                  style={
                    isLeafActive
                      ? {
                          borderColor: leaf.iconColor,
                        }
                      : undefined
                  }
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-[#C9B9FF]/15 bg-[#090D22]/85 p-3 text-center transition-all"
                >
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#0F172A]">
                    <svg
                      viewBox="0 0 42 42"
                      className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="21"
                        cy="21"
                        r={r}
                        fill="none"
                        stroke="rgba(201,185,255,0.14)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="21"
                        cy="21"
                        r={r}
                        fill="none"
                        stroke={leaf.iconColor}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <LeafIcon className="relative z-10 h-5 w-5" style={{ color: leaf.iconColor }} />
                  </span>
                  <span className="line-clamp-1 font-mono text-[10px] text-[#EAE9FF]">
                    {leaf.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Tap Detail Pill */}
          <div
            className="mt-3 rounded-2xl border bg-[#070B1E]/90 p-3.5"
            style={{ borderColor: `${mobileSelectedLeaf.quadrant.accent}44` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-[#EAE9FF]">
                {mobileSelectedLeaf.leaf.name}
              </span>
              <span
                className="font-mono text-xs font-semibold"
                style={{ color: mobileSelectedLeaf.leaf.iconColor }}
              >
                {mobileSelectedLeaf.leaf.level}%
              </span>
            </div>
            <p className="mt-1 text-xs text-[#A0A8C8]">{mobileSelectedLeaf.leaf.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
