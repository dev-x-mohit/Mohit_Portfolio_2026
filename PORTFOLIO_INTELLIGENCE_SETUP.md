# Portfolio Intelligence System — Setup & Deployment Guide

## 1. Architecture Overview

- **Framework:** Next.js 16.1.6 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database & ORM:** Prisma ORM (`@prisma/client` + SQLite `file:./dev.db` for local dev; PostgreSQL-ready for production)
- **Authentication:** Signed HS256 JWT (`jose`) stored in HTTP-only `SameSite=Lax` cookie (`pi_admin_session`) backed by revocable `AdminSession` records and `scrypt` password hashes (`crypto.scrypt`).
- **Analytics:** First-party batched event ingestion (`POST /api/analytics/events`), `IntersectionObserver` section tracking, passive CTA/link delegation, bot & internal-traffic filtering, Do Not Track respect, and server-side funnel/metric aggregation.
- **Lead Pipeline & Automation:** Validated `POST /api/contact` with Zod, honeypot, rate limiting, idempotency keys, transactional `Lead` + `LeadActivity` persistence, configurable `AutomationWorkflow` rules, durable `OutboxTask` retry queue, and Resend email provider adapter.

## 2. Environment Variables

Copy `.env.example` to `.env` (local) or configure in your hosting provider (e.g. Vercel):

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `file:./dev.db` locally; PostgreSQL connection string in production |
| `ADMIN_SESSION_SECRET` | Yes (prod) | Strong random hex secret (>= 32 bytes) for signing admin session JWTs |
| `ADMIN_BOOTSTRAP_EMAIL` | For seed | Initial owner email for `npm run db:seed` |
| `ADMIN_BOOTSTRAP_PASSWORD` | For seed | Initial owner password (>= 12 chars) for `npm run db:seed` |
| `ADMIN_BOOTSTRAP_TOKEN` | Optional | Enables one-time web bootstrap at `/admin/login` in production |
| `RESEND_API_KEY` | Optional | Resend API key for transactional emails |
| `EMAIL_FROM` | Optional | Verified sender address, e.g. `Mohit <hello@yourdomain.com>` |
| `ADMIN_NOTIFICATION_EMAIL` | Optional | Owner email receiving new lead alerts |
| `CRON_SECRET` | Optional | Bearer secret for `POST /api/internal/outbox/process` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile anti-spam verification |

## 3. Local Development Setup

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

### Bootstrapping the First Admin User

Option A (CLI — recommended):
Set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in `.env`, then run:
```bash
npm run db:seed
```

Option B (Browser in development):
Visit `http://localhost:3000/admin/login` when no admin users exist yet and complete the Initial Bootstrap form.

## 4. Production Deployment Notes

1. **Database:** Update `prisma/schema.prisma` `datasource db { provider = "postgresql" }` when deploying to serverless platforms (Vercel + Neon/Supabase/Postgres), then run `npx prisma migrate deploy`.
2. **Background Outbox Queue:** Configure a scheduled cron job (e.g., Vercel Cron every 5 minutes) to call `POST /api/internal/outbox/process` with `Authorization: Bearer $CRON_SECRET` so transient email/webhook retries and scheduled follow-up reminders execute reliably.
3. **Email Delivery:** Set `RESEND_API_KEY`, `EMAIL_FROM`, and `ADMIN_NOTIFICATION_EMAIL`. If unconfigured, leads are still saved safely in the database and email actions are logged as failed/unconfigured for later retry.
4. **Privacy & Compliance:** Review `/privacy` and adjust `analyticsRetentionDays` and `consentMode` (`implied` vs `explicit`) in `/admin/settings` based on your jurisdiction (e.g., India's DPDP Act or GDPR).
