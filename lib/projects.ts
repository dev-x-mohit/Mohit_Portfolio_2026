import { projects, projectPortfolioStats, type Project } from '@/data/projectData';
import { featuredProjects } from '@/data/featuredProjectsData';

export interface EnrichedProject extends Project {
  slug: string;
  indexLabel: string;
  isFeatured: boolean;
  paragraphs: string[];
}

export interface ArchitectureModule {
  id: string;
  name: string;
  role: string;
  kind: 'internal' | 'external';
  tech?: string;
}

export interface ArchitectureLayer {
  id: string;
  label: string;
  modules: ArchitectureModule[];
}

export interface ProjectArchitecture {
  heading: string;
  caption: string;
  layers: ArchitectureLayer[];
}

export interface ParsedChallenge {
  tag: string;
  problem: string;
  resolution: string;
  whyItMatters: string;
}

export interface ParsedEvolution {
  from: string;
  to: string;
  rationale: string;
}

const FEATURED_SLUGS = new Set(featuredProjects.map((item) => item.id.toLowerCase()));

/**
 * Generates a canonical URL slug from a project's title.
 * Example: "Nubis Marketing" -> "nubis-marketing"
 */
export function getProjectSlug(project: Pick<Project, 'title' | 'slug'>): string {
  if (project.slug) return project.slug;
  return project.title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Extracts clean body paragraphs from markdown project descriptions,
 * stripping leading `# Title` headings.
 */
function parseDescriptionParagraphs(description: string): string[] {
  return description
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0 && !block.startsWith('# '));
}

const ENRICHED_PROJECTS: EnrichedProject[] = projects.map((project, index) => {
  const slug = getProjectSlug(project);
  return {
    ...project,
    slug,
    indexLabel: String(index + 1).padStart(2, '0'),
    isFeatured: Boolean(project.featured) || FEATURED_SLUGS.has(slug),
    paragraphs: parseDescriptionParagraphs(project.description),
  };
});

export function getAllProjects(): EnrichedProject[] {
  return ENRICHED_PROJECTS;
}

export function getProjectPortfolioStats() {
  return projectPortfolioStats;
}

export function getProjectBySlug(slugOrId: string): EnrichedProject | undefined {
  const target = slugOrId.toLowerCase();
  return ENRICHED_PROJECTS.find(
    (project) => project.slug === target || project.id.toLowerCase() === target
  );
}

export function getAdjacentProjects(slugOrId: string): {
  prev: EnrichedProject;
  next: EnrichedProject;
} | null {
  const target = slugOrId.toLowerCase();
  const index = ENRICHED_PROJECTS.findIndex(
    (project) => project.slug === target || project.id.toLowerCase() === target
  );
  if (index === -1) return null;

  const total = ENRICHED_PROJECTS.length;
  const prev = ENRICHED_PROJECTS[(index - 1 + total) % total];
  const next = ENRICHED_PROJECTS[(index + 1) % total];

  return { prev, next };
}

export function getRelatedProjects(
  slugOrId: string,
  limit = 3
): EnrichedProject[] {
  const current = getProjectBySlug(slugOrId);
  if (!current) return [];

  const currentStack = new Set(current.techStack.map((t) => t.toLowerCase()));

  return ENRICHED_PROJECTS.filter((p) => p.id !== current.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === current.category) score += 3;
      if (candidate.type === current.type) score += 1;
      for (const tech of candidate.techStack) {
        if (currentStack.has(tech.toLowerCase())) score += 2;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.candidate);
}

export function getProjectCategories(): string[] {
  const seen = new Set<string>();
  for (const project of ENRICHED_PROJECTS) {
    seen.add(project.category);
  }
  return ['All work', ...Array.from(seen)];
}

export function getPlatformLabel(type: Project['type']): string {
  if (type === 'both') return 'WEB + MOBILE';
  if (type === 'mobile') return 'MOBILE';
  return 'WEB';
}

export function hasSubstantialCodeSnippet(snippet?: string): boolean {
  if (!snippet) return false;
  const lines = snippet
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 1;
}

