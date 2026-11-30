import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/session';
import { checkRateLimit, getRateLimitClientKey } from '@/lib/security/rate-limit';
import { analyticsBatchSchema } from '@/lib/analytics/schema';
import { ingestAnalyticsBatch } from '@/lib/analytics/ingest';

const MAX_PAYLOAD_BYTES = 65_536; // 64 KB

export async function POST(request: Request) {
  const rateKey = getRateLimitClientKey(request, 'analytics-ingest');
  const limit = checkRateLimit(rateKey, 120, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
  }

  let rawText: string;
  try {
    rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
    }
  } catch {
    return NextResponse.json({ error: 'Failed to read request body' }, { status: 400 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = analyticsBatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid analytics payload' }, { status: 400 });
  }

  const admin = await getAdminSession();
  const result = await ingestAnalyticsBatch(parsed.data, {
    userAgent: request.headers.get('user-agent') || '',
    siteHost: request.headers.get('host') || undefined,
    isAdminSession: Boolean(admin),
  });

  return NextResponse.json(result, { status: 202 });
}
