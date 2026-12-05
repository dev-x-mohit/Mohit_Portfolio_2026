import { projects } from '@/data/projectData';

export type AboutAccent = 'peach' | 'blue' | 'lavender';

export interface StoryParagraph {
  id: string;
  text: string;
  highlights: Record<string, AboutAccent>;
}

export interface FactStat {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
  accent: AboutAccent;
}

export interface ExperienceItem {
  id: string;
  years: string;
  role: string;
  org: string;
  impact: string;
  accent: AboutAccent;
  stack: Array<{ name: string; note: string }>;
}

export interface StackLayer {
  id: 'schema' | 'api' | 'interface' | 'tests' | 'deploy';
  num: string;
  label: string;
  title: string;
  summary: string;
  accent: AboutAccent;
  tools: string[];
  exploring?: string;
}

export interface PrincipleCard {
  id: string;
  num: string;
  title: string;
  line: string;
  accent: AboutAccent;
}

export interface NowRow {
  key: 'STATUS' | 'BUILDING' | 'LEARNING' | 'AVAILABLE_FROM';
  primary: string;
  alternate: string;
}

export interface AboutData {
  hero: {
    eyebrow: string;
    line1: string;
    line2: string;
    marqueeTop: string;
    marqueeBottom: string;
    chips: readonly string[];
    city: string;
  };
  story: {
    eyebrow: string;
    heading: string;
    paragraphs: StoryParagraph[];
    pullQuote: string;
    facts: FactStat[];
  };
  experience: {
    eyebrow: string;
    heading: string;
    items: ExperienceItem[];
    nextCard: {
      tag: string;
      title: string;
      line: string;
    };
  };
  stack: {
    eyebrow: string;
    heading: string;
    exploringLabel: string;
    layers: StackLayer[];
  };
  principles: {
    eyebrow: string;
    heading: string;
    hint: string;
    tidyLabel: string;
    items: PrincipleCard[];
  };
  now: {
    eyebrow: string;
    heading: string;
    city: string;
    timezone: string;
    utcOffsetMinutes: number;
    statusChip: string;
    rows: NowRow[];
  };
  resume: {
    label: string;
    href: string;
    filename: string;
    meta: string;
  };
  cv: {
    label: string;
    href: string;
    filename: string;
    meta: string;
  };
  contacts: {
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    ctaLabel: string;
    ctaHref: string;
    email: string;
    githubUrl: string;
    linkedinUrl: string;
    footerStatus: string;
    backToTop: string;
  };
}

/**
 * Tunable motion & interaction constants for /about.
 */
export const ABOUT_TUNABLES = {
  /** ScrollTrigger scrub smoothing (seconds) */
  scrollScrub: 0.75,
  /** Base marquee speed in px/sec */
  marqueeSpeedPx: 65,
  /** Max marquee skew on fast scroll (deg) */
  marqueeMaxSkewDeg: 8,
  /** Custom cursor ring lerp factor (0-1) */
  cursorLag: 0.16,
  /** Hero variable font weight shift range around 500 */
  heroWeightBase: 500,
  heroWeightDelta: 300,
  heroCursorRadiusPx: 220,
  /** Split-flap alternate cycle interval (ms) */
  splitFlapIntervalMs: 20000,
  /** Principles pile auto-tidy idle timeout (ms) */
  pileIdleTidyMs: 3000,
  /** Primary CTA magnetic pull radius & max offset */
  ctaMagnetRadiusPx: 80,
  ctaMagnetMaxPx: 12,
} as const;

