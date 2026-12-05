import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

async function checkUrlHealth(url: string): Promise<{
  status: number | null;
  healthy: boolean;
  authLocked: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    });
    const authLocked = res.status === 401 || res.status === 403;
    return {
      status: res.status,
      healthy: res.status >= 200 && res.status < 400,
      authLocked,
    };
  } catch (err) {
    return {
      status: null,
      healthy: false,
      authLocked: false,
      error: err instanceof Error ? err.message : 'Timeout',
    };
  }
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

  const [clickedLinks, externalDemos, goingCold] = await Promise.all([
    prisma.prospectLink.findMany({
      where: { clickCount: { gt: 0 } },
      orderBy: [{ lastClickedAt: 'desc' }, { clickCount: 'desc' }],
      take: 15,
      include: {
        prospect: {
          select: {
            id: true,
            businessName: true,
            niche: true,
            location: true,
            status: true,
            publicContactRoute: true,
            estimatedBudget: true,
            nextFollowUpAt: true,
          },
        },
      },
    }),
    prisma.prospectLink.findMany({
      where: {
        OR: [
          { targetPath: { startsWith: 'https://' } },
          { targetPath: { startsWith: 'http://' } },
        ],
      },
      orderBy: { clickCount: 'desc' },
      include: {
        prospect: {
          select: {
            id: true,
            businessName: true,
            niche: true,
            location: true,
            status: true,
            publicContactRoute: true,
          },
        },
      },
    }),
    prisma.prospect.findMany({
      where: {
        status: 'Contacted',
        nextFollowUpAt: null,
        OR: [{ lastContactedAt: null }, { lastContactedAt: { lte: threeDaysAgo } }],
      },
      orderBy: [{ leadScore: 'desc' }, { updatedAt: 'asc' }],
      take: 20,
      select: {
        id: true,
        businessName: true,
        niche: true,
        location: true,
        publicContactRoute: true,
        verifiedProblem: true,
        estimatedBudget: true,
        lastContactedAt: true,
        links: {
          select: { slug: true, clickCount: true },
          take: 1,
        },
      },
    }),
  ]);

  const demoHealth = await Promise.all(
    externalDemos.map(async (link) => {
      const health = await checkUrlHealth(link.targetPath);
      return {
        id: link.id,
        slug: link.slug,
        targetPath: link.targetPath,
        clickCount: link.clickCount,
        lastClickedAt: link.lastClickedAt,
        prospect: link.prospect,
        health,
      };
    })
  );

  return NextResponse.json({
    hotLeads: clickedLinks,
    demoHealth,
    goingCold,
  });
}