export function getScreenshotCaption(shot: string, projectTitle: string): string {
  const lower = shot.toLowerCase();
  if (lower.includes('desktop_latest')) return `${projectTitle} — Primary desktop workspace`;
  if (lower.includes('mobile_latest') || lower.includes('-app.')) return `${projectTitle} — Mobile responsive view`;
  if (lower.includes('dashboard')) return `${projectTitle} — Overview & operational dashboard`;
  if (lower.includes('ai-tools')) return `${projectTitle} — Streaming AI proposal workspace`;
  if (lower.includes('invoice-builder')) return `${projectTitle} — Invoice builder & settlement flow`;
  if (lower.includes('clients')) return `${projectTitle} — Client management directory`;
  if (lower.includes('projects')) return `${projectTitle} — Project tracking view`;
  if (lower.includes('time-logs')) return `${projectTitle} — Automated time logging`;
  if (lower.includes('playground')) return `${projectTitle} — Interactive playground`;
  if (lower.includes('mcp')) return `${projectTitle} — MCP server tooling interface`;
  if (lower.includes('compare')) return `${projectTitle} — Bundle & benchmark comparison`;
  if (lower.includes('tree-shaking')) return `${projectTitle} — Tree-shaking verification`;
  if (lower.includes('docs')) return `${projectTitle} — Documentation & quick start`;
  if (lower.includes('groups')) return `${projectTitle} — Shared expense groups`;
  if (lower.includes('friends')) return `${projectTitle} — Friend balances & settlement`;
  if (lower.includes('profile')) return `${projectTitle} — Account & profile view`;
  if (lower.includes('discover')) return `${projectTitle} — Discovery feed`;
  if (lower.includes('ranks')) return `${projectTitle} — Leaderboard & rankings`;
  if (lower.includes('canvas')) return `${projectTitle} — Infinite collaborative canvas`;
  if (lower.includes('banner')) return `${projectTitle} — Product showcase banner`;
  return `${projectTitle} — Interface view`;
}

export function getScreenshotShortLabel(shot: string): string {
  const lower = shot.toLowerCase();
  if (lower.includes('mobile') || lower.includes('-app.')) return 'Mobile';
  if (lower.includes('dashboard')) return 'Dashboard';
  if (lower.includes('ai-tools')) return 'AI Tools';
  if (lower.includes('invoice-builder')) return 'Invoices';
  if (lower.includes('clients')) return 'Clients';
  if (lower.includes('projects')) return 'Projects';
  if (lower.includes('time-logs')) return 'Time Logs';
  if (lower.includes('playground')) return 'Playground';
  if (lower.includes('mcp')) return 'MCP Server';
  if (lower.includes('compare')) return 'Compare';
  if (lower.includes('tree-shaking')) return 'Tree-Shaking';
  if (lower.includes('docs')) return 'Docs';
  if (lower.includes('groups')) return 'Groups';
  if (lower.includes('friends')) return 'Friends';
  if (lower.includes('profile')) return 'Profile';
  if (lower.includes('discover')) return 'Discover';
  if (lower.includes('ranks')) return 'Ranks';
  if (lower.includes('canvas')) return 'Canvas';
  if (lower.includes('banner')) return 'Showcase';
  return 'Desktop';
}

export function parseChallenge(raw: string): ParsedChallenge {
  const lower = raw.toLowerCase();
  let tag = 'ENGINEERING';
  let whyItMatters =
    'Addressing this edge case prevents silent failures and keeps the user workflow predictable under real conditions.';

  if (lower.includes('webhook') || lower.includes('razorpay') || lower.includes('payment')) {
    tag = 'PAYMENTS';
    whyItMatters =
      'Payment state cannot rely on client redirects alone; webhook endpoints must be reachable and signature-verified.';
  } else if (lower.includes('race condition') || lower.includes('autosave') || lower.includes('auto-save') || lower.includes('sync') || lower.includes('cursor')) {
    tag = 'CONCURRENCY';
    whyItMatters =
      'Uncontrolled concurrent writes or high-frequency events cause stale state, lost edits, or unnecessary render churn.';
  } else if (lower.includes('ai') || lower.includes('proposal') || lower.includes('hallucinated') || lower.includes('ocr')) {
    tag = 'AI RELIABILITY';
    whyItMatters =
      'Model outputs are probabilistic; constraining prompt context and input quality reduces invalid or off-target responses.';
  } else if (lower.includes('postgres') || lower.includes('connection pool') || lower.includes('database') || lower.includes('firestore') || lower.includes('mongodb')) {
    tag = 'DATABASE';
    whyItMatters =
      'Database connection limits and persistence rules directly govern stability and data isolation under concurrent load.';
  } else if (lower.includes('ssr') || lower.includes('typing') || lower.includes('bundler') || lower.includes('apk') || lower.includes('cors')) {
    tag = 'RUNTIME & BUILD';
    whyItMatters =
      'Environment mismatches between server, browser, and bundler surfaces break consumers unless boundaries are explicit.';
  }

  const parts = raw.split(/\s+—\s+|\s+-\s+/);
  if (parts.length >= 2) {
    return {
      tag,
      problem: parts[0].trim(),
      resolution: parts.slice(1).join(' — ').trim(),
      whyItMatters,
    };
  }

  return {
    tag,
    problem: raw.trim(),
    resolution: 'Resolved in implementation through targeted structural guards.',
    whyItMatters,
  };
}

