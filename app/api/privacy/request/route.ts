import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { checkRateLimit, getRateLimitClientKey } from '@/lib/security/rate-limit';

const deleteRequestSchema = z.object({
  visitorToken: z.string().trim().min(8).max(128),
});

/**
 * Allows a visitor to delete their own anonymous analytics sessions & consent record.
 */
export async function POST(request: Request) {
  const rateKey = getRateLimitClientKey(request, 'privacy-delete');
  const limit = checkRateLimit(rateKey, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = deleteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid visitor token' }, { status: 400 });
  }

  const [deletedSessions, deletedConsent] = await prisma.$transaction([
    prisma.analyticsSession.deleteMany({
      where: { visitorToken: parsed.data.visitorToken },
    }),
    prisma.privacyConsent.deleteMany({
      where: { visitorToken: parsed.data.visitorToken },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    deletedSessions: deletedSessions.count,
    deletedConsent: deletedConsent.count,
  });
}
