export type ProjectCategory = 'SaaS & AI' | 'Open Source' | 'Web & Mobile';
export type FrameType = 'browser' | 'phone' | 'dual';

export interface ProofStat {
 value: string;
 label: string;
}

export interface ProjectScreenshot {
 src: string;
 label: string;
 alt: string;
}

export interface FeaturedProjectItem {
 slug: string;
 num: string;
 type: ProjectCategory;
 accent: string;
 tag: string;
 title: string;
 subtitle: string;
 line: string;
 /** Verified engineering facts/metrics only, never fabricated */
 proofStats: ProofStat[];
 stack: string[];
 screenshot: string;
 /** Multiple interactive views for the show frame */
 screenshots?: ProjectScreenshot[];
 /** Optional secondary mobile screenshot for 'dual' (Web + Mobile) mockups */
 mobileScreenshot?: string;
 alt: string;
 frame: FrameType;
 githubUrl: string;
 liveUrl: string;
 liveLabel: string;
 href: string;
}

export const HANGAR_CONFIG = {
 /** Extra pinned scroll runway at end of Section 02 (vh) */
 runwayVh: 0,
 /** Peak opacity of subtle horizon bridge glow */
 washMaxOpacity: 0.45
} as const;

export const FEATURED_PROJECTS: FeaturedProjectItem[] = [
 {
 slug: 'soloflow',
 num: '01',
 type: 'SaaS & AI',
 accent: '#FFAA91',
 tag: 'SAAS_&_AI',
 title: 'Soloflow',
 subtitle: 'AI Client Portal & Billing SaaS',
 line: 'End-to-end freelancer workspace for clients, projects, time logs, and invoices, with streaming GPT-4o proposal generation and Razorpay checkout.',
 proofStats: [
 { value: 'Next 16', label: 'App Router' },
 { value: 'Prisma 7', label: 'PostgreSQL ORM' },
 { value: 'GPT-4o', label: 'Proposal Engine' }
 ],
 stack: ['Next.js 16', 'TypeScript', 'PostgreSQL', 'Prisma 7', 'NextAuth v5', 'OpenAI', 'Razorpay'],
 screenshot: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/desktop_latest.png',
 screenshots: [
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/desktop_latest.png',
 label: 'Landing',
 alt: 'Soloflow AI client portal and billing SaaS desktop landing page'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/dashboard.png',
 label: 'Dashboard',
 alt: 'Soloflow authenticated workspace overview dashboard'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/ai-tools.png',
 label: 'AI Proposals',
 alt: 'Soloflow GPT-4o AI proposal generator workspace'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/invoice-builder.png',
 label: 'Invoices',
 alt: 'Soloflow smart invoice builder with Razorpay integration'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/clients.png',
 label: 'Clients',
 alt: 'Soloflow client directory and CRM management view'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/soloflow/projects.png',
 label: 'Projects',
 alt: 'Soloflow active project tracking and milestones view'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/soloflow/time-logs.png',
 label: 'Time Logs',
 alt: 'Soloflow billable hours and time ledger view'
 }
 ],
 alt: 'Soloflow AI client portal and billing SaaS desktop landing page',
 frame: 'browser',
 githubUrl: 'https://github.com/dev-x-mohit/soloflow',
 liveUrl: 'https://soloflow-invoice.vercel.app',
 liveLabel: 'Live Demo',
 href: '/projects/soloflow'
 },
 {
 slug: 'optikit',
 num: '02',
 type: 'Open Source',
 accent: '#91C9FF',
 tag: 'OPEN_SOURCE - NPM',
 title: 'OptiKit',
 subtitle: 'Zero-Dependency TS Utility Engine & MCP Server',
 line: 'Tree-shakeable JavaScript/TypeScript monorepo published on NPM alongside a 29-tool stdio MCP server for deterministic AI agent execution.',
 proofStats: [
 { value: '770+', label: 'Pure Functions' },
 { value: '592', label: 'Unit Tests' },
 { value: '14 KB', label: 'Min + Gzip' },
 { value: '100/100', label: 'Socket Security' }
 ],
 stack: ['TypeScript', 'NPM Workspaces', 'Vitest', '80+ Modules', '29 MCP Tools', 'ESM / CJS'],
 screenshot: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/desktop_latest.png',
 screenshots: [
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/desktop_latest.png',
 label: 'Overview',
 alt: 'OptiKit zero-dependency TypeScript utility library show'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/playground.png',
 label: 'Playground',
 alt: 'OptiKit interactive browser utility playground'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/mcp.png',
 label: 'MCP Server',
 alt: 'OptiKit 29-tool stdio MCP server documentation and explorer'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/compare.png',
 label: 'Benchmarks',
 alt: 'OptiKit bundle size and performance comparison against Lodash and Ramda'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/tree-shaking.png',
 label: 'Tree-Shaking',
 alt: 'OptiKit ESM tree-shaking and bundle analyzer breakdown'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/docs.png',
 label: 'Quick Start',
 alt: 'OptiKit installation and quick start documentation'
 }
 ],
 alt: 'OptiKit zero-dependency TypeScript utility library show',
 frame: 'browser',
 githubUrl: 'https://github.com/dev-x-mohit/opti-kit',
 liveUrl: 'https://opti-kit-showcase.vercel.app',
 liveLabel: 'Live Show',
 href: '/projects/optikit'
 },
 {
 slug: 'splitwiser',
 num: '03',
 type: 'Web & Mobile',
 accent: '#C9B9FF',
 tag: 'WEB_&_MOBILE',
 title: 'Splitwiser',
 subtitle: 'Cross-Platform Expense & Debt Graph Engine',
 line: 'Dual-client React Native & React web platform featuring OCR receipt scanning, JWT refresh rotation, and graph-based debt minimization.',
 proofStats: [
 { value: 'Dual', label: 'Web + Mobile' },
 { value: 'OCR', label: 'Receipt Parser' },
 { value: 'Graph', label: 'Debt Minimizer' }
 ],
 stack: ['React Native', 'Expo', 'React', 'Node.js', 'Express', 'MongoDB'],
 screenshot: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/desktop_latest.png',
 screenshots: [
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/desktop_latest.png',
 label: 'Overview',
 alt: 'Splitwiser web landing and instant split calculator'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/dashboard.png',
 label: 'Dashboard',
 alt: 'Splitwiser authenticated balance overview and recent activity'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/groups.png',
 label: 'Groups',
 alt: 'Splitwiser group expense budgets and settlement view'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/friends.png',
 label: 'Friends',
 alt: 'Splitwiser friends balance and debt minimization view'
 },
 {
 src: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/profile.png',
 label: 'Profile',
 alt: 'Splitwiser user profile and Splitwise OAuth settings'
 }
 ],
 mobileScreenshot: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/mobile_latest.png',
 alt: 'Splitwiser web dashboard and mobile app dual-device preview',
 frame: 'dual',
 githubUrl: 'https://github.com/dev-x-mohit/splitsmart',
 liveUrl: 'https://splitwiser-expense.vercel.app',
 liveLabel: 'Live Demo',
 href: '/projects/splitwiser'
 }
];
