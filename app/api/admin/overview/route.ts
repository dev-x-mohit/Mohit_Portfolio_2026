import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/csrf';
import {
  getAnalyticsBreakdown,
  getDataScaleMetrics,
  getDemographicsBreakdown,
  getLiveActivityFeed,
  getOverviewMetrics,
  resolveDateRange,
  type DateRangePreset,
} from '@/lib/analytics/aggregate';
import { getEmailProviderStatus } from '@/lib/email/provider';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const preset = (searchParams.get('range') || '30d') as DateRangePreset;
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const window = resolveDateRange(preset, start, end);

  const [metrics, activity, dbCheck, breakdown, demographics, dataScale] = await Promise.all([
    getOverviewMetrics(window),
    getLiveActivityFeed(20),
    prisma.$queryRaw`SELECT 1 as ok`.then(() => true).catch(() => false),
    getAnalyticsBreakdown(window),
    getDemographicsBreakdown(window),
    getDataScaleMetrics(window),
  ]);

  return NextResponse.json({
    range: {
      preset: window.preset,
      start: window.start.toISOString(),
      end: window.end.toISOString(),
    },
    metrics,
    activity,
    health: {
      database: dbCheck ? 'connected' : 'error',
      email: getEmailProviderStatus(),
    },
    quickDemographics: {
      devices: breakdown.devices,
      sources: breakdown.sources.slice(0, 5),
      topLocations: demographics.prospects.byLocation.slice(0, 6),
      topNiches: demographics.prospects.byNiche.slice(0, 6),
      totalProspects: demographics.prospects.total,
    },
    dataScale: {
      totalRows: dataScale.totalRows,
      windowRows: dataScale.windowRows,
      databaseSizeBytes: dataScale.databaseSizeBytes,
      retentionDays: dataScale.retentionDays,
      topTables: dataScale.tables.slice(0, 5),
    },
  });
}
