'use client';

import React, { useState } from 'react';
import { Check, CheckCircle2, ExternalLink, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import type { DealRecord } from '@/lib/prospects/deals';

interface ProposalClientProps {
  slug: string;
  businessName: string;
  niche: string;
  location: string;
  verifiedProblem: string;
  serviceOffer: string;
  initialDeal: DealRecord;
}

const TIERS = [
  {
    key: 'Starter' as const,
    name: 'Starter Launch',
    price: 7500,
    timeline: '3–4 Days',
    points: [
      'Mobile-first single-page Next.js site',
      'One-tap WhatsApp & Call CTA integration',
      'Google Maps & SSL setup on your domain',
    ],
  },
  {
    key: 'Growth' as const,
    name: 'Growth & Interactive Demo',
    price: 10000,
    timeline: '5–6 Days',
    points: [
      'Everything in Starter + custom brand logo & photography',
      'Interactive menu / estimate / booking builder',
      'Technical SEO schema, H1 structure & Core Web Vitals optimization',
    ],
  },
  {
    key: 'Custom' as const,
    name: 'Multi-Branch / Full Custom',
    price: 15000,
    timeline: '7–10 Days',
    points: [
      'Everything in Growth + multi-branch / multi-service pages',
      'Admin lead capture & analytics dashboard',
      '30 days priority post-launch support',
    ],
  },
];

export default function ProposalClient({
  slug,
  businessName,
  niche,
  location,
  verifiedProblem,
  serviceOffer,
  initialDeal,
}: ProposalClientProps) {
  const [selectedTier, setSelectedTier] = useState<'Starter' | 'Growth' | 'Custom'>(
    initialDeal.packageTier
  );
  const [approverName, setApproverName] = useState(initialDeal.approvedBy || '');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [approvedAt, setApprovedAt] = useState<string | null>(initialDeal.approvedAt);
  const [error, setError] = useState<string | null>(null);

  const activeTierObj = TIERS.find((t) => t.key === selectedTier) ?? TIERS[1];
  const displayAmount =
    selectedTier === initialDeal.packageTier && initialDeal.totalAmountInr > 0
      ? initialDeal.totalAmountInr
      : activeTierObj.price;

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/proposal/${slug}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approverName: approverName.trim() || businessName,
          packageTier: selectedTier,
          note: note.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Could not submit approval right now.');
        return;
      }
      const data = await res.json();
      setApprovedAt(data.approvedAt);
    } catch {
      setError('Network error while submitting approval.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Website Proposal &amp; Scope
            </div>
            <div className="text-lg font-bold text-slate-900">Mohit Lakhara · Web Engineering</div>
          </div>
          <a
            href={`/preview/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Concept
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        {/* Intro Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Prepared for {businessName} ({location})
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Digital Upgrade &amp; Conversion Proposal for {businessName}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Built for your {niche.toLowerCase()} business in {location} to turn mobile searches
            into direct calls, WhatsApp enquiries, and bookings.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Identified Opportunity
              </div>
              <p className="mt-1.5 text-sm text-slate-800">
                {verifiedProblem || 'Mobile speed, clarity, and direct WhatsApp enquiry flow.'}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Recommended Solution
              </div>
              <p className="mt-1.5 text-sm text-slate-800">
                {serviceOffer || 'Fast mobile-first Next.js website + direct WhatsApp workflow.'}
              </p>
            </div>
          </div>
        </section>

        {/* Package Selection */}
        <section>
          <h2 className="text-lg font-bold text-slate-900">1. Choose Your Package</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {TIERS.map((tier) => {
              const active = selectedTier === tier.key;
              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => setSelectedTier(tier.key)}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/20 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        {tier.timeline}
                      </span>
                      {active && (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-lg font-bold text-slate-900">{tier.name}</div>
                    <div className="mt-1 text-2xl font-extrabold text-slate-900">
                      INR {tier.price.toLocaleString('en-IN')}
                    </div>
                    <ul className="mt-4 space-y-2 text-xs text-slate-600">
                      {tier.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Milestones */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">2. Clear Milestone Schedule</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold text-indigo-600">Milestone 1 · 50% Advance</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                INR {Math.round(displayAmount * 0.5).toLocaleString('en-IN')}
              </div>
              <p className="mt-1 text-xs text-slate-600">Kickoff, content &amp; domain setup</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold text-indigo-600">Milestone 2 · 40% Staging</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                INR {Math.round(displayAmount * 0.4).toLocaleString('en-IN')}
              </div>
              <p className="mt-1 text-xs text-slate-600">Upon your review of the staging site</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold text-indigo-600">Milestone 3 · 10% Go-Live</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                INR {Math.round(displayAmount * 0.1).toLocaleString('en-IN')}
              </div>
              <p className="mt-1 text-xs text-slate-600">Final launch, SSL &amp; handover</p>
            </div>
          </div>
        </section>

        {/* Approval Form */}
        <section className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-8">
          {approvedAt ? (
            <div className="flex flex-col items-start gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Scope Approved
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Thank you! {selectedTier} scope approved for {businessName}.
              </h2>
              <p className="text-sm text-slate-600">
                Recorded on{' '}
                {new Date(approvedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST.
                Mohit will reach out on WhatsApp/call with the kickoff checklist.
              </p>
              <a
                href={`https://wa.me/917850056228?text=${encodeURIComponent(
                  `Hi Mohit, we just approved the ${selectedTier} website proposal for ${businessName} (INR ${displayAmount.toLocaleString('en-IN')}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Message Mohit on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleApprove} className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <ShieldCheck className="h-4 w-4" />
                3. Approve Scope to Get Started
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Confirm {selectedTier} Package (INR {displayAmount.toLocaleString('en-IN')})
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="approver-name" className="mb-1 block text-xs font-semibold text-slate-700">
                    Your Name
                  </label>
                  <input
                    id="approver-name"
                    type="text"
                    required
                    value={approverName}
                    onChange={(e) => setApproverName(e.target.value)}
                    placeholder="e.g., Owner / Manager Name"
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="approver-note" className="mb-1 block text-xs font-semibold text-slate-700">
                    Optional Domain / Customization Note
                  </label>
                  <input
                    id="approver-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g., Update menu prices & connect .in domain"
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900"
                  />
                </div>
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting ? 'Submitting...' : 'Approve Scope & Start'}
                </button>
                <a
                  href={`https://wa.me/917850056228?text=${encodeURIComponent(
                    `Hi Mohit, reviewing the ${selectedTier} proposal for ${businessName} (/proposal/${slug}) — wanted to discuss one quick detail.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  Discuss on WhatsApp
                </a>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
