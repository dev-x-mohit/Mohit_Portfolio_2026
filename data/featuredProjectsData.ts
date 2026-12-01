export interface FeaturedProject {
    id: string;
    title: string;
    subtitle: string;
    problem: string;
    whatIBuilt: string;
    result: string;
    techStack: string[];
    category: string;
    githubLink: string;
    liveLink: string;
    liveLabel?: string;
    coverImage: string;
    year: string;
}

export const featuredProjects: FeaturedProject[] = [
  {
    id: "nexus",
    title: "Nexus",
    subtitle: "Real-Time Visual Collaboration Workspace",
    problem: "Distributed engineering teams struggle with sluggish whiteboards that drop frames and desync state under simultaneous multi-user edits.",
    whatIBuilt: "A real-time infinite visual canvas built with React 19, React Flow, Vite 7, Socket.io, Zustand, and Tailwind CSS v4, engineered with delta payloads, heartbeat pruning, and optimistic updates.",
    result: "Sub-50ms sync latency with 60fps rendering across hundreds of simultaneous canvas nodes.",
    techStack: ["React 19", "React Flow", "Vite 7", "Tailwind CSS v4", "Socket.io", "Zustand"],
    category: "Web Application",
    githubLink: "https://github.com/dev-x-mohit/nexus",
    liveLink: "https://nexus-visuals.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/nexus/desktop_latest.png",
    year: "2026"
  },
  {
    id: "ekovym",
    title: "Ekovym",
    subtitle: "All-in-One Team Productivity Dashboard",
    problem: "Growing startups lose velocity jumping across disconnected task trackers, fragmented sprint boards, and isolated documentation docs.",
    whatIBuilt: "A centralized command center uniting project milestones, real-time workspace synchronization, and team productivity workflows into a single high-performance dashboard.",
    result: "Eliminated context switching with sub-100ms route transitions and streamlined daily sprint visibility.",
    techStack: ["React 19", "Vite 6", "Material UI", "Redux Toolkit", "Socket.io", "Node.js", "MongoDB"],
    category: "Business Platform",
    githubLink: "https://github.com/dev-x-mohit/ekovym",
    liveLink: "https://ekovym.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/ekovym/desktop_latest.png",
    year: "2026"
  },
  {
    id: "optikit",
    title: "OptiKit",
    subtitle: "Zero-Dependency TypeScript Utility Engine",
    problem: "Heavy utility libraries bloat production bundles, slow down cold start times, and introduce supply-chain vulnerabilities on pull requests.",
    whatIBuilt: "A zero-dependency TypeScript utility engine & 29-tool MCP server featuring 1,280+ utilities across 108 isomorphic modules, backed by 641 automated unit tests and a 100/100 Socket Security score.",
    result: "14KB min+gzip, published on NPM (@dev_x_mohit/opti-kit), delivering instant execution with zero external runtime dependencies.",
    techStack: ["TypeScript", "NPM", "Node.js", "Vitest", "MCP"],
    category: "Open Source Utility",
    githubLink: "https://github.com/dev-x-mohit/opti-kit",
    liveLink: "https://www.npmjs.com/package/@dev_x_mohit/opti-kit",
    liveLabel: "NPM Package",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/desktop_latest.png",
    year: "2026"
  }
];
