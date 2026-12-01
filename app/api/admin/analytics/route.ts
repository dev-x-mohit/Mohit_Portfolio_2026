import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/csrf';
import {
  getAnalyticsBreakdown,
  getConversionFunnel,
  getPerformanceMetrics,
  resolveDateRange,
  type DateRangePreset,
} from '@/lib/analytics/aggregate';

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const preset = (searchParams.get('range') || '30d') as DateRangePreset;
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const campaign = searchParams.get('campaign');
  const window = resolveDateRange(preset, start, end);

  const [breakdown, funnel, performance] = await Promise.all([
    getAnalyticsBreakdown(window, campaign),
    getConversionFunnel(window, campaign),
    getPerformanceMetrics(window),
  ]);

  return NextResponse.json({
    range: {
      preset: window.preset,
      start: window.start.toISOString(),
      end: window.end.toISOString(),
    },
    breakdown,
    funnel,
    performance,
  });
}
