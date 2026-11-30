# MCP Integration & Development Workflow

This document defines the audited Model Context Protocol (MCP) toolchain for the **Mohit Portfolio 2026** Next.js + React Three Fiber project, organized by development phase with least-privilege permissions, verification results, and fallbacks.

---

## 1. Audited MCP Inventory & Verification Results

All checks below were executed read-only against the current Antigravity IDE environment without modifying existing configuration files or exposing credentials.

| Server / Tool | Status | Verification Result | Available Tools (Summary) |
| :--- | :--- | :--- | :--- |
| **`figma_figma`** | Connected & Verified | `whoami` succeeded (Plan: starter, `code_layers_enabled: true`) | `get_design_context`, `get_variable_defs`, `get_screenshot`, `get_metadata`, `search_design_system`, `use_figma`, `get_code_connect_map`, `whoami` (35+ tools) |
| **`playwright`** | Connected & Verified | `browser_tabs` (`list`) succeeded (returned tab `0: about:blank`) | `browser_navigate`, `browser_snapshot`, `browser_take_screenshot`, `browser_resize`, `browser_click`, `browser_fill_form`, `browser_console_messages`, `browser_network_requests` (22 tools) |
| **`watermelon`** | Connected (Optional UI) | `catalog_summary` succeeded (`516` components, `189` blocks) | `search`, `get_component`, `get_inspiration`, `compose_page`, `list_categories`, `catalog_summary` (8 tools) |
| **`postgres`** | Connected (Out of Scope) | `query` (`SELECT 1 AS ok;`) succeeded (`[{ "ok": 1 }]`) | `query` (1 tool — not required for static portfolio routes) |
| **`chrome_devtools`** | **Plugin Installed** (`chrome-devtools-plugin`), MCP tools inactive in current session | Plugin installed (`antigravity-plugins-official/plugin/chrome-devtools-plugin`) with 33 schemas in `mcp/chrome_devtools`; `list_pages` reported tool not enabled in current session (restart/reload session or attach Chrome with remote debugging) | `lighthouse_audit`, `performance_start_trace`, `performance_stop_trace`, `performance_analyze_insight`, `take_heapsnapshot`, `list_network_requests`, `list_console_messages`, `get_css_styles` |
| **`context7_context7`** | **Connected & Verified** | `resolve-library-id` (`next.js`) succeeded (resolved `/vercel/next.js`, `/websites/nextjs`) | `resolve-library-id`, `query-docs` |
| **`github`** | **Not Configured** | Not present in `mcp/` or active `<mcp_servers>` | Repository, issue, branch, and pull-request management tools |
| **`stripe_stripe`** | Pending Sign-In (**Excluded**) | Waiting on user OAuth sign-in | Excluded — unnecessary for this portfolio workflow |
| **Built-in `search_web`** | Active (IDE Native) | Verified via live web queries | Built-in web search (covers Research phase without an extra MCP) |

---

## 2. Phase-by-Phase MCP Mapping

Each MCP server is invoked **only** during the phase where its capabilities are required:

### Phase 1: Research & Architecture
- **Primary Tool:** Built-in `search_web` *(no extra MCP required)*
- **Purpose:** Design references, WebGL/R3F patterns, Next.js 16 compatibility checks, and package verification.
- **Permissions / Dependencies:** Read-only web search; zero credentials.
- **Fallback:** `antigravity-plugins-partners/plugin/tavily` (Marketplace plugin) if deep multi-page URL crawling is needed later.

### Phase 2: Documentation Lookup
- **Primary MCP:** **`context7_context7`** *(Connected & Verified)*
- **Purpose:** Fetch version-specific documentation and API examples for `next` (16.x), `react` (19.x), `three`, `@react-three/fiber`, and `@react-three/drei`.
- **Official Source:** `https://github.com/upstash/context7` (npm: `@upstash/context7-mcp`)
- **Marketplace ID:** `antigravity-plugins-partners/plugin/context7`
- **Dependencies:** Node.js / `npx` (for local `stdio`) or HTTPS OAuth (for hosted `https://mcp.context7.com/mcp`).
- **Permissions:** Read-only public documentation queries; no repository write access.
- **Fallback:** Built-in `search_web` + reading local `node_modules` TypeScript definitions.

### Phase 3: UI/UX Design & Design Tokens
- **Primary MCP:** **`figma_figma`** *(Connected & Verified)*
- **Purpose:** Inspect Figma design files, extract CSS/design tokens (`get_variable_defs`), inspect component specs (`get_design_context`), and capture reference frames (`get_screenshot`).
- **Official Source:** Figma Official MCP Server (`https://developers.figma.com/docs/figma-mcp-server/`)
- **Dependencies:** Authenticated Figma account (already active).
- **Permissions:** Least-privilege read tools (`get_design_context`, `get_variable_defs`, `get_screenshot`, `get_metadata`, `whoami`) during code implementation; avoid write tools (`use_figma`, `create_new_file`) unless explicitly editing Figma files.
- **Fallback:** Local `app/globals.css` CSS custom properties and `lib/theme3d.ts`.

