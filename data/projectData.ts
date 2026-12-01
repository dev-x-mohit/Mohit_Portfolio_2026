export interface Project {
  id: string;
  slug?: string;
  featured?: boolean;
  title: string;
  year: string;
  category: string;
  summary: string;
  description: string;
  techStack: string[];
  accentColor: string;
  githubLink: string;
  liveLink: string;
  coverImage: string;
  codeSnippet: string;

  stats: {
    commits: number;
    stars: number;
    topLanguage: string;
    issues: number;
  };
  type: 'web' | 'mobile' | 'both';
  features: string[];
  screenshots?: string[];
  apkLink?: string;
  npmLink?: string;
  status?: string;

  // Structured dev insight fields
  learned?: string[];       // Key skills / concepts learned
  challenges?: string[];    // Problems faced and how solved
  techEvolution?: string[]; // Tech decisions, pivots, or changes made
}


export const projects: Project[] = [
  {
    "id": "feat-10",
    "slug": "soloflow",
    "featured": true,
    "title": "Soloflow",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A freelancer client portal with GPT-4o proposal streaming and Razorpay webhook settlements.\n",
    "description": "# Soloflow\n\nI built Soloflow so freelancers can handle clients and invoices without stitching four separate tools together. It runs on Next.js 16 with Prisma 7 on PostgreSQL.\n\nProposals stream live from GPT-4o. Razorpay webhooks verify payments automatically so you don't chase status updates.\n",
    "techStack": [
      "Next.js 16",
      "React 19",
      "Prisma 7",
      "PostgreSQL",
      "NextAuth v5",
      "Razorpay",
      "OpenAI API",
      "Tailwind CSS v4"
    ],
    "accentColor": "#16A34A",
    "githubLink": "https://github.com/dev-x-mohit/soloflow",
    "liveLink": "https://soloflow-invoice.vercel.app",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/desktop_latest.png",
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/desktop_latest.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/dashboard.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/ai-tools.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/invoice-builder.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099170/portfolio_2026/portfolio_projects/soloflow/clients.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/soloflow/projects.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/soloflow/time-logs.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/soloflow/mobile_latest.png"
    ],
    "type": "web",
    "stats": {
      "commits": 9,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "AI Proposal Generation\n",
      "Razorpay Integration\n",
      "Automated Time Logs\n",
      "Client Collaboration\n"
    ],
    "codeSnippet": "// AI Proposal Generation\nconst response = await openai.chat.completions.create({\n  model: \"gpt-4o\",\n  messages: [{ role: \"user\", content: prompt }],\n  stream: true,\n});",
    "learned": [
      "Streaming AI responses with OpenAI SDK and handling partial JSON\n",
      "Prisma ORM with PostgreSQL relations and optimistic UI updates\n",
      "NextAuth session management with role-based access control\n",
      "Razorpay webhook signature verification for secure payments\n"
    ],
    "challenges": [
      "Razorpay webhook delivery failures in dev, solved with ngrok tunneling\n",
      "Race condition in time-log auto-save, fixed with debounced mutation queuing\n",
      "AI proposal sometimes hallucinated client names, added context clamping in prompt\n",
      "PostgreSQL connection pool exhaustion under load, tuned Prisma pool config\n"
    ],
    "techEvolution": [
      "Switched from tRPC to Next.js Server Actions for simpler data mutations\n",
      "Moved from SQLite (dev) -> PostgreSQL (prod) mid-project for scale\n",
      "Replaced manual JWT auth with NextAuth to reduce boilerplate by 60%\n",
      "Added streaming UI after initial batch-response felt too slow\n"
    ]
  },
  {
    "id": "feat-12",
    "title": "OptiKit",
    "year": "2026",
    "category": "Algorithms & Utilities",
    "summary": "A zero-dependency TypeScript utility monorepo (1,280+ functions across 108 modules, 641 tests) plus a 29-tool MCP server on NPM.\n",
    "description": "# OptiKit\n\nI wrote OptiKit because heavy utility libraries bloat bundles and pull in third-party code you don't need. It's a zero-dependency TypeScript monorepo shipping 1,280+ pure functions across 108 isomorphic modules, plus a 29-tool stdio MCP server.\n\nIt's 14 KB min+gzip and tree-shakeable. It passes 641 Vitest unit tests with a 100/100 Socket Security score on NPM (`@dev_x_mohit/opti-kit`).\n",
    "techStack": [
      "TypeScript",
      "TSup",
      "Vitest",
      "MCP",
      "NPM"
    ],
    "accentColor": "#D9480F",
    "githubLink": "https://github.com/dev-x-mohit/opti-kit",
    "liveLink": "https://opti-kit-showcase.vercel.app",
    "npmLink": "https://www.npmjs.com/package/@dev_x_mohit/opti-kit",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/desktop_latest.png",
    "type": "web",
    "status": "Open Source",
    "stats": {
      "commits": 65,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "Open Source on NPM & GitHub\n",
      "1,280+ Pure Utility Functions\n",
      "108 Isomorphic Modules & 641 Tests\n",
      "100/100 Socket Security Audit\n"
    ],
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/desktop_latest.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/playground.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/mcp.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/optikit/compare.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/tree-shaking.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/docs.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099169/portfolio_2026/portfolio_projects/optikit/mobile_latest.png"
    ],
    "codeSnippet": "// OptiKit: Custom Isomorphic safeStorage\nexport const safeStorage = {\n  getItem(key: string) {\n    if (typeof window === 'undefined') return null;\n    try {\n      const item = window.localStorage.getItem(key);\n      return item ? JSON.parse(item) : null;\n    } catch { return null; }\n  }\n};",
    "learned": [
      "Designing clean API boundaries for standalone distribution\n",
      "Optimizing bundler configurations for simultaneous CJS/ESM compilation\n",
      "Setting up complete unit test suites with Vitest\n"
    ],
    "challenges": [
      "Ensuring isomorphic code compatibility preventing crash triggers under Server-Side Rendering (SSR) environments.\n",
      "Configuring typing export condition precedence so consumers resolve typings first.\n"
    ],
    "techEvolution": [
      "Developed hand-crafted utilities to replace heavy lodash/ramda function bundles.\n",
      "Used TSup (esbuild-based compiler) to optimize final bundle sizes down to 38KB.\n"
    ]
  },
  {
    "id": "feat-9",
    "title": "Splitwiser",
    "year": "2026",
    "category": "Web & Mobile Apps",
    "summary": "A web and mobile expense splitter with receipt OCR, Splitwise OAuth import, plus graph-based debt minimization.",
    "description": "# Splitwiser\n\nI built Splitwiser for roommates and travel groups who're tired of messy spreadsheets. Snap a receipt and OCR pulls the line items, or import your old groups straight from Splitwise.\n\nA graph-based debt minimizer cuts down the transfers needed to settle up. It runs on React 19 web and Expo React Native, backed by Node.js on MongoDB with Firebase Auth.\n",
    "techStack": [
      "React Native",
      "React 19",
      "Tailwind CSS v4",
      "Vite",
      "Node.js",
      "Express",
      "MongoDB",
      "Firebase Auth",
      "Splitwise API"
    ],
    "accentColor": "#0D9488",
    "githubLink": "https://github.com/dev-x-mohit/splitsmart",
    "liveLink": "https://splitwiser-expense.vercel.app/",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/desktop_latest.png",
    "type": "both",
    "apkLink": "https://splitwiser-expense.vercel.app/splitsmart.apk",
    "stats": {
      "commits": 12,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "OCR Receipt Parsing\n",
      "Graph-Based Debt Reduction\n",
      "OAuth Data Migration\n",
      "Cross-Platform Sync\n"
    ],
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/desktop_latest.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099171/portfolio_2026/portfolio_projects/splitwiser/dashboard.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/groups.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/friends.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/profile.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099172/portfolio_2026/portfolio_projects/splitwiser/mobile_latest.png"
    ],
    "codeSnippet": "// Express API route for receipt OCR parsing\nrouter.post('/ocr', upload.single('file'), async (req, res) => {\n  const result = await ocrService.parseReceipt(req.file.buffer);\n  res.json({ merchant: result.merchant, total: result.total, items: result.items });\n});",
    "learned": [
      "Cross-platform development targeting web (React 19) and mobile (Expo) simultaneously\n",
      "Graph-based debt minimization using greedy algorithm to reduce transactions\n",
      "Splitwise OAuth 2.0 flow and migrating external user data into own schema\n",
      "Tesseract.js OCR tuning for receipt image quality and noise reduction\n"
    ],
    "challenges": [
      "Keeping React Native and React web state in sync over a shared API layer\n",
      "OCR accuracy dropped on low-res photos, added preprocessing pipeline\n",
      "Splitwise API rate limits during batch import, implemented exponential backoff\n",
      "Expo build size bloat, used metro bundler tree-shaking to cut 30% APK size\n"
    ],
    "techEvolution": [
      "Started with React Native Web but switched to a separate Vite/React 19 web app for performance\n",
      "Replaced local Tesseract with server-side OCR for better accuracy on mobile uploads\n",
      "Migrated state from Context API to Zustand after prop drilling became unmanageable\n",
      "Added Firebase Auth after initial custom JWT had session refresh bugs on mobile\n"
    ]
  },
  {
    "id": "feat-6",
    "title": "Nexus",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "An infinite visual canvas built with React Flow and Socket.io for real-time team brainstorming.\n",
    "description": "# Nexus\n\nBrowser whiteboards usually lag as soon as a few people edit at once. That's annoying. I built Nexus with React 19 and React Flow using tiny delta payloads over Socket.io so the canvas holds 60fps.\n\nThere's also a command palette plus Gemini AI node expansion when you want to branch out a diagram quickly.\n",
    "techStack": [
      "React 19",
      "React Flow",
      "Vite 7",
      "Tailwind CSS v4",
      "Socket.io",
      "Zustand",
      "Gemini AI"
    ],
    "accentColor": "#0EA5E9",
    "githubLink": "https://github.com/dev-x-mohit/nexus",
    "liveLink": "https://nexus-visuals.vercel.app/",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/nexus/desktop_latest.png",
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/nexus/desktop_latest.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/nexus/dashboard.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/nexus/discover.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/nexus/ranks.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099166/portfolio_2026/portfolio_projects/nexus/canvas.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099168/portfolio_2026/portfolio_projects/nexus/mobile_latest.png"
    ],
    "type": "web",
    "stats": {
      "commits": 37,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Collaborative Infinite Canvas\n",
      "Real-Time State Sync\n",
      "AI-Assisted Idea Expansion\n",
      "Command Palette Control\n"
    ],
    "codeSnippet": "// AI Collaborative Brainstorming Core\nconst handleAiChat = async (prompt) => {\n  setIsAiThinking(true);\n  try {\n    const res = await axios.post(`${API_BASE_URL}/ai/chat`, {\n      prompt,\n      mapContext: { nodes, edges },\n      graphId: id\n    });\n    const aiResponse = { role: 'model', content: res.data.text };\n    setAiMessages(prev => [...prev, aiResponse]);\n    if (res.data.suggestions) applyAiSuggestions(res.data.suggestions);\n  } finally {\n    setIsAiThinking(false);\n  }\n};",
    "learned": [
      "React Flow custom node types, handles and edge rendering for visual graph UIs\n",
      "Socket.io room management for scoped real-time collaboration without data leaks\n",
      "Gemini AI API with context injection, passing graph state as structured prompt context\n",
      "Command palette pattern (⌘K) built with downshift for keyboard-first UX\n"
    ],
    "challenges": [
      "Real-time cursor sync causing 60+ socket events/sec, throttled to 30fps with rAF\n",
      "AI node suggestions conflicting with manual edits in the same session, added optimistic lock\n",
      "React Flow re-rendering entire graph on every node move, memoized nodes and edges arrays\n"
    ],
    "techEvolution": [
      "Switched from Gemini 1.0 to Gemini 1.5 Flash mid-project for 4x faster response time\n",
      "Replaced Zustand with React Flow's internal state for node/edge management\n",
      "Added Tailwind v4 (alpha) to evaluate the new CSS-first config approach vs v3\n"
    ]
  },
  {
    "id": "feat-11",
    "title": "Stitch",
    "year": "2026",
    "category": "Mobile Apps",
    "summary": "A React Native real estate app with an offline demo mode and live EMI mortgage calculator for Jodhpur & Jaipur listings.\n",
    "description": "# Stitch\n\nI built Stitch with React Native on Expo SDK 52 using TypeScript and Appwrite. It includes category search plus an interactive EMI calculator.\n\nI added an offline demo mode too. Anyone can test the full flow even when there's no live backend connection.\n",
    "techStack": [
      "React Native",
      "Expo SDK 52",
      "TypeScript",
      "NativeWind",
      "Appwrite",
      "React Native Reanimated"
    ],
    "accentColor": "#D97706",
    "githubLink": "https://github.com/dev-x-mohit/stitch",
    "liveLink": "",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099173/portfolio_2026/portfolio_projects/stitch/banner.png",
    "type": "mobile",
    "stats": {
      "commits": 6,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "Offline Demo Mode\n",
      "Mortgage EMI Calculator\n",
      "Favorites Management\n",
      "Booking System\n"
    ],
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099173/portfolio_2026/portfolio_projects/stitch/banner.png"
    ],
    "codeSnippet": "// Offline demo mode — auto-fallback\nconst isMockMode = !process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;\nconst [user, setUser] = useState<MockUser | null>(\n  isMockMode ? mockUser : null\n);",
    "learned": [
      "Expo Router v4 file-based navigation with nested tab and stack layouts\n",
      "NativeWind v4 integration with custom Tailwind theme tokens for luxury design\n",
      "expo-blur BlurView for frosted glassmorphic floating tab bar\n",
      "Appwrite SDK with React Native for auth, database and file storage\n"
    ],
    "challenges": [
      "BlurView rendering differences between iOS, Android and web, used fallback solid bg for web\n",
      "Custom font loading order caused FOUT on first launch, fixed with SplashScreen.preventAutoHideAsync\n",
      "NativeWind dynamic class generation for active tab indicator, used inline style fallback\n",
      "Mortgage calculator precision, used toFixed(2) and Math.pow for accurate amortization\n"
    ],
    "techEvolution": [
      "Started with default Expo template teal theme, pivoted to Midnight & Amber Gold luxury design\n",
      "Replaced all custom PNG icons with @expo/vector-icons for scalability and clarity\n",
      "Switched from Rubik to Plus Jakarta Sans for a more premium geometric feel\n",
      "Added full offline mock data layer after realizing portfolio reviewers won't have Appwrite credentials\n"
    ]
  },
  {
    "id": "feat-1",
    "title": "Ekovym",
    "description": "I built Ekovym as a full-stack social media platform using React 19, Redux Toolkit, Material UI, Express 5, and MongoDB. Users can publish posts with media carousels via Cloudinary, react with emojis, and message in real time over Socket.io.\n\nI also wired up Speakeasy 2FA and web push notifications so account security and live alerts work out of the box.\n",
    "techStack": [
      "React 19",
      "Vite 6",
      "Material UI",
      "Redux Toolkit",
      "Tailwind CSS v4",
      "Socket.io",
      "Node.js",
      "MongoDB"
    ],
    "category": "Web Platforms",
    "status": "In Progress",
    "githubLink": "https://github.com/dev-x-mohit/ekovym",
    "liveLink": "https://ekovym.vercel.app/",
    "year": "2026",
    "features": [
      "Social Feed & Media Carousels\n",
      "Real-Time Chat & Notifications\n",
      "Cloudinary Uploads & 2FA\n"
    ],
    "stats": {
      "commits": 45,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/ekovym/desktop_latest.png",
    "screenshots": [
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099167/portfolio_2026/portfolio_projects/ekovym/desktop_latest.png",
      "https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099166/portfolio_2026/portfolio_projects/ekovym/mobile_latest.png"
    ],
    "accentColor": "#D94F3D",
    "summary": "A full-stack social media platform I built with React 19, Express 5, MongoDB, and Socket.io featuring live feeds, chat, Cloudinary media, plus 2FA.",
    "codeSnippet": "// Ekovym: Real-time Workspace Sync\nimport { useEffect, useState } from 'react';\nimport { io } from 'socket.io-client';\n\nexport function useWorkspaceSync(workspaceId) {\n  const [data, setData] = useState(null);\n\n  useEffect(() => {\n    const socket = io('https://api.ekovym.com');\n    socket.emit('join_workspace', workspaceId);\n    \n    socket.on('workspace_update', (newData) => {\n      setData(newData);\n    });\n\n    return () => socket.disconnect();\n  }, [workspaceId]);\n\n  return data;\n}",
    "type": "web",
    "learned": [
      "Managing feed, notifications and chat state cleanly in Redux Toolkit\n",
      "Handling Cloudinary media uploads with Multer on Express 5\n",
      "Implementing TOTP two-factor auth with Speakeasy and web-push alerts\n"
    ],
    "challenges": [
      "Keeping Socket.io chat and notification events synced without duplicate renders.\n",
      "Coordinating optimistic like/comment updates with MongoDB persistence.\n"
    ],
    "techEvolution": [
      "Moved from local component state to Redux Toolkit for cross-feed state updates.\n",
      "Added Socket.io and web-push on top of REST endpoints for live social interactions.\n"
    ]
  },
  {
    "id": "feat-2",
    "title": "NotemeNow",
    "year": "2025",
    "category": "Web Platforms",
    "summary": "An installable React and Firebase PWA for quick notes with offline persistence and cross-device sync.\n",
    "description": "# NotemeNow\n\nI wanted a notes app that opens fast and still works when Wi-Fi drops. NotemeNow runs as an installable PWA using React with Firebase.\n\nNotes cache locally. They sync across your devices as soon as you're back online.\n",
    "techStack": [
      "React",
      "Firebase",
      "PWA",
      "Vercel"
    ],
    "accentColor": "#f59e0b",
    "githubLink": "https://github.com/dev-x-mohit/notes-app",
    "liveLink": "https://notemenow.vercel.app",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/v1771612374/portfolio_projects/cover_feat-2.png",
    "type": "web",
    "stats": {
      "commits": 10,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Offline-First Architecture\n",
      "Markdown Rendering\n",
      "Cross-Device Sync\n",
      "PWA Installability\n"
    ],
    "codeSnippet": "// Offline Sync Logic\nuseEffect(() => {\n  const unsubscribe = onSnapshot(collection(db, \"notes\"), \n    (snapshot) => {\n      const source = snapshot.metadata.hasPendingWrites ? \"Local\" : \"Server\";\n      console.log(\"Source: \", source);\n      setNotes(snapshot.docs.map(doc => doc.data()));\n    },\n    (error) => {\n      console.error(\"Sync failed: \", error);\n      loadFromLocalStorage();\n    }\n  );\n  return () => unsubscribe();\n}, []);",
    "learned": [
      "Firebase Firestore real-time listeners and snapshot metadata for pending writes\n",
      "PWA service workers, caching strategies (cache-first vs network-first)\n",
      "Conflict resolution when offline edits collide with server state\n",
      "Markdown rendering in React with sanitization to prevent XSS\n"
    ],
    "challenges": [
      "Offline edits conflicting with server writes on reconnect, used last-write-wins with timestamps\n",
      "Service worker cache invalidation after deployment, added cache versioning\n",
      "Firestore security rules too permissive in early builds, tightened with UID-based rules\n"
    ],
    "techEvolution": [
      "Switched from localStorage-only to Firebase for cross-device sync\n",
      "Added PWA manifest and service worker after users requested offline access\n",
      "Replaced custom markdown parser with marked.js for spec-compliant rendering\n"
    ]
  },
  {
    "id": "feat-3",
    "title": "SnapNews",
    "year": "2025",
    "category": "Frontend Projects",
    "summary": "A Next.js news aggregator using NewsAPI with category filters and infinite scroll.\n",
    "description": "# SnapNews\n\nSnapNews pulls global headlines from NewsAPI into a fast, filterable feed. I built it with Next.js and Framer Motion, adding lazy-loaded infinite scroll plus a dark mode toggle that's easy on the eyes at night.\n",
    "techStack": [
      "Next.js",
      "NewsAPI",
      "Framer Motion"
    ],
    "accentColor": "#ef4444",
    "githubLink": "https://github.com/dev-x-mohit/SnapNews",
    "liveLink": "https://snap-news-phi.vercel.app/",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/portfolio_projects/cover_feat-3.png",
    "type": "web",
    "stats": {
      "commits": 5,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Advanced Category Filtering\n",
      "Infinite Scroll & Lazy Loading\n",
      "Responsive Grid Layout\n",
      "Dark Mode Support\n"
    ],
    "codeSnippet": "// Dynamic Article Filtering\nexport const getFilteredNews = async (category: string, query: string) => {\n  const params = new URLSearchParams({\n    apiKey: process.env.NEWS_API_KEY,\n    category,\n    q: query,\n    language: 'en'\n  });\n  \n  const res = await fetch(`https://newsapi.org/v2/top-headlines?${params}`);\n  if (!res.ok) throw new Error('Failed to fetch news');\n  return res.json();\n};",
    "learned": [
      "Next.js SSR with getServerSideProps for SEO-ready news pages\n",
      "Third-party REST API integration with rate limit handling\n",
      "Infinite scroll using IntersectionObserver without external libraries\n",
      "URL-based filter state to make searches shareable via link\n"
    ],
    "challenges": [
      "NewsAPI blocks browser requests in production, had to proxy via Next.js API routes\n",
      "Infinite scroll causing duplicate articles on rapid scroll, fixed with request deduplication\n",
      "Category filter and search query conflicting, added query param priority logic\n"
    ],
    "techEvolution": [
      "Replaced client-side fetch with Next.js API routes to hide API key and bypass CORS\n",
      "Added Framer Motion animations after initial page felt too static\n",
      "Upgraded from Pages Router to App Router partway through development\n"
    ]
  },
  {
    "id": "feat-4",
    "title": "TxtXpert",
    "year": "2024",
    "category": "Algorithms & Utilities",
    "summary": "A client-side text analysis tool for sentiment scoring, readability checks, and regex testing.\n",
    "description": "# TxtXpert\n\nI built TxtXpert with JavaScript and NLP.js so writers and devs can run quick text checks locally. It scores sentiment and readability, and includes a live regex sandbox that doesn't need a backend.\n",
    "techStack": [
      "JavaScript",
      "NLP.js",
      "Regex"
    ],
    "accentColor": "#10b981",
    "githubLink": "https://github.com/dev-x-mohit/Txt-Xpert",
    "liveLink": "https://codepen.io/dev-x-mohit/full/mdNjKee",
    "coverImage": "https://res.cloudinary.com/dhjkbcdfm/image/upload/portfolio_projects/cover_feat-4.png",
    "type": "web",
    "stats": {
      "commits": 10,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Sentiment Analysis Algo\n",
      "Readability Scoring\n",
      "Keyword Extraction\n",
      "Regex Testing Sandbox\n"
    ],
    "codeSnippet": "// Sentiment Analysis Core\nfunction analyzeSentiment(text) {\n  const words = text.toLowerCase().match(/\bw+\b/g);\n  let score = 0;\n  words.forEach(word => {\n    if (positiveList.includes(word)) score += 1;\n    if (negativeList.includes(word)) score -= 1;\n  });\n  return {\n    score,\n    verdict: score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Neutral'\n  };\n}",
    "learned": [
      "NLP fundamentals, tokenization, stemming and lexicon-based sentiment scoring\n",
      "Regex patterns for complex text extraction and word boundary detection\n",
      "Flesch-Kincaid readability algorithm implementation from scratch\n",
      "Real-time DOM manipulation without React for performance-critical text analysis\n"
    ],
    "challenges": [
      "Sentiment scoring inaccurate for negations (e.g. 'not bad'), added bigram context window\n",
      "Performance lag on large text blocks, moved analysis to Web Worker\n",
      "Regex catastrophic backtracking on malformed input, rewrote patterns with possessive quantifiers\n"
    ],
    "techEvolution": [
      "Started with a simple word count tool, evolved into a full NLP suite\n",
      "Dropped NLP.js dependency in favour of hand-tuned lexicon for smaller bundle size\n",
      "Added Web Worker offloading after UI froze on 10k+ word inputs\n"
    ]
  },
  {
    "id": "proj-24",
    "title": "GudGig",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A freelance marketplace and gig app I built with TypeScript and Radix UI across 71 commits.",
    "description": "# GudGig\n\nI've spent 71 commits building GudGig in TypeScript and Radix UI. Clients post scoped gigs, review proposals, and track milestones from one dashboard.\n\nI used Radix dialogs and menus so keyboard navigation works everywhere. No custom focus-trap hacks.",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Radix UI",
      "Tailwind CSS"
    ],
    "accentColor": "#6366F1",
    "githubLink": "https://github.com/dev-x-mohit/gudgig",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/gudgig",
    "type": "web",
    "stats": {
      "commits": 71,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "Gig Marketplace\n",
      "Proposal Workflows\n",
      "Accessible Radix Modals\n",
      "Client & Freelancer Views\n"
    ],
    "codeSnippet": "// GudGig (TypeScript)\n// Repo: https://github.com/dev-x-mohit/gudgig",
    "learned": [
      "Composing accessible dialogs, menus and avatars with Radix UI primitives\n",
      "Managing multi-role form validation in TypeScript across 71 commits\n",
      "Designing clear status pipelines for active freelance contracts\n"
    ],
    "challenges": [
      "Keeping modal focus restoration intact across nested action menus. Handled with Radix portal boundaries.\n",
      "Balancing dense project metadata on smaller laptop screens without clipping.\n"
    ],
    "techEvolution": [
      "Replaced hand-rolled dropdowns with Radix UI primitives for keyboard accessibility\n",
      "Refactored shared form state into typed helper hooks\n"
    ]
  },
  {
    "id": "proj-26",
    "title": "Syncr Chat",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A real-time MERN chat app with Socket.io messaging and JWT auth.",
    "description": "# Syncr Chat\n\nI built Syncr Chat on MongoDB, Express, React, and Socket.io (8 commits). Messages land instantly across active rooms, while HTTP-only JWT cookies and bcryptjs handle login security.\n\nI went with a violet glassmorphism layout so active threads stay easy to scan.",
    "techStack": [
      "React",
      "Express",
      "MongoDB",
      "Socket.io",
      "JWT"
    ],
    "accentColor": "#8B5CF6",
    "githubLink": "https://github.com/dev-x-mohit/syncr-chat",
    "liveLink": "https://syncr-chat.vercel.app",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/syncr-chat",
    "type": "web",
    "stats": {
      "commits": 8,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Real-Time Socket.io Rooms\n",
      "JWT & Bcrypt Auth\n",
      "Online Presence Indicators\n",
      "Glassmorphism UI\n"
    ],
    "codeSnippet": "// Syncr Chat (JavaScript)\n// Repo: https://github.com/dev-x-mohit/syncr-chat",
    "learned": [
      "Wiring Socket.io rooms alongside Express REST endpoints\n",
      "Securing cookie-based JWT sessions with bcryptjs password hashing\n",
      "Handling optimistic message rendering before server ack\n"
    ],
    "challenges": [
      "Preventing duplicate message renders when reconnecting a dropped socket.\n",
      "Keeping scroll position anchored to the latest message on mobile viewports.\n"
    ],
    "techEvolution": [
      "Added cookie-parser and HTTP-only JWT flow instead of storing tokens in localStorage\n",
      "Moved socket event listeners into a dedicated React hook\n"
    ]
  },
  {
    "id": "proj-27",
    "title": "Boardify",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A cloud MERN Kanban board with drag-and-drop columns and an ocean-teal UI.",
    "description": "# Boardify\n\nI built Boardify on the MERN stack (7 commits) so small teams can move tasks across columns without heavy project-management bloat. Board state saves straight to MongoDB.\n\nIt's live on Vercel in an ocean-teal palette.",
    "techStack": [
      "MongoDB",
      "Express",
      "React",
      "Node.js"
    ],
    "accentColor": "#0D9488",
    "githubLink": "https://github.com/dev-x-mohit/boardify",
    "liveLink": "https://boardify-swart.vercel.app",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/boardify",
    "type": "web",
    "stats": {
      "commits": 7,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Kanban Columns\n",
      "Task Priority Tagging\n",
      "MongoDB Persistence\n",
      "Cloud Board Sync\n"
    ],
    "codeSnippet": "// Boardify (JavaScript)\n// Repo: https://github.com/dev-x-mohit/boardify",
    "learned": [
      "Modeling ordered Kanban columns and task positions in MongoDB\n",
      "Deploying a split MERN frontend and API cleanly to Vercel\n",
      "Keeping drag-and-drop state responsive before API confirmation\n"
    ],
    "challenges": [
      "Recomputing column order cleanly when cards move between lists.\n",
      "Handling CORS and environment config between local dev and Vercel.\n"
    ],
    "techEvolution": [
      "Refined card density and teal contrast after early dark-mode tests felt cramped\n"
    ]
  },
  {
    "id": "proj-28",
    "title": "Nexo Shop",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A full-stack MERN e-commerce store with cart state, auth, and compressed Express APIs.",
    "description": "# Nexo Shop\n\nNexo Shop is a full-stack store I built with Node.js, Express, MongoDB, and React (7 commits). It handles user accounts with bcrypt and compresses Express JSON payloads.\n\nFast catalog filtering, warm amber UI.",
    "techStack": [
      "MongoDB",
      "Express",
      "React",
      "Node.js",
      "JWT"
    ],
    "accentColor": "#D97706",
    "githubLink": "https://github.com/dev-x-mohit/nexo-shop",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/nexo-shop",
    "type": "web",
    "stats": {
      "commits": 7,
      "stars": 1,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Product Catalog & Filters\n",
      "Persistent Shopping Cart\n",
      "Bcrypt User Auth\n",
      "Compressed Express API\n"
    ],
    "codeSnippet": "// Nexo Shop (JavaScript)\n// Repo: https://github.com/dev-x-mohit/nexo-shop",
    "learned": [
      "Adding Express compression middleware and cookie-parser for faster API responses\n",
      "Designing MongoDB schemas for products, carts and user orders\n",
      "Handling protected checkout routes with token verification\n"
    ],
    "challenges": [
      "Keeping cart totals consistent between client state and server validation.\n",
      "Handling CORS across local dev ports cleanly.\n"
    ],
    "techEvolution": [
      "Added Express compression middleware to shrink catalog JSON payloads\n"
    ]
  },
  {
    "id": "proj-30",
    "title": "CodeHug",
    "year": "2026",
    "category": "Web Platforms",
    "summary": "A Next.js and Neon serverless Postgres app with theme switching and Vercel Analytics.",
    "description": "# CodeHug\n\nI built CodeHug with Next.js, TypeScript, and `@neondatabase/serverless` (5 commits). Pairing Neon's HTTP driver with `next-themes` and Vercel Analytics keeps cold starts low.\n\nIt's live on Vercel.",
    "techStack": [
      "Next.js",
      "TypeScript",
      "NeonDB",
      "Vercel Analytics"
    ],
    "accentColor": "#2563EB",
    "githubLink": "https://github.com/dev-x-mohit/codehug",
    "liveLink": "https://codehug.vercel.app",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/codehug",
    "type": "web",
    "stats": {
      "commits": 5,
      "stars": 1,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "Neon Serverless Postgres\n",
      "Theme Switching\n",
      "Vercel Analytics\n",
      "Next.js App Router\n"
    ],
    "codeSnippet": "// CodeHug (TypeScript)\n// Repo: https://github.com/dev-x-mohit/codehug",
    "learned": [
      "Querying Neon Postgres over HTTP/serverless drivers from Next.js\n",
      "Preventing theme flash on load with next-themes\n",
      "Tracking page vitals via @vercel/analytics\n"
    ],
    "challenges": [
      "Configuring serverless database pooling without exhausting connections in dev.\n"
    ],
    "techEvolution": [
      "Switched to @neondatabase/serverless for edge-compatible Postgres queries\n"
    ]
  },
  {
    "id": "proj-31",
    "title": "Quotes API",
    "year": "2026",
    "category": "Algorithms & Utilities",
    "summary": "A TypeScript serverless REST API on Vercel serving filtered quotes.",
    "description": "# Quotes API\n\nI built Quotes API with TypeScript and `@vercel/node` (7 commits) as a lightweight serverless endpoint. You can fetch random quotes or filter by topic with low latency.\n\nNo heavy server framework. Just typed handlers.",
    "techStack": [
      "TypeScript",
      "Vercel Serverless",
      "Node.js",
      "REST API"
    ],
    "accentColor": "#14B8A6",
    "githubLink": "https://github.com/dev-x-mohit/quotes-api",
    "liveLink": "https://quotes-api-silk.vercel.app",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/quotes-api",
    "type": "web",
    "stats": {
      "commits": 7,
      "stars": 0,
      "topLanguage": "TypeScript",
      "issues": 0
    },
    "features": [
      "Serverless TypeScript Handlers\n",
      "Random & Filtered Endpoints\n",
      "Zero-Framework Footprint\n",
      "Live JSON Docs\n"
    ],
    "codeSnippet": "// Quotes API (TypeScript)\n// Repo: https://github.com/dev-x-mohit/quotes-api",
    "learned": [
      "Writing typed serverless functions with @vercel/node\n",
      "Setting clean CORS and cache-control headers for public JSON APIs\n"
    ],
    "challenges": [
      "Keeping cold-start bundle size tiny by avoiding unnecessary runtime packages.\n"
    ],
    "techEvolution": [
      "Replaced Express boilerplate with direct @vercel/node serverless handlers\n"
    ]
  },
  {
    "id": "proj-44",
    "title": "A* Labyrinth: Neon Runner",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D cyberpunk pathfinding game powered by A* search on a live grid.",
    "description": "# A* Labyrinth: Neon Runner\n\nI built A* Labyrinth in plain JS (5 commits). Navigate a neon grid while A* pathfinding routes around moving walls in real time.\n\nNo frameworks. Just canvas.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#22D3EE",
    "githubLink": "https://github.com/dev-x-mohit/astar-neon-runner",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/astar-neon-runner",
    "type": "web",
    "stats": {
      "commits": 5,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// A* Labyrinth: Neon Runner (JavaScript)\n// Repo: https://github.com/dev-x-mohit/astar-neon-runner",
    "learned": [
      "Implementing A* Labyrinth logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-45",
    "title": "Binary Sniper",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D tactical range-finder game that teaches binary search through target narrowing.",
    "description": "# Binary Sniper\n\nYou've got a hidden target and a shrinking range. Every shot halves the search interval, turning binary search into a fast 2D arcade loop I built in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#F43F5E",
    "githubLink": "https://github.com/dev-x-mohit/binary-sniper-range",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/binary-sniper-range",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Binary Sniper (JavaScript)\n// Repo: https://github.com/dev-x-mohit/binary-sniper-range",
    "learned": [
      "Implementing Binary Sniper logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-46",
    "title": "Boids Sky Flock",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D flocking sandbox simulating Craig Reynolds' boids steering rules.",
    "description": "# Boids Sky Flock\n\nWatch autonomous flocks steer around wind currents and obstacles using Craig Reynolds' separation and alignment rules. I built it in vanilla JS (6 commits). It's 60fps in the browser.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#38BDF8",
    "githubLink": "https://github.com/dev-x-mohit/boids-sky-flock",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/boids-sky-flock",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Boids Sky Flock (JavaScript)\n// Repo: https://github.com/dev-x-mohit/boids-sky-flock",
    "learned": [
      "Implementing Boids Sky Flock logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-47",
    "title": "Conway's Bio-Lab",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D Conway's Game of Life cellular automaton lab with interactive pattern seeding.",
    "description": "# Conway's Bio-Lab\n\nSeed gliders and oscillators on a fast HTML5 canvas running Conway's cellular rules. I wrote the simulation loop from scratch in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#10B981",
    "githubLink": "https://github.com/dev-x-mohit/conway-biolab-sim",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/conway-biolab-sim",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Conway's Bio-Lab (JavaScript)\n// Repo: https://github.com/dev-x-mohit/conway-biolab-sim",
    "learned": [
      "Implementing Conway's Bio-Lab logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-48",
    "title": "Dijkstra's Courier",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D transit-dispatch game visualizing Dijkstra's shortest-path algorithm.",
    "description": "# Dijkstra's Courier\n\nRoute couriers across traffic-weighted city nodes while watching Dijkstra's algorithm relax edges step by step. Built in vanilla JS across 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#F59E0B",
    "githubLink": "https://github.com/dev-x-mohit/dijkstra-courier",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/dijkstra-courier",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Dijkstra's Courier (JavaScript)\n// Repo: https://github.com/dev-x-mohit/dijkstra-courier",
    "learned": [
      "Implementing Dijkstra's Courier logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-49",
    "title": "Elastic Pool Physics",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D billiards and elastic collision simulator with momentum conservation.",
    "description": "# Elastic Pool Physics\n\nStrike cue balls across a friction-tuned table with impulse-based 2D elastic collisions. I didn't use a physics engine here, just raw vector math in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#14B8A6",
    "githubLink": "https://github.com/dev-x-mohit/elastic-pool-physics",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/elastic-pool-physics",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Elastic Pool Physics (JavaScript)\n// Repo: https://github.com/dev-x-mohit/elastic-pool-physics",
    "learned": [
      "Implementing Elastic Pool Physics logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-50",
    "title": "Flood-Fill Chromatics",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D Pop-Art graph puzzle built around BFS and DFS flood-fill merging.",
    "description": "# Flood-Fill Chromatics\n\nUnify a mosaic within a strict move budget by triggering flood-fill waves across adjacent color regions. Six commits of pure HTML5 Canvas.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#EC4899",
    "githubLink": "https://github.com/dev-x-mohit/flood-fill-chromatics",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/flood-fill-chromatics",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Flood-Fill Chromatics (JavaScript)\n// Repo: https://github.com/dev-x-mohit/flood-fill-chromatics",
    "learned": [
      "Implementing Flood-Fill Chromatics logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-51",
    "title": "FSM Guard Chase",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D tactical stealth game driven by Finite State Machine AI guards.",
    "description": "# FSM Guard Chase\n\nOutmaneuver patrolling guards that flip between Patrol, Alert, and Chase states. I wired the state machine in vanilla JS (6 commits).",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#EF4444",
    "githubLink": "https://github.com/dev-x-mohit/fsm-guard-chase",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/fsm-guard-chase",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// FSM Guard Chase (JavaScript)\n// Repo: https://github.com/dev-x-mohit/fsm-guard-chase",
    "learned": [
      "Implementing FSM Guard Chase logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-52",
    "title": "Hanoi Rush",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D Tower of Hanoi recursive puzzle with move tracking and hints.",
    "description": "# Hanoi Rush\n\nSolve classic Tower of Hanoi stacks under move limits while watching recursive disk transfers play out live. Built in 6 commits with zero dependencies.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#A855F7",
    "githubLink": "https://github.com/dev-x-mohit/hanoi-rush-zen",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/hanoi-rush-zen",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Hanoi Rush (JavaScript)\n// Repo: https://github.com/dev-x-mohit/hanoi-rush-zen",
    "learned": [
      "Implementing Hanoi Rush logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-53",
    "title": "Knapsack Vault",
    "year": "2026",
    "category": "Games",
    "summary": "A Noir heist puzzle built around the 0/1 Knapsack dynamic programming problem.",
    "description": "# Knapsack Vault\n\nPack the highest-value loot into a weight-limited bag, then compare your haul against the DP optimal solution. I built this Noir puzzle in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#EAB308",
    "githubLink": "https://github.com/dev-x-mohit/knapsack-vault-heist",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/knapsack-vault-heist",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Knapsack Vault (JavaScript)\n// Repo: https://github.com/dev-x-mohit/knapsack-vault-heist",
    "learned": [
      "Implementing Knapsack Vault logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-54",
    "title": "LCS Codebreaker",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D cipher-cracking game powered by Longest Common Subsequence DP.",
    "description": "# LCS Codebreaker\n\nDecode intercepted strings by aligning matching character subsequences on an interactive DP matrix. Pure JS, 6 commits, zero bloat.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#06B6D4",
    "githubLink": "https://github.com/dev-x-mohit/lcs-codebreaker",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/lcs-codebreaker",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// LCS Codebreaker (JavaScript)\n// Repo: https://github.com/dev-x-mohit/lcs-codebreaker",
    "learned": [
      "Implementing LCS Codebreaker logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-55",
    "title": "MST Grid Linker",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D CAD power-grid puzzle built around Minimum Spanning Tree algorithms.",
    "description": "# MST Grid Linker\n\nWire every substation at the lowest cable cost using Kruskal and Prim minimum spanning tree logic. I built the CAD canvas in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#3B82F6",
    "githubLink": "https://github.com/dev-x-mohit/mst-grid-linker",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/mst-grid-linker",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// MST Grid Linker (JavaScript)\n// Repo: https://github.com/dev-x-mohit/mst-grid-linker",
    "learned": [
      "Implementing MST Grid Linker logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-56",
    "title": "Nim-XOR Duel",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D strategy duel built around the Nim-sum (XOR) winning invariant.",
    "description": "# Nim-XOR Duel\n\nFace an optimal AI opponent in Nim piles and see how XOR nim-sums decide every winning move. Built in vanilla JS (6 commits).",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#8B5CF6",
    "githubLink": "https://github.com/dev-x-mohit/nim-xor-duel",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/nim-xor-duel",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Nim-XOR Duel (JavaScript)\n// Repo: https://github.com/dev-x-mohit/nim-xor-duel",
    "learned": [
      "Implementing Nim-XOR Duel logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-57",
    "title": "Quadtree Swarm",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D bioluminescent spatial-partitioning simulation powered by a live Quadtree.",
    "description": "# Quadtree Swarm\n\nTrack hundreds of moving particles with real-time Quadtree bounding-box subdivisions and collision queries. Runs at 60fps in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#34D399",
    "githubLink": "https://github.com/dev-x-mohit/quadtree-swarm",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/quadtree-swarm",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Quadtree Swarm (JavaScript)\n// Repo: https://github.com/dev-x-mohit/quadtree-swarm",
    "learned": [
      "Implementing Quadtree Swarm logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-58",
    "title": "Raycast Stealth",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D top-down stealth game with real-time raycasted line-of-sight cones.",
    "description": "# Raycast Stealth\n\nSlip past security spotlights computed with 2D ray-segment intersection against level walls. I wrote the raycaster from scratch in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#F97316",
    "githubLink": "https://github.com/dev-x-mohit/raycast-stealth-2d",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/raycast-stealth-2d",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Raycast Stealth (JavaScript)\n// Repo: https://github.com/dev-x-mohit/raycast-stealth-2d",
    "learned": [
      "Implementing Raycast Stealth logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-59",
    "title": "Sort Stacker",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D Vaporwave sorting algorithm arcade comparing classic sorts.",
    "description": "# Sort Stacker\n\nStack and race sorting passes on a neon canvas to see swap counts and time complexity side by side. Built in 6 commits.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#EC4899",
    "githubLink": "https://github.com/dev-x-mohit/sort-stacker-arcade",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/sort-stacker-arcade",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Sort Stacker (JavaScript)\n// Repo: https://github.com/dev-x-mohit/sort-stacker-arcade",
    "learned": [
      "Implementing Sort Stacker logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-60",
    "title": "Topo-Sort Reactor",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D nuclear reactor boot-sequence puzzle powered by Kahn's topological sort.",
    "description": "# Topo-Sort Reactor\n\nActivate interdependent reactor subsystems in valid DAG order without triggering dependency deadlocks. I built it in plain JS (6 commits).",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#22C55E",
    "githubLink": "https://github.com/dev-x-mohit/topo-sort-reactor",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/topo-sort-reactor",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Topo-Sort Reactor (JavaScript)\n// Repo: https://github.com/dev-x-mohit/topo-sort-reactor",
    "learned": [
      "Implementing Topo-Sort Reactor logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-61",
    "title": "Verlet Bridge",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D structural engineering lab using Verlet integration and distance constraints.",
    "description": "# Verlet Bridge\n\nBuild truss bridges and stress-test them under gravity using Verlet particle physics and stick constraints. Six commits, zero external libraries.",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#0EA5E9",
    "githubLink": "https://github.com/dev-x-mohit/verlet-bridge-physics",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/verlet-bridge-physics",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// Verlet Bridge (JavaScript)\n// Repo: https://github.com/dev-x-mohit/verlet-bridge-physics",
    "learned": [
      "Implementing Verlet Bridge logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  },
  {
    "id": "proj-62",
    "title": "WFC Island Architect",
    "year": "2026",
    "category": "Games",
    "summary": "A 2D isometric cartography game powered by Wave Function Collapse.",
    "description": "# WFC Island Architect\n\nGenerate coherent coastlines and villages tile-by-tile using Wave Function Collapse entropy rules. Built in HTML5 Canvas (6 commits).",
    "techStack": [
      "JavaScript",
      "HTML5 Canvas",
      "CSS3",
      "Algorithms"
    ],
    "accentColor": "#10B981",
    "githubLink": "https://github.com/dev-x-mohit/wfc-island-architect",
    "liveLink": "",
    "coverImage": "https://opengraph.githubassets.com/1/dev-x-mohit/wfc-island-architect",
    "type": "web",
    "stats": {
      "commits": 6,
      "stars": 0,
      "topLanguage": "JavaScript",
      "issues": 0
    },
    "features": [
      "Zero-Dependency JS\n",
      "60fps HTML5 Canvas\n",
      "Interactive Algorithm Viz\n",
      "Playable Browser Loop\n"
    ],
    "codeSnippet": "// WFC Island Architect (JavaScript)\n// Repo: https://github.com/dev-x-mohit/wfc-island-architect",
    "learned": [
      "Implementing WFC Island Architect logic from scratch in vanilla JavaScript\n",
      "Rendering crisp 60fps 2D canvas visuals with requestAnimationFrame\n"
    ],
    "challenges": [
      "Keeping canvas coordinates and hit-testing sharp across high-DPI displays.\n"
    ],
    "techEvolution": [
      "Decoupled simulation step logic from canvas draw calls for steady frame pacing\n"
    ]
  }
];

export const projectPortfolioStats = {
  "totalProjects": 34,
  "totalCommits": 417,
  "totalStars": 14,
  "totalIssues": 0,
  "languages": {
    "TypeScript": 7,
    "JavaScript": 27
  },
  "categories": {
    "Web Platforms": 9,
    "Algorithms & Utilities": 3,
    "Web & Mobile Apps": 1,
    "Mobile Apps": 1,
    "Frontend Projects": 1,
    "Games": 19
  }
} as const;
