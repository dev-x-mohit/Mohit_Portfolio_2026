'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { FunnelSummary } from '@/lib/acquisition/funnel';

function formatRate(ratePct: number | null, num: number, den: number): string {
  if (ratePct === null || den === 0) return `— (0/${den})`;
  return `${ratePct}% (${num}/${den})`;
}

export default function AcquisitionFunnelPanel() {
  const [data, setData] = useState<FunnelSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [niche, setNiche] = useState('ALL');
  const [channel, setChannel] = useState('ALL');

  const loadFunnel = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (niche !== 'ALL') params.set('niche', niche);
      if (channel !== 'ALL') params.set('channel', channel);
      const res = await fetch(`/api/admin/funnel?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as FunnelSummary;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [niche, channel]);

  useEffect(() => {
    void loadFunnel();
  }, [loadFunnel]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Loading outbound acquisition funnel…
      </div>
    );
  }

  if (!data) return null;

  const t = data.totals;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-indigo-600">
            Outbound Acquisition Funnel
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            Qualification → Human Replies → Proposals → Won
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-800"
          >
            <option value="ALL">All Channels</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="linkedin">LinkedIn</option>
          </select>

          <select
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-800"
          >
            <option value="ALL">All Niches</option>
            {data.breakdowns.byNiche.map((n) => (
              <option key={n.key} value={n.key}>
                {n.key}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {[
          ['Researched', t.leadsResearched],
          ['Qualified', t.qualifiedLeads],
          ['Contacted', t.contactAttempts],
          ['Delivery Failures', t.deliveryFailures],
          ['Human Replies', t.genuineHumanReplies],
          ['Previews Viewed', t.previewsReviewed],
          ['Discovery Calls', t.discoveryConversations],
          ['Proposals Sent', t.proposalsSent],
          ['Proposals Accepted', t.proposalsAccepted],
          ['Paid Projects', t.paidProjectsOnboarded],
          ['Avg Mins / Qualified', t.avgTimeSpentMinutesPerQualified ?? '—'],
          ['Won Revenue (INR)', `₹${t.totalWonRevenueInr.toLocaleString('en-IN')}`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">{label}</p>
            <p className="mt-1 font-mono text-base font-bold text-slate-900">{val}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 p-3 text-xs">
          <p className="text-slate-500">Delivery Success Rate</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {formatRate(
              data.rates.deliverySuccessRate.ratePct,
              data.rates.deliverySuccessRate.numerator,
              data.rates.deliverySuccessRate.denominator
            )}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 text-xs">
          <p className="text-slate-500">Genuine Human Reply Rate</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {formatRate(
              data.rates.humanReplyRate.ratePct,
              data.rates.humanReplyRate.numerator,
              data.rates.humanReplyRate.denominator
            )}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 text-xs">
          <p className="text-slate-500">Proposal Win Rate</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {formatRate(
              data.rates.proposalWinRate.ratePct,
              data.rates.proposalWinRate.numerator,
              data.rates.proposalWinRate.denominator
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
