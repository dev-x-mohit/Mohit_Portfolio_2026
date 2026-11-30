import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/csrf';
import {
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

  const [metrics, activity, dbCheck] = await Promise.all([
    getOverviewMetrics(window),
    getLiveActivityFeed(20),
    prisma.$queryRaw`SELECT 1 as ok`.then(() => true).catch(() => false),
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
  });
}
