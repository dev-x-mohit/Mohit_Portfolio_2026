import type { Metadata } from 'next';
import Link from 'next/link';
import AmbientBackground from '@/components/AmbientBackground';
import HeroNavigation from '@/components/hero/HeroNavigation';

export const metadata: Metadata = {
  title: 'Privacy & Telemetry Notice | Mohit Lakhara',
  description:
    'How this portfolio handles first-party analytics, contact inquiries, consent preferences, and data retention.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    title: 'Privacy & Telemetry Notice | Mohit Lakhara',
    description:
      'How this portfolio handles first-party analytics, contact inquiries, consent preferences, and data retention.',
    url: 'https://mohitlakhara.vercel.app/privacy',
    type: 'website',
  },
};

export default function PrivacyPage() {
  return (
    <main id="main-content" tabIndex={-1} className="relative min-h-screen bg-transparent px-4 pt-10 pb-28 text-[var(--soft-mist)] outline-none sm:px-6 md:px-12 lg:pt-32 lg:pb-24">
      <AmbientBackground defaultSection="hero" />
      <HeroNavigation />

      <div className="relative z-10 mx-auto max-w-3xl space-y-10 rounded-3xl border border-[var(--line)] bg-[var(--cosmic-navy)]/75 p-8 backdrop-blur-xl md:p-12">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--sunset-peach)]">
            PRIVACY &amp; TELEMETRY
          </p>
          <h1
            className="mt-3 text-3xl font-bold tracking-tight text-white md:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Privacy Notice
          </h1>
          <p className="mt-3 text-sm text-[var(--muted-blue-gray)]">
            Last updated: November 2026 · First-party portfolio architecture
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-blue-gray)]">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--powder-blue)]">
            1. First-Party Analytics
          </h2>
          <p>
            This portfolio uses a privacy-conscious, first-party analytics system to understand
            which projects, sections, and case studies visitors find useful. We use random
            first-party session identifiers rather than covert browser fingerprinting, do not sell
            or share visitor data with advertising networks, and respect browser{' '}
            <code className="text-[var(--soft-mist)]">Do Not Track</code> signals when enabled.
          </p>
          <p>
            We do not store full IP addresses, keystrokes, or form field contents in analytics
            events. Analytics data is automatically subject to configurable retention limits
            (default: 180 days).
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-blue-gray)]">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--powder-blue)]">
            2. Contact &amp; Project Inquiries
          </h2>
          <p>
            When you voluntarily submit the contact form, we store your name, email address,
            optional organization/budget/timeline details, message, and first-party campaign
            attribution solely to respond to your inquiry and manage project communications.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-blue-gray)]">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--powder-blue)]">
            3. Your Rights (DPDP / GDPR)
          </h2>
          <p>
            You may request access to, correction of, or deletion of your inquiry data at any time
            by emailing{' '}
            <a
              href="mailto:mohitlakhara78500@gmail.com"
              className="text-[var(--sunset-peach)] underline underline-offset-4"
            >
              mohitlakhara78500@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="border-t border-[var(--line)] pt-6">
          <Link
            href="/contact"
            className="inline-flex min-h-[40px] items-center font-mono text-xs uppercase tracking-widest text-[var(--powder-blue)] hover:text-[var(--sunset-peach)] lg:min-h-0"
          >
            ← Back to Contact
          </Link>
        </div>
      </div>
    </main>
  );
}
