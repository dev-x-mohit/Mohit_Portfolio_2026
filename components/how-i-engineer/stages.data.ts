export type PartId = 'chassis' | 'conduits' | 'panels' | 'scanner' | 'thruster';

export interface EngineeringStage {
  id: '01' | '02' | '03' | '04' | '05';
  label: string;
  shortTitle: string;
  accent: string;
  partId: PartId;
  partTitle: string;
  partDescription: string;
  tools: readonly [string, string, string];
  scrollRange: readonly [number, number];
}

export const HIE_COLORS = {
  bgDeep: '#090D22',
  bgMid: '#151B3B',
  bgIndigo: '#151B3B',
  peach: '#FFAA91',
  blue: '#91C9FF',
  lavender: '#C9B9FF',
  ink: '#EAE9FF',
  muted: '#A0A8C8',
  green: '#6ee7b7',
} as const;

export const HIE_TUNABLES = {
  /** Pinned scroll height on desktop/tablet (vh) */
  pinLengthVhDesktop: 240,
  /** Mobile uses a non-pinned vertical stepper */
  pinLengthVhMobile: 100,
  /** Base camera field of view */
  fovBase: 45,
  /** Peak camera field of view during launch kick */
  fovLaunch: 58,
  /** Duration (seconds) of the "Replay the launch" cinematic */
  launchReplaySec: 3.2,
  /** Frame time (ms) threshold above which quality auto-downgrades */
  frameTimeDowngradeMs: 24,
  /** Background globe radius (matches Hero scale language) */
  globeRadius: 4.8,
  /** Total passing tests counter target for stage 04 */
  testCountTarget: 419,
  /** Scroll progress where orbit lock engages */
  liveThreshold: 0.90,
} as const;

export const ENGINEERING_STAGES: readonly EngineeringStage[] = [
  {
    id: '01',
    label: 'Architecture & Data',
    shortTitle: 'Architecture',
    accent: HIE_COLORS.peach,
    partId: 'chassis',
    partTitle: 'Architecture & Data',
    partDescription:
      'Normalized relational schemas, strict migrations, and predictable state modeling from day one.',
    tools: ['Prisma', 'PostgreSQL', 'Drizzle'],
    scrollRange: [0.0, 0.22],
  },
  {
    id: '02',
    label: 'Core Systems',
    shortTitle: 'Core Systems',
    accent: HIE_COLORS.blue,
    partId: 'conduits',
    partTitle: 'Core Systems',
    partDescription:
      'End-to-end typed business logic, authentication flows, and resilient third-party integrations.',
    tools: ['TypeScript', 'Next.js', 'Zod'],
    scrollRange: [0.22, 0.44],
  },
  {
    id: '03',
    label: 'Interface Craft',
    shortTitle: 'Interface Craft',
    accent: HIE_COLORS.lavender,
    partId: 'panels',
    partTitle: 'Interface Craft',
    partDescription:
      'Responsive web and native interfaces engineered with fluid motion and strict accessibility.',
    tools: ['React', 'Tailwind', 'Three.js'],
    scrollRange: [0.44, 0.66],
  },
  {
    id: '04',
    label: 'Testing & Reliability',
    shortTitle: 'Reliability',
    accent: HIE_COLORS.blue,
    partId: 'scanner',
    partTitle: 'Testing & Reliability',
    partDescription:
      'Automated unit, integration, and end-to-end verification suites covering real edge cases.',
    tools: ['Vitest', 'Playwright', 'GitHub Actions'],
    scrollRange: [0.66, 0.84],
  },
  {
    id: '05',
    label: 'Deploy & Observe',
    shortTitle: 'Deploy',
    accent: HIE_COLORS.peach,
    partId: 'thruster',
    partTitle: 'Deploy & Observe',
    partDescription:
      'Containerized edge deployments with automated rollbacks and real-time error telemetry.',
    tools: ['Docker', 'Vercel', 'Sentry'],
    scrollRange: [0.84, 1.0],
  },
] as const;

export const STAGE_BY_PART: Record<PartId, EngineeringStage> = {
  chassis: ENGINEERING_STAGES[0],
  conduits: ENGINEERING_STAGES[1],
  panels: ENGINEERING_STAGES[2],
  scanner: ENGINEERING_STAGES[3],
  thruster: ENGINEERING_STAGES[4],
};