export const ABOUT_DATA: AboutData = {
  hero: {
    eyebrow: '00 — MANIFESTO',
    line1: 'Engineer by craft,',
    line2: 'builder by habit.',
    marqueeTop: 'BUILDER',
    marqueeBottom: 'SHIPPER',
    chips: ['OPEN TO WORK', 'BASED IN JAIPUR'],
    city: 'Jaipur',
  },
  story: {
    eyebrow: '01 — STORY',
    heading: 'Text that reads you back.',
    paragraphs: [
      {
        id: 'p1',
        text: 'I started coding in Jaipur back in 2023 just to see how things break, and I quickly realized fixing them was twice as fun. Now I ship full-stack apps before my chai gets cold.',
        highlights: {
          Jaipur: 'peach',
          break: 'lavender',
          ship: 'blue',
        },
      },
      {
        id: 'p2',
        text: "I read the docs for fun. Yes, really. Hand me a messy PostgreSQL schema or a Next.js hydration bug over a three-hour planning meeting any day, and I'll lose track of time.",
        highlights: {
          PostgreSQL: 'blue',
          'Next.js': 'peach',
          docs: 'lavender',
        },
      },
      {
        id: 'p3',
        text: 'My git history has more drama than a reality show, mostly around 2 AM when a migration goes sideways. Every refactor teaches me to keep types strict, APIs boring, and interfaces fast.',
        highlights: {
          strict: 'peach',
          boring: 'blue',
          fast: 'lavender',
        },
      },
      {
        id: 'p4',
        text: "Right now I'm pursuing an MCA in Cloud Computing at JECRC University while shipping SaaS products and open-source tools. Bring the hard problem. I'll bring TypeScript and clean commits.",
        highlights: {
          Cloud: 'blue',
          SaaS: 'peach',
          TypeScript: 'lavender',
        },
      },
    ],
    pullQuote: 'Clean types first, fast pixels second, zero excuses in production.',
    facts: [
      { id: 'years', label: 'YEARS BUILDING', value: 3, suffix: '+', accent: 'peach' },
      {
        id: 'shipped',
        label: 'PRODUCTS SHIPPED',
        value: projects.length,
        accent: 'blue',
      },
      { id: 'tests', label: 'TESTS PASSING', value: 419, accent: 'lavender' },
      { id: 'coffees', label: 'COFFEES', value: 2.4, suffix: 'k', decimals: 1, accent: 'peach' },
    ],
  },
  experience: {
    eyebrow: '02 — EXPERIENCE',
    heading: 'Where the commits landed.',
    items: [
      {
        id: 'exp-freelance',
        years: '2026 — NOW',
        role: 'Freelance Developer & MCA Candidate',
        org: 'JECRC University & Clients · Jaipur',
        impact: 'Shipped 4 production SaaS and AI web platforms with sub-200ms API latency.',
        accent: 'peach',
        stack: [
          { name: 'Next.js 16', note: 'App Router, RSC streaming, and edge middleware.' },
          { name: 'AWS', note: 'Cloud Computing MCA track: S3, Lambda, RDS.' },
          { name: 'Prisma 7', note: 'Typed migrations and connection-pooled queries.' },
          { name: 'TypeScript', note: 'Strict mode, zero any, shared Zod contracts.' },
        ],
      },
      {
        id: 'exp-fudode',
        years: '2026',
        role: 'Full Stack Developer',
        org: 'Fudode · 4-Month Sprint',
        impact: 'Architected end-to-end Next.js and PostgreSQL features, cutting deploy friction by 40%.',
        accent: 'lavender',
        stack: [
          { name: 'React 19', note: 'Optimistic mutations and zero-jank state updates.' },
          { name: 'PostgreSQL', note: 'Indexed relational schemas and query tuning.' },
          { name: 'Node.js', note: 'Webhook pipelines and background job workers.' },
          { name: 'Docker', note: 'Reproducible staging builds and CI checks.' },
        ],
      },
      {
        id: 'exp-lachoo',
        years: '2023 — 2026',
        role: 'BCA Graduate',
        org: 'Lachoo Memorial College',
        impact: 'Built core foundations in algorithms and systems while shipping 6 early web apps.',
        accent: 'blue',
        stack: [
          { name: 'Data Structures', note: 'Graphs, trees, and complexity analysis.' },
          { name: 'SQL', note: 'Normalized schemas and ACID transactions.' },
          { name: 'REST APIs', note: 'Auth, rate limiting, and clean error contracts.' },
          { name: 'Tailwind CSS', note: 'Design tokens and responsive layout systems.' },
        ],
      },
    ],
    nextCard: {
      tag: 'NEXT: YOUR TEAM',
      title: 'Your team, your product, next sprint.',
      line: 'Need someone who owns schema to deploy without hand-holding?',
    },
  },
  stack: {
    eyebrow: '03 — STACK',
    heading: 'Five layers. Zero mystery meat.',
    exploringLabel: 'CURRENTLY EXPLORING',
    layers: [
      {
        id: 'schema',
        num: '01',
        label: 'SCHEMA',
        title: 'Data & Migrations',
        summary: 'Normalized tables, strict foreign keys, zero surprise nulls.',
        accent: 'peach',
        tools: ['PostgreSQL', 'Prisma 7', 'Drizzle', 'Redis'],
      },
      {
        id: 'api',
        num: '02',
        label: 'API',
        title: 'Typed Contracts',
        summary: 'Validated at runtime, typed at compile time, boring in prod.',
        accent: 'blue',
        tools: ['Next.js Route Handlers', 'Zod', 'tRPC', 'NextAuth v5'],
      },
      {
        id: 'interface',
        num: '03',
        label: 'INTERFACE',
        title: 'Motion & Surfaces',
        summary: 'Sub-16ms frames, keyboard-first, crisp on a 390px thumb scroll.',
        accent: 'lavender',
        tools: ['React 19', 'TypeScript', 'GSAP', 'Tailwind v4'],
      },
      {
        id: 'tests',
        num: '04',
        label: 'TESTS',
        title: 'Green Checkmarks',
        summary: 'Unit, integration, and Playwright flows before anything hits main.',
        accent: 'blue',
        tools: ['Vitest', 'Playwright', 'Testing Library', 'ESLint'],
      },
      {
        id: 'deploy',
        num: '05',
        label: 'DEPLOY',
        title: 'Edge & Telemetry',
        summary: 'Containerized builds, fast rollbacks, and alerts that actually tell you why.',
        accent: 'peach',
        tools: ['Vercel', 'Docker', 'AWS', 'GitHub Actions'],
        exploring: 'Rust + WebAssembly',
      },
    ],
  },
  principles: {
    eyebrow: '04 — WORK',
    heading: 'Principles you can throw around.',
    hint: 'Drag to toss · Arrow keys to reorder',
    tidyLabel: 'Tidy up',
    items: [
      {
        id: 'pr-1',
        num: '01',
        title: 'Ship small',
        line: 'Big bang releases break at midnight. Small PRs ship cleanly at noon.',
        accent: 'peach',
      },
      {
        id: 'pr-2',
        num: '02',
        title: 'Types first',
        line: 'If the compiler complains now, production won’t wake me up later.',
        accent: 'blue',
      },
      {
        id: 'pr-3',
        num: '03',
        title: 'Tests = docs',
        line: '419 passing tests beat a stale README every single time.',
        accent: 'lavender',
      },
      {
        id: 'pr-4',
        num: '04',
        title: 'Speed is UX',
        line: 'Sub-16ms frames matter more than another blur.',
        accent: 'peach',
      },
    ],
  },
  now: {
    eyebrow: '05 — NOW',
    heading: 'Live status board.',
    city: 'Jaipur, IN',
    timezone: 'IST · UTC+05:30',
    utcOffsetMinutes: 330,
    statusChip: 'OPEN TO WORK',
    rows: [
      {
        key: 'STATUS',
        primary: 'OPEN FOR FULL-TIME & FREELANCE',
        alternate: 'SHIPPING CLEAN TYPES DAILY',
      },
      {
        key: 'BUILDING',
        primary: 'SOLOFLOW + OPTIKIT + CLIENT SAAS',
        alternate: 'KINETIC INTERFACES & FAST APIS',
      },
      {
        key: 'LEARNING',
        primary: 'AWS CLOUD ARCHITECTURE (MCA)',
        alternate: 'RUST + DISTRIBUTED SYSTEMS',
      },
      {
        key: 'AVAILABLE_FROM',
        primary: 'DECEMBER 2026 · REMOTE / HYBRID',
        alternate: 'REPLIES IN UNDER 24 HOURS',
      },
    ],
  },
  resume: {
    label: 'Resume ↓',
    href: '/resume.pdf',
    filename: 'Mohit_Lakhara_Resume.pdf',
    meta: 'PDF · 109 KB',
  },
  cv: {
    label: 'CV ↓',
    href: '/cv.pdf',
    filename: 'Mohit_Lakhara_CV.pdf',
    meta: 'PDF · 119 KB',
  },
  contacts: {
    eyebrow: '06 — CONTACT',
    headlinePrefix: "Let's build ",
    headlineAccent: 'something.',
    ctaLabel: "Let's talk",
    ctaHref: '/contact',
    email: 'dev@mohitlakhara.pro',
    githubUrl: 'https://github.com/dev-x-mohit',
    linkedinUrl: 'https://linkedin.com/in/dev-x-mohit',
    footerStatus: 'Available for work',
    backToTop: 'Back to top ↑',
  },
};
