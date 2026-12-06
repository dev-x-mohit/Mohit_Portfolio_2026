---
name: remote-job-monitor
description: >-
  Monitor Hacker News ("Who's hiring" / "Freelancer? Seeking freelancer?"), RemoteOK,
  We Work Remotely, Remotive, and Working Nomads using scripts/find-leads.ps1, filter
  to React/Next.js/React Native/TypeScript/Fullstack roles, and draft tailored replies.
  Use when the user asks to find remote jobs, check HN Who's hiring, or run lead monitoring.
---

# Remote Job & Lead Monitor

Runs and filters live remote/freelance developer feeds (`scripts/find-leads.ps1` + HN "Who's hiring" / "Freelancer? Seeking freelancer?") for Mohit's core stack (`React`, `Next.js`, `React Native`, `TypeScript`, `Node.js`, `Fullstack`) and drafts a concise, stack-matched reply for each strong fit.

## Trigger
Use this skill when the user asks to check remote jobs, run `find-leads.ps1`, scan HN Who's hiring / Freelancer threads, RemoteOK, or We Work Remotely. Do **not** use this skill for local Jaipur SMB discovery (use `jaipur-lead-finder`).

## Inputs
- **Sources** (default: all in `scripts/find-leads.ps1` — Remotive, Working Nomads, We Work Remotely, RemoteOK, plus HN Algolia/API for `"Ask HN: Who is hiring"` and `"Ask HN: Freelancer? Seeking freelancer?"`).
- **Stack Filter**: `React|React Native|Next\.js|TypeScript|Full.?Stack|Node|Frontend|UI/UX`
- **Engagement Type** (optional): `contract`, `freelance`, `remote full-time`

## Steps
1. **Fetch live leads**:
   - Run `powershell -ExecutionPolicy Bypass -File .\scripts\find-leads.ps1` to pull current listings from Remotive, Working Nomads, We Work Remotely, and RemoteOK.
   - Query HN Algolia API (`https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring` or latest `"Seeking freelancer"` / `"Who is hiring"` comments) for React / React Native / Next.js / Fullstack matches.
2. **Filter & deduplicate**:
   - Keep only roles matching Mohit's stack and remote/worldwide/India/APAC eligibility.
   - Exclude already-contacted companies in `crm/pipeline.db` or Prisma `Prospect`.
3. **Draft a tailored reply for each top match** (max 5–10 best matches):
   - Reference the exact role/problem they posted.
   - Include 1 relevant proof point from `MOHIT_LAKHARA_PROFILE.md` (e.g., Next.js/React 19/React Native/OptiKit/SaaS build), portfolio link (`https://mohitlakhara.vercel.app/`), and a clear ask.
   - Keep replies concise (`<= 100` words).
4. **Human Approval Gate**:
   - Present the matched table and drafts for Mohit to review and send manually.

## Output Format
```markdown
## Remote & Freelance Matches (<YYYY-MM-DD>)

| # | Source | Company / Poster | Role / Type | Stack Match | Link |
|---|---|---|---|---|---|
| 1 | ... | ... | ... | ... | ... |

### Draft Replies (Approval Required)
#### 1. <Company / Poster>
> <draft reply>
```

## Rules
- **NEVER** auto-submit applications, auto-post HN comments, or auto-send emails.
- Clearly distinguish **freelance/contract gigs** from **full-time employment** so Mohit can choose which to pursue.
