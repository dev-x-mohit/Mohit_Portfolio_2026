import type { Variants } from 'framer-motion';

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;
export const EASE_IN_OUT = [0.45, 0, 0.25, 1] as const;

export interface WorldMotionProfile {
  id: string;
  ease: readonly [number, number, number, number];
  enterDuration: number;
  exitDuration: number;
  chipStagger: number;
  useSoftBlur: boolean;
  /** Offset factor for horizontal vs vertical axis during world switch */
  axis: 'vertical' | 'crisp-vertical' | 'diagonal';
}

export const WORLD_MOTION_PROFILES: readonly WorldMotionProfile[] = [
  // World 01 — SaaS & AI: Fluid, sophisticated, connected, continuous
  {
    id: '01',
    ease: [0.16, 1, 0.3, 1],
    enterDuration: 0.32,
    exitDuration: 0.16,
    chipStagger: 0.045,
    useSoftBlur: true,
    axis: 'vertical',
  },
  // World 02 — Open Source: Precise, modular, systematic, technical (no blur)
  {
    id: '02',
    ease: [0.22, 1, 0.36, 1],
    enterDuration: 0.24,
    exitDuration: 0.14,
    chipStagger: 0.055,
    useSoftBlur: false,
    axis: 'crisp-vertical',
  },
  // World 03 — Web & Mobile: Connected, adaptive, dimensional, responsive
  {
    id: '03',
    ease: [0.2, 0.9, 0.3, 1],
    enterDuration: 0.28,
    exitDuration: 0.15,
    chipStagger: 0.038,
    useSoftBlur: false,
    axis: 'diagonal',
  },
] as const;

export function getSwitchOffsets(
  profile: WorldMotionProfile,
  dir: number
): { enterX: number; enterY: number; exitX: number; exitY: number } {
  if (profile.axis === 'diagonal') {
    return {
      enterX: dir * 16,
      enterY: dir * 6,
      exitX: -dir * 14,
      exitY: -dir * 5,
    };
  }
  if (profile.axis === 'crisp-vertical') {
    return {
      enterX: 0,
      enterY: dir * 12,
      exitX: 0,
      exitY: -dir * 10,
    };
  }
  return {
    enterX: 0,
    enterY: dir * 14,
    exitX: 0,
    exitY: -dir * 12,
  };
}

export const cardShellVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.3, ease: EASE_OUT },
  },
};
