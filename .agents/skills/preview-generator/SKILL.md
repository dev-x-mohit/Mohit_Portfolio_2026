---
name: preview-generator
description: >-
  Generate a tailored /preview/[slug] demo page and ProspectLink tracking entry from
  a business name, category, and Google Maps data (photos, services/menu, hours, colors,
  WhatsApp CTA). Use when the user asks to build a client preview, generate a /preview/[slug]
  demo, or create a custom mockup for a prospect.
---

# Preview Generator

Automates building a tailored demo and tracked `/preview/[slug]` route (`app/preview/[slug]/route.ts` + `ProspectLink`) from a business's name, category, and Google Maps details.

## Trigger
Use this skill when the user asks to generate a preview/demo for a prospect (e.g., `"create a /preview/jaipur-dental demo"` or `"build a preview for <Business Name>"`).

## Inputs
- **Business Name & Slug** (e.g., `Kesar Cafe` -> `kesar-cafe`)
- **Category / Niche** (e.g., cafe, dental clinic, salon, boutique, coaching)
- **Maps / Business Data**: address, phone/WhatsApp (`+91...`), hours, rating/reviews, services or menu items, brand colors, and any real photos/URLs provided.

## Steps
1. **Inspect existing preview architecture**:
   - Check `app/preview/[slug]/route.ts` (redirects `/preview/[slug]` via `ProspectLink.targetPath` while recording `preview_viewed` analytics) and existing demo routes/components in `app/` so the new demo matches the project's Next.js App Router, Tailwind CSS, and TypeScript conventions.
2. **Design the tailored demo page**:
   - Include only verified business info (name, area, hours, rating, services/menu). Use clearly labeled placeholder copy/images if any menu item or photo is missing—never invent fake reviews or fake certifications.
   - **Must-have conversion elements**:
     - Mobile-first layout (`375px` clean, zero horizontal overflow).
     - Above-the-fold hero with business value prop + primary **WhatsApp CTA** (`https://wa.me/<phone>?text=...`) and **Call CTA** (`tel:...`).
     - Services / Menu / Pricing section tailored to the category.
     - Location, hours, and Google Maps embed/link.
     - Subtle attribution footer (`"Concept preview built by Mohit Lakhara"`).
3. **Wire `/preview/[slug]` tracking**:
   - Ensure a `ProspectLink` record (or target route) maps `slug` -> the demo URL so `app/preview/[slug]/route.ts` tracks clicks and `preview_viewed` events.
4. **Verify locally**:
   - Run `npm run typecheck` / `npm run build` (or inspect rendered page at mobile + desktop viewports) to ensure zero TypeScript or layout errors.

## Output Format
```markdown
## Preview Generated: <Business Name>
- **Tracked Preview URL**: `/preview/<slug>`
- **Target Route / Files**: `<file paths>`
- **Included Sections**: Hero + WhatsApp CTA, <Services/Menu>, Reviews/Trust, Location & Hours
- **Verification**: `<typecheck / build / visual check result>`

Ready to pass `/preview/<slug>` into `outreach-drafter`.
```

## Rules
- Never deploy or send the link to the prospect automatically; hand off to `outreach-drafter` for human-approved messaging.
- Never fabricate Google review quotes or claim official affiliation with the business.
