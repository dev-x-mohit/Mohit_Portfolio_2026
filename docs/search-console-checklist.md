# Google Search Console Setup & Verification Checklist

Target Property: `https://mohitlakhara.vercel.app`

> **Note:** Sitemap submission and indexing requests do not guarantee indexing or ranking, and recrawling can take several days to weeks.

## 1. Add & Verify the Property
1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add property** → choose **URL prefix** and enter `https://mohitlakhara.vercel.app`.
   *(Domain-level DNS verification is not available on `.vercel.app` subdomains unless using a custom domain.)*
3. Complete verification using an authorized method:
   - **Google Analytics** (already configured in `app/layout.tsx` if your Google account has Manage Users permission on `G-D9MHVXCNQ2`), or
   - **HTML meta tag** via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `metadata.verification.google` (never commit verification secrets if kept private).

## 2. Submit the Sitemap
1. Confirm `https://mohitlakhara.vercel.app/sitemap.xml` returns HTTP `200` with `application/xml` after deploying.
2. In Search Console → **Sitemaps**, submit:
   `https://mohitlakhara.vercel.app/sitemap.xml`
3. Record submission date and status once completed:
   - **Submitted:** `Pending owner action`

## 3. Inspect Key URLs
Use **URL Inspection** on:
- `https://mohitlakhara.vercel.app/`
- `https://mohitlakhara.vercel.app/about`
- `https://mohitlakhara.vercel.app/projects`
- `https://mohitlakhara.vercel.app/projects/soloflow`
- `https://mohitlakhara.vercel.app/projects/optikit`
- `https://mohitlakhara.vercel.app/contact`

Verify for each:
- Live test returns `200` and renders full HTML content.
- **Google-selected canonical** matches the declared canonical.
- No unintended `noindex` directives.
- Request indexing for the homepage and updated `/projects` routes after deployment.

## 4. Ongoing Monitoring
- Review **Indexing → Pages** for any 404s, soft 404s, or redirect issues.
- Review **Experience → Core Web Vitals** (field data once enough CrUX traffic accumulates) and **HTTPS** reports.
