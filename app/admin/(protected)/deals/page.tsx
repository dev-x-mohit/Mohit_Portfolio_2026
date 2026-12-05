'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  IndianRupee,
  MessageCircle,
  Plus,
  RefreshCw,
  Repeat,
  ShieldCheck,
} from 'lucide-react';
import { calculateCollectedInr, type DealRecord } from '@/lib/prospects/deals';
import { extractPhoneForWhatsApp } from '@/lib/prospects/helpers';

interface DealItem {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  status: string;
  publicContactRoute: string;
  estimatedBudget: string;
  links: { slug: string; targetPath: string; clickCount: number }[];
  deal: DealRecord;
}

interface Candidate {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  status: string;
  estimatedBudget: string;
}

export default function AdminDealsPage() {
  const [deals, setDeals] = useState<DealItem[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [newDealProspectId, setNewDealProspectId] = useState('');

  const loadDeals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/deals');
      if (!res.ok) return;
      const data = await res.json();
      setDeals(data.deals || []);
      setCandidates(data.candidates || []);
      if (!newDealProspectId && data.candidates?.length > 0) {
        setNewDealProspectId(data.candidates[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [newDealProspectId]);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

  const updateDeal = async (
    prospectId: string,
    patch: Partial<DealRecord>,
    status?: string
  ) => {
    setSavingId(prospectId);
    try {
      const res = await fetch('/api/admin/deals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId, status, deal: patch }),
      });
      if (res.ok) {
        await loadDeals();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleInitDeal = async () => {
    if (!newDealProspectId) return;
    await updateDeal(newDealProspectId, { packageTier: 'Growth' }, 'Proposal');
  };

  const copyProposal = async (slug: string) => {
    const url = `https://mohitlakhara.vercel.app/proposal/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore
    }
  };

  const totalPipeline = deals.reduce((s, d) => s + (d.deal.totalAmountInr || 0), 0);
  const totalCollected = deals.reduce((s, d) => s + calculateCollectedInr(d.deal), 0);
  const totalMrr = deals
    .filter((d) => d.deal.retainerActive)
    .reduce((s, d) => s + (d.deal.retainerMonthlyInr || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Deals, Milestones &amp; Client Retainers
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Share tracked proposals (`/proposal/&lt;slug&gt;`), track 50/40/10 milestones, and
            manage post-sale domains &amp; retainers.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDeals}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Revenue KPIs */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-800">
            <Briefcase className="h-4 w-4 text-indigo-600" />
            Active Deal Value
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            INR {totalPipeline.toLocaleString('en-IN')}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">{deals.length} active proposals / clients</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <IndianRupee className="h-4 w-4 text-emerald-600" />
            Milestones Collected
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            INR {totalCollected.toLocaleString('en-IN')}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">Based on 50% / 40% / 10% milestone ticks</p>
        </div>

        <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-800">
            <Repeat className="h-4 w-4 text-violet-600" />
            Monthly Retainers (MRR)
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            INR {totalMrr.toLocaleString('en-IN')}/mo
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            {deals.filter((d) => d.deal.retainerActive).length} active maintenance retainers
          </p>
        </div>
      </div>

      {/* Add Prospect to Deal Desk */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <span className="text-xs font-semibold text-slate-700">Move prospect to Deal Desk:</span>
        <select
          value={newDealProspectId}
          onChange={(e) => setNewDealProspectId(e.target.value)}
          className="min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
        >
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {c.businessName} ({c.location}) [{c.status}]
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleInitDeal}
          disabled={!newDealProspectId || savingId !== null}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Open Proposal &amp; Milestones
        </button>
      </div>

      {/* Deals List */}
      {deals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            No prospects in Proposal / Won yet. Select any prospect above to open their shareable
            proposal and milestone tracker.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {deals.map((item) => {
            const slug = item.links?.[0]?.slug;
            const phone = extractPhoneForWhatsApp(item.publicContactRoute);
            const collected = calculateCollectedInr(item.deal);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900">{item.businessName}</h2>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {item.status}
                      </span>
                      {item.deal.approvedAt && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          <ShieldCheck className="h-3 w-3" />
                          Client Approved
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.niche} · {item.location} · Collected:{' '}
                      <strong className="text-emerald-700">
                        INR {collected.toLocaleString('en-IN')}
                      </strong>{' '}
                      / INR {item.deal.totalAmountInr.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {slug && (
                      <>
                        <button
                          type="button"
                          onClick={() => copyProposal(slug)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedSlug === slug ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedSlug === slug ? 'Copied Proposal' : 'Copy Proposal Link'}
                        </button>
                        <a
                          href={`/proposal/${slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open Proposal
                        </a>
                      </>
                    )}
                    {slug && (
                      <a
                        href={
                          phone
                            ? `https://wa.me/${phone}?text=${encodeURIComponent(
                                `Hi ${item.businessName} team, sharing the project scope & milestone link for your website: https://mohitlakhara.vercel.app/proposal/${slug}`
                              )}`
                            : `https://wa.me/?text=${encodeURIComponent(
                                `https://mohitlakhara.vercel.app/proposal/${slug}`
                              )}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send via WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {/* Milestones & Pricing */}
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Deal Value &amp; Milestones
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <label className="text-xs text-slate-600">Total (INR):</label>
                      <input
                        type="number"
                        defaultValue={item.deal.totalAmountInr}
                        onBlur={(e) =>
                          updateDeal(item.id, {
                            totalAmountInr: Number(e.target.value) || item.deal.totalAmountInr,
                          })
                        }
                        className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900"
                      />
                      <select
                        value={item.status}
                        onChange={(e) => updateDeal(item.id, {}, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <option value="Meeting">Meeting</option>
                        <option value="Proposal">Proposal</option>
                        <option value="Won">Won</option>
                      </select>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {(
                        [
                          { key: 'advancePaid', label: '50% Advance' },
                          { key: 'stagingPaid', label: '40% Staging' },
                          { key: 'finalPaid', label: '10% Go-Live' },
                        ] as const
                      ).map((m) => {
                        const paid = item.deal[m.key];
                        return (
                          <button
                            key={m.key}
                            type="button"
                            disabled={savingId === item.id}
                            onClick={() => updateDeal(item.id, { [m.key]: !paid })}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                              paid
                                ? 'border-emerald-500 bg-emerald-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {paid ? '✓ ' : ''}
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Handover & Retainer Vault */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Post-Sale Handover &amp; Retainer Vault
                    </div>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        defaultValue={item.deal.liveDomain}
                        placeholder="Live Domain (e.g. client.in)"
                        onBlur={(e) => updateDeal(item.id, { liveDomain: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900"
                      />
                      <input
                        type="text"
                        defaultValue={item.deal.vercelProject}
                        placeholder="Vercel Project Slug"
                        onBlur={(e) => updateDeal(item.id, { vercelProject: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900"
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={item.deal.gbpAccess}
                          onChange={(e) => updateDeal(item.id, { gbpAccess: e.target.checked })}
                          className="rounded border-slate-300"
                        />
                        GBP Access
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-800">
                        <input
                          type="checkbox"
                          checked={item.deal.retainerActive}
                          onChange={(e) =>
                            updateDeal(item.id, { retainerActive: e.target.checked })
                          }
                          className="rounded border-slate-300"
                        />
                        Monthly Retainer
                      </label>
                      <input
                        type="number"
                        defaultValue={item.deal.retainerMonthlyInr}
                        onBlur={(e) =>
                          updateDeal(item.id, {
                            retainerMonthlyInr:
                              Number(e.target.value) || item.deal.retainerMonthlyInr,
                          })
                        }
                        className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900"
                      />
                      <span className="text-[11px] text-slate-500">INR/mo</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
