'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Database,
  Download,
  Mail,
  MousePointerClick,
  RefreshCw,
  Users,
  UserCheck,
  Inbox,
} from 'lucide-react';
import { AdminCardGridSkeleton } from '@/components/admin/AdminSkeletons';
import { DonutChart } from '@/components/admin/CosmicCharts';

interface MetricWithDelta {
  value: number;
  previous: number;
  deltaPct: number | null;
}

interface OverviewPayload {
  metrics: {
    totalVisitors: MetricWithDelta;
    uniqueVisitors: MetricWithDelta;
    totalSessions: MetricWithDelta;
    engagedSessions: MetricWithDelta;
    returningVisitors: number;
    returningRatePct: number;
    engagementRatePct: number;
    bounceRatePct: number;
    avgPagesPerSession: number;
    avgEngagementDurationMs: number;
    contactSubmissions: MetricWithDelta;
    qualifiedLeads: MetricWithDelta;
    conversionRate: MetricWithDelta;
    resumeDownloads: MetricWithDelta;
    ctaClicks: MetricWithDelta;
    pendingFollowUps: number;
    failedAutomations: number;
  };
  activity: {
    id: string;
    name: string;
    label: string;
    path: string;
    deviceCategory: string;
    referrerCategory: string;
    createdAt: string;
  }[];
  health: {
    database: string;
    email: {
      provider: string;
      configured: boolean;
    };
  };
  quickDemographics?: {
    devices: { device: string; count: number }[];
    sources: { source: string; count: number }[];
    topLocations: { location: string; count: number; avgScore: number }[];
    topNiches: { niche: string; count: number; avgScore: number }[];
    totalProspects: number;
  };
  dataScale?: {
    totalRows: number;
    windowRows: number;
    databaseSizeBytes: number | null;
    retentionDays: number;
    topTables: {
      table: string;
      label: string;
      totalRows: number;
      sizeBytes: number | null;
    }[];
  };
}

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

const RANGE_OPTIONS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'custom', label: 'Custom' },
] as const;

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) {
    return (
      <span className="font-mono text-sm text-slate-600">— vs prev</span>
    );
  }
  const positive = delta >= 0;
  return (
    <span
      className={`rounded-full px-2 py-0.5 font-mono text-sm font-medium ${
        positive
          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
          : 'bg-rose-50 border border-rose-200 text-rose-700'
      }`}
    >
      {positive ? `+${delta}%` : `${delta}%`}
    </span>
  );
}

