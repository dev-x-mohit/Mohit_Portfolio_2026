'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, TrendingDown } from 'lucide-react';
import {
  HorizontalBarList,
  PerformanceTrendChart,
  TrafficAreaChart,
} from '@/components/admin/CosmicCharts';

interface VitalSummary {
  metric: 'LCP' | 'FCP' | 'TTFB' | 'INP' | 'CLS' | 'LOAD';
  label: string;
  unit: 'ms' | 'score';
  samples: number;
  p75: number | null;
  avg: number | null;
  rating: 'good' | 'needs-improvement' | 'poor' | null;
  goodPct: number;
  needsImprovementPct: number;
  poorPct: number;
}

interface AnalyticsResponse {
  breakdown: {
    trafficSeries: {
      date: string;
      sessions: number;
      uniqueVisitors: number;
      leads: number;
      engaged: number;
    }[];
    sources: { source: string; count: number }[];
    landingPages: { path: string; count: number }[];
    exitPages: { path: string; count: number }[];
    devices: { device: string; count: number }[];
    browsers: { browser: string; count: number }[];
    popularProjects: { slug: string; views: number }[];
    sectionEngagement: { sectionId: string; views: number }[];
    ctaPerformance: { ctaId: string; clicks: number }[];
    campaigns: { source: string; campaign: string; sessions: number }[];
  };
  funnel: {
    stages: {
      key: string;
      label: string;
      count: number;
      stepConversionPct: number;
      overallPct: number;
    }[];
    biggestDropOff: { from: string; to: string; dropOffPct: number } | null;
    commonPaths: { path: string; count: number }[];
    attributedProjects: { slug: string; leads: number }[];
  };
  performance?: {
    totalSamples: number;
    vitals: VitalSummary[];
    series: {
      date: string;
      lcpMs: number | null;
      fcpMs: number | null;
      ttfbMs: number | null;
      loadMs: number | null;
      samples: number;
    }[];
    byRoute: {
      path: string;
      samples: number;
      lcpP75: number | null;
      fcpP75: number | null;
      ttfbP75: number | null;
      clsP75: number | null;
      loadP75: number | null;
    }[];
  };
}

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d'>('30d');
  const [campaign, setCampaign] = useState('');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ range });
    if (campaign) params.set('campaign', campaign);
    try {
      const res = await fetch(`/api/admin/analytics?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as AnalyticsResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [range, campaign]);

  useEffect(() => {
    load();
  }, [load]);

  const b = data?.breakdown;
  const f = data?.funnel;
  const perf = data?.performance;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#91C9FF]">
            [ 02 / VISITOR INTELLIGENCE ]
          </p>
          <h1
            className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Analytics &amp; Conversion Funnels
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--line)] bg-[#151B3B]/60 p-1">
            {(['today', '7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase ${
                  range === r
                    ? 'bg-[#7279F7] text-white'
                    : 'text-[#A0A8C8] hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Filter UTM campaign..."
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[#151B3B]/70 px-3 py-2 font-mono text-xs text-white placeholder:text-[#A0A8C8]/50"
          />

          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[#151B3B]/60 px-3 py-2 font-mono text-xs text-[#EAE9FF]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Traffic Over Time */}
      <section className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-6">
        <h2
          className="mb-4 text-lg font-bold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Traffic &amp; Unique Visitors Over Time
        </h2>
        <TrafficAreaChart data={b?.trafficSeries || []} />
      </section>

      {/* Conversion Funnel */}
      <section className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Lead Conversion Funnel
            </h2>
            <p className="text-xs text-[#A0A8C8]">
              Session-level progression from portfolio landing to qualified lead
            </p>
          </div>

          {f?.biggestDropOff && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#FF7E8A]/35 bg-[#FF7E8A]/10 px-3.5 py-2 font-mono text-xs text-[#FF7E8A]">
              <TrendingDown className="h-3.5 w-3.5" />
              Biggest drop-off: {f.biggestDropOff.from} → {f.biggestDropOff.to} (
              -{f.biggestDropOff.dropOffPct}%)
            </div>
          )}
        </div>

        {!f?.stages || f.stages[0]?.count === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 py-10 text-center font-mono text-xs text-[#A0A8C8]">
            Insufficient session data in this window to compute funnel stages.
          </div>
        ) : (
          <div className="space-y-3">
            {f.stages.map((stage, idx) => (
              <div
                key={stage.key}
                className="rounded-xl border border-[var(--line)] bg-[#090D22]/55 p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-white">
                    <span className="mr-2 font-mono text-[#FFAA91]">
                      0{idx + 1}
                    </span>
                    {stage.label}
                  </span>
                  <div className="flex items-center gap-4 font-mono text-[11px]">
                    <span className="text-[#EAE9FF]">{stage.count} sessions</span>
                    <span className="text-[#91C9FF]">
                      {stage.stepConversionPct}% step
                    </span>
                    <span className="text-[#A0A8C8]">
                      {stage.overallPct}% total
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#151B3B]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7279F7] via-[#91C9FF] to-[#FFAA91]"
                    style={{ width: `${Math.max(2, stage.overallPct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Breakdown Grid */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#91C9FF]">
            Traffic Sources
          </h3>
          <HorizontalBarList
            accent="#7279F7"
            items={(b?.sources || []).map((s) => ({
              label: s.source,
              value: s.count,
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#FFAA91]">
            Popular Projects
          </h3>
          <HorizontalBarList
            accent="#FFAA91"
            items={(b?.popularProjects || []).map((p) => ({
              label: p.slug,
              value: p.views,
              sub: 'views',
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#C9B9FF]">
            Section Engagement
          </h3>
          <HorizontalBarList
            accent="#C9B9FF"
            items={(b?.sectionEngagement || []).map((s) => ({
              label: s.sectionId,
              value: s.views,
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#91C9FF]">
            Top Landing Pages
          </h3>
          <HorizontalBarList
            accent="#91C9FF"
            items={(b?.landingPages || []).map((p) => ({
              label: p.path,
              value: p.count,
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#FFAA91]">
            CTA &amp; Link Performance
          </h3>
          <HorizontalBarList
            accent="#FFAA91"
            items={(b?.ctaPerformance || []).map((c) => ({
              label: c.ctaId,
              value: c.clicks,
              sub: 'clicks',
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#C9B9FF]">
            Devices &amp; Browsers
          </h3>
          <HorizontalBarList
            accent="#7279F7"
            items={[
              ...(b?.devices || []).map((d) => ({
                label: `Device: ${d.device}`,
                value: d.count,
              })),
              ...(b?.browsers || []).slice(0, 4).map((br) => ({
                label: `Browser: ${br.browser}`,
                value: br.count,
              })),
            ]}
          />
        </div>
      </section>

      {/* Journeys & Project Attribution */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#91C9FF]">
            Common Navigation Paths
          </h3>
          <HorizontalBarList
            accent="#91C9FF"
            emptyLabel="Multi-page journeys will appear here as visitors navigate."
            items={(f?.commonPaths || []).map((p) => ({
              label: p.path,
              value: p.count,
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#FFAA91]">
            Projects Leading to Inquiries
          </h3>
          <HorizontalBarList
            accent="#FFAA91"
            emptyLabel="No project-attributed leads recorded in this period."
            items={(f?.attributedProjects || []).map((p) => ({
              label: p.slug,
              value: p.leads,
              sub: 'leads',
            }))}
          />
        </div>
      </section>

      {/* Website Performance & Core Web Vitals */}
      <section className="space-y-4 rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#34D399]">
              Website Performance &amp; Core Web Vitals (P75)
            </h2>
            <p className="mt-0.5 text-xs text-[#A0A8C8]">
              Real-user browser measurements across {perf?.totalSamples ?? 0} samples.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(perf?.vitals || []).map((v) => {
            const badgeColor =
              v.rating === 'good'
                ? 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30'
                : v.rating === 'needs-improvement'
                  ? 'bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/30'
                  : v.rating === 'poor'
                    ? 'bg-[#F87171]/15 text-[#F87171] border-[#F87171]/30'
                    : 'bg-[#151B3B] text-[#A0A8C8] border-[var(--line)]';
            const displayVal =
              v.p75 === null
                ? '—'
                : v.unit === 'score'
                  ? v.p75.toFixed(3)
                  : v.p75 >= 1000
                    ? `${(v.p75 / 1000).toFixed(2)}s`
                    : `${v.p75}ms`;

            return (
              <div
                key={v.metric}
                className="rounded-xl border border-[var(--line)] bg-[#090D22]/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#EAE9FF]">
                    {v.metric}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${badgeColor}`}
                  >
                    {v.rating ? v.rating.replace('-', ' ') : 'no data'}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white">{displayVal}</span>
                  <span className="font-mono text-[11px] text-[#A0A8C8]">
                    {v.samples} samples
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#A0A8C8]">{v.label}</p>
                {v.samples > 0 && (
                  <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[#151B3B]">
                    <div
                      style={{ width: `${v.goodPct}%` }}
                      className="bg-[#34D399]"
                      title={`Good: ${v.goodPct}%`}
                    />
                    <div
                      style={{ width: `${v.needsImprovementPct}%` }}
                      className="bg-[#FBBF24]"
                      title={`Needs Improvement: ${v.needsImprovementPct}%`}
                    />
                    <div
                      style={{ width: `${v.poorPct}%` }}
                      className="bg-[#F87171]"
                      title={`Poor: ${v.poorPct}%`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-[var(--line)] bg-[#090D22]/50 p-4 lg:col-span-3">
            <h3 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#91C9FF]">
              P75 Latency Trend (LCP / FCP / TTFB)
            </h3>
            <PerformanceTrendChart data={perf?.series || []} />
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[#090D22]/50 p-4 lg:col-span-2">
            <h3 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#C9B9FF]">
              Performance by Route (P75)
            </h3>
            {perf?.byRoute && perf.byRoute.length > 0 ? (
              <div className="space-y-2.5">
                {perf.byRoute.map((r) => (
                  <div
                    key={r.path}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)]/60 bg-[#151B3B]/40 px-3 py-2 font-mono text-xs"
                  >
                    <span className="truncate text-[#EAE9FF]" title={r.path}>
                      {r.path}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#A0A8C8]">
                      LCP {r.lcpP75 !== null ? `${r.lcpP75}ms` : '—'} · TTFB{' '}
                      {r.ttfbP75 !== null ? `${r.ttfbP75}ms` : '—'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 font-mono text-xs text-[#A0A8C8]">
                No route latency data recorded yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
