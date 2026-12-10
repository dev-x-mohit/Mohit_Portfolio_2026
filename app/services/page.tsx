import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import AmbientBackground from '@/components/AmbientBackground';
import HeroNavigation from '@/components/hero/HeroNavigation';

export const metadata: Metadata = {
  title: 'Services & Scope | Mohit Lakhara',
  description:
    'Mobile-first business websites, custom Next.js SaaS applications, and white-label frontend engineering by Mohit Lakhara in Jaipur.',
  alternates: { canonical: '/services' },
};

const SERVICE_TIERS = [
  {
    name: 'Local Business Website',
    audience: 'Clinics, cafes, salons, jewellery & local services',
    timeline: '4–7 days',
    guidance: 'INR 8,000 – 18,000 (fixed scope)',
    deliverables: [
      'Mobile-first Next.js site tailored to your services or menu',
      '1-tap WhatsApp booking, enquiry, or quote form',
      'Google Maps & local SEO basics (metadata, fast load)',
      'Concept preview shared before you commit to a deposit',
    ],
    ctaHref: '/contact?type=Business%20Website&subject=Local%20Business%20Website%20Enquiry',
    ctaLabel: 'Request a Concept Preview',
  },
  {
    name: 'Custom Web App & SaaS MVP',
    audience: 'Startups, founders & internal business tools',
    timeline: '2–4 weeks',
    guidance: 'Scope-based milestone pricing',
    deliverables: [
      'Next.js, TypeScript, PostgreSQL & Prisma full-stack architecture',
      'Authentication, admin dashboards, and REST API integrations',
      'Clean responsive UI with accessibility & performance checks',
      'Source code handoff and Vercel deployment setup',
    ],
    ctaHref: '/contact?type=SaaS%20%2F%20Web%20App&subject=SaaS%20MVP%20Scope%20Call',
    ctaLabel: 'Discuss Project Scope',
  },
  {
    name: 'Agency Overflow Partner',
    audience: 'Design & marketing agencies needing Next.js delivery',
    timeline: '4–7 day sprints',
    guidance: 'Fixed per-build or sprint retainer',
    deliverables: [
      'Pixel-accurate Figma-to-Next.js / React implementation',
      'White-label delivery under your agency workflow',
      'Clean TypeScript components and Git-based handoff',
      'Direct Slack/WhatsApp sprint communication',
    ],
    ctaHref: '/contact?type=Agency%20Partnership&subject=Agency%20Overflow%20Partnership',
    ctaLabel: 'Explore Agency Partnership',
  },
];

export default function ServicesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="relative min-h-screen bg-[#090d22] text-soft-mist outline-none">
      <AmbientBackground defaultSection="what-i-build" />
      <HeroNavigation />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-20 sm:px-8 lg:pt-32">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-sunset-peach">
            Services &amp; Project Qualification
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-soft-mist sm:text-5xl">
            Clear scope, fast delivery, zero agency bloat.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-soft-mist/75 sm:text-lg">
            Whether you run a local business in Jaipur or need a full-stack Next.js product built from scratch,
            every engagement starts with a verified problem, a fixed timeline, and clear deliverables.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SERVICE_TIERS.map((tier) => (
            <section
              key={tier.name}
              className="flex flex-col justify-between rounded-2xl border border-lunar-lavender/20 bg-[#111736]/80 p-6 backdrop-blur-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider text-lunar-lavender">
                  <span>{tier.name}</span>
                  <span className="inline-flex items-center gap-1 text-sunset-peach">
                    <Clock className="h-3.5 w-3.5" />
                    {tier.timeline}
                  </span>
                </div>
                <p className="mt-2 text-sm text-soft-mist/70">{tier.audience}</p>
                <p className="mt-4 rounded-lg border border-sunset-peach/25 bg-sunset-peach/10 px-3 py-2 text-sm font-medium text-sunset-peach">
                  {tier.guidance}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-soft-mist/85">
                  {tier.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <Link
                  href={tier.ctaHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sunset-peach px-4 py-2.5 text-sm font-semibold text-[#090d22] transition hover:opacity-90"
                >
                  {tier.ctaLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 grid gap-6 rounded-2xl border border-white/10 bg-[#0e1430]/80 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-soft-mist">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              How a project starts
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-soft-mist/80 list-decimal list-inside">
              <li>Quick 10-minute review of your current site or requirements.</li>
              <li>Lightweight concept preview or technical scope + fixed quote within 24 hours.</li>
              <li>Milestone-based build (advance on kickoff, balance on launch).</li>
            </ol>
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-soft-mist">
                Prefer a quick WhatsApp chat?
              </h2>
              <p className="mt-2 text-sm text-soft-mist/75">
                Share your business name or current website URL and I&apos;ll tell you honestly whether a rebuild makes sense.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://wa.me/917850056228?text=Hi%20Mohit%2C%20I%20saw%20your%20services%20page%20and%20want%20to%20discuss%20a%20website."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-lunar-lavender/30 px-4 py-2.5 text-sm font-medium text-soft-mist transition hover:bg-white/5"
              >
                Use Project Brief Form
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
