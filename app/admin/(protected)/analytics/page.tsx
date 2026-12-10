'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  BarChart3,
  Check,
  ChevronDown,
  Copy,
  Database,
  Download,
  Eye,
  Gauge,
  Globe2,
  Link2,
  Mail,
  MousePointerClick,
  RefreshCw,
  TrendingDown,
  Users,
} from 'lucide-react';
import {
  ActivityHeatmap,
  BubbleEfficiencyChart,
  DonutChart,
  HorizontalBarList,
  HourlyActivityChart,
  PerformanceTrendChart,
  RadarHealthChart,
  StackedEngagementChart,
  TrafficAreaChart,
} from '@/components/admin/CosmicCharts';
import {
  AdminCardGridSkeleton,
  AdminChartSkeleton,
} from '@/components/admin/AdminSkeletons';
import AcquisitionFunnelPanel from '@/components/admin/AcquisitionFunnelPanel';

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
    summary: {
      totalSessions: number;
      uniqueVisitors: number;
      engagedSessions: number;
      engagementRatePct: number;
      bounceRatePct: number;
      returningRatePct: number;
      avgDurationMs: number;
      avgPagesPerSession: number;
      totalLeads: number;
      conversionRatePct: number;
    };
    visitorSplit: {
      newVisitors: { sessions: number; leads: number; conversionPct: number };
      returningVisitors: { sessions: number; leads: number; conversionPct: number };
    };
    sourceConversion: {
      source: string;
      sessions: number;
      engaged: number;
      leads: number;
      engagementPct: number;
      conversionPct: number;
    }[];
    leadPipeline: {
      byStatus: { status: string; count: number }[];
      byProjectType: { projectType: string; count: number }[];
      byBudget: { budget: string; count: number }[];
    };
    peakHours: { hour: number; label: string; sessions: number; leads: number }[];
    weekdayDistribution: { day: string; sessions: number; leads: number }[];
    activityHeatmap: {
      day: string;
      block: string;
      blockIndex: number;
      sessions: number;
      leads: number;
    }[];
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
  seo?: {
    summary: {
      totalSessions: number;
      organicSessions: number;
      organicSharePct: number;
      engagedOrganic: number;
      organicEngagementRatePct: number;
      organicBounceRatePct: number;
      avgOrganicDurationMs: number;
      organicLeads: number;
      organicConversionRatePct: number;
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
    };
    engines: { engine: string; sessions: number; engaged: number; leads: number }[];
    topLandingPages: {
      path: string;
      sessions: number;
      engaged: number;
      leads: number;
      engagementPct: number;
    }[];
  };
  visitors?: {
    identifiedClicks: {
      id: string;
      slug: string;
      targetPath: string;
      channel: string;
      clickCount: number;
      firstClickedAt: string | null;
      lastClickedAt: string | null;
      prospect: {
        id: string;
        businessName: string;
        niche: string;
        location: string;
        status: string;
        recipientEmail: string | null;
        publicContactRoute: string;
        leadScore: number;
      };
    }[];
    emailOpens: {
      id: string;
      toEmail: string;
      subject: string;
      openCount: number;
      firstOpenedAt: string | null;
      lastOpenedAt: string | null;
      sentAt: string | null;
      prospect: {
        id: string;
        businessName: string;
        niche: string;
        location: string;
        status: string;
      };
    }[];
    sessions: {
      id: string;
      visitorToken: string;
      isReturning: boolean;
      landingPage: string;
      exitPage: string | null;
      referrer: string | null;
      referrerCategory: string;
      utmSource: string | null;
      utmMedium: string | null;
      utmCampaign: string | null;
      deviceCategory: string;
      browserFamily: string | null;
      isBot: boolean;
      engaged: boolean;
      engagementDurationMs: number;
      pageViewCount: number;
      eventCount: number;
      startedAt: string;
      lastActivityAt: string;
      identifiedProspect: {
        id: string;
        businessName: string;
        niche: string;
        location: string;
        status: string;
        recipientEmail: string | null;
      } | null;
      timingMatchProspect: {
        id: string;
        businessName: string;
        slug: string;
      } | null;
    }[];
    totals?: {
      sessions: number;
      clicks: number;
      emailOpens: number;
    };
  };
  demographics?: {
    prospects: {
      total: number;
      active: number;
      avgScore: number;
      byLocation: {
        location: string;
        count: number;
        avgScore: number;
        contacted: number;
        repliedOrWon: number;
      }[];
      byNiche: {
        niche: string;
        count: number;
        avgScore: number;
        repliedOrWon: number;
      }[];
      byScoreTier: { tier: string; count: number }[];
      byConfidence: { confidence: string; count: number }[];
      byContactChannel: { channel: string; count: number }[];
      byVerification: { status: string; count: number }[];
      byStatus: { status: string; count: number }[];
    };
    inboundLeads: {
      totalInWindow: number;
      byPriority: { priority: string; count: number }[];
      byContactMethod: { method: string; count: number }[];
      byTimeline: { timeline: string; count: number }[];
      byFirstTouch: { source: string; count: number }[];
    };
  };
  dataScale?: {
    totalRows: number;
    windowRows: number;
    databaseSizeBytes: number | null;
    retentionDays: number;
    tables: {
      table: string;
      label: string;
      category: 'Analytics' | 'Outbound Pipeline' | 'Inbound CRM' | 'System';
      totalRows: number;
      windowRows: number;
      sizeBytes: number | null;
      note?: string;
    }[];
  };
}

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export default function AdminAnalyticsPage() {
  type AnalyticsTab = 'traffic' | 'demographics' | 'funnels' | 'visitors' | 'performance' | 'scale';
  const [activeTab, setActiveTab] = useState<AnalyticsTab>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#visitors') return 'visitors';
      const t = new URLSearchParams(window.location.search).get('tab');
      if (
        t === 'traffic' ||
        t === 'demographics' ||
        t === 'funnels' ||
        t === 'visitors' ||
        t === 'performance' ||
        t === 'scale'
      ) {
        return t;
      }
    }
    return 'traffic';
  });
  const [scaleCategoryFilter, setScaleCategoryFilter] = useState<string>('ALL');
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d'>(() => {
    if (typeof window !== 'undefined') {
      const r = new URLSearchParams(window.location.search).get('range');
      if (r === 'today' || r === '7d' || r === '30d' || r === '90d') return r;
    }
    return '30d';
  });
  const [visitorTab, setVisitorTab] = useState<'clicks' | 'opens' | 'sessions'>('clicks');
  const [visitorsExpanded, setVisitorsExpanded] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.location.hash === '#visitors';
    }
    return false;
  });
  const [campaign, setCampaign] = useState('');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Tracked URL Builder state
  const [urlPath, setUrlPath] = useState('/');
  const [urlSource, setUrlSource] = useState('linkedin');
  const [urlMedium, setUrlMedium] = useState('social');
  const [urlCampaign, setUrlCampaign] = useState('portfolio_2026');
  const [urlMode, setUrlMode] = useState<'short' | 'utm'>('short');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const builtTrackedUrl = (() => {
    const base = 'https://mohitlakhara.vercel.app';
    const params = new URLSearchParams();
    if (urlMode === 'short') {
      if (urlSource.trim()) params.set('ref', urlSource.trim());
      if (urlMedium.trim()) params.set('medium', urlMedium.trim());
      if (urlCampaign.trim()) params.set('campaign', urlCampaign.trim());
    } else {
      if (urlSource.trim()) params.set('utm_source', urlSource.trim());
      if (urlMedium.trim()) params.set('utm_medium', urlMedium.trim());
      if (urlCampaign.trim()) params.set('utm_campaign', urlCampaign.trim());
    }
    const qs = params.toString();
    return qs ? `${base}${urlPath}?${qs}` : `${base}${urlPath}`;
  })();

  const handleCopyTrackedUrl = async () => {
    try {
      await navigator.clipboard.writeText(builtTrackedUrl);
    } catch {
      const el = document.createElement('textarea');
      el.value = builtTrackedUrl;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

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

  const exportCsvReport = () => {
    if (!b) return;
    const rows = [
      ['Date', 'Sessions', 'Unique Visitors', 'Engaged', 'Leads'],
      ...b.trafficSeries.map((pt) => [
        pt.date,
        String(pt.sessions),
        String(pt.uniqueVisitors),
        String(pt.engaged),
        String(pt.leads),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-analytics-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-sky-700">
            [ 02 / VISITOR INTELLIGENCE ]
          </p>
          <h1
            className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Analytics &amp; Conversion Funnels
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {(['today', '7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-xs uppercase sm:px-3 sm:text-sm ${
                  range === r
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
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
            className="w-full min-w-[160px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 shadow-sm placeholder:text-slate-600/50 sm:w-52 sm:flex-none"
          />

          <button
            type="button"
            onClick={exportCsvReport}
            disabled={!b}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-sky-700 shadow-sm hover:border-indigo-300 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-800 shadow-sm hover:border-indigo-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Traffic Over Time */}
      <AcquisitionFunnelPanel />

      {loading && !data ? (
        <>
          <AdminChartSkeleton heightClass="h-64" />
          <AdminCardGridSkeleton count={4} />
          <AdminCardGridSkeleton count={2} columnsClass="lg:grid-cols-2" heightClass="h-56" />
        </>
      ) : (
        <>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Sessions</p>
          <p className="mt-1 text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
            {b?.summary?.totalSessions ?? 0}
          </p>
          <p className="font-mono text-xs text-slate-500">{b?.summary?.uniqueVisitors ?? 0} unique</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Engagement Rate</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700" style={{ fontFamily: 'var(--font-display)' }}>
            {b?.summary?.engagementRatePct ?? 0}%
          </p>
          <p className="font-mono text-xs text-slate-500">{b?.summary?.engagedSessions ?? 0} engaged</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Bounce Rate</p>
          <p className="mt-1 text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
            {b?.summary?.bounceRatePct ?? 0}%
          </p>
          <p className="font-mono text-xs text-slate-500">Single-page exit</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Avg Duration</p>
          <p className="mt-1 text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
            {formatDuration(b?.summary?.avgDurationMs ?? 0)}
          </p>
          <p className="font-mono text-xs text-slate-500">{b?.summary?.avgPagesPerSession ?? 0} pages/ses</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Returning</p>
          <p className="mt-1 text-2xl font-bold text-sky-700" style={{ fontFamily: 'var(--font-display)' }}>
            {b?.summary?.returningRatePct ?? 0}%
          </p>
          <p className="font-mono text-xs text-slate-500">
            {b?.visitorSplit?.returningVisitors.sessions ?? 0} sessions
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-500">Lead Conv.</p>
          <p className="mt-1 text-2xl font-bold text-orange-600" style={{ fontFamily: 'var(--font-display)' }}>
            {b?.summary?.conversionRatePct ?? 0}%
          </p>
          <p className="font-mono text-xs text-slate-500">{b?.summary?.totalLeads ?? 0} leads</p>
        </div>
      </section>

      {/* Organized Section Tabs */}
      <nav
        aria-label="Analytics sections"
        className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#0a0f1d] p-1.5 shadow-sm xl:grid xl:grid-cols-6"
      >
        {(
          [
            {
              key: 'traffic',
              label: 'Traffic & Engagement',
              icon: BarChart3,
              badge: null,
            },
            {
              key: 'demographics',
              label: 'Demographics & Cohorts',
              icon: Globe2,
              badge: data?.demographics?.prospects.total
                ? `${data.demographics.prospects.total} prospects`
                : null,
            },
            {
              key: 'funnels',
              label: 'Funnels & SEO',
              icon: TrendingDown,
              badge: null,
            },
            {
              key: 'visitors',
              label: 'Visitor & Outreach Pulse',
              icon: Users,
              badge:
                (data?.visitors?.identifiedClicks.length ?? 0) +
                (data?.visitors?.emailOpens.length ?? 0) || null,
            },
            {
              key: 'performance',
              label: 'Web Vitals',
              icon: Gauge,
              badge: perf?.totalSamples ? `${perf.totalSamples}` : null,
            },
            {
              key: 'scale',
              label: 'Data Scale & Storage',
              icon: Database,
              badge: data?.dataScale
                ? data.dataScale.totalRows.toLocaleString()
                : null,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                if (tab.key === 'visitors') setVisitorsExpanded(true);
              }}
              className={`relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'text-emerald-300'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="analytics-active-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl border border-emerald-500/35 bg-[#131d33] shadow-[0_0_20px_-8px_rgba(16,185,129,0.6)]"
                />
              )}
              <Icon className={`relative z-10 h-4 w-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className="relative z-10 truncate">{tab.label}</span>
              {tab.badge !== null && (
                <span
                  className={`relative z-10 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >

      {/* Visitor & Prospect Intelligence */}
      {activeTab === 'visitors' && (
      <section
        id="visitors"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setVisitorsExpanded((v) => !v)}
            aria-expanded={visitorsExpanded}
            className="flex items-center gap-3 text-left"
          >
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
                visitorsExpanded ? 'rotate-180' : ''
              }`}
            />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-indigo-600">
                Live Visitor &amp; Outreach Pulse
              </p>
              <h2
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Who Visited &amp; Opened ({range})
              </h2>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!visitorsExpanded ? (
              <button
                type="button"
                onClick={() => setVisitorsExpanded(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
              >
                <span>{data?.visitors?.identifiedClicks.length ?? 0} clicks</span>
                <span className="text-slate-300">·</span>
                <span>{data?.visitors?.emailOpens.length ?? 0} opens</span>
                <span className="text-slate-300">·</span>
                <span>{data?.visitors?.sessions.length ?? 0} sessions</span>
              </button>
            ) : (
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setVisitorTab('clicks')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    visitorTab === 'clicks'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MousePointerClick className="h-3.5 w-3.5" />
                  Prospect Clicks ({data?.visitors?.identifiedClicks.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setVisitorTab('opens')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    visitorTab === 'opens'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email Opens ({data?.visitors?.emailOpens.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setVisitorTab('sessions')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    visitorTab === 'sessions'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  All Sessions ({data?.visitors?.sessions.length ?? 0})
                </button>
              </div>
            )}
          </div>
        </div>

        {visitorsExpanded && (
          <>
            <p className="mt-2 font-mono text-xs text-slate-500">
              Prospects who enter via a tracked <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">/go/[slug]</code> or{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">/preview/[slug]</code> link are identified by name. Direct visits are anonymous (<code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">vis_*</code>), with timing matches noted when correlated.
            </p>

            <div className="mt-4">
          {visitorTab === 'clicks' && (
            data?.visitors?.identifiedClicks && data.visitors.identifiedClicks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-medium">Prospect</th>
                      <th className="py-2 pr-4 font-medium">Tracked Link</th>
                      <th className="py-2 pr-4 font-medium">Status</th>
                      <th className="py-2 pr-4 font-medium">Clicks</th>
                      <th className="py-2 font-medium">Last Clicked</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.visitors.identifiedClicks.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4">
                          <Link
                            href={`/admin/prospects?search=${encodeURIComponent(c.prospect.businessName)}`}
                            className="font-semibold text-indigo-700 hover:underline"
                          >
                            {c.prospect.businessName}
                          </Link>
                          <div className="text-[11px] text-slate-500">
                            {c.prospect.recipientEmail || c.prospect.publicContactRoute || c.prospect.niche}
                          </div>
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">/go/{c.slug}</span>
                          <span className="mx-1 text-slate-400">→</span>
                          <span>{c.targetPath}</span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] text-sky-700">
                            {c.prospect.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900">{c.clickCount}</td>
                        <td className="py-2.5 text-slate-600">{formatDateTime(c.lastClickedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center font-mono text-xs text-slate-500">
                No tracked prospect link clicks in this date range.
              </div>
            )
          )}

          {visitorTab === 'opens' && (
            data?.visitors?.emailOpens && data.visitors.emailOpens.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-medium">Prospect</th>
                      <th className="py-2 pr-4 font-medium">Email</th>
                      <th className="py-2 pr-4 font-medium">Subject</th>
                      <th className="py-2 pr-4 font-medium">Opens</th>
                      <th className="py-2 font-medium">Last Opened</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.visitors.emailOpens.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4">
                          <Link
                            href={`/admin/prospects?search=${encodeURIComponent(e.prospect.businessName)}`}
                            className="font-semibold text-indigo-700 hover:underline"
                          >
                            {e.prospect.businessName}
                          </Link>
                          <div className="text-[11px] text-slate-500">{e.prospect.status}</div>
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">{e.toEmail}</td>
                        <td className="max-w-xs truncate py-2.5 pr-4 text-slate-600" title={e.subject}>
                          {e.subject}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-emerald-700">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {e.openCount}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-600">{formatDateTime(e.lastOpenedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center font-mono text-xs text-slate-500">
                No outreach email opens recorded in this date range.
              </div>
            )
          )}

          {visitorTab === 'sessions' && (
            data?.visitors?.sessions && data.visitors.sessions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-medium">Time</th>
                      <th className="py-2 pr-4 font-medium">Identity</th>
                      <th className="py-2 pr-4 font-medium">Pages</th>
                      <th className="py-2 pr-4 font-medium">Source / Referrer</th>
                      <th className="py-2 pr-4 font-medium">Device</th>
                      <th className="py-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.visitors.sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap py-2.5 pr-4 text-slate-600">
                          {formatDateTime(s.startedAt)}
                        </td>
                        <td className="py-2.5 pr-4">
                          {s.identifiedProspect ? (
                            <Link
                              href={`/admin/prospects?search=${encodeURIComponent(s.identifiedProspect.businessName)}`}
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 hover:underline"
                            >
                              {s.identifiedProspect.businessName}
                            </Link>
                          ) : s.timingMatchProspect ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800"
                              title="Anonymous browser session started within 2 minutes of this prospect clicking their tracked link"
                            >
                              ~Likely {s.timingMatchProspect.businessName}
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Anonymous ({s.visitorToken.slice(0, 10)}…)
                            </span>
                          )}
                          {s.isBot && (
                            <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-700">
                              BOT
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-800">
                          {s.landingPage}
                          {s.exitPage && s.exitPage !== s.landingPage ? ` → ${s.exitPage}` : ''}
                          <span className="ml-1 text-slate-400">({s.pageViewCount} pv)</span>
                        </td>
                        <td className="max-w-[200px] truncate py-2.5 pr-4 text-slate-600" title={s.referrer || s.utmSource || 'direct'}>
                          {s.utmSource
                            ? `${s.utmSource}${s.utmCampaign ? ` / ${s.utmCampaign}` : ''}`
                            : s.referrer || s.referrerCategory}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600">
                          {s.deviceCategory} / {s.browserFamily || '—'}
                        </td>
                        <td className="py-2.5 text-slate-700">{formatDuration(s.engagementDurationMs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center font-mono text-xs text-slate-500">
                No sessions recorded in this date range.
              </div>
            )
          )}
          {data?.visitors?.totals && (
            <p className="mt-3 font-mono text-[11px] text-slate-500">
              Showing latest {data.visitors.sessions.length} of{' '}
              {data.visitors.totals.sessions.toLocaleString()} sessions ·{' '}
              {data.visitors.identifiedClicks.length} of{' '}
              {data.visitors.totals.clicks.toLocaleString()} clicks ·{' '}
              {data.visitors.emailOpens.length} of{' '}
              {data.visitors.totals.emailOpens.toLocaleString()} opens in window.
            </p>
          )}
            </div>
          </>
        )}
      </section>
      )}

      {activeTab === 'traffic' && (
      <>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2
            className="mb-4 text-xl font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Traffic &amp; Unique Visitors Over Time
          </h2>
          <TrafficAreaChart data={b?.trafficSeries || []} />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2
            className="mb-4 text-xl font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Daily Engagement Quality &amp; Lead Days
          </h2>
          <StackedEngagementChart data={b?.trafficSeries || []} />
        </div>
      </section>
      </>
      )}

      {/* Conversion Funnel */}
      {activeTab === 'funnels' && (
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Lead Conversion Funnel
            </h2>
            <p className="text-sm text-slate-600">
              Session-level progression from portfolio landing to qualified lead
            </p>
          </div>

          {f?.biggestDropOff && (
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 font-mono text-xs sm:text-sm text-rose-700">
              <TrendingDown className="h-3.5 w-3.5 shrink-0" />
              <span>
                Biggest drop-off: {f.biggestDropOff.from} → {f.biggestDropOff.to} (
                -{f.biggestDropOff.dropOffPct}%)
              </span>
            </div>
          )}
        </div>

        {!f?.stages || f.stages[0]?.count === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center font-mono text-sm text-slate-600">
            Insufficient session data in this window to compute funnel stages.
          </div>
        ) : (
          <div className="space-y-3">
            {f.stages.map((stage, idx) => (
              <div
                key={stage.key}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-900">
                    <span className="mr-2 font-mono text-indigo-600">
                      0{idx + 1}
                    </span>
                    {stage.label}
                  </span>
                  <div className="flex items-center gap-4 font-mono text-sm">
                    <span className="text-slate-800">{stage.count} sessions</span>
                    <span className="text-sky-700">
                      {stage.stepConversionPct}% step
                    </span>
                    <span className="text-slate-600">
                      {stage.overallPct}% total
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#0284C7] to-[#EA580C]"
                    style={{ width: `${Math.max(2, stage.overallPct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {/* Breakdown Grid */}
      {activeTab === 'traffic' && (
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-sky-700">
            Traffic Sources Share
          </h3>
          <DonutChart
            centerLabel="Sessions"
            emptyLabel="No traffic sources recorded yet."
            slices={(b?.sources || []).map((s) => ({
              label: s.source,
              value: s.count,
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-indigo-600">
            Popular Projects
          </h3>
          <HorizontalBarList
            accent="#EA580C"
            items={(b?.popularProjects || []).map((p) => ({
              label: p.slug,
              value: p.views,
              sub: 'views',
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-violet-700">
            Section Engagement
          </h3>
          <HorizontalBarList
            accent="#7C3AED"
            items={(b?.sectionEngagement || []).map((s) => ({
              label: s.sectionId,
              value: s.views,
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-sky-700">
            Top Landing Pages
          </h3>
          <HorizontalBarList
            accent="#0284C7"
            items={(b?.landingPages || []).map((p) => ({
              label: p.path,
              value: p.count,
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-rose-700">
            Top Exit Pages
          </h3>
          <HorizontalBarList
            accent="#E11D48"
            emptyLabel="Exit page telemetry will appear as sessions end."
            items={(b?.exitPages || []).map((p) => ({
              label: p.path,
              value: p.count,
              sub: 'exits',
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-indigo-600">
            CTA &amp; Link Performance
          </h3>
          <HorizontalBarList
            accent="#EA580C"
            items={(b?.ctaPerformance || []).map((c) => ({
              label: c.ctaId,
              value: c.clicks,
              sub: 'clicks',
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2 xl:col-span-3">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-violet-700">
            Devices &amp; Browsers
          </h3>
          <div className="grid gap-6 md:grid-cols-2">
            <DonutChart
              centerLabel="Devices"
              emptyLabel="No device telemetry recorded yet."
              slices={(b?.devices || []).map((d) => ({
                label: d.device,
                value: d.count,
              }))}
            />
            <HorizontalBarList
              accent="#0284C7"
              items={(b?.browsers || []).slice(0, 6).map((br) => ({
                label: `Browser: ${br.browser}`,
                value: br.count,
              }))}
            />
          </div>
        </div>
      </section>
      )}

      {/* Source Conversion Efficiency & Visitor Cohort Split */}
      {activeTab === 'funnels' && (
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
          <h3 className="mb-1 font-mono text-sm uppercase tracking-wider text-indigo-600">
            Source Efficiency Quadrant (Bubble)
          </h3>
          <p className="mb-3 text-xs text-slate-500">
            Engagement rate (X) vs Lead conversion rate (Y); bubble size = sessions
          </p>
          <BubbleEfficiencyChart data={b?.sourceConversion || []} />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-1 font-mono text-sm uppercase tracking-wider text-sky-700">
            New vs Returning Cohort
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Conversion comparison between first-time and repeat visitors
          </p>
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase text-slate-600">New Visitors</span>
                <span className="font-mono text-xs font-semibold text-indigo-700">
                  {b?.visitorSplit?.newVisitors.conversionPct ?? 0}% conv
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">
                  {b?.visitorSplit?.newVisitors.sessions ?? 0}
                </span>
                <span className="font-mono text-xs text-slate-600">
                  {b?.visitorSplit?.newVisitors.leads ?? 0} leads
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase text-slate-600">Returning Visitors</span>
                <span className="font-mono text-xs font-semibold text-sky-700">
                  {b?.visitorSplit?.returningVisitors.conversionPct ?? 0}% conv
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">
                  {b?.visitorSplit?.returningVisitors.sessions ?? 0}
                </span>
                <span className="font-mono text-xs text-slate-600">
                  {b?.visitorSplit?.returningVisitors.leads ?? 0} leads
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Peak Activity Windows */}
      {activeTab === 'traffic' && (
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 font-mono text-sm uppercase tracking-wider text-indigo-600">
            Weekly Activity Heatmap (UTC)
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Day-of-week × 4-hour UTC blocks showing traffic intensity &amp; lead conversions
          </p>
          <ActivityHeatmap cells={b?.activityHeatmap || []} />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 font-mono text-sm uppercase tracking-wider text-sky-700">
            Peak Activity by Hour (UTC)
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            24-hour session distribution with lead-converting hours highlighted
          </p>
          <HourlyActivityChart data={b?.peakHours || []} />
        </div>
      </section>
      )}

      {/* Lead Pipeline Intelligence */}
      {activeTab === 'demographics' && (
      <section className="grid gap-4 md:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-indigo-600">
            Leads by Status
          </h3>
          <DonutChart
            centerLabel="Leads"
            emptyLabel="No leads in this date window."
            slices={(b?.leadPipeline?.byStatus || []).map((s) => ({
              label: s.status,
              value: s.count,
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-orange-600">
            Leads by Project Type
          </h3>
          <HorizontalBarList
            accent="#EA580C"
            emptyLabel="No leads in this date window."
            items={(b?.leadPipeline?.byProjectType || []).map((p) => ({
              label: p.projectType,
              value: p.count,
            }))}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-violet-700">
            Leads by Budget Range
          </h3>
          <HorizontalBarList
            accent="#7C3AED"
            emptyLabel="No leads in this date window."
            items={(b?.leadPipeline?.byBudget || []).map((bg) => ({
              label: bg.budget,
              value: bg.count,
            }))}
          />
        </div>
      </section>
      )}

      {/* Journeys & Project Attribution */}
      {activeTab === 'funnels' && (
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-sky-700">
            Common Navigation Paths
          </h3>
          <HorizontalBarList
            accent="#0284C7"
            emptyLabel="Multi-page journeys will appear here as visitors navigate."
            items={(f?.commonPaths || []).map((p) => ({
              label: p.path,
              value: p.count,
            }))}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-indigo-600">
            Projects Leading to Inquiries
          </h3>
          <HorizontalBarList
            accent="#EA580C"
            emptyLabel="No project-attributed leads recorded in this period."
            items={(f?.attributedProjects || []).map((p) => ({
              label: p.slug,
              value: p.leads,
              sub: 'leads',
            }))}
          />
        </div>
      </section>
      )}

      {/* Tracked URL Builder & Campaign Attribution */}
      {activeTab === 'visitors' && (
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="flex items-center gap-2 text-xl font-bold text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Link2 className="h-5 w-5 text-indigo-600" />
                Tracked URL Builder
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Generate trackable links for LinkedIn, GitHub, your resume PDF, or outreach DMs.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(['short', 'utm'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setUrlMode(mode)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition-colors ${
                    urlMode === mode
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'short' ? 'Short (?ref=)' : 'Full UTM'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs uppercase text-slate-600">
                Destination Route
              </label>
              <select
                value={urlPath}
                onChange={(e) => setUrlPath(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              >
                <option value="/">/ (Home)</option>
                <option value="/about">/about</option>
                <option value="/projects">/projects</option>
                <option value="/projects/soloflow">/projects/soloflow</option>
                <option value="/projects/optikit">/projects/optikit</option>
                <option value="/contact">/contact</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs uppercase text-slate-600">
                Source (ref / utm_source)
              </label>
              <input
                type="text"
                value={urlSource}
                onChange={(e) => setUrlSource(e.target.value)}
                placeholder="linkedin, github, resume..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs uppercase text-slate-600">
                Medium
              </label>
              <input
                type="text"
                value={urlMedium}
                onChange={(e) => setUrlMedium(e.target.value)}
                placeholder="social, pdf, email..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs uppercase text-slate-600">
                Campaign
              </label>
              <input
                type="text"
                value={urlCampaign}
                onChange={(e) => setUrlCampaign(e.target.value)}
                placeholder="portfolio_2026, hiring..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <code className="min-w-0 break-all font-mono text-sm text-indigo-700 sm:truncate" title={builtTrackedUrl}>
              {builtTrackedUrl}
            </code>
            <button
              type="button"
              onClick={handleCopyTrackedUrl}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 font-mono text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {copiedUrl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedUrl ? 'Copied!' : 'Copy URL'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-violet-700">
            Active Tracked Campaigns
          </h3>
          <HorizontalBarList
            accent="#7C3AED"
            emptyLabel="Share a ?ref= or ?utm_campaign= URL to see campaign traffic here."
            items={(b?.campaigns || []).map((c) => ({
              label: `${c.source} · ${c.campaign}`,
              value: c.sessions,
              sub: 'sessions',
            }))}
          />
        </div>
      </section>
      )}

      {/* Website Performance & Core Web Vitals */}
      {activeTab === 'performance' && (
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-mono text-sm uppercase tracking-wider text-[#34D399]">
              Website Performance &amp; Core Web Vitals (P75)
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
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
                    : 'bg-white text-slate-600 border-slate-200';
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
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-800">
                    {v.metric}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-sm uppercase ${badgeColor}`}
                  >
                    {v.rating ? v.rating.replace('-', ' ') : 'no data'}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{displayVal}</span>
                  <span className="font-mono text-sm text-slate-600">
                    {v.samples} samples
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-slate-600">{v.label}</p>
                {v.samples > 0 && (
                  <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-white">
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
          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4 lg:col-span-3">
            <h3 className="mb-3 font-mono text-sm uppercase tracking-wider text-sky-700">
              P75 Latency Trend (LCP / FCP / TTFB)
            </h3>
            <PerformanceTrendChart data={perf?.series || []} />
          </div>

          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4 lg:col-span-2">
            <h3 className="mb-2 font-mono text-sm uppercase tracking-wider text-emerald-700">
              Vitals Health Radar (% Good)
            </h3>
            <RadarHealthChart
              color="#059669"
              emptyLabel="No Web Vitals samples recorded yet."
              axes={(perf?.vitals || []).map((v) => ({
                label: v.metric,
                value: v.samples > 0 ? v.goodPct : 0,
                detail: v.samples > 0 ? `${v.goodPct}% good (${v.samples} samples)` : 'No data',
              }))}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <h3 className="mb-3 font-mono text-sm uppercase tracking-wider text-violet-700">
            Performance by Route (P75)
          </h3>
          {perf?.byRoute && perf.byRoute.length > 0 ? (
            <div className="grid gap-2.5 md:grid-cols-2">
              {perf.byRoute.map((r) => (
                <div
                  key={r.path}
                  className="flex flex-col gap-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 font-mono text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-2"
                >
                  <span className="truncate text-slate-800" title={r.path}>
                    {r.path}
                  </span>
                  <span className="shrink-0 text-xs sm:text-sm text-slate-600">
                    LCP {r.lcpP75 !== null ? `${r.lcpP75}ms` : '—'} · TTFB{' '}
                    {r.ttfbP75 !== null ? `${r.ttfbP75}ms` : '—'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 font-mono text-sm text-slate-600">
              No route latency data recorded yet.
            </div>
          )}
        </div>
      </section>
      )}

      {/* SEO Performance & Organic Funnel */}
      {activeTab === 'funnels' && (
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-mono text-sm uppercase tracking-wider text-emerald-700">
              SEO Performance & Organic Funnel
            </h2>
            <p className="text-sm text-slate-600">
              Organic search traffic, landing page engagement, and search-to-lead conversion funnel
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-medium text-emerald-700">
            {data?.seo?.summary.organicSharePct ?? 0}% Organic Share
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="font-mono text-xs uppercase text-slate-500">Organic Sessions</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
              {data?.seo?.summary.organicSessions ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-600">
              of {data?.seo?.summary.totalSessions ?? 0} total sessions
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="font-mono text-xs uppercase text-slate-500">Organic Engagement</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-700">
              {data?.seo?.summary.organicEngagementRatePct ?? 0}%
            </div>
            <div className="mt-1 text-xs text-slate-600">
              {data?.seo?.summary.engagedOrganic ?? 0} engaged · Bounce{' '}
              {data?.seo?.summary.organicBounceRatePct ?? 0}%
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="font-mono text-xs uppercase text-slate-500">Avg Organic Time</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
              {Math.round((data?.seo?.summary.avgOrganicDurationMs ?? 0) / 1000)}s
            </div>
            <div className="mt-1 text-xs text-slate-600">Average engaged duration</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="font-mono text-xs uppercase text-slate-500">Organic Leads</div>
            <div className="mt-1 font-mono text-2xl font-bold text-sky-700">
              {data?.seo?.summary.organicLeads ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-600">
              {data?.seo?.summary.organicConversionRatePct ?? 0}% organic CVR
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-mono text-sm uppercase tracking-wider text-emerald-700">
                Organic SEO Funnel
              </h3>
              {data?.seo?.funnel.biggestDropOff && (
                <span className="font-mono text-xs text-amber-700">
                  Top drop: {data.seo.funnel.biggestDropOff.dropOffPct}% ({data.seo.funnel.biggestDropOff.from} → {data.seo.funnel.biggestDropOff.to})
                </span>
              )}
            </div>
            <div className="space-y-2.5">
              {(data?.seo?.funnel.stages || []).map((st) => (
                <div key={st.key} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs text-slate-700">
                    <span>{st.label}</span>
                    <span>
                      {st.count} ({st.overallPct}% overall · {st.stepConversionPct}% step)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.max(st.overallPct, st.count > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="mb-2 font-mono text-sm uppercase tracking-wider text-sky-700">
                Search Engines
              </h3>
              {data?.seo?.engines && data.seo.engines.length > 0 ? (
                <div className="space-y-1.5">
                  {data.seo.engines.map((e) => (
                    <div
                      key={e.engine}
                      className="flex items-center justify-between rounded-lg border border-slate-200/60 bg-white px-3 py-1.5 font-mono text-xs"
                    >
                      <span className="font-medium text-slate-800">{e.engine}</span>
                      <span className="text-slate-600">
                        {e.sessions} sessions · {e.engaged} engaged · {e.leads} leads
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center font-mono text-xs text-slate-500">
                  No organic search engine referrals recorded yet.
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="mb-2 font-mono text-sm uppercase tracking-wider text-violet-700">
                Top SEO Landing Pages
              </h3>
              {data?.seo?.topLandingPages && data.seo.topLandingPages.length > 0 ? (
                <div className="space-y-1.5">
                  {data.seo.topLandingPages.map((p) => (
                    <div
                      key={p.path}
                      className="flex items-center justify-between rounded-lg border border-slate-200/60 bg-white px-3 py-1.5 font-mono text-xs"
                    >
                      <span className="truncate text-slate-800" title={p.path}>
                        {p.path}
                      </span>
                      <span className="shrink-0 text-slate-600">
                        {p.sessions} visits · {p.engagementPct}% eng · {p.leads} leads
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center font-mono text-xs text-slate-500">
                  No organic landing pages recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Demographics & Cohorts Tab */}
      {activeTab === 'demographics' && (
        <div className="space-y-6">
          {/* 1. Visitor & Audience Demographics */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-indigo-600">
                Audience Telemetry ({range})
              </p>
              <h2
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Visitor &amp; Channel Demographics
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-violet-700">
                  Device Category
                </h3>
                <DonutChart
                  centerLabel="Devices"
                  emptyLabel="No device telemetry recorded."
                  slices={(b?.devices || []).map((d) => ({
                    label: d.device,
                    value: d.count,
                  }))}
                />
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-sky-700">
                  Browser Family
                </h3>
                <HorizontalBarList
                  accent="#0284C7"
                  emptyLabel="No browser telemetry recorded."
                  items={(b?.browsers || []).map((br) => ({
                    label: br.browser,
                    value: br.count,
                  }))}
                />
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-indigo-700">
                  Traffic Channels
                </h3>
                <DonutChart
                  centerLabel="Sources"
                  emptyLabel="No traffic sources recorded."
                  slices={(b?.sources || []).map((s) => ({
                    label: s.source,
                    value: s.count,
                  }))}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-700">
                  New vs Returning Cohort
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <p className="font-mono text-xs uppercase text-slate-500">New Visitors</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {b?.visitorSplit?.newVisitors.sessions ?? 0}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-indigo-700">
                      {b?.visitorSplit?.newVisitors.leads ?? 0} leads (
                      {b?.visitorSplit?.newVisitors.conversionPct ?? 0}%)
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <p className="font-mono text-xs uppercase text-slate-500">Returning</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {b?.visitorSplit?.returningVisitors.sessions ?? 0}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-sky-700">
                      {b?.visitorSplit?.returningVisitors.leads ?? 0} leads (
                      {b?.visitorSplit?.returningVisitors.conversionPct ?? 0}%)
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-orange-600">
                  Inbound Lead Profile ({data?.demographics?.inboundLeads.totalInWindow ?? 0} in window)
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <HorizontalBarList
                    accent="#EA580C"
                    emptyLabel="No lead priority data."
                    items={(data?.demographics?.inboundLeads.byPriority || []).map((p) => ({
                      label: `Priority: ${p.priority}`,
                      value: p.count,
                    }))}
                  />
                  <HorizontalBarList
                    accent="#7C3AED"
                    emptyLabel="No contact preference data."
                    items={(data?.demographics?.inboundLeads.byContactMethod || []).map((m) => ({
                      label: m.method,
                      value: m.count,
                    }))}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Outbound Prospect Demographics */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-emerald-700">
                  Outbound Pipeline Demographics
                </p>
                <h2
                  className="text-xl font-bold text-slate-900"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Prospect Geography, Niches &amp; Reachability
                </h2>
              </div>
              <Link
                href="/admin/prospects"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-indigo-700 hover:border-indigo-300"
              >
                Open Client Pipeline →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-mono text-xs uppercase text-slate-500">Total Prospects</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {data?.demographics?.prospects.total ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-mono text-xs uppercase text-slate-500">Active Pipeline</p>
                <p className="mt-1 text-2xl font-bold text-indigo-700">
                  {data?.demographics?.prospects.active ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-mono text-xs uppercase text-slate-500">Avg Lead Score</p>
                <p className="mt-1 text-2xl font-bold text-emerald-700">
                  {data?.demographics?.prospects.avgScore ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-mono text-xs uppercase text-slate-500">Unique Locations</p>
                <p className="mt-1 text-2xl font-bold text-sky-700">
                  {data?.demographics?.prospects.byLocation.length ?? 0}
                </p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {/* Geographic Locations Table */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-sky-700">
                  Geographic Distribution (Top Locations)
                </h3>
                {data?.demographics?.prospects.byLocation &&
                data.demographics.prospects.byLocation.length > 0 ? (
                  <div className="max-h-72 overflow-x-auto overflow-y-auto">
                    <table className="w-full min-w-[340px] text-left font-mono text-xs">
                      <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="py-2 pr-3 font-medium">Location</th>
                          <th className="py-2 pr-3 text-right font-medium">Count</th>
                          <th className="py-2 pr-3 text-right font-medium">Avg Score</th>
                          <th className="py-2 text-right font-medium">Replied/Won</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {data.demographics.prospects.byLocation.slice(0, 15).map((loc) => (
                          <tr key={loc.location} className="hover:bg-white">
                            <td className="py-2 pr-3 font-medium text-slate-800">
                              <Link
                                href={`/admin/prospects?location=${encodeURIComponent(loc.location)}`}
                                className="hover:text-indigo-600 hover:underline"
                              >
                                {loc.location}
                              </Link>
                            </td>
                            <td className="py-2 pr-3 text-right font-semibold text-slate-900">
                              {loc.count}
                            </td>
                            <td className="py-2 pr-3 text-right text-slate-600">{loc.avgScore}</td>
                            <td className="py-2 text-right text-emerald-700">
                              {loc.repliedOrWon}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="py-6 text-center font-mono text-xs text-slate-500">
                    No prospect location data yet.
                  </p>
                )}
              </div>

              {/* Industry / Niche Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-indigo-700">
                  Industry / Niche Breakdown
                </h3>
                <HorizontalBarList
                  accent="#4F46E5"
                  emptyLabel="No prospect niches recorded yet."
                  items={(data?.demographics?.prospects.byNiche || []).map((n) => ({
                    label: n.niche,
                    value: n.count,
                    sub: `avg ${n.avgScore} · ${n.repliedOrWon} won/rep`,
                  }))}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-emerald-700">
                  Lead Score Tiers
                </h3>
                <HorizontalBarList
                  accent="#059669"
                  emptyLabel="No score data."
                  items={(data?.demographics?.prospects.byScoreTier || []).map((t) => ({
                    label: t.tier,
                    value: t.count,
                  }))}
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-violet-700">
                  Contact Channel Availability
                </h3>
                <DonutChart
                  centerLabel="Routes"
                  emptyLabel="No contact route data."
                  slices={(data?.demographics?.prospects.byContactChannel || []).map((c) => ({
                    label: c.channel,
                    value: c.count,
                  }))}
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-orange-600">
                  Pipeline Status Mix
                </h3>
                <HorizontalBarList
                  accent="#EA580C"
                  emptyLabel="No status data."
                  items={(data?.demographics?.prospects.byStatus || []).map((s) => ({
                    label: s.status,
                    value: s.count,
                  }))}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Data Scale & Storage Tab */}
      {activeTab === 'scale' && (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-indigo-600">
                Database Footprint &amp; Volume Telemetry
              </p>
              <h2
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Data Scale &amp; Storage Monitor
              </h2>
            </div>
            <Link
              href="/admin/settings"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:border-indigo-300"
            >
              Configure Retention ({data?.dataScale?.retentionDays ?? 180}d) →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs uppercase text-slate-500">Total Records</p>
              <p
                className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {(data?.dataScale?.totalRows ?? 0).toLocaleString()}
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">
                Across {data?.dataScale?.tables.length ?? 0} tracked tables
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs uppercase text-slate-500">Database Size</p>
              <p
                className="mt-1 text-2xl font-bold text-indigo-700 sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {formatBytes(data?.dataScale?.databaseSizeBytes)}
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">PostgreSQL total</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs uppercase text-slate-500">Added in Window</p>
              <p
                className="mt-1 text-2xl font-bold text-emerald-700 sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                +{(data?.dataScale?.windowRows ?? 0).toLocaleString()}
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">Range: {range}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs uppercase text-slate-500">Retention Policy</p>
              <p
                className="mt-1 text-2xl font-bold text-sky-700 sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {data?.dataScale?.retentionDays ?? 180}d
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">Analytics window</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'Analytics', 'Outbound Pipeline', 'Inbound CRM', 'System'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setScaleCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors ${
                  scaleCategoryFilter === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[680px] text-left font-mono text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Table / Entity</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 text-right font-medium">Total Rows</th>
                  <th className="px-4 py-3 text-right font-medium">In Window</th>
                  <th className="px-4 py-3 text-right font-medium">Storage</th>
                  <th className="px-4 py-3 font-medium">Share of Rows</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.dataScale?.tables || [])
                  .filter(
                    (t) =>
                      scaleCategoryFilter === 'ALL' || t.category === scaleCategoryFilter
                  )
                  .map((t) => {
                    const total = Math.max(1, data?.dataScale?.totalRows ?? 1);
                    const pct = Math.round((t.totalRows / total) * 1000) / 10;
                    return (
                      <tr key={t.table} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{t.label}</div>
                          <div className="text-[11px] text-slate-400">{t.table}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700">
                            {t.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {t.totalRows.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-700">
                          {t.windowRows > 0 ? `+${t.windowRows.toLocaleString()}` : '0'}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">
                          {formatBytes(t.sizeBytes)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
                                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                className="h-full rounded-full bg-indigo-600"
                              />
                            </div>
                            <span className="text-slate-600">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500">{t.note || '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}
        </motion.div>
      </AnimatePresence>
        </>
      )}
    </div>
    </MotionConfig>
  );
}
