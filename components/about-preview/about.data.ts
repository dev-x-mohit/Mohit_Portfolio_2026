import { projects } from '@/data/projectData';

export type PreviewAccent = 'peach' | 'blue' | 'lavender';
export type DockDir = 'left' | 'right' | 'top' | 'bottom';

export interface StoryWord {
  text: string;
  accent?: PreviewAccent;
}

export interface AboutPreviewData {
  story: {
    sentence: string; // <= 20 words, first person
    accents: Record<string, PreviewAccent>;
    ctaLabel: string;
    nextHint: string;
  };
  years: {
    count: number;
    label: string;
  };
  shipped: {
    count: number;
    label: string;
  };
  tests: {
    passing: number;
    total: number;
    chip: string;
  };
  now: {
    status: string;
    line: string;
  };
  links: {
    story: string;
    years: string;
    shipped: string;
    tests: string;
    now: string;
  };
}

/**
 * Tunable constants for Section 05 ("About Preview").
 */
export const PREVIEW_TUNABLES = {
  /** Max 3D hover tilt in degrees (desktop only) */
  tiltMaxDeg: 4,
  /** Dock-in stagger between tiles (ms) */
  dockStaggerMs: 70,
  /** Concentric ring draw stagger (ms) */
  ringStaggerMs: 80,
  /** Shipped square ignition stagger (ms) */
  shippedStaggerMs: 45,
  /** Diagonal wave duration for TestMatrix (seconds) */
  matrixWaveSec: 1.1,
  /** Beacon pulse cycle (seconds) */
  beaconPulseSec: 2.4,
  /** Magnetic pull radius & max offset (px) for "Read my story ↗" */
  magnetRadiusPx: 60,
  magnetMaxPx: 8,
} as const;

export const ABOUT_PREVIEW_DATA: AboutPreviewData = {
  story: {
    // 17 words, first person, direct
    sentence:
      "I'm Mohit, a full-stack engineer in Jaipur building fast, typed systems and interfaces that feel alive.",
    accents: {
      'full-stack': 'peach',
      typed: 'blue',
      alive: 'lavender',
    },
    ctaLabel: 'Read my story',
    nextHint: "Next: Let's build",
  },
  years: {
    // Aug 2023 (Lachoo Memorial BCA) -> Nov 2026 = 3+ years
    count: 3,
    label: 'Years building',
  },
  shipped: {
    count: projects.length,
    label: 'Products shipped',
  },
  tests: {
    // OptiKit Vitest suite (data/projectData.ts & featuredProjectsData.ts)
    passing: 641,
    total: 641,
    chip: 'OptiKit',
  },
  now: {
    status: 'Open to work',
    line: 'available Dec 2026 · Jaipur',
  },
  links: {
    story: '/about#story',
    years: '/about#experience',
    shipped: '/projects',
    tests: '/about#stack',
    now: '/about#now',
  },
};

export const ABOUT_PAGE_ANCHORS = [
  '#story',
  '#experience',
  '#stack',
  '#work',
  '#now',
  '#contact',
] as const;
