# SEO & Performance Audit — Mohit Lakhara Portfolio

- **Audit Date:** 2026-11-30
- **Production URL:** `https://mohitlakhara.vercel.app`
- **Framework:** Next.js `16.1.6` (App Router) with React `19.2.3`, TypeScript `5`, Tailwind CSS `4`
- **Hosting:** Vercel (with `next.config.ts` host redirects to `https://mohitlakhara.vercel.app`)

---

## 1. Route Inventory

### Public Indexable Routes
| Route | Source | Rendering | Status (Prod Baseline) | Status (Local App) |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `app/page.tsx` | Static / App Router | `200` | `200` |
| `/about` | `app/about/page.tsx` | Static / App Router | `200` | `200` |
| `/projects` | `app/projects/page.tsx` | Static / App Router | `200` | `200` |
| `/projects/[slug]` | `app/projects/[slug]/page.tsx` | SSG (`generateStaticParams`, 34 slugs) | `404` (older deploy) | `200` |
| `/contact` | `app/contact/page.tsx` | Static / App Router | `200` | `200` |
| `/privacy` | `app/privacy/page.tsx` | Static / App Router | `404` (older deploy) | `200` |
| `/robots.txt` | `app/robots.ts` | Metadata Route | `200` (`text/plain`) | `200` |
| `/sitemap.xml` | `app/sitemap.ts` | Metadata Route | `200` (`application/xml`) | `200` |

### Private / Non-Indexable Routes
- `/admin/login` (`app/admin/login/page.tsx`) — Admin sign-in (`noindex, nofollow` via `app/admin/layout.tsx`)
- `/admin`, `/admin/analytics`, `/admin/leads`, `/admin/automations`, `/admin/settings` (`app/admin/(protected)/*`) — Session-protected admin dashboard (`force-dynamic`, `noindex, nofollow`)
- `/api/*` — Backend REST endpoints (`disallow: ['/api/']` in `robots.ts`)

---

## 2. Baseline Findings & Fixes

### High Severity
1. **Root layout inherited canonical (`app/layout.tsx`)**
   - **Evidence:** `RootLayout` defined `alternates: { canonical: "/" }`, risking child routes inheriting the homepage canonical if omitted.
   - **Fix:** Moved `alternates: { canonical: "/" }` to `app/page.tsx`; every public route defines its own canonical path.
   - **Files:** `app/layout.tsx`, `app/page.tsx`.

2. **Artificial `lastModified` and unsupported `changeFrequency`/`priority` in sitemap (`app/sitemap.ts`)**
   - **Evidence:** `sitemap.ts` emitted `lastModified: new Date()` on every request and omitted `/privacy`.
   - **Fix:** Removed synthetic `lastModified`, `changeFrequency`, and `priority`; included all canonical indexable routes (`/`, `/about`, `/projects`, 34 `/projects/[slug]` pages, `/contact`, `/privacy`) using consistent `https://mohitlakhara.vercel.app` URLs without trailing slashes.
   - **Files:** `app/sitemap.ts`.

3. **Production deployment drift (`https://mohitlakhara.vercel.app`)**
   - **Evidence:** Baseline crawl on `2026-11-30` showed `/projects/soloflow` and `/privacy` returning `404` on the live Vercel deployment while present locally.
   - **Status:** Requires deploying the updated repository to Vercel.

### Medium Severity
4. **Admin routes lacked explicit `noindex, nofollow` metadata (`app/admin/*`)**
   - **Evidence:** `/admin/login` and `/admin/(protected)/*` had no shared `robots` metadata directive.
   - **Fix:** Created `app/admin/layout.tsx` with `robots: { index: false, follow: false, nocache: true }`, and disallowed `/api/` in `app/robots.ts` without blocking `/admin/` in `robots.txt` so crawlers can observe `noindex`.
   - **Files:** `app/admin/layout.tsx`, `app/robots.ts`.

5. **Missing Twitter/X cards, OG images, and unified `@id` JSON-LD graph**
   - **Evidence:** `app/layout.tsx` lacked `openGraph.images`, `twitter` card metadata, and `WebSite` schema; nested pages lacked `BreadcrumbList` and `ProfilePage`/`CollectionPage` links to a shared `#person` `@id`.
   - **Fix:** Added `@graph` (`Person` + `WebSite`) in `app/layout.tsx`, `ProfilePage` + `BreadcrumbList` in `app/about/page.tsx`, `CollectionPage` + `BreadcrumbList` in `app/projects/page.tsx`, `SoftwareApplication` + `BreadcrumbList` in `app/projects/[slug]/page.tsx`, `BreadcrumbList` in `app/contact/page.tsx`, and visible `<nav aria-label="Breadcrumb">` in `components/projects/dossier/ProjectDossier.tsx`.
   - **Files:** `app/layout.tsx`, `app/about/page.tsx`, `app/projects/page.tsx`, `app/projects/[slug]/page.tsx`, `app/contact/page.tsx`, `components/projects/dossier/ProjectDossier.tsx`.

6. **Raw `<img>` on `/about` portrait (`components/about/HeroPortrait.tsx`)**
   - **Evidence:** ESLint `@next/next/no-img-element` flagged `<img src="/Mohit-front.png">`.
   - **Fix:** Replaced with `next/image` `<Image width={935} height={1024} priority sizes="..." />`.
   - **Files:** `components/about/HeroPortrait.tsx`.

### Low Severity
7. **Branded 404 page font & navigation (`app/not-found.tsx`)**
   - **Evidence:** Referenced `var(--font-inter)` (not loaded in `layout.tsx`) and only linked to `/`.
   - **Fix:** Switched to `var(--font-jakarta)` and added links to `/projects`, `/about`, and `/contact`.
   - **Files:** `app/not-found.tsx`.

---

## 3. Items Requiring External Account / Deployment Action
- Deploy updated codebase to Vercel (`https://mohitlakhara.vercel.app`) so `/projects/[slug]` and `/privacy` return `200` in production.
- Verify domain and submit `https://mohitlakhara.vercel.app/sitemap.xml` in Google Search Console (see `docs/search-console-checklist.md`).
- Run Lighthouse / PageSpeed Insights against the deployed production URL after deployment.
