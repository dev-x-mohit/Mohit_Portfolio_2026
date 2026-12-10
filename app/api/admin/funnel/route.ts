import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { computeAcquisitionFunnel } from '@/lib/acquisition/funnel';

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const fromDate = searchParams.get('fromDate')?.trim() || '';
  const toDate = searchParams.get('toDate')?.trim() || '';
  const niche = searchParams.get('niche')?.trim() || '';
  const channel = searchParams.get('channel')?.trim() || '';
  const source = searchParams.get('source')?.trim() || '';

  const createdAt: Prisma.DateTimeFilter = {};
  if (fromDate) {
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) createdAt.gte = start;
  }
  if (toDate) {
    const end = new Date(`${toDate}T23:59:59.999Z`);
    if (!Number.isNaN(end.getTime())) createdAt.lte = end;
  }

  const rows = await prisma.prospect.findMany({
    where: {
      ...(Object.keys(createdAt).length > 0 ? { createdAt } : {}),
      ...(niche && niche !== 'ALL' ? { niche } : {}),
      ...(channel && channel !== 'ALL' ? { acquisitionChannel: channel } : {}),
      ...(source && source !== 'ALL' ? { leadSource: source } : {}),
    },
    select: {
      id: true,
      niche: true,
      status: true,
      researchStatus: true,
      websiteCategory: true,
      communicationPermission: true,
      lastContactedAt: true,
      lastDeliveryError: true,
      deliveryRetryCount: true,
      lastReplyIsHuman: true,
      proposalStatus: true,
      estimatedDealValueInr: true,
      timeSpentMinutes: true,
      acquisitionChannel: true,
      leadSource: true,
      createdAt: true,
      links: { select: { clickCount: true } },
    },
  });

  const summary = computeAcquisitionFunnel(rows);
  return NextResponse.json(summary);
}
