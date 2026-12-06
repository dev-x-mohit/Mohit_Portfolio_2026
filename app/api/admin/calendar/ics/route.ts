import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { buildProspectCalendarIcs, verifyCalendarFeedToken } from '@/lib/calendar/ics';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const download = searchParams.get('download') === '1';

  const hasValidToken = verifyCalendarFeedToken(token);
  if (!hasValidToken) {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const items = await prisma.prospect.findMany({
    where: {
      nextFollowUpAt: { not: null },
      status: { notIn: ['Rejected', 'Do Not Contact', 'Lost'] },
    },
    orderBy: { nextFollowUpAt: 'asc' },
    select: {
      id: true,
      businessName: true,
      niche: true,
      location: true,
      status: true,
      publicContactRoute: true,
      nextFollowUpAt: true,
      nextAction: true,
    },
  });

  const ics = buildProspectCalendarIcs(items);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': download
        ? 'attachment; filename="mohit-pipeline-calendar.ics"'
        : 'inline; filename="mohit-pipeline-calendar.ics"',
      'Cache-Control': 'private, max-age=300',
    },
  });
}
