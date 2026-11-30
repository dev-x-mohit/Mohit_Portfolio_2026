'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_IN, EASE_OUT, WORLD_MOTION_PROFILES } from './worldMotion';

interface WorldIllustrationsProps {
  active: number;
  direction: number;
  entered: boolean;
  reducedMotion: boolean;
}

const WORLD_SCHEMATICS = [
  {
    id: '01',
    shapeName: '5-LAYER SAAS ARCHITECTURE',
    shapeHint: 'Stacked service tiers linked by live data pipes',
    accent: '#FFAA91',
  },
  {
    id: '02',
    shapeName: 'MODULAR LATTICE (19³)',
    shapeHint: 'Structured matrix of pure functions & unit tests',
    accent: '#91C9FF',
  },
  {
    id: '03',
    shapeName: 'WEB + MOBILE VIEWPORTS',
    shapeHint: 'Desktop browser plane paired with a native phone frame',
    accent: '#C9B9FF',
  },
] as const;

function SchematicIcon({ active, accent }: { active: number; accent: string }) {
  if (active === 0) {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        {[11, 17, 23, 29, 35].map((y) => (
          <ellipse key={y} cx="24" cy={y} rx="15" ry="3.2" stroke={accent} strokeWidth="1.2" strokeOpacity="0.85" />
        ))}
        <line x1="14" y1="11" x2="14" y2="35" stroke={accent} strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.6" />
        <line x1="34" y1="11" x2="34" y2="35" stroke={accent} strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.6" />
      </svg>
    );
  }
  if (active === 1) {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <polygon points="24,8 39,16 39,32 24,40 9,32 9,16" stroke={accent} strokeWidth="1.2" strokeOpacity="0.85" />
        <polyline points="9,16 24,24 39,16" stroke={accent} strokeWidth="1.1" strokeOpacity="0.7" />
        <line x1="24" y1="24" x2="24" y2="40" stroke={accent} strokeWidth="1.1" strokeOpacity="0.7" />
        <circle cx="24" cy="24" r="2" fill={accent} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
      <rect x="6" y="12" width="26" height="19" rx="2.5" stroke={accent} strokeWidth="1.2" strokeOpacity="0.85" />
      <line x1="6" y1="17" x2="32" y2="17" stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
      <rect x="30" y="20" width="12" height="20" rx="2" fill="#090D22" stroke={accent} strokeWidth="1.3" />
      <line x1="34" y1="37" x2="38" y2="37" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function WorldIllustrations({
  active,
  direction,
  entered,
  reducedMotion,
}: WorldIllustrationsProps) {
  const current = WORLD_SCHEMATICS[active] ?? WORLD_SCHEMATICS[0];
  const profile = WORLD_MOTION_PROFILES[active] ?? WORLD_MOTION_PROFILES[0];

  const swapVariants = {
    initial: reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: direction * 8 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: reducedMotion ? 0.15 : 0.24, ease: profile.ease },
    },
    exit: reducedMotion
      ? { opacity: 0 }
      : {
          opacity: 0,
          y: -direction * 6,
          transition: { duration: 0.14, ease: EASE_IN },
        },
  };

  return (
    <>
      {/* Mobile / Tablet Compact Shape Decoder Card */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: reducedMotion ? 0.2 : 0.45, delay: reducedMotion ? 0 : 0.42, ease: EASE_OUT }}
        className="bg-cosmic-marble-card pointer-events-none absolute left-5 top-5 z-[2] hidden max-w-[235px] items-center rounded-xl border border-[#C9B9FF]/20 px-3 py-1.5 backdrop-blur-md select-none sm:flex lg:hidden"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            variants={swapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex items-center gap-2.5"
          >
            <SchematicIcon active={active} accent={current.accent} />
            <div className="flex flex-col leading-tight">
              <span
                className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: current.accent }}
              >
                {current.shapeName}
              </span>
              <span className="text-[10px] text-[#EAE9FF]/75">{current.shapeHint}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Desktop Bottom-Right Shape Decoder Card */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: reducedMotion ? 0.2 : 0.48, delay: reducedMotion ? 0 : 0.44, ease: EASE_OUT }}
        className="bg-cosmic-marble-card pointer-events-none absolute bottom-20 right-[clamp(20px,4vw,60px)] z-[2] hidden w-[300px] items-center rounded-xl border border-[#C9B9FF]/20 px-3.5 py-2.5 backdrop-blur-md select-none lg:flex"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            variants={swapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex items-center gap-3"
          >
            <SchematicIcon active={active} accent={current.accent} />
            <div className="flex flex-col gap-0.5">
              <span
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: current.accent }}
              >
                {current.shapeName}
              </span>
              <span className="text-[11px] leading-snug text-[#EAE9FF]/80">
                {current.shapeHint}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </>
  );
}
