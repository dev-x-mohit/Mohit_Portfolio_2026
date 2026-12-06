---
name: jaipur-lead-finder
description: >-
  Find local Jaipur businesses by category using Google Places API or local discovery
  and filter to only those with no website, a Facebook/Instagram-only presence, or a
  failing website audit. Use when the user asks to find local Jaipur leads, scrape/pull
  businesses by niche, or populate Prospect/CRM leads with weak or missing websites.
---

# "No Website or Bad Website" Lead Finder

Discovers local businesses in Jaipur (or a specified city/area) by category and keeps **only** prospects that actually need a website or redesign: no website, social-only link (Facebook/Instagram/Justdial), or a failing `website-auditor` check.

## Trigger
Use this skill when the user asks to find local business leads by category/city (e.g., `"find dental clinics in Jaipur"`, `"pull cafes in Vaishali Nagar with no website"`). Do **not** use this skill for remote developer job boards (use `remote-job-monitor`).

## Inputs
- **Category / Niche** (required): e.g., `dental clinic`, `interior designer`, `cafe`, `coaching institute`, `jewellery store`, `gym`.
- **Location** (default: `Jaipur, Rajasthan`): optionally a neighborhood (`Malviya Nagar`, `Vaishali Nagar`, `C-Scheme`, `Mansarovar`).
- **Limit** (default: `30–50` raw results per daily run -> top qualifying leads).

## Steps
1. **Pull business listings**:
   - Use Google Places API (`GOOGLE_PLACES_API_KEY` if configured in `.env` / `.env.local`) or web/Maps search to gather: `name`, `address`, `phone`, `website`, `rating`, `user_ratings_total`, `place_id` / Maps URL.
2. **Filter out strong websites**:
   - **KEEP** if:
     - `website` is empty/missing (`NO_WEBSITE`), OR
     - `website` points only to `facebook.com`, `instagram.com`, `linktr.ee`, `justdial.com`, or `indiamart.com` (`SOCIAL_ONLY`), OR
     - `website` is a real domain that fails quick checks (HTTP/SSL error, not mobile-friendly, no WhatsApp/CTA, or Lighthouse mobile < 50 via `website-auditor` -> `WEAK_WEBSITE`).
   - **DROP** businesses that already have a fast, modern, mobile-friendly site with clear booking/WhatsApp CTAs.
3. **Deduplicate against CRM**:
   - Check `crm/pipeline.db` (via `crm/crm.py`) and Prisma `Prospect` (`prisma/schema.prisma`) by `normalizedDomain` or business name + phone so existing prospects are not duplicated.
4. **Save or present qualified leads**:
   - Output the filtered table for review, and only insert into `Prospect` / `crm/pipeline.db` with status `Discovered` when requested or confirmed.

## Output Format
```markdown
## Jaipur Lead Finder: <Category> in <Location>
Scanned: <N> | Qualified: <K> (No Website: <x>, Social-Only: <y>, Weak Site: <z>)

| # | Business Name | Area | Phone / WhatsApp | Rating (Reviews) | Website Status | Top Issue |
|---|---|---|---|---|---|---|
| 1 | ... | ... | ... | 4.6 (142) | NO_WEBSITE / SOCIAL_ONLY / WEAK_WEBSITE | ... |
```

## Rules
- Never send any outreach from this skill. Discovery only.
- Prioritize businesses with active reviews (e.g., 20+ reviews, rating >= 4.0) because they have real customers and budget.
- Hand off qualified `WEAK_WEBSITE` leads to `website-auditor`, then `lead-scorer`.
