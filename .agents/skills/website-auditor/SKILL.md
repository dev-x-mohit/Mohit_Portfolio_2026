---
name: website-auditor
description: >-
  Audit a local or SMB business website URL for mobile layout, Lighthouse page speed,
  HTTPS, contact/WhatsApp CTA, outdated design, and Google Maps/SEO basics, outputting
  exactly 3 specific, outreach-ready problems. Use when the user gives a business URL to
  audit, asks "audit this site", or needs a concrete first-line hook for cold outreach.
---

# Website Auditor

Audits a single business website and turns technical/UX gaps into **3 specific, verifiable problems** that can be used as the opening line of WhatsApp, email, or LinkedIn outreach.

## Trigger
Use this skill when the user provides a business URL or domain and asks to audit it, find what is wrong with it, or generate an audit hook for outreach. Do **not** use this skill for bulk lead discovery (use `jaipur-lead-finder`) or writing the full outreach message (use `outreach-drafter`).

## Inputs
- **Business URL** (required): e.g. `https://example.com` or `example.com`
- **Business Name & Niche** (optional): helps contextualize CTA and local SEO checks (e.g., clinic, cafe, salon, coaching, real estate).

## Steps
1. **Check HTTPS & reachability**:
   - Verify whether `https://` resolves cleanly with a valid TLS certificate, or if it redirects to `http://`, throws SSL errors, or times out.
2. **Measure mobile speed & Core Web Vitals**:
   - Run Lighthouse (via `npx lighthouse <url> --preset=perf --form-factor=mobile --output=json --quiet` or Chrome DevTools / Playwright) if available, or measure load/TTFB/asset weight.
   - Note concrete numbers (e.g., LCP in seconds, Performance score out of 100, unoptimized images).
3. **Inspect mobile layout & UX** (375x812 viewport):
   - Check for horizontal overflow, tiny/unreadable text, overlapping elements, broken nav menu, or dated table/2010s styling.
4. **Check conversion & contact paths**:
   - Look for an above-the-fold CTA / Contact button.
   - Look for a clickable `wa.me` / WhatsApp link or `tel:` link (critical for Jaipur / Indian SMBs).
5. **Check local SEO & Google Maps basics**:
   - Check `<title>`, `<meta name="description">`, single `<h1>`, Open Graph tags, embedded Google Map or address/hours, and LocalBusiness schema.
6. **Synthesize the Top 3 Problems**:
   - Pick the **3 highest-impact, easiest-to-verify** issues.
   - Phrase each with concrete evidence (e.g., `"Your site takes 7.2s to load on mobile (Lighthouse 34/100)"` instead of `"Slow website"`).
   - Rank #1 as the strongest **Outreach Hook** (one sentence, plain English, no jargon).

## Output Format
```markdown
## Website Audit: <Business Name / Domain>
- **URL**: <url>
- **Mobile Score / Load**: <score or load time, or "Unreachable">
- **HTTPS**: <Valid / Missing / Broken>

### Top 3 Problems
1. **[Outreach Hook]** <Specific problem with metric/evidence>
2. <Specific problem with evidence>
3. <Specific problem with evidence>

### Suggested First Line (for `outreach-drafter`)
"<One-sentence observation naming problem #1 in plain English>"
```

## Rules
- Never fabricate metrics or claim a Lighthouse score you did not measure. If a check could not run, mark it `Not measured` and rely on directly observed DOM/HTTP checks.
- Keep findings factual and jargon-free so a non-technical business owner immediately understands the business impact (lost calls, lost bookings, Google ranking drop).
