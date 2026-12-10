# Client Acquisition System: Setup, Deployment & 14-Day Operating Plan

## 1. Architecture Overview
- **Qualification & Phone Gate**: `lib/acquisition/phone.ts`, `lib/acquisition/qualify.ts`
- **Explainable Scoring**: `lib/acquisition/score.ts` (separates `commercialScore` from `confidenceScore`)
- **Niche Concept Previews**: `lib/prospects/previewData.ts`, `app/preview/[slug]/route.ts`, `app/preview-card/[slug]/page.tsx`
- **Personalized Drafts**: `lib/acquisition/outreach.ts` (draft-only, `draftReviewStatus = 'pending_review'`, opt-out/permission enforced)
- **CRM & Funnel APIs / Admin UI**:
  - `GET/POST /api/admin/prospects` & `GET/PATCH /api/admin/prospects/[id]`
  - `POST /api/admin/prospects/qualify` + `ProspectQualificationPanel` in `/admin/prospects`
  - `GET /api/admin/funnel` + `AcquisitionFunnelPanel` in `/admin/analytics`
- **Portfolio Conversion**: `/services` (`app/services/page.tsx`) + `/contact` (`app/contact/page.tsx`)
- **WhatsApp Throttled Sender**: `scripts/send-whatsapp-throttled.mjs`

## 2. Setup & Deployment
1. Configure `.env` (see `.env.example`): `PRISMA_DATABASE_URL`, `POSTGRES_URL`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, and optional `RESEND_API_KEY` / SMTP.
2. Push schema & generate Prisma client:
   ```bash
   npx prisma db push
   npm run db:generate
   ```
3. Run tests and typecheck before deploying:
   ```bash
   npx tsc --noEmit
   npm test
   ```
4. Deploy to Vercel (`git push` or `vercel --prod`) with the same PostgreSQL and environment variables configured in Vercel Project Settings.

## 3. Practical 14-Day Operating Plan (Solo Developer)
**Goal**: Start genuine business conversations that progress to concept previews, fixed-scope proposals, and paid projects—not maximize raw message volume.

### Days 1–2: Clean & Qualify Existing Leads
- Filter out landlines (`011...`, `0141...`), concatenated numbers, and non-commercial entities (`DGD`, `SPUHC`, free clinics).
- Pick **20 Jaipur businesses** across Jewellery, Clinics, Cafes/Restaurants, Salons, and Tattoo Studios.
- Inspect each business's public website or listing and record **one verified observation + date** via `POST /api/admin/prospects/qualify`.

### Days 3–5: Build Concept Previews & Review Drafts
- Generate/verify `/preview/[slug]` links for the **top 10 qualified leads** (Commercial Score >= 70).
- Review every `outreachDmDraft`, `shortAlternative`, and `objectionReply` in `/admin/prospects` (`draftReviewStatus: pending_review` -> `approved`).
- Send **5–8 approved WhatsApp messages per day** using `scripts/send-whatsapp-throttled.mjs --limit 8` (never exceed daily caps or message opted-out leads).

### Days 6–8: Triage Human Replies & Share Previews
- Separate automated WhatsApp Business greetings from **genuine human replies** (`lastReplyIsHuman = true`).
- For interested replies, send the tailored `/preview/[slug]` link and ask for a 10-minute review call or WhatsApp voice note.
- Send **Day 2/Day 4 polite follow-ups** only to non-opted-out leads with no response.

### Days 9–11: Discovery Conversations & Proposals
- Run 10-minute discovery chats focused on the verified problem, service list/menu, timings, and WhatsApp booking flow.
- Generate a fixed-scope, fixed-timeline `/proposal/[slug]` within 24 hours (40–50% advance, 4–7 day delivery).

### Days 12–14: Close, Onboard & Review Funnel
- Onboard won projects (`status = Won`, track `estimatedDealValueInr`).
- Check `GET /api/admin/funnel` (or `/admin/analytics`) to review:
  - `deliverySuccessRate` (target > 95% after phone sanitization)
  - `humanReplyRate` by niche & channel
  - `previewReviewRate` and `proposalWinRate`
- Double down on the top 2 converting niches for Week 3.
