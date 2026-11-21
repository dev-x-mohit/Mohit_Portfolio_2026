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
    problem: "Remote teams struggle to organize complex ideas and workflows across clunky, disconnected tools, slowing down brainstorming and project launches.",
    whatIBuilt: "A fluid, interactive visual canvas where distributed teams collaborate live in real time with zero lag, instant card synchronization, and smart AI assistance.",
    result: "Sub-50ms instant sync with silky-smooth performance across hundreds of simultaneous canvas elements.",
    techStack: ["React 19", "React Flow", "TypeScript", "Tailwind CSS", "Socket.io"],
    category: "Web Application",
    githubLink: "https://github.com/dev-x-mohit/nexus",
    liveLink: "https://nexus-visuals.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1773763966/portfolio_projects/Nexus.png",
    year: "2026"
  },
  {
    id: "ekovym",
    title: "Ekovym",
    subtitle: "All-in-One Team Productivity Dashboard",
    problem: "Busy teams waste hours every week jumping between scattered notes, fragmented task managers, and disconnected spreadsheets.",
    whatIBuilt: "A centralized, clean command center that unites project milestones, daily task tracking, and team workspaces into one organized screen.",
    result: "Drastically cut daily context switching, helping teams stay aligned and ship client deliverables faster.",
    techStack: ["Next.js", "React", "Node.js", "MongoDB", "Tailwind CSS"],
    category: "Business Platform",
    githubLink: "https://github.com/dev-x-mohit/ekovym",
    liveLink: "https://ekovym.vercel.app/",
    liveLabel: "Live Demo",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782228682/portfolio_assets/mockup-ekovym-desktop.png",
    year: "2026"
  },
  {
    id: "optikit",
    title: "OptiKit",
    subtitle: "High-Speed Web Performance Toolkit",
    problem: "Slow websites lose paying customers. Heavy, bloated code libraries drag down page load speeds and harm search engine rankings.",
    whatIBuilt: "An ultra-lean, lightweight speed toolkit engineered to perform core web utilities with zero extra bulk and peak execution speed.",
    result: "Published on NPM and trusted by developers worldwide, delivering featherweight load times and instant utility execution.",
    techStack: ["TypeScript", "NPM", "Node.js", "Vitest", "Rollup"],
    category: "Open Source Utility",
    githubLink: "https://github.com/dev-x-mohit/optikit",
    liveLink: "https://www.npmjs.com/package/optikit",
    liveLabel: "NPM Package",
    coverImage: "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782228414/portfolio_assets/mockup-carbook-mobile.webp",
    year: "2026"
  }
];
