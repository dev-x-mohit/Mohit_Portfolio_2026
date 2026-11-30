'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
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
}

const RANGE_OPTIONS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'custom', label: 'Custom' },
] as const;

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) {
    return (
      <span className="font-mono text-[10px] text-[#A0A8C8]">— vs prev</span>
    );
  }
  const positive = delta >= 0;
  return (
    <span
      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
        positive
          ? 'bg-emerald-500/15 text-emerald-300'
          : 'bg-[#FF7E8A]/15 text-[#FF7E8A]'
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
          accent: '#7279F7',
        },
        {
          label: 'Unique Visitors',
          value: m.uniqueVisitors.value,
          delta: m.uniqueVisitors.deltaPct,
          icon: UserCheck,
          accent: '#91C9FF',
        },
        {
          label: 'Engaged Sessions',
          value: m.engagedSessions.value,
          delta: m.engagedSessions.deltaPct,
          icon: Activity,
          accent: '#C9B9FF',
        },
        {
          label: 'Contact Submissions',
          value: m.contactSubmissions.value,
          delta: m.contactSubmissions.deltaPct,
          icon: Inbox,
          accent: '#FFAA91',
        },
        {
          label: 'Qualified Leads',
          value: m.qualifiedLeads.value,
          delta: m.qualifiedLeads.deltaPct,
          icon: CheckCircle2,
          accent: '#91C9FF',
        },
        {
          label: 'Conversion Rate',
          value: `${m.conversionRate.value}%`,
          delta: m.conversionRate.deltaPct,
          icon: ArrowUpRight,
          accent: '#FFAA91',
        },
        {
          label: 'Resume Downloads',
          value: m.resumeDownloads.value,
          delta: m.resumeDownloads.deltaPct,
          icon: Download,
          accent: '#C9B9FF',
        },
        {
          label: 'CTA Clicks',
          value: m.ctaClicks.value,
          delta: m.ctaClicks.deltaPct,
          icon: MousePointerClick,
          accent: '#7279F7',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFAA91]">
            [ 01 / OPERATIONS OVERVIEW ]
          </p>
          <h1
            className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Portfolio Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--line)] bg-[#151B3B]/60 p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                  range === opt.key
                    ? 'bg-[#7279F7] text-white'
                    : 'text-[#A0A8C8] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-[var(--line)] bg-[#151B3B] px-2.5 py-1.5 font-mono text-xs text-white"
              />
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-[var(--line)] bg-[#151B3B] px-2.5 py-1.5 font-mono text-xs text-white"
              />
            </div>
          )}

          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[#151B3B]/60 px-3 py-2 font-mono text-xs text-[#EAE9FF] hover:border-[#91C9FF]/50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading && !m
          ? Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-[var(--line)] bg-[#151B3B]/40"
              />
            ))
          : kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5 backdrop-blur-md transition-colors hover:border-[#7279F7]/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
                      {card.label}
                    </span>
                    <Icon className="h-4 w-4" style={{ color: card.accent }} />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span
                      className="text-3xl font-bold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {card.value}
                    </span>
                    <DeltaBadge delta={card.delta} />
                  </div>
                </div>
              );
            })}
      </section>

      {/* Operational Alerts + Health */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[#A0A8C8]">
              Pending Follow-Ups
            </span>
            <CalendarClock className="h-4 w-4 text-[#C9B9FF]" />
          </div>
          <p
            className="mt-2 text-2xl font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {m?.pendingFollowUps ?? 0}
          </p>
          <Link
            href="/admin/leads"
            className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[#91C9FF] hover:text-[#FFAA91]"
          >
            Manage in Leads CRM <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[#A0A8C8]">
              Failed Automations
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                (m?.failedAutomations ?? 0) > 0 ? 'text-[#FF7E8A]' : 'text-emerald-400'
              }`}
            />
          </div>
          <p
            className="mt-2 text-2xl font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {m?.failedAutomations ?? 0}
          </p>
          <Link
            href="/admin/automations"
            className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[#91C9FF] hover:text-[#FFAA91]"
          >
            Inspect Executions <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-5">
          <span className="font-mono text-xs uppercase tracking-wider text-[#A0A8C8]">
            System Connectivity
          </span>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#EAE9FF]">
                <Database className="h-3.5 w-3.5 text-[#91C9FF]" /> Database
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                {data?.health.database === 'connected' ? 'HEALTHY' : 'ERROR'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#EAE9FF]">
                <Mail className="h-3.5 w-3.5 text-[#FFAA91]" /> Email Provider
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                  data?.health.email.configured
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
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

      {/* Live Activity Feed */}
      <section className="rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Live Activity Feed
            </h2>
            <p className="text-xs text-[#A0A8C8]">
              Privacy-preserving first-party event stream (bots &amp; internal admin traffic excluded)
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-[#A0A8C8]">
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
              className="accent-[#7279F7]"
            />
            Auto-poll (15s)
          </label>
        </div>

        {!data?.activity || data.activity.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 px-6 py-10 text-center font-mono text-xs text-[#A0A8C8]">
            No public visitor events recorded yet. Browse the portfolio or submit a test inquiry to see live telemetry.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {data.activity.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#91C9FF]" />
                  <div>
                    <p className="text-sm font-medium text-[#EAE9FF]">{item.label}</p>
                    <p className="font-mono text-[11px] text-[#A0A8C8]">
                      {item.path} · {item.deviceCategory} · {item.referrerCategory}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#A0A8C8]">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
