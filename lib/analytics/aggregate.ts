import { prisma } from '@/lib/db';
import {
  rateWebVital,
  WEB_VITAL_THRESHOLDS,
  type WebVitalName,
  type WebVitalRating,
} from '@/lib/analytics/webVitals';

export type DateRangePreset = 'today' | '7d' | '30d' | '90d' | 'custom';

export interface DateRangeWindow {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  preset: DateRangePreset;
}

export function resolveDateRange(
  preset: DateRangePreset = '30d',
  customStart?: string | null,
  customEnd?: string | null
): DateRangeWindow {
  const now = new Date();
  let start: Date;
  let end: Date = now;

  if (preset === 'custom' && customStart && customEnd) {
    const parsedStart = new Date(customStart);
    const parsedEnd = new Date(customEnd);
    if (!Number.isNaN(parsedStart.getTime()) && !Number.isNaN(parsedEnd.getTime())) {
      start = parsedStart;
      end = parsedEnd;
      // Ensure end covers the full day if date-only string
      if (customEnd.length <= 10) {
        end = new Date(parsedEnd.getTime() + 24 * 60 * 60 * 1000 - 1);
      }
      const span = Math.max(60_000, end.getTime() - start.getTime());
      return {
        start,
        end,
        prevStart: new Date(start.getTime() - span),
        prevEnd: new Date(start.getTime() - 1),
        preset: 'custom',
      };
    }
  }

  if (preset === 'today') {
    start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  } else if (preset === '7d') {
    start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (preset === '90d') {
    start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  } else {
    start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const span = Math.max(60_000, end.getTime() - start.getTime());
  return {
    start,
    end,
    prevStart: new Date(start.getTime() - span),
    prevEnd: new Date(start.getTime() - 1),
    preset,
  };
}

export interface MetricWithDelta {
  value: number;
  previous: number;
  deltaPct: number | null;
}

function withDelta(value: number, previous: number): MetricWithDelta {
  if (previous === 0) {
    return { value, previous, deltaPct: value > 0 ? 100 : null };
  }
  const deltaPct = Math.round(((value - previous) / previous) * 1000) / 10;
  return { value, previous, deltaPct };
}

export async function getOverviewMetrics(window: DateRangeWindow) {
  const sessionWhereCurrent = {
    startedAt: { gte: window.start, lte: window.end },
    isBot: false,
    isInternal: false,
  };
  const sessionWherePrev = {
    startedAt: { gte: window.prevStart, lte: window.prevEnd },
    isBot: false,
    isInternal: false,
  };

  const [
    totalSessionsCurr,
    totalSessionsPrev,
    uniqueVisitorsCurrRows,
    uniqueVisitorsPrevRows,
    engagedCurr,
    engagedPrev,
    returningCurr,
    bouncedCurr,
    sessionAveragesCurr,
    leadsCurr,
    leadsPrev,
    qualifiedCurr,
    qualifiedPrev,
    resumeCurr,
    resumePrev,
    ctaCurr,
    ctaPrev,
    pendingFollowUps,
    failedAutomations,
  ] = await Promise.all([
    prisma.analyticsSession.count({ where: sessionWhereCurrent }),
    prisma.analyticsSession.count({ where: sessionWherePrev }),
    prisma.analyticsSession.findMany({
      where: sessionWhereCurrent,
      distinct: ['visitorToken'],
      select: { visitorToken: true },
    }),
    prisma.analyticsSession.findMany({
      where: sessionWherePrev,
      distinct: ['visitorToken'],
      select: { visitorToken: true },
    }),
    prisma.analyticsSession.count({ where: { ...sessionWhereCurrent, engaged: true } }),
    prisma.analyticsSession.count({ where: { ...sessionWherePrev, engaged: true } }),
    prisma.analyticsSession.count({ where: { ...sessionWhereCurrent, isReturning: true } }),
    prisma.analyticsSession.count({
      where: { ...sessionWhereCurrent, engaged: false, pageViewCount: { lte: 1 } },
    }),
    prisma.analyticsSession.aggregate({
      where: sessionWhereCurrent,
      _avg: { engagementDurationMs: true, pageViewCount: true },
    }),
    prisma.lead.count({
      where: { createdAt: { gte: window.start, lte: window.end }, archivedAt: null },
    }),
    prisma.lead.count({
      where: { createdAt: { gte: window.prevStart, lte: window.prevEnd }, archivedAt: null },
    }),
    prisma.lead.count({
      where: {
        createdAt: { gte: window.start, lte: window.end },
        status: { in: ['Qualified', 'Proposal', 'Converted'] },
        archivedAt: null,
      },
    }),
    prisma.lead.count({
      where: {
        createdAt: { gte: window.prevStart, lte: window.prevEnd },
        status: { in: ['Qualified', 'Proposal', 'Converted'] },
        archivedAt: null,
      },
    }),
    prisma.analyticsEvent.count({
      where: {
        name: 'resume_download',
        createdAt: { gte: window.start, lte: window.end },
        session: { isBot: false, isInternal: false },
      },
    }),
    prisma.analyticsEvent.count({
      where: {
        name: 'resume_download',
        createdAt: { gte: window.prevStart, lte: window.prevEnd },
        session: { isBot: false, isInternal: false },
      },
    }),
    prisma.analyticsEvent.count({
      where: {
        name: 'contact_cta_click',
        createdAt: { gte: window.start, lte: window.end },
        session: { isBot: false, isInternal: false },
      },
    }),
    prisma.analyticsEvent.count({
      where: {
        name: 'contact_cta_click',
        createdAt: { gte: window.prevStart, lte: window.prevEnd },
        session: { isBot: false, isInternal: false },
      },
    }),
    prisma.lead.count({
      where: {
        archivedAt: null,
        status: { notIn: ['Converted', 'Lost', 'Archived'] },
        followUpAt: { not: null },
      },
    }),
    prisma.automationExecution.count({
      where: { status: 'failed' },
    }),
  ]);

  const uniqueCurr = uniqueVisitorsCurrRows.length;
  const uniquePrev = uniqueVisitorsPrevRows.length;

  const convRateCurr =
    totalSessionsCurr > 0
      ? Math.round((leadsCurr / totalSessionsCurr) * 1000) / 10
      : 0;
  const convRatePrev =
    totalSessionsPrev > 0
      ? Math.round((leadsPrev / totalSessionsPrev) * 1000) / 10
      : 0;

  const engagementRatePct =
    totalSessionsCurr > 0
      ? Math.round((engagedCurr / totalSessionsCurr) * 1000) / 10
      : 0;
  const bounceRatePct =
    totalSessionsCurr > 0
      ? Math.round((bouncedCurr / totalSessionsCurr) * 1000) / 10
      : 0;
  const returningRatePct =
    totalSessionsCurr > 0
      ? Math.round((returningCurr / totalSessionsCurr) * 1000) / 10
      : 0;

  return {
    totalVisitors: withDelta(totalSessionsCurr, totalSessionsPrev),
    uniqueVisitors: withDelta(uniqueCurr, uniquePrev),
    totalSessions: withDelta(totalSessionsCurr, totalSessionsPrev),
    engagedSessions: withDelta(engagedCurr, engagedPrev),
    returningVisitors: returningCurr,
    returningRatePct,
    engagementRatePct,
    bounceRatePct,
    avgPagesPerSession:
      Math.round((sessionAveragesCurr._avg.pageViewCount ?? 0) * 10) / 10,
    avgEngagementDurationMs: Math.round(
      sessionAveragesCurr._avg.engagementDurationMs ?? 0
    ),
    contactSubmissions: withDelta(leadsCurr, leadsPrev),
    qualifiedLeads: withDelta(qualifiedCurr, qualifiedPrev),
    conversionRate: withDelta(convRateCurr, convRatePrev),
    resumeDownloads: withDelta(resumeCurr, resumePrev),
    ctaClicks: withDelta(ctaCurr, ctaPrev),
    pendingFollowUps,
    failedAutomations,
  };
}

export async function getAnalyticsBreakdown(
  window: DateRangeWindow,
  campaignFilter?: string | null
) {
  const cleanCampaign = campaignFilter?.trim() || null;
  const sessionWhere = {
    startedAt: { gte: window.start, lte: window.end },
    isBot: false,
    isInternal: false,
    ...(cleanCampaign ? { utmCampaign: cleanCampaign } : {}),
  };

  const leadWhere = {
    createdAt: { gte: window.start, lte: window.end },
    archivedAt: null,
    ...(cleanCampaign
      ? {
          OR: [
            { lastTouchCampaign: cleanCampaign },
            { firstTouchCampaign: cleanCampaign },
          ],
        }
      : {}),
  };

  const eventSessionFilter = {
    isBot: false,
    isInternal: false,
    ...(cleanCampaign ? { utmCampaign: cleanCampaign } : {}),
  };

  const [
    sessionsForAnalysis,
    leadsForAnalysis,
    sources,
    landingPages,
    exitPages,
    devices,
    browsers,
    projects,
    sections,
    ctas,
    campaigns,
  ] = await Promise.all([
    prisma.analyticsSession.findMany({
      where: sessionWhere,
      select: {
        id: true,
        startedAt: true,
        visitorToken: true,
        engaged: true,
        isReturning: true,
        engagementDurationMs: true,
        pageViewCount: true,
        referrerCategory: true,
        leads: { select: { id: true } },
      },
      orderBy: { startedAt: 'asc' },
    }),
    prisma.lead.findMany({
      where: leadWhere,
      select: {
        createdAt: true,
        status: true,
        projectType: true,
        budgetRange: true,
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.analyticsSession.groupBy({
      by: ['referrerCategory'],
      where: sessionWhere,
      _count: { _all: true },
    }),
    prisma.analyticsSession.groupBy({
      by: ['landingPage'],
      where: sessionWhere,
      _count: { _all: true },
      orderBy: { _count: { landingPage: 'desc' } },
      take: 8,
    }),
    prisma.analyticsSession.groupBy({
      by: ['exitPage'],
      where: { ...sessionWhere, exitPage: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { exitPage: 'desc' } },
      take: 8,
    }),
    prisma.analyticsSession.groupBy({
      by: ['deviceCategory'],
      where: sessionWhere,
      _count: { _all: true },
    }),
    prisma.analyticsSession.groupBy({
      by: ['browserFamily'],
      where: { ...sessionWhere, browserFamily: { not: null } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['projectSlug'],
      where: {
        name: 'project_view',
        projectSlug: { not: null },
        createdAt: { gte: window.start, lte: window.end },
        session: eventSessionFilter,
      },
      _count: { _all: true },
      orderBy: { _count: { projectSlug: 'desc' } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['sectionId'],
      where: {
        name: 'section_view',
        sectionId: { not: null },
        createdAt: { gte: window.start, lte: window.end },
        session: eventSessionFilter,
      },
      _count: { _all: true },
      orderBy: { _count: { sectionId: 'desc' } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['ctaId'],
      where: {
        name: { in: ['contact_cta_click', 'resume_download', 'social_link_click', 'project_link_click'] },
        ctaId: { not: null },
        createdAt: { gte: window.start, lte: window.end },
        session: eventSessionFilter,
      },
      _count: { _all: true },
      orderBy: { _count: { ctaId: 'desc' } },
      take: 10,
    }),
    prisma.analyticsSession.groupBy({
      by: ['utmSource', 'utmCampaign'],
      where: {
        ...sessionWhere,
        OR: [{ utmSource: { not: null } }, { utmCampaign: { not: null } }],
      },
      _count: { _all: true },
      orderBy: { _count: { utmCampaign: 'desc' } },
      take: 10,
    }),
  ]);

  // Bucket daily traffic & leads + compute deeper engagement, cohort & time-of-day analytics
  const dailyMap = new Map<
    string,
    { date: string; sessions: number; uniqueVisitors: number; leads: number; engaged: number }
  >();
  const dayVisitors = new Map<string, Set<string>>();
  const uniqueVisitorSet = new Set<string>();

  const sourceEfficiencyMap = new Map<
    string,
    { source: string; sessions: number; engaged: number; leads: number }
  >();

  const hourlyBuckets = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${String(hour).padStart(2, '0')}:00`,
    sessions: 0,
    leads: 0,
  }));

  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdayBuckets = weekdayNames.map((day) => ({
    day,
    sessions: 0,
    leads: 0,
  }));

  const timeBlocks = ['00-04', '04-08', '08-12', '12-16', '16-20', '20-24'];
  // 7 days (Sun..Sat) x 6 four-hour blocks
  const heatmapGrid = weekdayNames.map((day) =>
    timeBlocks.map((block, blockIndex) => ({
      day,
      block,
      blockIndex,
      sessions: 0,
      leads: 0,
    }))
  );

  let engagedCount = 0;
  let bouncedCount = 0;
  let returningSessions = 0;
  let returningLeads = 0;
  let newSessions = 0;
  let newLeads = 0;
  let totalDurationMs = 0;
  let totalPageViews = 0;

  for (const s of sessionsForAnalysis) {
    const day = s.startedAt.toISOString().slice(0, 10);
    if (!dailyMap.has(day)) {
      dailyMap.set(day, { date: day, sessions: 0, uniqueVisitors: 0, leads: 0, engaged: 0 });
      dayVisitors.set(day, new Set());
    }
    const row = dailyMap.get(day)!;
    row.sessions += 1;
    if (s.engaged) row.engaged += 1;
    dayVisitors.get(day)!.add(s.visitorToken);
    row.uniqueVisitors = dayVisitors.get(day)!.size;
    uniqueVisitorSet.add(s.visitorToken);

    if (s.engaged) engagedCount += 1;
    if (!s.engaged && s.pageViewCount <= 1) bouncedCount += 1;
    totalDurationMs += s.engagementDurationMs;
    totalPageViews += s.pageViewCount;

    const leadCount = s.leads.length;
    if (s.isReturning) {
      returningSessions += 1;
      returningLeads += leadCount;
    } else {
      newSessions += 1;
      newLeads += leadCount;
    }

    const srcKey = s.referrerCategory || 'direct';
    if (!sourceEfficiencyMap.has(srcKey)) {
      sourceEfficiencyMap.set(srcKey, { source: srcKey, sessions: 0, engaged: 0, leads: 0 });
    }
    const srcEntry = sourceEfficiencyMap.get(srcKey)!;
    srcEntry.sessions += 1;
    if (s.engaged) srcEntry.engaged += 1;
    srcEntry.leads += leadCount;

    const utcHour = s.startedAt.getUTCHours();
    hourlyBuckets[utcHour].sessions += 1;
    const utcDay = s.startedAt.getUTCDay();
    weekdayBuckets[utcDay].sessions += 1;
    const blockIdx = Math.min(5, Math.floor(utcHour / 4));
    heatmapGrid[utcDay][blockIdx].sessions += 1;
  }

  const statusMap = new Map<string, number>();
  const projectTypeMap = new Map<string, number>();
  const budgetMap = new Map<string, number>();

  for (const l of leadsForAnalysis) {
    const day = l.createdAt.toISOString().slice(0, 10);
    if (!dailyMap.has(day)) {
      dailyMap.set(day, { date: day, sessions: 0, uniqueVisitors: 0, leads: 0, engaged: 0 });
    }
    dailyMap.get(day)!.leads += 1;

    const leadHour = l.createdAt.getUTCHours();
    const leadDay = l.createdAt.getUTCDay();
    hourlyBuckets[leadHour].leads += 1;
    weekdayBuckets[leadDay].leads += 1;
    heatmapGrid[leadDay][Math.min(5, Math.floor(leadHour / 4))].leads += 1;

    statusMap.set(l.status, (statusMap.get(l.status) ?? 0) + 1);
    projectTypeMap.set(l.projectType, (projectTypeMap.get(l.projectType) ?? 0) + 1);
    const budgetKey = l.budgetRange?.trim() || 'Unspecified';
    budgetMap.set(budgetKey, (budgetMap.get(budgetKey) ?? 0) + 1);
  }

  const totalSessions = sessionsForAnalysis.length;
  const totalLeads = leadsForAnalysis.length;

  const trafficSeries = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const sourceConversion = Array.from(sourceEfficiencyMap.values())
    .map((s) => ({
      ...s,
      engagementPct: s.sessions > 0 ? Math.round((s.engaged / s.sessions) * 1000) / 10 : 0,
      conversionPct: s.sessions > 0 ? Math.round((s.leads / s.sessions) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.sessions - a.sessions);

  return {
    summary: {
      totalSessions,
      uniqueVisitors: uniqueVisitorSet.size,
      engagedSessions: engagedCount,
      engagementRatePct:
        totalSessions > 0 ? Math.round((engagedCount / totalSessions) * 1000) / 10 : 0,
      bounceRatePct:
        totalSessions > 0 ? Math.round((bouncedCount / totalSessions) * 1000) / 10 : 0,
      returningRatePct:
        totalSessions > 0 ? Math.round((returningSessions / totalSessions) * 1000) / 10 : 0,
      avgDurationMs: totalSessions > 0 ? Math.round(totalDurationMs / totalSessions) : 0,
      avgPagesPerSession:
        totalSessions > 0 ? Math.round((totalPageViews / totalSessions) * 10) / 10 : 0,
      totalLeads,
      conversionRatePct:
        totalSessions > 0 ? Math.round((totalLeads / totalSessions) * 1000) / 10 : 0,
    },
    visitorSplit: {
      newVisitors: {
        sessions: newSessions,
        leads: newLeads,
        conversionPct:
          newSessions > 0 ? Math.round((newLeads / newSessions) * 1000) / 10 : 0,
      },
      returningVisitors: {
        sessions: returningSessions,
        leads: returningLeads,
        conversionPct:
          returningSessions > 0
            ? Math.round((returningLeads / returningSessions) * 1000) / 10
            : 0,
      },
    },
    sourceConversion,
    leadPipeline: {
      byStatus: Array.from(statusMap.entries())
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count),
      byProjectType: Array.from(projectTypeMap.entries())
        .map(([projectType, count]) => ({ projectType, count }))
        .sort((a, b) => b.count - a.count),
      byBudget: Array.from(budgetMap.entries())
        .map(([budget, count]) => ({ budget, count }))
        .sort((a, b) => b.count - a.count),
    },
    peakHours: hourlyBuckets,
    weekdayDistribution: [
      ...weekdayBuckets.slice(1),
      weekdayBuckets[0],
    ],
    activityHeatmap: [
      ...heatmapGrid.slice(1),
      heatmapGrid[0],
    ].flat(),
    trafficSeries,
    sources: sources.map((s) => ({ source: s.referrerCategory, count: s._count._all })),
    landingPages: landingPages.map((p) => ({ path: p.landingPage, count: p._count._all })),
    exitPages: exitPages.map((p) => ({ path: p.exitPage || '/', count: p._count._all })),
    devices: devices.map((d) => ({ device: d.deviceCategory, count: d._count._all })),
    browsers: browsers.map((b) => ({ browser: b.browserFamily || 'Other', count: b._count._all })),
    popularProjects: projects.map((p) => ({ slug: p.projectSlug || 'unknown', views: p._count._all })),
    sectionEngagement: sections.map((s) => ({ sectionId: s.sectionId || 'unknown', views: s._count._all })),
    ctaPerformance: ctas.map((c) => ({ ctaId: c.ctaId || 'unknown', clicks: c._count._all })),
    campaigns: campaigns.map((c) => ({
      source: c.utmSource || 'direct',
      campaign: c.utmCampaign || '(none)',
      sessions: c._count._all,
    })),
  };
}

export async function getConversionFunnel(
  window: DateRangeWindow,
  campaignFilter?: string | null
) {
  const sessionWhere = {
    startedAt: { gte: window.start, lte: window.end },
    isBot: false,
    isInternal: false,
    ...(campaignFilter ? { utmCampaign: campaignFilter } : {}),
  };

  const sessions = await prisma.analyticsSession.findMany({
    where: sessionWhere,
    select: {
      id: true,
      landingPage: true,
      events: {
        select: { name: true, path: true, sectionId: true, projectSlug: true },
      },
      leads: {
        select: { id: true, status: true },
      },
    },
  });

  let landed = 0;
  let aboutViewed = 0;
  let projectExplored = 0;
  let contactCta = 0;
  let formStarted = 0;
  let formSubmitted = 0;
  let qualifiedLead = 0;

  const projectLeadAttribution = new Map<string, number>();
  const pathSequences = new Map<string, number>();

  for (const s of sessions) {
    landed += 1;
    const hasAbout = s.events.some(
      (e) =>
        e.path === '/about' ||
        (e.name === 'section_view' &&
          (e.sectionId === 'about-preview' || e.sectionId === 'about'))
    );
    const hasProject = s.events.some(
      (e) =>
        e.name === 'project_view' ||
        e.path.startsWith('/projects') ||
        (e.name === 'section_view' && e.sectionId === 'featured-projects')
    );
    const hasCta = s.events.some(
      (e) => e.name === 'contact_cta_click' || e.path === '/contact'
    );
    const hasFormStart = s.events.some((e) => e.name === 'contact_form_start');
    const hasFormSuccess =
      s.events.some((e) => e.name === 'contact_form_success') || s.leads.length > 0;
    const hasQualified = s.leads.some((l) =>
      ['Qualified', 'Proposal', 'Converted'].includes(l.status)
    );

    if (hasAbout) aboutViewed += 1;
    if (hasProject) projectExplored += 1;
    if (hasCta) contactCta += 1;
    if (hasFormStart) formStarted += 1;
    if (hasFormSuccess) {
      formSubmitted += 1;
      const viewedSlugs = new Set(
        s.events.filter((e) => e.projectSlug).map((e) => e.projectSlug!)
      );
      for (const slug of viewedSlugs) {
        projectLeadAttribution.set(slug, (projectLeadAttribution.get(slug) ?? 0) + 1);
      }
    }
    if (hasQualified) qualifiedLead += 1;

    // Build compact navigation path (unique consecutive page_view paths)
    const pageViews = s.events
      .filter((e) => e.name === 'page_view')
      .map((e) => e.path);
    const dedupedPath: string[] = [];
    for (const p of pageViews) {
      if (dedupedPath[dedupedPath.length - 1] !== p) {
        dedupedPath.push(p);
      }
    }
    if (dedupedPath.length >= 2) {
      const key = dedupedPath.slice(0, 4).join(' → ');
      pathSequences.set(key, (pathSequences.get(key) ?? 0) + 1);
    }
  }

  const rawStages = [
    { key: 'landed', label: 'Portfolio Landing', count: landed },
    { key: 'about', label: 'About Section', count: aboutViewed },
    { key: 'projects', label: 'Project Exploration', count: projectExplored },
    { key: 'cta', label: 'Contact CTA', count: contactCta },
    { key: 'form_start', label: 'Form Start', count: formStarted },
    { key: 'form_submit', label: 'Form Submission', count: formSubmitted },
    { key: 'qualified', label: 'Qualified Lead', count: qualifiedLead },
  ];

  let biggestDropOff: { from: string; to: string; dropOffPct: number } | null = null;
  const stages = rawStages.map((stage, idx) => {
    const prevCount = idx === 0 ? stage.count : rawStages[idx - 1].count;
    const stepConversionPct =
      idx === 0
        ? 100
        : prevCount > 0
          ? Math.round((stage.count / prevCount) * 1000) / 10
          : 0;
    const overallPct =
      landed > 0 ? Math.round((stage.count / landed) * 1000) / 10 : 0;

    if (idx > 0 && prevCount > 0) {
      const dropPct = Math.round(((prevCount - stage.count) / prevCount) * 1000) / 10;
      if (!biggestDropOff || dropPct > biggestDropOff.dropOffPct) {
        biggestDropOff = {
          from: rawStages[idx - 1].label,
          to: stage.label,
          dropOffPct: dropPct,
        };
      }
    }

    return {
      ...stage,
      stepConversionPct,
      overallPct,
    };
  });

  const commonPaths = Array.from(pathSequences.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, count]) => ({ path, count }));

  const attributedProjects = Array.from(projectLeadAttribution.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([slug, leads]) => ({ slug, leads }));

  return {
    stages,
    biggestDropOff,
    commonPaths,
    attributedProjects,
  };
}

export async function getLiveActivityFeed(limit = 25) {
  const events = await prisma.analyticsEvent.findMany({
    where: {
      name: { not: 'engagement_ping' },
      session: { isBot: false, isInternal: false },
    },
    orderBy: { createdAt: 'desc' },
    take: Math.min(limit, 50),
    select: {
      id: true,
      name: true,
      path: true,
      sectionId: true,
      projectSlug: true,
      ctaId: true,
      referrerCategory: true,
      createdAt: true,
      session: {
        select: {
          deviceCategory: true,
          browserFamily: true,
        },
      },
    },
  });

  return events.map((ev) => ({
    id: ev.id,
    name: ev.name,
    label: formatActivityLabel(ev),
    path: ev.path,
    deviceCategory: ev.session.deviceCategory,
    browserFamily: ev.session.browserFamily,
    referrerCategory: ev.referrerCategory || 'direct',
    createdAt: ev.createdAt.toISOString(),
  }));
}

function formatActivityLabel(ev: {
  name: string;
  path: string;
  sectionId: string | null;
  projectSlug: string | null;
  ctaId: string | null;
}): string {
  switch (ev.name) {
    case 'project_view':
      return `Project viewed: ${ev.projectSlug || ev.path}`;
    case 'project_link_click':
      return `Project link clicked (${ev.projectSlug || ev.ctaId || 'external'})`;
    case 'resume_download':
      return 'Resume downloaded';
    case 'contact_cta_click':
      return `Contact CTA clicked (${ev.ctaId || ev.path})`;
    case 'contact_form_start':
      return 'Contact form started';
    case 'contact_form_success':
      return 'New inquiry submitted';
    case 'contact_form_error':
      return 'Contact form validation/delivery error';
    case 'social_link_click':
      return `Social link clicked (${ev.ctaId || 'profile'})`;
    case 'section_view':
      return `Section viewed: ${ev.sectionId || ev.path}`;
    case 'session_start':
      return `Session started on ${ev.path}`;
    case 'page_view':
      return `Page viewed: ${ev.path}`;
    case 'web_vital':
      return `Web vital recorded on ${ev.path}`;
    default:
      return `${ev.name.replace(/_/g, ' ')} on ${ev.path}`;
  }
}

export interface VitalSummaryItem {
  metric: WebVitalName;
  label: string;
  unit: 'ms' | 'score';
  samples: number;
  p75: number | null;
  avg: number | null;
  rating: WebVitalRating | null;
  goodPct: number;
  needsImprovementPct: number;
  poorPct: number;
}

export interface PerformanceSeriesPoint {
  date: string;
  lcpMs: number | null;
  fcpMs: number | null;
  ttfbMs: number | null;
  loadMs: number | null;
  samples: number;
}

export interface RoutePerformanceItem {
  path: string;
  samples: number;
  lcpP75: number | null;
  fcpP75: number | null;
  ttfbP75: number | null;
  clsP75: number | null;
  loadP75: number | null;
}

export interface PerformanceMetricsResult {
  totalSamples: number;
  vitals: VitalSummaryItem[];
  series: PerformanceSeriesPoint[];
  byRoute: RoutePerformanceItem[];
}

function percentile75(values: number[], isScore = false): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.75) - 1);
  const val = sorted[idx];
  return isScore ? Math.round(val * 1000) / 1000 : Math.round(val);
}

export async function getPerformanceMetrics(
  window: DateRangeWindow
): Promise<PerformanceMetricsResult> {
  const events = await prisma.analyticsEvent.findMany({
    where: {
      name: 'web_vital',
      createdAt: { gte: window.start, lte: window.end },
      session: { isBot: false, isInternal: false },
    },
    select: {
      path: true,
      durationMs: true,
      metadataJson: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  const order: WebVitalName[] = ['LCP', 'FCP', 'TTFB', 'INP', 'CLS', 'LOAD'];
  const byMetric = new Map<WebVitalName, { values: number[]; ratings: WebVitalRating[] }>();
  for (const m of order) byMetric.set(m, { values: [], ratings: [] });

  const dailyMap = new Map<
    string,
    { lcp: number[]; fcp: number[]; ttfb: number[]; load: number[]; samples: number }
  >();
  const routeMap = new Map<
    string,
    { lcp: number[]; fcp: number[]; ttfb: number[]; cls: number[]; load: number[]; samples: number }
  >();

  let totalSamples = 0;

  for (const ev of events) {
    if (!ev.metadataJson) continue;
    let meta: { metric?: string; value?: number; rating?: string } | null = null;
    try {
      meta = JSON.parse(ev.metadataJson);
    } catch {
      continue;
    }
    const metric = meta?.metric as WebVitalName | undefined;
    if (!metric || !byMetric.has(metric)) continue;

    const rawVal =
      typeof meta?.value === 'number'
        ? meta.value
        : typeof ev.durationMs === 'number'
          ? metric === 'CLS'
            ? ev.durationMs / 1000
            : ev.durationMs
          : null;

    if (rawVal === null || !Number.isFinite(rawVal) || rawVal < 0) continue;

    totalSamples += 1;
    const rating: WebVitalRating =
      meta?.rating === 'good' || meta?.rating === 'needs-improvement' || meta?.rating === 'poor'
        ? meta.rating
        : rateWebVital(metric, rawVal);

    const bucket = byMetric.get(metric)!;
    bucket.values.push(rawVal);
    bucket.ratings.push(rating);

    const dateKey = ev.createdAt.toISOString().slice(0, 10);
    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, { lcp: [], fcp: [], ttfb: [], load: [], samples: 0 });
    }
    const day = dailyMap.get(dateKey)!;
    day.samples += 1;
    if (metric === 'LCP') day.lcp.push(rawVal);
    else if (metric === 'FCP') day.fcp.push(rawVal);
    else if (metric === 'TTFB') day.ttfb.push(rawVal);
    else if (metric === 'LOAD') day.load.push(rawVal);

    const routeKey = ev.path || '/';
    if (!routeMap.has(routeKey)) {
      routeMap.set(routeKey, { lcp: [], fcp: [], ttfb: [], cls: [], load: [], samples: 0 });
    }
    const route = routeMap.get(routeKey)!;
    route.samples += 1;
    if (metric === 'LCP') route.lcp.push(rawVal);
    else if (metric === 'FCP') route.fcp.push(rawVal);
    else if (metric === 'TTFB') route.ttfb.push(rawVal);
    else if (metric === 'CLS') route.cls.push(rawVal);
    else if (metric === 'LOAD') route.load.push(rawVal);
  }

  const vitals: VitalSummaryItem[] = order.map((metric) => {
    const info = WEB_VITAL_THRESHOLDS[metric];
    const bucket = byMetric.get(metric)!;
    const count = bucket.values.length;
    const isScore = info.unit === 'score';
    const p75 = percentile75(bucket.values, isScore);
    const avg =
      count > 0
        ? isScore
          ? Math.round((bucket.values.reduce((a, b) => a + b, 0) / count) * 1000) / 1000
          : Math.round(bucket.values.reduce((a, b) => a + b, 0) / count)
        : null;

    const goodCount = bucket.ratings.filter((r) => r === 'good').length;
    const niCount = bucket.ratings.filter((r) => r === 'needs-improvement').length;
    const poorCount = bucket.ratings.filter((r) => r === 'poor').length;

    return {
      metric,
      label: info.label,
      unit: info.unit,
      samples: count,
      p75,
      avg,
      rating: p75 !== null ? rateWebVital(metric, p75) : null,
      goodPct: count > 0 ? Math.round((goodCount / count) * 100) : 0,
      needsImprovementPct: count > 0 ? Math.round((niCount / count) * 100) : 0,
      poorPct: count > 0 ? Math.round((poorCount / count) * 100) : 0,
    };
  });

  const series: PerformanceSeriesPoint[] = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, d]) => ({
      date,
      lcpMs: percentile75(d.lcp),
      fcpMs: percentile75(d.fcp),
      ttfbMs: percentile75(d.ttfb),
      loadMs: percentile75(d.load),
      samples: d.samples,
    }));

  const byRoute: RoutePerformanceItem[] = Array.from(routeMap.entries())
    .map(([path, r]) => ({
      path,
      samples: r.samples,
      lcpP75: percentile75(r.lcp),
      fcpP75: percentile75(r.fcp),
      ttfbP75: percentile75(r.ttfb),
      clsP75: percentile75(r.cls, true),
      loadP75: percentile75(r.load),
    }))
    .sort((a, b) => b.samples - a.samples)
    .slice(0, 8);

  return { totalSamples, vitals, series, byRoute };
}

function classifySearchEngine(referrer: string | null, utmSource: string | null): string {
  const hay = `${referrer || ''} ${utmSource || ''}`.toLowerCase();
  if (hay.includes('google.')) return 'Google';
  if (hay.includes('bing.')) return 'Bing';
  if (hay.includes('duckduckgo')) return 'DuckDuckGo';
  if (hay.includes('yahoo.')) return 'Yahoo';
  if (hay.includes('ecosia')) return 'Ecosia';
  if (hay.includes('brave')) return 'Brave Search';
  return 'Other Search';
}

export async function getSeoPerformanceMetrics(
  window: DateRangeWindow,
  campaignFilter?: string | null
) {
  const baseWhere = {
    startedAt: { gte: window.start, lte: window.end },
    isBot: false,
    isInternal: false,
    ...(campaignFilter ? { utmCampaign: campaignFilter } : {}),
  };

  const [totalSessions, organicSessionsList] = await Promise.all([
    prisma.analyticsSession.count({ where: baseWhere }),
    prisma.analyticsSession.findMany({
      where: {
        ...baseWhere,
        OR: [{ referrerCategory: 'organic' }, { utmMedium: 'organic' }],
      },
      select: {
        id: true,
        landingPage: true,
        referrer: true,
        utmSource: true,
        engaged: true,
        engagementDurationMs: true,
        pageViewCount: true,
        events: {
          select: { name: true, path: true, sectionId: true },
        },
        leads: {
          select: { id: true },
        },
      },
    }),
  ]);

  const organicSessions = organicSessionsList.length;
  const organicSharePct =
    totalSessions > 0 ? Math.round((organicSessions / totalSessions) * 1000) / 10 : 0;

  let engagedOrganic = 0;
  let bouncedOrganic = 0;
  let durationSum = 0;
  let exploredCount = 0;
  let organicLeads = 0;

  const engineMap = new Map<string, { sessions: number; engaged: number; leads: number }>();
  const landingMap = new Map<string, { sessions: number; engaged: number; leads: number }>();

  for (const s of organicSessionsList) {
    if (s.engaged) engagedOrganic += 1;
    if (s.pageViewCount <= 1 && s.engagementDurationMs < 10_000) bouncedOrganic += 1;
    durationSum += s.engagementDurationMs || 0;

    const hasExplored = s.events.some(
      (e) =>
        e.name === 'project_view' ||
        e.name === 'contact_cta_click' ||
        e.path.startsWith('/projects') ||
        e.path === '/contact' ||
        (e.name === 'section_view' && e.sectionId === 'featured-projects')
    );
    if (hasExplored) exploredCount += 1;

    const leadCount = s.leads.length;
    organicLeads += leadCount;

    const engine = classifySearchEngine(s.referrer, s.utmSource);
    const engBucket = engineMap.get(engine) || { sessions: 0, engaged: 0, leads: 0 };
    engBucket.sessions += 1;
    if (s.engaged) engBucket.engaged += 1;
    engBucket.leads += leadCount;
    engineMap.set(engine, engBucket);

    const path = s.landingPage || '/';
    const landBucket = landingMap.get(path) || { sessions: 0, engaged: 0, leads: 0 };
    landBucket.sessions += 1;
    if (s.engaged) landBucket.engaged += 1;
    landBucket.leads += leadCount;
    landingMap.set(path, landBucket);
  }

  const organicEngagementRatePct =
    organicSessions > 0 ? Math.round((engagedOrganic / organicSessions) * 1000) / 10 : 0;
  const organicBounceRatePct =
    organicSessions > 0 ? Math.round((bouncedOrganic / organicSessions) * 1000) / 10 : 0;
  const avgOrganicDurationMs =
    organicSessions > 0 ? Math.round(durationSum / organicSessions) : 0;
  const organicConversionRatePct =
    organicSessions > 0 ? Math.round((organicLeads / organicSessions) * 1000) / 10 : 0;

  const rawStages = [
    { key: 'organic_landed', label: 'Organic Search Landings', count: organicSessions },
    { key: 'organic_engaged', label: 'Engaged Organic Sessions', count: engagedOrganic },
    { key: 'organic_explored', label: 'Project / CTA Explored', count: exploredCount },
    { key: 'organic_lead', label: 'Organic Lead Submitted', count: organicLeads },
  ];

  const funnelStages = rawStages.map((st, idx) => {
    const prev = idx === 0 ? st.count : rawStages[idx - 1].count;
    const stepConversionPct =
      idx === 0 ? 100 : prev > 0 ? Math.round((st.count / prev) * 1000) / 10 : 0;
    const overallPct =
      organicSessions > 0 ? Math.round((st.count / organicSessions) * 1000) / 10 : 0;
    return { ...st, stepConversionPct, overallPct };
  });

  let biggestDropOff: { from: string; to: string; dropOffPct: number } | null = null;
  for (let i = 1; i < funnelStages.length; i++) {
    const prev = funnelStages[i - 1];
    const curr = funnelStages[i];
    if (prev.count > 0) {
      const drop = Math.round(((prev.count - curr.count) / prev.count) * 1000) / 10;
      if (!biggestDropOff || drop > biggestDropOff.dropOffPct) {
        biggestDropOff = { from: prev.label, to: curr.label, dropOffPct: drop };
      }
    }
  }

  const engines = Array.from(engineMap.entries())
    .map(([engine, v]) => ({ engine, ...v }))
    .sort((a, b) => b.sessions - a.sessions);

  const topLandingPages = Array.from(landingMap.entries())
    .map(([path, v]) => ({
      path,
      ...v,
      engagementPct: v.sessions > 0 ? Math.round((v.engaged / v.sessions) * 100) : 0,
    }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 8);

  return {
    summary: {
      totalSessions,
      organicSessions,
      organicSharePct,
      engagedOrganic,
      organicEngagementRatePct,
      organicBounceRatePct,
      avgOrganicDurationMs,
      organicLeads,
      organicConversionRatePct,
    },
    funnel: {
      stages: funnelStages,
      biggestDropOff,
    },
    engines,
    topLandingPages,
  };
}

export async function getVisitorIntelligence(
  window: DateRangeWindow,
  campaign?: string | null
) {
  const sessionWhere = {
    startedAt: { gte: window.start, lte: window.end },
    isInternal: false,
    ...(campaign ? { utmCampaign: campaign } : {}),
  };

  const [sessions, totalSessionsCount, clickedLinks, totalClicksCount, emailOpens, totalOpensCount] = await Promise.all([
    prisma.analyticsSession.findMany({
      where: sessionWhere,
      orderBy: { startedAt: 'desc' },
      take: 60,
      select: {
        id: true,
        visitorToken: true,
        isReturning: true,
        landingPage: true,
        exitPage: true,
        referrer: true,
        referrerCategory: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
        deviceCategory: true,
        browserFamily: true,
        isBot: true,
        engaged: true,
        engagementDurationMs: true,
        pageViewCount: true,
        eventCount: true,
        startedAt: true,
        lastActivityAt: true,
      },
    }),
    prisma.analyticsSession.count({ where: sessionWhere }),
    prisma.prospectLink.findMany({
      where: {
        lastClickedAt: { gte: window.start, lte: window.end },
      },
      orderBy: { lastClickedAt: 'desc' },
      take: 50,
      include: {
        prospect: {
          select: {
            id: true,
            businessName: true,
            niche: true,
            location: true,
            status: true,
            recipientEmail: true,
            publicContactRoute: true,
            leadScore: true,
          },
        },
      },
    }),
    prisma.prospectLink.count({
      where: {
        lastClickedAt: { gte: window.start, lte: window.end },
      },
    }),
    prisma.prospectEmail.findMany({
      where: {
        lastOpenedAt: { gte: window.start, lte: window.end },
      },
      orderBy: { lastOpenedAt: 'desc' },
      take: 50,
      select: {
        id: true,
        toEmail: true,
        subject: true,
        openCount: true,
        firstOpenedAt: true,
        lastOpenedAt: true,
        sentAt: true,
        prospect: {
          select: {
            id: true,
            businessName: true,
            niche: true,
            location: true,
            status: true,
          },
        },
      },
    }),
    prisma.prospectEmail.count({
      where: {
        lastOpenedAt: { gte: window.start, lte: window.end },
      },
    }),
  ]);

  const directProspectIds = Array.from(
    new Set(
      sessions
        .map((s) => (s.visitorToken.startsWith('prospect_') ? s.visitorToken.slice('prospect_'.length) : null))
        .filter((id): id is string => Boolean(id))
    )
  );

  const directProspects =
    directProspectIds.length > 0
      ? await prisma.prospect.findMany({
          where: { id: { in: directProspectIds } },
          select: {
            id: true,
            businessName: true,
            niche: true,
            location: true,
            status: true,
            recipientEmail: true,
          },
        })
      : [];

  const prospectById = new Map(directProspects.map((p) => [p.id, p]));

  const formattedSessions = sessions.map((s) => {
    const directId = s.visitorToken.startsWith('prospect_')
      ? s.visitorToken.slice('prospect_'.length)
      : null;
    const identifiedProspect = directId ? prospectById.get(directId) ?? null : null;

    let timingMatchProspect: { id: string; businessName: string; slug: string } | null = null;
    if (!identifiedProspect && !s.isBot) {
      const sTime = s.startedAt.getTime();
      const nearClick = clickedLinks.find((l) => {
        if (!l.lastClickedAt) return false;
        const diff = Math.abs(sTime - l.lastClickedAt.getTime());
        return diff <= 2 * 60 * 1000;
      });
      if (nearClick && (s.utmSource === 'outreach' || s.referrer?.includes('mail.google.com'))) {
        timingMatchProspect = {
          id: nearClick.prospect.id,
          businessName: nearClick.prospect.businessName,
          slug: nearClick.slug,
        };
      }
    }

    return {
      ...s,
      startedAt: s.startedAt.toISOString(),
      lastActivityAt: s.lastActivityAt.toISOString(),
      identifiedProspect,
      timingMatchProspect,
    };
  });

  return {
    identifiedClicks: clickedLinks.map((l) => ({
      id: l.id,
      slug: l.slug,
      targetPath: l.targetPath,
      channel: l.channel,
      clickCount: l.clickCount,
      firstClickedAt: l.firstClickedAt ? l.firstClickedAt.toISOString() : null,
      lastClickedAt: l.lastClickedAt ? l.lastClickedAt.toISOString() : null,
      prospect: l.prospect,
    })),
    emailOpens: emailOpens.map((e) => ({
      id: e.id,
      toEmail: e.toEmail,
      subject: e.subject,
      openCount: e.openCount,
      firstOpenedAt: e.firstOpenedAt ? e.firstOpenedAt.toISOString() : null,
      lastOpenedAt: e.lastOpenedAt ? e.lastOpenedAt.toISOString() : null,
      sentAt: e.sentAt ? e.sentAt.toISOString() : null,
      prospect: e.prospect,
    })),
    sessions: formattedSessions,
    totals: {
      sessions: totalSessionsCount,
      clicks: totalClicksCount,
      emailOpens: totalOpensCount,
    },
  };
}

function classifyContactChannel(route: string, recipientEmail: string | null): string {
  const raw = `${route || ''} ${recipientEmail || ''}`.toLowerCase();
  if (!raw.trim() || route === 'UNKNOWN') {
    return recipientEmail ? 'Email' : 'Unknown';
  }
  const hasPhone = /\+?\d[\d\s()-]{7,}/.test(route);
  const hasEmail = /@/.test(raw);
  if (hasPhone && hasEmail) return 'Phone + Email';
  if (hasPhone || raw.includes('whatsapp') || raw.includes('wa.me')) return 'WhatsApp / Phone';
  if (hasEmail) return 'Email';
  if (raw.includes('http') || raw.includes('form') || raw.includes('contact')) return 'Website / Form';
  return 'Other';
}

function normalizeLocationLabel(raw: string): string {
  const cleaned = (raw || '').trim();
  if (!cleaned || cleaned.toUpperCase() === 'UNKNOWN') return 'Unknown';
  // Group "Jaipur, Rajasthan" or "C-Scheme, Jaipur" -> keep concise city/region
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    if (last.length <= 24) return `${parts[0]}, ${last}`;
  }
  return cleaned;
}

export async function getDemographicsBreakdown(window: DateRangeWindow) {
  const [prospects, leads] = await Promise.all([
    prisma.prospect.findMany({
      select: {
        niche: true,
        location: true,
        status: true,
        leadScore: true,
        confidence: true,
        publicContactRoute: true,
        recipientEmail: true,
        contactVerificationStatus: true,
      },
    }),
    prisma.lead.findMany({
      where: {
        createdAt: { gte: window.start, lte: window.end },
        archivedAt: null,
      },
      select: {
        priority: true,
        preferredContactMethod: true,
        timeline: true,
        firstTouchSource: true,
      },
    }),
  ]);

  const locationMap = new Map<
    string,
    { location: string; count: number; scoreSum: number; contacted: number; repliedOrWon: number }
  >();
  const nicheMap = new Map<
    string,
    { niche: string; count: number; scoreSum: number; repliedOrWon: number }
  >();
  const statusMap = new Map<string, number>();
  const confidenceMap = new Map<string, number>();
  const channelMap = new Map<string, number>();
  const verificationMap = new Map<string, number>();

  let tierA = 0;
  let tierB = 0;
  let tierC = 0;
  let tierD = 0;
  let scoreSum = 0;
  let activeCount = 0;

  const inactiveStatuses = new Set(['Won', 'Lost', 'Rejected', 'Do Not Contact', 'Deferred']);
  const engagedStatuses = new Set(['Replied', 'Meeting', 'Proposal', 'Won']);
  const contactedStatuses = new Set(['Contacted', 'Replied', 'Meeting', 'Proposal', 'Won']);

  for (const p of prospects) {
    scoreSum += p.leadScore;
    if (!inactiveStatuses.has(p.status)) activeCount += 1;

    if (p.leadScore >= 80) tierA += 1;
    else if (p.leadScore >= 65) tierB += 1;
    else if (p.leadScore >= 50) tierC += 1;
    else tierD += 1;

    const locKey = normalizeLocationLabel(p.location);
    const locEntry = locationMap.get(locKey) ?? {
      location: locKey,
      count: 0,
      scoreSum: 0,
      contacted: 0,
      repliedOrWon: 0,
    };
    locEntry.count += 1;
    locEntry.scoreSum += p.leadScore;
    if (contactedStatuses.has(p.status)) locEntry.contacted += 1;
    if (engagedStatuses.has(p.status)) locEntry.repliedOrWon += 1;
    locationMap.set(locKey, locEntry);

    const nicheKey = (p.niche || 'Uncategorized').trim();
    const nicheEntry = nicheMap.get(nicheKey) ?? {
      niche: nicheKey,
      count: 0,
      scoreSum: 0,
      repliedOrWon: 0,
    };
    nicheEntry.count += 1;
    nicheEntry.scoreSum += p.leadScore;
    if (engagedStatuses.has(p.status)) nicheEntry.repliedOrWon += 1;
    nicheMap.set(nicheKey, nicheEntry);

    statusMap.set(p.status, (statusMap.get(p.status) ?? 0) + 1);
    const conf = (p.confidence || 'Low').trim();
    confidenceMap.set(conf, (confidenceMap.get(conf) ?? 0) + 1);
    const ch = classifyContactChannel(p.publicContactRoute, p.recipientEmail);
    channelMap.set(ch, (channelMap.get(ch) ?? 0) + 1);
    const ver = (p.contactVerificationStatus || 'Unverified').trim();
    verificationMap.set(ver, (verificationMap.get(ver) ?? 0) + 1);
  }

  const priorityMap = new Map<string, number>();
  const contactMethodMap = new Map<string, number>();
  const timelineMap = new Map<string, number>();
  const firstTouchMap = new Map<string, number>();

  for (const l of leads) {
    priorityMap.set(l.priority || 'Medium', (priorityMap.get(l.priority || 'Medium') ?? 0) + 1);
    const cm = l.preferredContactMethod?.trim() || 'Unspecified';
    contactMethodMap.set(cm, (contactMethodMap.get(cm) ?? 0) + 1);
    const tl = l.timeline?.trim() || 'Unspecified';
    timelineMap.set(tl, (timelineMap.get(tl) ?? 0) + 1);
    const ft = l.firstTouchSource?.trim() || 'direct';
    firstTouchMap.set(ft, (firstTouchMap.get(ft) ?? 0) + 1);
  }

  return {
    prospects: {
      total: prospects.length,
      active: activeCount,
      avgScore: prospects.length > 0 ? Math.round(scoreSum / prospects.length) : 0,
      byLocation: Array.from(locationMap.values())
        .map((r) => ({
          location: r.location,
          count: r.count,
          avgScore: Math.round(r.scoreSum / r.count),
          contacted: r.contacted,
          repliedOrWon: r.repliedOrWon,
        }))
        .sort((a, b) => b.count - a.count),
      byNiche: Array.from(nicheMap.values())
        .map((r) => ({
          niche: r.niche,
          count: r.count,
          avgScore: Math.round(r.scoreSum / r.count),
          repliedOrWon: r.repliedOrWon,
        }))
        .sort((a, b) => b.count - a.count),
      byScoreTier: [
        { tier: 'Tier A (80-100)', count: tierA },
        { tier: 'Tier B (65-79)', count: tierB },
        { tier: 'Tier C (50-64)', count: tierC },
        { tier: 'Tier D (<50)', count: tierD },
      ],
      byConfidence: Array.from(confidenceMap.entries())
        .map(([confidence, count]) => ({ confidence, count }))
        .sort((a, b) => b.count - a.count),
      byContactChannel: Array.from(channelMap.entries())
        .map(([channel, count]) => ({ channel, count }))
        .sort((a, b) => b.count - a.count),
      byVerification: Array.from(verificationMap.entries())
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count),
      byStatus: Array.from(statusMap.entries())
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count),
    },
    inboundLeads: {
      totalInWindow: leads.length,
      byPriority: Array.from(priorityMap.entries())
        .map(([priority, count]) => ({ priority, count }))
        .sort((a, b) => b.count - a.count),
      byContactMethod: Array.from(contactMethodMap.entries())
        .map(([method, count]) => ({ method, count }))
        .sort((a, b) => b.count - a.count),
      byTimeline: Array.from(timelineMap.entries())
        .map(([timeline, count]) => ({ timeline, count }))
        .sort((a, b) => b.count - a.count),
      byFirstTouch: Array.from(firstTouchMap.entries())
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count),
    },
  };
}

export async function getDataScaleMetrics(window: DateRangeWindow) {
  const windowFilter = { createdAt: { gte: window.start, lte: window.end } };
  const sessionWindowFilter = { startedAt: { gte: window.start, lte: window.end } };

  const [
    sessionsTotal,
    sessionsWindow,
    sessionsBotOrInternal,
    eventsTotal,
    eventsWindow,
    prospectsTotal,
    prospectsWindow,
    prospectEmailsTotal,
    prospectEmailsWindow,
    prospectLinksTotal,
    prospectLinksWindow,
    prospectActivitiesTotal,
    prospectActivitiesWindow,
    leadsTotal,
    leadsWindow,
    leadNotesTotal,
    leadActivitiesTotal,
    emailDeliveriesTotal,
    emailDeliveriesWindow,
    outboxTotal,
    outboxPending,
    auditLogsTotal,
    auditLogsWindow,
    settings,
    dbSizeResult,
    tableSizesResult,
  ] = await Promise.all([
    prisma.analyticsSession.count(),
    prisma.analyticsSession.count({ where: sessionWindowFilter }),
    prisma.analyticsSession.count({ where: { OR: [{ isBot: true }, { isInternal: true }] } }),
    prisma.analyticsEvent.count(),
    prisma.analyticsEvent.count({ where: windowFilter }),
    prisma.prospect.count(),
    prisma.prospect.count({ where: windowFilter }),
    prisma.prospectEmail.count(),
    prisma.prospectEmail.count({ where: windowFilter }),
    prisma.prospectLink.count(),
    prisma.prospectLink.count({ where: windowFilter }),
    prisma.prospectActivity.count(),
    prisma.prospectActivity.count({ where: windowFilter }),
    prisma.lead.count(),
    prisma.lead.count({ where: windowFilter }),
    prisma.leadNote.count(),
    prisma.leadActivity.count(),
    prisma.emailDelivery.count(),
    prisma.emailDelivery.count({ where: windowFilter }),
    prisma.outboxTask.count(),
    prisma.outboxTask.count({ where: { status: { in: ['pending', 'failed'] } } }),
    prisma.adminAuditLog.count(),
    prisma.adminAuditLog.count({ where: windowFilter }),
    prisma.siteSettings.findUnique({ where: { id: 'default' }, select: { analyticsRetentionDays: true } }),
    prisma.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database()) AS bytes`.catch(() => []),
    prisma.$queryRaw<{ relname: string; bytes: bigint }[]>`
      SELECT relname, pg_total_relation_size(relid) AS bytes
      FROM pg_catalog.pg_statio_user_tables
    `.catch(() => []),
  ]);

  const sizeMap = new Map<string, number>();
  for (const row of tableSizesResult) {
    sizeMap.set(row.relname.toLowerCase(), Number(row.bytes));
  }

  const tables = [
    {
      table: 'AnalyticsSession',
      label: 'Analytics Sessions',
      category: 'Analytics' as const,
      totalRows: sessionsTotal,
      windowRows: sessionsWindow,
      sizeBytes: sizeMap.get('analyticssession') ?? null,
      note: `${sessionsBotOrInternal.toLocaleString()} bot/internal filtered`,
    },
    {
      table: 'AnalyticsEvent',
      label: 'Analytics Events',
      category: 'Analytics' as const,
      totalRows: eventsTotal,
      windowRows: eventsWindow,
      sizeBytes: sizeMap.get('analyticsevent') ?? null,
      note: 'Page views, clicks, web vitals',
    },
    {
      table: 'Prospect',
      label: 'Outbound Prospects',
      category: 'Outbound Pipeline' as const,
      totalRows: prospectsTotal,
      windowRows: prospectsWindow,
      sizeBytes: sizeMap.get('prospect') ?? null,
      note: 'Client acquisition targets',
    },
    {
      table: 'ProspectEmail',
      label: 'Prospect Emails',
      category: 'Outbound Pipeline' as const,
      totalRows: prospectEmailsTotal,
      windowRows: prospectEmailsWindow,
      sizeBytes: sizeMap.get('prospectemail') ?? null,
      note: 'Sent & scheduled outreach',
    },
    {
      table: 'ProspectLink',
      label: 'Tracked Links',
      category: 'Outbound Pipeline' as const,
      totalRows: prospectLinksTotal,
      windowRows: prospectLinksWindow,
      sizeBytes: sizeMap.get('prospectlink') ?? null,
      note: '/go/[slug] & /preview/[slug]',
    },
    {
      table: 'ProspectActivity',
      label: 'Prospect Activities',
      category: 'Outbound Pipeline' as const,
      totalRows: prospectActivitiesTotal,
      windowRows: prospectActivitiesWindow,
      sizeBytes: sizeMap.get('prospectactivity') ?? null,
      note: 'Outreach timeline logs',
    },
    {
      table: 'Lead',
      label: 'Inbound Leads',
      category: 'Inbound CRM' as const,
      totalRows: leadsTotal,
      windowRows: leadsWindow,
      sizeBytes: sizeMap.get('lead') ?? null,
      note: 'Contact form submissions',
    },
    {
      table: 'LeadNote',
      label: 'Lead Notes',
      category: 'Inbound CRM' as const,
      totalRows: leadNotesTotal,
      windowRows: 0,
      sizeBytes: sizeMap.get('leadnote') ?? null,
      note: 'Internal CRM notes',
    },
    {
      table: 'LeadActivity',
      label: 'Lead Activities',
      category: 'Inbound CRM' as const,
      totalRows: leadActivitiesTotal,
      windowRows: 0,
      sizeBytes: sizeMap.get('leadactivity') ?? null,
      note: 'CRM state transitions',
    },
    {
      table: 'EmailDelivery',
      label: 'Email Deliveries',
      category: 'System' as const,
      totalRows: emailDeliveriesTotal,
      windowRows: emailDeliveriesWindow,
      sizeBytes: sizeMap.get('emaildelivery') ?? null,
      note: 'Transactional mail log',
    },
    {
      table: 'OutboxTask',
      label: 'Outbox Queue',
      category: 'System' as const,
      totalRows: outboxTotal,
      windowRows: outboxPending,
      sizeBytes: sizeMap.get('outboxtask') ?? null,
      note: `${outboxPending} pending/failed`,
    },
    {
      table: 'AdminAuditLog',
      label: 'Admin Audit Logs',
      category: 'System' as const,
      totalRows: auditLogsTotal,
      windowRows: auditLogsWindow,
      sizeBytes: sizeMap.get('adminauditlog') ?? null,
      note: 'Security & export trail',
    },
  ];

  const totalRows = tables.reduce((sum, t) => sum + t.totalRows, 0);
  const windowRows =
    sessionsWindow +
    eventsWindow +
    prospectsWindow +
    prospectEmailsWindow +
    prospectLinksWindow +
    prospectActivitiesWindow +
    leadsWindow +
    emailDeliveriesWindow +
    auditLogsWindow;

  const databaseSizeBytes =
    dbSizeResult.length > 0 && dbSizeResult[0]?.bytes != null
      ? Number(dbSizeResult[0].bytes)
      : null;

  return {
    totalRows,
    windowRows,
    databaseSizeBytes,
    retentionDays: settings?.analyticsRetentionDays ?? 180,
    tables: tables.sort((a, b) => b.totalRows - a.totalRows),
  };
}
