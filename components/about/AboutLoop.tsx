'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SiDocker,
  SiFigma,
  SiFramer,
  SiGithubactions,
  SiNextdotjs,
  SiNotion,
  SiOpenai,
  SiPostgresql,
  SiPrisma,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVitest,
  SiZod,
} from 'react-icons/si';
import {
  CheckCircle2,
  Code2,
  Compass,
  Lightbulb,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface StageTool {
  name: string;
  color: string;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

interface LoopStep {
  id: string;
  num: string;
  label: string;
  headline: string;
  desc: string;
  accent: string;
  deliverables: [string, string, string];
  tools: StageTool[];
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  /** Angle in degrees around the orbital ring (-90 = top) */
  angleDeg: number;
}

const LOOP_STEPS: LoopStep[] = [
  {
    id: 'idea',
    num: '01',
    label: 'IDEA',
    headline: 'Frame the real problem first.',
    desc: 'Map user pain, system constraints, edge cases, and core domain entities before writing a single line of code.',
    accent: '#FFAA91',
    deliverables: ['Problem Spec', 'Domain Entities', 'Success Metrics'],
    tools: [
      { name: 'Notion', color: '#EAE9FF', Icon: SiNotion },
      { name: 'OpenAI', color: '#10A37F', Icon: SiOpenai },
      { name: 'PostgreSQL', color: '#4169E1', Icon: SiPostgresql },
    ],
    Icon: Lightbulb,
    angleDeg: -90,
  },
  {
    id: 'design',
    num: '02',
    label: 'DESIGN',
    headline: 'Architect contracts & motion.',
    desc: 'Prototype crisp cosmic interfaces, spring physics, and strict Zod/TypeScript contracts so UI and API never drift.',
    accent: '#C9B9FF',
    deliverables: ['UI Architecture', 'Motion Curves', 'Typed Contracts'],
    tools: [
      { name: 'Figma', color: '#F24E1E', Icon: SiFigma },
      { name: 'Tailwind CSS', color: '#38BDF8', Icon: SiTailwindcss },
      { name: 'Framer Motion', color: '#0055FF', Icon: SiFramer },
      { name: 'Zod', color: '#3E67B1', Icon: SiZod },
    ],
    Icon: Compass,
    angleDeg: -18,
  },
  {
    id: 'build',
    num: '03',
    label: 'BUILD',
    headline: 'Strict types, schema to UI.',
    desc: 'Write clean, modular TypeScript from normalized Postgres schemas and edge APIs up to 60fps React components.',
    accent: '#91C9FF',
    deliverables: ['Postgres Schema', 'Sub-200ms APIs', 'Strict TypeScript'],
    tools: [
      { name: 'Next.js 16', color: '#EAE9FF', Icon: SiNextdotjs },
      { name: 'TypeScript', color: '#3178C6', Icon: SiTypescript },
      { name: 'Prisma 7', color: '#2DD4BF', Icon: SiPrisma },
      { name: 'PostgreSQL', color: '#4169E1', Icon: SiPostgresql },
    ],
    Icon: Code2,
    angleDeg: 54,
  },
  {
    id: 'test',
    num: '04',
    label: 'TEST',
    headline: 'Break it before users do.',
    desc: 'Verify edge cases with Vitest unit suites, Playwright multi-viewport E2E flows, and zero-trust security checks.',
    accent: '#7279F7',
    deliverables: ['Vitest Suites', 'Playwright E2E', 'Security Audit'],
    tools: [
      { name: 'Vitest', color: '#A3E635', Icon: SiVitest },
      { name: 'Playwright', color: '#2EAD33', Icon: ShieldCheck },
      { name: 'GitHub Actions', color: '#2088FF', Icon: SiGithubactions },
    ],
    Icon: CheckCircle2,
    angleDeg: 126,
  },
  {
    id: 'ship',
    num: '05',
    label: 'SHIP',
    headline: 'Deploy, measure, iterate.',
    desc: 'Push reproducible builds to production, monitor real-time telemetry, and feed learnings straight back into stage 01.',
    accent: '#FF7E8A',
    deliverables: ['CI/CD Pipeline', 'Live Telemetry', 'Rapid Iteration'],
    tools: [
      { name: 'Docker', color: '#2496ED', Icon: SiDocker },
      { name: 'Vercel', color: '#EAE9FF', Icon: SiVercel },
      { name: 'GitHub Actions', color: '#2088FF', Icon: SiGithubactions },
    ],
    Icon: Rocket,
    angleDeg: 198,
  },
];

const RING_RADIUS = 132;
const RING_CENTER = 180;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const AUTO_STEP_MS = 2200;

/**
 * About Section 04 — The Loop
 * Continuous 5-stage orbital flywheel with interactive satellite nodes,
 * live cycle indicator, and kinetic stage readout.
 */
export default function AboutLoop() {
  const reducedMotion = useReducedMotionSafe();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stepProgress, setStepProgress] = useState(0);
  const progressRef = useRef(0);

  const selectStep = (idx: number) => {
    progressRef.current = 0;
    setStepProgress(0);
    setActiveIdx(idx);
  };

  useEffect(() => {
    if (paused || reducedMotion) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      let next = progressRef.current + dt / AUTO_STEP_MS;
      if (next >= 1) {
        next = next % 1;
        setActiveIdx((i) => (i + 1) % LOOP_STEPS.length);
      }
      progressRef.current = next;
      setStepProgress(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, reducedMotion]);

  const current = LOOP_STEPS[activeIdx];
  const CurrentIcon = current.Icon;

  const nodePositions = useMemo(
    () =>
      LOOP_STEPS.map((step) => {
        const rad = (step.angleDeg * Math.PI) / 180;
        return {
          ...step,
          x: RING_CENTER + Math.cos(rad) * RING_RADIUS,
          y: RING_CENTER + Math.sin(rad) * RING_RADIUS,
        };
      }),
    []
  );

  // Continuous arc progress from top (-90deg) around the connecting line
  const totalFraction = reducedMotion
    ? (activeIdx + 1) / LOOP_STEPS.length
    : (activeIdx + stepProgress) / LOOP_STEPS.length;
  const arcOffset = RING_CIRCUMFERENCE * (1 - totalFraction);
  const pulseAngleRad = ((-90 + totalFraction * 360) * Math.PI) / 180;
  const pulseX = RING_CENTER + Math.cos(pulseAngleRad) * RING_RADIUS;
  const pulseY = RING_CENTER + Math.sin(pulseAngleRad) * RING_RADIUS;

  return (
    <section
      id="the-loop"
      data-ambient-section="about-loop"
      aria-labelledby="about-loop-heading"
      className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <StaggerReveal
              variant="tag"
              className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#91C9FF]"
            >
              <span className="h-px w-6 bg-[#91C9FF]" aria-hidden="true" />
              <span>04 — PROCESS</span>
            </StaggerReveal>

            <StaggerReveal variant="title">
              <h2
                id="about-loop-heading"
                className="font-display text-3xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl"
              >
                How every product{' '}
                <span
                  className="bg-clip-text text-transparent transition-all duration-500"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${current.accent}, #91C9FF)`,
                  }}
                >
                  reaches orbit.
                </span>
              </h2>
            </StaggerReveal>
          </div>

          {/* Play / Pause Loop Control */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/85 px-4 py-2 font-mono text-xs tracking-wider text-[#EAE9FF] backdrop-blur-md transition-colors hover:border-[#C9B9FF]/45"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" style={{ color: current.accent }} />
            ) : (
              <Pause className="h-3.5 w-3.5" style={{ color: current.accent }} />
            )}
            <span>{paused ? 'RESUME_LOOP' : 'AUTO_LOOPING'}</span>
          </button>
        </div>

        {/* Main Orbital Flywheel + Readout Stage */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
        >
          {/* LEFT 5 COLS: Interactive Circular Orbital Flywheel */}
          <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center lg:col-span-5">
            <div className="relative aspect-square w-full select-none">
              <svg
                viewBox="0 0 360 360"
                className="h-full w-full overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                {/* Outer Dashed Telemetry Ring */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS + 26}
                  stroke="rgba(201,185,255,0.08)"
                  strokeDasharray="3 8"
                />

                {/* Base Orbital Track */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  stroke="rgba(201,185,255,0.16)"
                  strokeWidth="2"
                />

                {/* Illuminated Progress Arc */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  stroke={current.accent}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={arcOffset}
                  transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
                />

                {/* Live Moving Time Pulse on the Connecting Line */}
                {!reducedMotion && (
                  <g>
                    <circle
                      cx={pulseX}
                      cy={pulseY}
                      r="9"
                      fill={current.accent}
                      opacity="0.28"
                    />
                    <circle
                      cx={pulseX}
                      cy={pulseY}
                      r="4.5"
                      fill={current.accent}
                    />
                  </g>
                )}
              </svg>

              {/* Center Core Hub */}
              <div className="absolute left-1/2 top-1/2 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#C9B9FF]/20 bg-[#090D22]/95 text-center shadow-[0_0_40px_rgba(9,13,34,0.9)] backdrop-blur-xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full border"
                      style={{
                        borderColor: `${current.accent}55`,
                        backgroundColor: `${current.accent}18`,
                        color: current.accent,
                      }}
                    >
                      <CurrentIcon className="h-5 w-5" />
                    </span>
                    <span
                      className="mt-2 font-mono text-[10px] font-semibold tracking-[0.18em]"
                      style={{ color: current.accent }}
                    >
                      STAGE_{current.num}
                    </span>
                    <span className="font-display text-sm font-semibold text-[#EAE9FF]">
                      {current.label}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* 5 Interactive Orbital Satellite Nodes */}
              {nodePositions.map((node, idx) => {
                const isActive = idx === activeIdx;
                const NodeIcon = node.Icon;
                const leftPct = (node.x / 360) * 100;
                const topPct = (node.y / 360) * 100;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => selectStep(idx)}
                    aria-pressed={isActive}
                    aria-label={`Stage ${node.num}: ${node.label}`}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      borderColor: isActive ? node.accent : 'rgba(201,185,255,0.22)',
                      boxShadow: '0 8px 20px rgba(9,13,34,0.75)',
                    }}
                    className={`group absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 bg-[#090D22]/95 transition-all duration-300 focus:outline-none sm:h-14 sm:w-14 ${isActive ? 'z-20 scale-115' : 'z-10 hover:scale-110'
                      }`}
                  >
                    <NodeIcon
                      className="h-5 w-5 transition-transform duration-200 group-hover:scale-110"
                      style={{ color: isActive ? node.accent : '#A0A8C8' }}
                    />
                    <span
                      className={`pointer-events-none absolute -bottom-6 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider transition-colors ${isActive ? 'bg-[#090D22]/95' : 'text-[#A0A8C8]'
                        }`}
                      style={isActive ? { color: node.accent } : undefined}
                    >
                      {node.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT 7 COLS: Active Stage Editorial Readout */}
          <div
            className="bg-cosmic-marble-card relative overflow-hidden rounded-3xl border p-6 backdrop-blur-xl transition-colors duration-500 sm:p-9 lg:col-span-7"
            style={{
              borderColor: `${current.accent}44`,
              boxShadow: '0 24px 60px rgba(9,13,34,0.7)',
            }}
          >
            {/* Top Accent Beam */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] transition-colors duration-500"
              style={{
                background: `linear-gradient(90deg, transparent, ${current.accent}, transparent)`,
              }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.16em]"
                    style={{
                      borderColor: `${current.accent}55`,
                      backgroundColor: `${current.accent}16`,
                      color: current.accent,
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    STAGE_{current.num} {'//'} {current.label}
                  </span>

                  <span className="font-mono text-[11px] tracking-wider text-[#A0A8C8]">
                    {activeIdx + 1} OF {LOOP_STEPS.length}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl">
                  {current.headline}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#A0A8C8] sm:text-base">
                  {current.desc}
                </p>

                {/* Deliverables */}
                <div className="mt-7">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A0A8C8]/75">
                    STAGE_OUTPUTS
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {current.deliverables.map((item) => (
                      <span
                        key={item}
                        className="rounded-xl border border-[#C9B9FF]/15 bg-[#151B3B]/75 px-3 py-1.5 font-mono text-xs text-[#EAE9FF]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tools & Tech Used in This Stage */}
                <div className="mt-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A0A8C8]/75">
                    TOOLS_&_TECH
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {current.tools.map((tool) => {
                      const ToolIcon = tool.Icon;
                      return (
                        <span
                          key={tool.name}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#C9B9FF]/20 bg-[#090D22]/90 px-3 py-1.5 font-mono text-xs text-[#EAE9FF]"
                        >
                          <ToolIcon className="h-3.5 w-3.5 shrink-0" style={{ color: tool.color }} />
                          <span>{tool.name}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Stepper Footer */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9B9FF]/12 pt-5">
                  <div className="flex items-center gap-1.5">
                    {LOOP_STEPS.map((s, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => selectStep(idx)}
                          aria-label={`Jump to ${s.label}`}
                          className="h-2 cursor-pointer rounded-full transition-all duration-300"
                          style={{
                            width: active ? '24px' : '8px',
                            backgroundColor: active ? s.accent : 'rgba(201,185,255,0.25)',
                          }}
                        />
                      );
                    })}
                  </div>

                  <span className="font-mono text-[11px] tracking-wider text-[#A0A8C8]">
                    {paused
                      ? '[ PAUSED ]'
                      : `[ ${(stepProgress * (AUTO_STEP_MS / 1000)).toFixed(1)}s / ${(AUTO_STEP_MS / 1000).toFixed(1)}s ]`}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
