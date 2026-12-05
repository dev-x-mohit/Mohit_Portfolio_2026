'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Lock,
  MessageCircle,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { extractPhoneForWhatsApp } from '@/lib/prospects/helpers';

interface HotLeadLink {
  id: string;
  slug: string;
  targetPath: string;
  clickCount: number;
  lastClickedAt: string | null;
  prospect: {
    id: string;
    businessName: string;
    niche: string;
    location: string;
    status: string;
    publicContactRoute: string;
    estimatedBudget: string;
    nextFollowUpAt: string | null;
  };
}

interface DemoHealthItem {
  id: string;
  slug: string;
  targetPath: string;
  clickCount: number;
  lastClickedAt: string | null;
  prospect: {
    id: string;
    businessName: string;
    niche: string;
    location: string;
    status: string;
  };
  health: {
    status: number | null;
    healthy: boolean;
    authLocked: boolean;
    error?: string;
  };
}

interface GoingColdProspect {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  publicContactRoute: string;
  verifiedProblem: string;
  estimatedBudget: string;
  lastContactedAt: string | null;
  links: { slug: string; clickCount: number }[];
}

export default function AdminRadarPage() {
  const [hotLeads, setHotLeads] = useState<HotLeadLink[]>([]);
  const [demoHealth, setDemoHealth] = useState<DemoHealthItem[]>([]);
  const [goingCold, setGoingCold] = useState<GoingColdProspect[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [schedulingId, setSchedulingId] = useState<string | null>(null);

  const loadRadar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/radar');
      if (!res.ok) return;
      const data = await res.json();
      setHotLeads(data.hotLeads || []);
      setDemoHealth(data.demoHealth || []);
      setGoingCold(data.goingCold || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRadar();
  }, [loadRadar]);

  const copyTrackedUrl = async (slug: string) => {
    const url = `https://mohitlakhara.vercel.app/preview/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore
    }
  };

  const quickScheduleToday = async (prospectId: string, businessName: string, verifiedProblem?: string) => {
    setSchedulingId(prospectId);
    try {
      const slot = new Date();
      slot.setMinutes(slot.getMinutes() + 90);
      await fetch('/api/admin/calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId,
          action: 'schedule',
          nextFollowUpAt: slot.toISOString(),
          nextAction: [
            `1. Follow-Up Call for ${businessName}`,
            verifiedProblem ? `2. Gap: ${verifiedProblem}` : '2. Walk through live mobile preview',
            '3. Close: Offer 10-min walkthrough or quick menu/WhatsApp customization',
          ].join('\n'),
        }),
      });
      await loadRadar();
    } finally {
      setSchedulingId(null);
    }
  };

  const authLockedCount = demoHealth.filter((d) => d.health.authLocked).length;
  const healthyCount = demoHealth.filter((d) => d.health.healthy).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hot Leads &amp; Demo Health Radar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live tracked link clicks, standalone Vercel deployment health, and cold follow-up queue.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRadar}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Run Live Health Check
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-800">
            <Flame className="h-4 w-4 text-orange-600" />
            Engaged Leads (Clicked)
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{hotLeads.length}</div>
          <p className="mt-0.5 text-xs text-slate-600">
            Prospects who opened your tracked preview or link
          </p>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            authLockedCount > 0
              ? 'border-amber-300 bg-amber-50/80'
              : 'border-emerald-200 bg-emerald-50/60'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-800">
            <Globe className="h-4 w-4 text-indigo-600" />
            Standalone Demos
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {healthyCount}/{demoHealth.length} Public
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            {authLockedCount > 0
              ? `${authLockedCount} demo(s) blocked by Vercel Auth Protection (401)`
              : 'All standalone demos reachable publicly'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <Clock className="h-4 w-4 text-rose-600" />
            Going Cold (No Follow-Up Set)
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{goingCold.length}</div>
          <p className="mt-0.5 text-xs text-slate-600">
            Contacted prospects without a scheduled next call
          </p>
        </div>
      </div>

      {/* Section 1: Demo Health Monitor */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Standalone Vercel Demo Health Monitor
            </h2>
            <p className="text-xs text-slate-500">
              Checks live HTTP accessibility before you share tracked `/preview/&lt;slug&gt;` links.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {demoHealth.length} Deployed
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {demoHealth.map((d) => (
            <div
              key={d.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {d.prospect.businessName}
                  </span>
                  {d.health.authLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <Lock className="h-3 w-3" />
                      HTTP {d.health.status} (Vercel Auth On)
                    </span>
                  ) : d.health.healthy ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      HTTP {d.health.status} Live
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                      <AlertTriangle className="h-3 w-3" />
                      {d.health.status ? `HTTP ${d.health.status}` : d.health.error || 'Unreachable'}
                    </span>
                  )}
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  {d.prospect.niche} · {d.prospect.location} ·{' '}
                  <strong className="text-slate-700">{d.clickCount} tracked clicks</strong>
                </div>

                <div className="mt-2 space-y-1 text-xs">
                  <div className="truncate text-slate-600">
                    Tracked:{' '}
                    <a
                      href={`/preview/${d.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      /preview/{d.slug}
                    </a>
                  </div>
                  <div className="truncate text-slate-600">
                    Target:{' '}
                    <a
                      href={d.targetPath}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-slate-800 hover:underline"
                    >
                      {d.targetPath}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => copyTrackedUrl(d.slug)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copiedSlug === d.slug ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedSlug === d.slug ? 'Copied' : 'Copy Tracked Link'}
                </button>
                <a
                  href={d.targetPath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open Site
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Hot Engaged Leads */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Hot Engagement Feed (Preview Clicks &gt; 0)
            </h2>
            <p className="text-xs text-slate-500">
              Prioritize calling or messaging prospects who already opened your link.
            </p>
          </div>
          <Link href="/admin/calendar" className="text-xs font-semibold text-indigo-600 hover:underline">
            Open Day Tracker
          </Link>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {hotLeads.map((item) => {
            const phone = extractPhoneForWhatsApp(item.prospect.publicContactRoute);
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.prospect.businessName}
                    </span>
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-800">
                      {item.clickCount} {item.clickCount === 1 ? 'click' : 'clicks'}
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.prospect.niche} · {item.prospect.location}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Last click:{' '}
                    {item.lastClickedAt
                      ? new Date(item.lastClickedAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                        })
                      : 'Recorded'}{' '}
                    · Budget: {item.prospect.estimatedBudget}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {phone && (
                    <a
                      href={`tel:+${phone}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Phone className="h-3 w-3" />
                      Call
                    </a>
                  )}
                  <a
                    href={
                      phone
                        ? `https://wa.me/${phone}?text=${encodeURIComponent(
                            `Hi ${item.prospect.businessName} team, Mohit here from Jaipur. Following up on the preview link (https://mohitlakhara.vercel.app/preview/${item.slug}) — let me know if you'd like any changes!`
                          )}`
                        : `https://wa.me/?text=${encodeURIComponent(item.prospect.businessName)}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3 w-3" />
                    WhatsApp
                  </a>
                  {!item.prospect.nextFollowUpAt && (
                    <button
                      type="button"
                      disabled={schedulingId === item.prospect.id}
                      onClick={() => quickScheduleToday(item.prospect.id, item.prospect.businessName)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <CalendarPlus className="h-3 w-3" />
                      Schedule Call
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Going Cold Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Follow-Up Radar (Contacted Without Next Step)
          </h2>
          <p className="text-xs text-slate-500">
            Contacted prospects with no scheduled follow-up date yet.
          </p>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {goingCold.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">
              All contacted prospects either have a follow-up scheduled or were contacted recently.
            </p>
          ) : (
            goingCold.map((p) => {
              const phone = extractPhoneForWhatsApp(p.publicContactRoute);
              const slug = p.links?.[0]?.slug;
              return (
                <div
                  key={p.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {p.businessName}{' '}
                      <span className="font-normal text-xs text-slate-500">
                        ({p.niche} · {p.location})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{p.verifiedProblem}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={
                        phone
                          ? `https://wa.me/${phone}?text=${encodeURIComponent(
                              `Hi ${p.businessName} team, quick bump from Mohit in Jaipur on the mobile concept I sent${
                                slug ? ` (https://mohitlakhara.vercel.app/preview/${slug})` : ''
                              } — happy to tweak anything if you're exploring an upgrade!`
                            )}`
                          : `https://wa.me/?text=${encodeURIComponent(p.businessName)}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp Bump
                    </a>
                    <button
                      type="button"
                      disabled={schedulingId === p.id}
                      onClick={() => quickScheduleToday(p.id, p.businessName, p.verifiedProblem)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <CalendarPlus className="h-3 w-3" />
                      Add to Today
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
