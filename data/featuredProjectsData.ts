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
    subtitle: "Intelligent Visual Mapping & Real-Time Canvas",
    problem: "Transforming complex workflows, research thoughts, and system diagrams into structured visual intelligence is fragmented and slow across conventional tools.",
    whatIBuilt: "An infinite canvas application featuring real-time node synchronization, automatic graph layout algorithms, and generative AI node expansion.",
    result: "Sub-50ms canvas collaboration latency with infinite zoom stability [TODO: active canvas metrics].",
    techStack: ["React 19", "React Flow", "TypeScript", "Tailwind CSS", "Socket.io"],
    category: "Web Platform",
    githubLink: "https://github.com/dev-x-mohit/nexus",
    liveLink: "https://nexus-visuals.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1773763966/portfolio_projects/Nexus.png",
    year: "2026"
  },
  {
    id: "ekovym",
    title: "Ekovym",
    subtitle: "Developer Productivity Suite",
    problem: "Managing fragmented developer snippets, active project contexts, and task telemetry across isolated apps introduces severe context-switching fatigue.",
    whatIBuilt: "A unified developer suite featuring modular project trackers, team code workspaces, and a personalized command-center dashboard.",
    result: "Unified developer workflow with streamlined daily engineering tracking [TODO: daily active users].",
    techStack: ["Next.js", "React", "Node.js", "MongoDB", "Tailwind CSS"],
    category: "Full Stack",
    githubLink: "https://github.com/dev-x-mohit/ekovym",
    liveLink: "https://ekovym.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782228682/portfolio_assets/mockup-ekovym-desktop.png",
    year: "2026"
  },
  {
    id: "optikit",
    title: "OptiKit",
    subtitle: "High-Performance Open Source Utility Library",
    problem: "Modern JavaScript and TypeScript applications often import massive helper packages that bloat production bundles and degrade client-side performance.",
    whatIBuilt: "A lightweight, zero-dependency, strictly-typed utility library built from first principles for peak execution speed and tree-shaking efficiency.",
    result: "Published on NPM with 0 external dependencies and under 1KB individual utility footprint [TODO: total NPM downloads].",
    techStack: ["TypeScript", "NPM", "Node.js", "Vitest", "Rollup"],
    category: "Open Source",
    githubLink: "https://github.com/dev-x-mohit/optikit",
    liveLink: "https://www.npmjs.com/package/optikit",
    liveLabel: "NPM Package",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782228414/portfolio_assets/mockup-carbook-mobile.webp",
    year: "2026"
  }
];
