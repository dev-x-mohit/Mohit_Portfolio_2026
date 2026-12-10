---
name: lead-scorer
description: >-
  Score and rank prospects 0-100 by outreach fit (phone/WhatsApp availability, active
  Google reviews, weak/missing website, and existing niche demo match) and output the
  daily Top 10 action list. Use when the user asks to score leads, prioritize prospects,
  or pick today's top 10 leads to work.
---

# Lead Scorer

Ranks prospects in `crm/pipeline.db` or Prisma `Prospect` by likelihood to convert and outputs **today's Top 10** so Mohit works high-fit leads instead of blasting everything.

## Trigger
Use this skill when the user asks to score prospects, rank leads, or get today's Top 10 outreach queue.

## Inputs
- **Lead Source**: list of prospects, `crm/pipeline.db`, or Prisma `Prospect` rows (`Discovered` / `Researching` / `Qualified`).
- **Existing Niche Demos** (optional): list of `/preview/[slug]` demos or portfolio case studies already built.

## Scoring Rubric (100 Points Total)
1. **Direct Contact Reachability (25 pts)**:
   - Valid WhatsApp / mobile phone number: `+15`
   - Verified public email / decision-maker route: `+10`
2. **Active Business & Revenue Signal (25 pts)**:
   - `50+` Google reviews & rating `>= 4.0`: `+25`
   - `15–49` reviews & rating `>= 4.0`: `+18`
   - `5–14` reviews: `+10`
   - `< 5` reviews or unverified activity: `+0`
3. **Website Pain / Need (30 pts)**:
   - `NO_WEBSITE` or broken/unreachable site: `+30`
   - `SOCIAL_ONLY` (Instagram/Facebook/Justdial only): `+26`
   - `WEAK_WEBSITE` (Lighthouse mobile `< 50`, no HTTPS, or no mobile/WhatsApp CTA): `+22`
   - Decent site with minor SEO/speed gaps: `+10`
4. **Demo / Niche Reuse Leverage (20 pts)**:
   - Existing `/preview/[slug]` or portfolio demo in the same niche: `+20`
   - Adjacent niche (easy template adaptation): `+10`
   - Net-new niche: `+0`

## Steps
1. Load uncontacted/active prospects (exclude `Contacted`, `Won`, `Lost`, `Do Not Contact`).
2. Score each prospect using the 100-point rubric and record a JSON breakdown (`scoreBreakdownJson` in `Prospect` or score in `crm/pipeline.db`).
3. Sort descending by score; break ties by review count, then WhatsApp availability.
4. Select the **Top 10** and recommend the next step for each (`preview-generator` if no preview exists, or `outreach-drafter` if ready).
5. **Mandatory Acquisition Guardrails (`lib/acquisition/`)**:
   - Validate phone numbers via `validateAndNormalizePhone` (reject landlines `011...`/`0141...` and concatenated numbers).
   - Classify leads via `qualifyLead` (filter out `DGD`, `SPUHC`, free clinics, government/non-commercial entities).
   - Keep **Research Confidence** (`confidenceScore`) strictly separate from **Commercial Potential** (`leadScore` via `scoreQualifiedLead`), and never penalize missing data as a negative business signal.

## Output Format
```markdown
## Daily Top 10 Prospects (<YYYY-MM-DD>)

| Rank | Score | Business | Niche / Area | Breakdown (Contact / Reviews / Pain / Demo) | Next Action |
|---|---|---|---|---|---|
| 1 | 92 | ... | ... | 25 / 25 / 22 / 20 | Build preview -> Draft outreach |
```

## Rules
- Never fabricate review counts, phone numbers, or demo matches. If a field is `UNKNOWN`, score it `0` and note what needs verification.
- Cap the daily working queue at **10 leads** to protect outreach quality and sender reputation.