export default function AdminOverviewPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d' | 'custom'>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoPoll, setAutoPoll] = useState(true);

  const loadOverview = useCallback(async () => {
    const params = new URLSearchParams({ range });
    if (range === 'custom' && customStart && customEnd) {
      params.set('start', customStart);
      params.set('end', customEnd);
    }
    try {
      const res = await fetch(`/api/admin/overview?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as OverviewPayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [range, customStart, customEnd]);

  useEffect(() => {
    setLoading(true);
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!autoPoll) return;
    const id = window.setInterval(loadOverview, 15000);
    return () => clearInterval(id);
  }, [autoPoll, loadOverview]);

  const m = data?.metrics;

  const kpiCards = m
    ? [
        {
          label: 'Total Visits',
          value: m.totalVisitors.value,
          delta: m.totalVisitors.deltaPct,
          icon: Users,
          accent: '#4F46E5',
        },
        {
          label: 'Unique Visitors',
          value: m.uniqueVisitors.value,
          delta: m.uniqueVisitors.deltaPct,
          icon: UserCheck,
          accent: '#0284C7',
        },
        {
          label: 'Engaged Sessions',
          value: m.engagedSessions.value,
          delta: m.engagedSessions.deltaPct,
          icon: Activity,
          accent: '#7C3AED',
        },
        {
          label: 'Contact Submissions',
          value: m.contactSubmissions.value,
          delta: m.contactSubmissions.deltaPct,
          icon: Inbox,
          accent: '#EA580C',
        },
        {
          label: 'Qualified Leads',
          value: m.qualifiedLeads.value,
          delta: m.qualifiedLeads.deltaPct,
          icon: CheckCircle2,
          accent: '#0284C7',
        },
        {
          label: 'Conversion Rate',
          value: `${m.conversionRate.value}%`,
          delta: m.conversionRate.deltaPct,
          icon: ArrowUpRight,
          accent: '#EA580C',
        },
        {
          label: 'Resume Downloads',
          value: m.resumeDownloads.value,
          delta: m.resumeDownloads.deltaPct,
          icon: Download,
          accent: '#7C3AED',
        },
        {
          label: 'CTA Clicks',
          value: m.ctaClicks.value,
          delta: m.ctaClicks.deltaPct,
          icon: MousePointerClick,
          accent: '#4F46E5',
        },
      ]
    : [];

  return (
    <MotionConfig reducedMotion="user">
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-indigo-600">
            [ 01 / OPERATIONS OVERVIEW ]
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Portfolio Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-xs sm:px-3 sm:text-sm transition-colors ${
                  range === opt.key
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900"
              />
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900"
              />
            </div>
          )}

          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-800 shadow-sm hover:border-indigo-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <section>
        {loading && !m ? (
          <AdminCardGridSkeleton count={8} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 backdrop-blur-md transition-colors hover:border-indigo-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm uppercase tracking-wider text-slate-600">
                      {card.label}
                    </span>
                    <Icon className="h-4 w-4" style={{ color: card.accent }} />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span
                      className="text-3xl font-bold text-slate-900 sm:text-4xl"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {card.value}
                    </span>
                    <DeltaBadge delta={card.delta} />
                  </div>
                  {card.label === 'Unique Visitors' && (
                    <Link
                      href={`/admin/analytics?range=${range === 'custom' ? 'today' : range}#visitors`}
                      className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-indigo-600 hover:underline"
                    >
                      Who visited?
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Engagement & Retention Depth */}
      {m && (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-slate-500">
              Avg. Engagement
            </p>
            <p
              className="mt-1.5 text-2xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {formatDuration(m.avgEngagementDurationMs)}
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              {m.avgPagesPerSession} pages / session
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-slate-500">
              Engagement Rate
            </p>
            <p
              className="mt-1.5 text-2xl font-bold text-indigo-700"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {m.engagementRatePct}%
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              {m.engagedSessions.value} engaged
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-slate-500">
              Bounce Rate
            </p>
            <p
              className="mt-1.5 text-2xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {m.bounceRatePct}%
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              Single-page unengaged
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-slate-500">
              Returning Visitors
            </p>
            <p
              className="mt-1.5 text-2xl font-bold text-sky-700"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {m.returningRatePct}%
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              {m.returningVisitors} returning
            </p>
          </div>
        </section>
      )}

      {/* Visual Session & Visitor Mix */}
      {m && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2
              className="mb-4 text-lg font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Session Engagement Mix
            </h2>
            <DonutChart
              centerLabel="Sessions"
              emptyLabel="No session data recorded in this window."
              slices={[
                { label: 'Engaged', value: m.engagedSessions.value, color: '#4F46E5' },
                {
                  label: 'Unengaged',
                  value: Math.max(0, m.totalSessions.value - m.engagedSessions.value),
                  color: '#CBD5E1',
                },
              ]}
            />
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2
              className="mb-4 text-lg font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Visitor Retention Split
            </h2>
            <DonutChart
              centerLabel="Sessions"
              emptyLabel="No visitor split data recorded in this window."
              slices={[
                {
                  label: 'New Visitors',
                  value: Math.max(0, m.totalSessions.value - m.returningVisitors),
                  color: '#0284C7',
                },
                { label: 'Returning', value: m.returningVisitors, color: '#7C3AED' },
              ]}
            />
          </div>
        </section>
      )}

      {/* Operational Alerts + Health */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm uppercase tracking-wider text-slate-600">
              Pending Follow-Ups
            </span>
            <CalendarClock className="h-4 w-4 text-violet-700" />
          </div>
          <p
            className="mt-2 text-3xl font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {m?.pendingFollowUps ?? 0}
          </p>
          <Link
            href="/admin/leads"
            className="mt-2 inline-flex items-center gap-1 font-mono text-sm text-sky-700 hover:text-indigo-600"
          >
            Manage in Leads CRM <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm uppercase tracking-wider text-slate-600">
              Failed Automations
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                (m?.failedAutomations ?? 0) > 0 ? 'text-rose-700' : 'text-emerald-600'
              }`}
            />
          </div>
          <p
            className="mt-2 text-3xl font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {m?.failedAutomations ?? 0}
          </p>
          <Link
            href="/admin/automations"
            className="mt-2 inline-flex items-center gap-1 font-mono text-sm text-sky-700 hover:text-indigo-600"
          >
            Inspect Executions <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <span className="font-mono text-sm uppercase tracking-wider text-slate-600">
            System Connectivity
          </span>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-800">
                <Database className="h-3.5 w-3.5 text-sky-700" /> Database
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs sm:text-sm text-emerald-700">
                {data?.health.database === 'connected' ? 'HEALTHY' : 'ERROR'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-800">
                <Mail className="h-3.5 w-3.5 text-indigo-600" /> Email Provider
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs sm:text-sm ${
                  data?.health.email.configured
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : 'bg-amber-500/15 text-amber-700'
                }`}
              >
                {data?.health.email.configured
                  ? `CONNECTED (${data.health.email.provider.toUpperCase()})`
                  : 'UNCONFIGURED'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Demographics & Data Scale Snapshot */}
      {data && (data.quickDemographics || data.dataScale) && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-4 lg:grid-cols-2"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-indigo-600">
                  Audience &amp; Pipeline Mix
                </p>
                <h2
                  className="text-lg font-bold text-slate-900"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Demographics Snapshot
                </h2>
              </div>
              <Link
                href="/admin/analytics?tab=demographics"
                className="inline-flex items-center gap-1 font-mono text-xs text-indigo-600 hover:underline"
              >
                Full Demographics <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="mb-2 font-mono text-[11px] uppercase text-slate-500">
                  Top Devices &amp; Sources
                </p>
                <div className="space-y-1.5 font-mono text-xs">
                  {(data.quickDemographics?.devices || []).slice(0, 3).map((d) => (
                    <div key={d.device} className="flex justify-between text-slate-700">
                      <span className="capitalize">{d.device}</span>
                      <span className="font-semibold text-slate-900">{d.count}</span>
                    </div>
                  ))}
                  {(data.quickDemographics?.sources || []).slice(0, 3).map((s) => (
                    <div key={s.source} className="flex justify-between text-slate-600">
                      <span className="truncate">src: {s.source}</span>
                      <span className="font-semibold text-sky-700">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="mb-2 font-mono text-[11px] uppercase text-slate-500">
                  Prospect Locations ({data.quickDemographics?.totalProspects ?? 0} total)
                </p>
                <div className="space-y-1.5 font-mono text-xs">
                  {(data.quickDemographics?.topLocations || []).slice(0, 4).map((l) => (
                    <div key={l.location} className="flex justify-between gap-2 text-slate-700">
                      <span className="truncate">{l.location}</span>
                      <span className="shrink-0 font-semibold text-indigo-700">{l.count}</span>
                    </div>
                  ))}
                  {(data.quickDemographics?.topLocations || []).length === 0 && (
                    <p className="text-slate-400">No prospects yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-emerald-700">
                  Database Footprint
                </p>
                <h2
                  className="text-lg font-bold text-slate-900"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Data Scale &amp; Volume
                </h2>
              </div>
              <Link
                href="/admin/analytics?tab=scale"
                className="inline-flex items-center gap-1 font-mono text-xs text-emerald-700 hover:underline"
              >
                Inspect All Tables <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mb-3 grid grid-cols-1 gap-2 font-mono text-xs sm:grid-cols-3">
              <div className="min-w-0 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                <span className="text-[11px] text-slate-500">Total Rows</span>
                <p className="mt-0.5 truncate text-base font-bold text-slate-900">
                  {(data.dataScale?.totalRows ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                <span className="text-[11px] text-slate-500">DB Size</span>
                <p className="mt-0.5 truncate text-base font-bold text-indigo-700">
                  {formatBytes(data.dataScale?.databaseSizeBytes)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                <span className="text-[11px] text-slate-500">Window Growth</span>
                <p className="mt-0.5 truncate text-base font-bold text-emerald-700">
                  +{(data.dataScale?.windowRows ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              {(data.dataScale?.topTables || []).slice(0, 4).map((t) => (
                <div key={t.table} className="flex items-center justify-between text-slate-700">
                  <span className="truncate">{t.label}</span>
                  <span className="shrink-0 text-slate-900">
                    {t.totalRows.toLocaleString()} rows
                    {t.sizeBytes !== null ? ` · ${formatBytes(t.sizeBytes)}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* Live Activity Feed */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Live Activity Feed
            </h2>
            <p className="text-sm text-slate-600">
              Privacy-preserving first-party event stream (bots &amp; internal admin traffic excluded)
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-sm text-slate-600">
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
              className="accent-indigo-600"
            />
            Auto-poll (15s)
          </label>
        </div>

        {loading && !data ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading activity feed">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="flex animate-pulse items-center justify-between py-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-slate-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-48 rounded bg-slate-200" />
                    <div className="h-3 w-36 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-3 w-28 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : !data?.activity || data.activity.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center font-mono text-sm text-slate-600">
            No public visitor events recorded yet. Browse the portfolio or submit a test inquiry to see live telemetry.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {data.activity.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0284C7] sm:mt-0" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium text-slate-800">{item.label}</p>
                    <p className="break-all font-mono text-xs sm:text-sm text-slate-600">
                      {item.path} · {item.deviceCategory} · {item.referrerCategory}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 pl-5 font-mono text-xs sm:pl-0 sm:text-sm text-slate-600">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
    </MotionConfig>
  );
}
