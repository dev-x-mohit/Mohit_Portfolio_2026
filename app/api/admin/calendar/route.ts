import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { getCalendarFeedToken } from '@/lib/calendar/ics';

export async function GET(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const monthParam = searchParams.get('month'); // YYYY-MM

  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth(); // 0-indexed

  if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
    const [y, m] = monthParam.split('-').map(Number);
    year = y;
    month = m - 1;
  }

  const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);

  const [scheduledProspects, allProspects] = await Promise.all([
    prisma.prospect.findMany({
      where: {
        nextFollowUpAt: { not: null },
      },
      orderBy: { nextFollowUpAt: 'asc' },
      select: {
        id: true,
        businessName: true,
        niche: true,
        location: true,
        status: true,
        publicContactRoute: true,
        verifiedProblem: true,
        serviceOffer: true,
        estimatedBudget: true,
        nextFollowUpAt: true,
        nextAction: true,
        notes: true,
        lastContactedAt: true,
        links: {
          select: { slug: true, targetPath: true, clickCount: true },
          take: 1,
        },
      },
    }),
    prisma.prospect.findMany({
      where: {
        status: { notIn: ['Rejected', 'Do Not Contact', 'Lost'] },
      },
      orderBy: [{ leadScore: 'desc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        businessName: true,
        niche: true,
        location: true,
        publicContactRoute: true,
        status: true,
      },
      take: 40,
    }),
  ]);

  return NextResponse.json({
    monthStart: monthStart.toISOString(),
    monthEnd: monthEnd.toISOString(),
    items: scheduledProspects,
    candidates: allProspects,
    feedToken: getCalendarFeedToken(),
  });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { prospectId, action, nextFollowUpAt, nextAction, callOutcome } = body as {
    prospectId?: string;
    action?: 'schedule' | 'complete' | 'clear';
    nextFollowUpAt?: string | null;
    nextAction?: string;
    callOutcome?: string;
  };

  if (!prospectId) {
    return NextResponse.json({ error: 'prospectId is required' }, { status: 400 });
  }

  const existing = await prisma.prospect.findUnique({ where: { id: prospectId } });
  if (!existing) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  if (action === 'complete') {
    const summary = callOutcome?.trim() || `Completed scheduled call (${existing.nextAction.split('\n')[0] || 'Follow-up call'})`;
    const updated = await prisma.prospect.update({
      where: { id: prospectId },
      data: {
        lastContactedAt: new Date(),
        nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null,
        ...(typeof nextAction === 'string' ? { nextAction } : {}),
        status: existing.status === 'Qualified' || existing.status === 'Ready for Approval' ? 'Contacted' : existing.status,
      },
    });
    await prisma.prospectActivity.create({
      data: {
        prospectId,
        type: 'call_completed',
        channel: 'call',
        summary,
      },
    });
    return NextResponse.json({ prospect: updated });
  }

  if (action === 'clear') {
    const updated = await prisma.prospect.update({
      where: { id: prospectId },
      data: { nextFollowUpAt: null },
    });
    return NextResponse.json({ prospect: updated });
  }

  if (!nextFollowUpAt) {
    return NextResponse.json({ error: 'nextFollowUpAt is required to schedule' }, { status: 400 });
  }

  const scheduledDate = new Date(nextFollowUpAt);
  const updated = await prisma.prospect.update({
    where: { id: prospectId },
    data: {
      nextFollowUpAt: scheduledDate,
      ...(typeof nextAction === 'string' ? { nextAction } : {}),
    },
  });

  await prisma.prospectActivity.create({
    data: {
      prospectId,
      type: 'call_scheduled',
      channel: 'call',
      summary: `Scheduled call for ${scheduledDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
    },
  });

  return NextResponse.json({ prospect: updated });
}
