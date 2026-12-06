---
name: call-and-proposal
description: >-
  Prepare a 10-minute discovery call agenda (preview walkthrough) and generate a fixed-price,
  fixed-timeline one-page proposal wired to /proposal/[slug] within 24 hours of the call.
  Use when a prospect books a call, asks for pricing/scope, or needs a /proposal/[slug] link.
---

# Call & Proposal (Stage 7)

Guides the **10-minute discovery call** and turns call notes into a clear, fixed-price, fixed-timeline one-page proposal at `/proposal/[slug]` (`app/proposal/[slug]/page.tsx`) within 24 hours.

## Trigger
Use this skill when a prospect agrees to a call, asks for a quote/timeline, or when the user asks to prep a call or generate a `/proposal/[slug]`.

## Inputs
- **Prospect & Slug**: Business name, contact name, `/preview/[slug]`, and niche.
- **Call Notes / Scope** (for proposal): Agreed deliverables, fixed price (INR or USD/GBP), timeline (e.g., `7–10 days`), and payment split (`30–50%` upfront).

## Steps
1. **Before the Call — 10-Minute Call Agenda**:
   - **Min 0–2**: Quick rapport + ask what brings them customers today (Google Maps, referrals, Instagram).
   - **Min 2–5**: Screen-share `/preview/[slug]` on mobile view; highlight the 1–2 fixes (speed, WhatsApp CTA, menu/services clarity).
   - **Min 5–8**: Confirm scope (pages/sections, WhatsApp/booking flow, basic local SEO, domain/hosting).
   - **Min 8–10**: State ballpark range & timeline, and promise the 1-page proposal within **24 hours**.
2. **After the Call — Generate One-Page Proposal (`/proposal/[slug]`)**:
   - Inspect `lib/prospects/deals.ts` (`parseDealFromNotes`) and `components/proposal/ProposalClient.tsx` so the `Prospect` record's `notes` / deal metadata populates `/proposal/[slug]` cleanly.
   - Keep the proposal to **one page** with:
     - **Problem & Goal** (2–3 sentences from the audit/call)
     - **Exact Deliverables** (bulleted, concrete—no vague fluff)
     - **Fixed Price & Payment Terms** (e.g., `40% upfront to start, 60% on launch`)
     - **Fixed Timeline** (day-by-day or milestone schedule, e.g., `10 days`)
     - **Next Step** (1-click WhatsApp/reply confirmation + UPI/bank/invoice details)
3. **Draft the 24-Hour Proposal Send Message** (under 70 words, passed through `humanizer`) for Mohit's approval.

## Output Format
```markdown
## Call & Proposal: <Business Name>

### 10-Minute Call Checklist
- [ ] Open `/preview/<slug>` in mobile view (375px)
- [ ] Confirm WhatsApp number, services/menu updates, and domain status
- [ ] Agree on fixed scope + 30-50% upfront milestone

### One-Page Proposal Summary (`/proposal/<slug>`)
- **Fixed Price**: <amount> (<30-50%> upfront, balance on delivery)
- **Timeline**: <X days>
- **Deliverables**: <3-5 concrete items>

### Proposal Delivery Message (Approval Required)
> <short WhatsApp/email message linking /proposal/<slug>>
```

## Rules
- Never invent pricing or commit to a quote without Mohit confirming the exact numbers.
- Always update CRM status to `Meeting` -> `Proposal` once approved.