export function parseEvolution(raw: string): ParsedEvolution {
  const arrowMatch = raw.match(/(?:from|moved from|switched from|replaced)\s+(.+?)\s+(?:to|→|with)\s+(.+?)(?:\s+(?:for|mid-project|to reduce|after|because)\s+(.+))?$/i);
  if (arrowMatch) {
    return {
      from: arrowMatch[1].trim(),
      to: arrowMatch[2].trim(),
      rationale: arrowMatch[3]?.trim() || raw,
    };
  }

  return {
    from: 'Initial approach',
    to: 'Refined architecture',
    rationale: raw,
  };
}

export function getProjectArchitecture(project: EnrichedProject): ProjectArchitecture {
  if (project.slug === 'soloflow') {
    return {
      heading: 'System Architecture',
      caption: 'Conceptual layer map derived from the documented Soloflow stack and integration data.',
      layers: [
        {
          id: 'presentation',
          label: '01 / Presentation & Auth',
          modules: [
            {
              id: 'next-ui',
              name: 'Next.js 16 + React 19 UI',
              role: 'App Router views, streaming proposal reader, invoice builder, and time-log client.',
              kind: 'internal',
              tech: 'Tailwind CSS v4',
            },
            {
              id: 'nextauth',
              name: 'NextAuth v5 Session Gate',
              role: 'Session management and role-based access control across client & freelancer routes.',
              kind: 'internal',
              tech: 'NextAuth v5',
            },
          ],
        },
        {
          id: 'application',
          label: '02 / Application Logic',
          modules: [
            {
              id: 'server-actions',
              name: 'Next.js Server Actions & API',
              role: 'Debounced time-log mutations, proposal streaming handlers, and webhook verification.',
              kind: 'internal',
              tech: 'TypeScript',
            },
            {
              id: 'openai',
              name: 'OpenAI GPT-4o API',
              role: 'Streams proposal drafts with clamped client context to prevent entity drift.',
              kind: 'external',
              tech: 'OpenAI SDK',
            },
            {
              id: 'razorpay',
              name: 'Razorpay Webhooks',
              role: 'Delivers signed payment settlement events to update invoice status automatically.',
              kind: 'external',
              tech: 'Razorpay',
            },
          ],
        },
        {
          id: 'data',
          label: '03 / Data Persistence',
          modules: [
            {
              id: 'prisma',
              name: 'Prisma 7 ORM',
              role: 'Typed relational queries and tuned connection pool configuration.',
              kind: 'internal',
              tech: 'Prisma 7',
            },
            {
              id: 'postgres',
              name: 'PostgreSQL',
              role: 'Primary relational store for clients, projects, time logs, proposals, and invoices.',
              kind: 'internal',
              tech: 'PostgreSQL',
            },
          ],
        },
      ],
    };
  }

  // Grounded stack map for any other project based strictly on its declared techStack & type
  const stack = project.techStack;
  const externalKeywords = ['api', 'openai', 'gemini', 'razorpay', 'firebase', 'appwrite', 'cloudinary', 'newsapi', 'splitwise', 'npm'];
  const dataKeywords = ['postgres', 'postgresql', 'prisma', 'mongodb', 'sqlite', 'firestore'];

  const externalModules: ArchitectureModule[] = [];
  const dataModules: ArchitectureModule[] = [];
  const coreModules: ArchitectureModule[] = [];

  for (const tech of stack) {
    const lower = tech.toLowerCase();
    if (dataKeywords.some((k) => lower.includes(k))) {
      dataModules.push({
        id: `data-${tech}`,
        name: tech,
        role: 'Data modeling and persistence layer.',
        kind: 'internal',
        tech,
      });
    } else if (externalKeywords.some((k) => lower.includes(k))) {
      externalModules.push({
        id: `ext-${tech}`,
        name: tech,
        role: 'External service or platform integration.',
        kind: 'external',
        tech,
      });
    } else {
      coreModules.push({
        id: `core-${tech}`,
        name: tech,
        role: 'Core runtime, interface, or build tooling.',
        kind: 'internal',
        tech,
      });
    }
  }

  const layers: ArchitectureLayer[] = [
    {
      id: 'interface',
      label: '01 / Core Runtime & Interface',
      modules:
        coreModules.length > 0
          ? coreModules.slice(0, 4)
          : [
              {
                id: 'ui-core',
                name: `${project.title} Client`,
                role: 'Primary user interface and interaction layer.',
                kind: 'internal',
              },
            ],
    },
  ];

  if (externalModules.length > 0) {
    layers.push({
      id: 'integrations',
      label: '02 / External Services & APIs',
      modules: externalModules,
    });
  }

  if (dataModules.length > 0) {
    layers.push({
      id: 'persistence',
      label: `${layers.length + 1 < 10 ? `0${layers.length + 1}` : layers.length + 1} / Data Persistence`,
      modules: dataModules,
    });
  }

  return {
    heading: 'Conceptual Stack Architecture',
    caption: 'Derived from the project’s declared technology stack and documented responsibilities.',
    layers,
  };
}