### Phase 4: Repository Management
- **Primary MCP:** **GitHub MCP** *(Not currently connected — optional addition)*
- **Purpose:** Inspect remote GitHub repositories, manage issues, branches, and pull requests.
- **Official Source:** `https://github.com/github/github-mcp-server`
- **Dependencies:**
  - *Remote (Recommended):* OAuth via `https://api.githubcopilot.com/mcp/`
  - *Local Docker:* Docker + fine-grained GitHub Personal Access Token (PAT)
- **Permissions (Least Privilege):** Fine-grained PAT or OAuth scoped strictly to this repository with `Contents (Read/Write)`, `Pull requests (Read/Write)`, and `Issues (Read/Write)`—no admin, org, or delete scopes.
- **Fallback:** Local `git` CLI (`git status`, `git diff`, `git log`, `git branch`, `git push`) via terminal.

### Phase 5: Browser & Responsive Testing
- **Primary MCP:** **`playwright`** *(Connected & Verified)*
- **Purpose:** Automated browser navigation against `http://localhost:3000`, responsive viewport testing (`browser_resize`), DOM/accessibility snapshots (`browser_snapshot`), console/network error checks, and visual screenshots (`browser_take_screenshot`).
- **Official Source:** Microsoft Playwright MCP (`https://github.com/microsoft/playwright-mcp`)
- **Dependencies:** Local browser runtime (already active).
- **Permissions:** Scoped to local dev server (`localhost:3000`) and explicit test URLs.
- **Fallback:** Built-in `browser` subagent.

### Phase 6: Performance & Runtime Debugging
- **Primary MCP:** **`chrome_devtools`** *(Plugin installed; restart/reload session to activate MCP tools)*
- **Purpose:** Lighthouse audits (`lighthouse_audit`), CPU/frame performance tracing (`performance_start_trace`, `performance_stop_trace`, `performance_analyze_insight`), heap snapshots (`take_heapsnapshot`), and live WebGL/network profiling.
- **Official Source:** Chrome DevTools MCP (`https://github.com/ChromeDevTools/chrome-devtools-mcp`)
- **Marketplace ID:** `antigravity-plugins-official/plugin/chrome-devtools-plugin`
- **Dependencies:** Chrome / Edge with DevTools remote debugging (`--autoConnect`).
- **Permissions:** Local browser inspection only; read-only profiling during audits.
- **Fallback:** `playwright` (`browser_console_messages`, `browser_network_requests`) + Next.js production build analyzer (`npx next build --webpack`).

---

## 3. Setup Instructions for Missing / Inactive MCPs

> **Note:** Existing IDE configuration files were **not** modified. Install/enable only the servers you want below.

### A. Context7 MCP (Recommended for Documentation)
1. **Via Antigravity Marketplace:** Install `antigravity-plugins-partners/plugin/context7` from the Plugins card in chat.
2. **Manual Remote / Local `stdio` Config:**
   ```json
   {
     "mcpServers": {
       "context7": {
         "command": "npx",
         "args": ["-y", "@upstash/context7-mcp"]
       }
     }
   }
   ```
   *(Or connect via hosted endpoint `https://mcp.context7.com/mcp`.)*

### B. Chrome DevTools MCP (Recommended for Performance Debugging)
1. **Via Antigravity Marketplace:** Enable/install `antigravity-plugins-official/plugin/chrome-devtools-plugin` from the Plugins card in chat so the active session exposes its 33 tools.
2. **Manual `stdio` Config:**
   ```json
   {
     "mcpServers": {
       "chrome_devtools": {
         "command": "npx",
         "args": ["-y", "chrome-devtools-mcp@latest", "--autoConnect"]
       }
     }
   }
   ```

### C. GitHub MCP (Optional for Remote PRs & Issues)
1. **Remote Hosted (Zero-Docker / OAuth, Recommended):**
   ```json
   {
     "mcpServers": {
       "github": {
         "url": "https://api.githubcopilot.com/mcp/"
       }
     }
   }
   ```
2. **Local Docker (Least-Privilege Fine-Grained PAT):**
   ```json
   {
     "mcpServers": {
       "github": {
         "command": "docker",
         "args": [
           "run", "-i", "--rm",
           "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
           "ghcr.io/github/github-mcp-server"
         ],
         "env": {
           "GITHUB_PERSONAL_ACCESS_TOKEN": "<FINE_GRAINED_PAT>"
         }
       }
     }
   }
   ```
