import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { ingestAnalyticsBatch } from '@/lib/analytics/ingest';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  if (!cleanSlug) {
    return NextResponse.redirect(new URL('/', request.url), 307);
  }

  let externalUrl: string | null = null;
  let internalDemoPath: string | null = null;
  let found = false;

  try {
    const link = await prisma.prospectLink.findUnique({
      where: { slug: cleanSlug },
      select: {
        id: true,
        prospectId: true,
        targetPath: true,
        clickCount: true,
        firstClickedAt: true,
      },
    });

    if (link) {
      found = true;
      if (link.targetPath.startsWith('https://') || link.targetPath.startsWith('http://')) {
        externalUrl = link.targetPath;
      } else if (link.targetPath.startsWith('/demos/')) {
        internalDemoPath = link.targetPath;
      }

      const admin = await getAdminSession();
      if (!admin) {
        const now = new Date();
        await prisma.prospectLink.update({
          where: { id: link.id },
          data: {
            clickCount: { increment: 1 },
            firstClickedAt: link.firstClickedAt ?? now,
            lastClickedAt: now,
          },
        });

        await prisma.prospectActivity.create({
          data: {
            prospectId: link.prospectId,
            type: 'preview_viewed',
            channel: 'preview',
            summary: `Viewed sample preview /preview/${cleanSlug}`,
          },
        });

        const uid = crypto.randomUUID().slice(0, 12);
        await ingestAnalyticsBatch(
          {
            sessionId: `prev_${cleanSlug}_${uid}`,
            visitorToken: `prospect_${link.prospectId}`,
            isReturning: link.clickCount > 0,
            landingPage: `/preview/${cleanSlug}`,
            utmSource: 'outreach',
            utmMedium: 'sample_preview',
            utmCampaign: 'client_acquisition',
            utmContent: cleanSlug,
            dntEnabled: false,
            consentGranted: true,
            events: [
              {
                eventId: `prev_start_${uid}`,
                name: 'session_start',
                path: `/preview/${cleanSlug}`,
                ctaId: `preview_${cleanSlug}`,
              },
              {
                eventId: `prev_view_${uid}`,
                name: 'page_view',
                path: `/preview/${cleanSlug}`,
                ctaId: `preview_${cleanSlug}`,
              },
            ],
          },
          {
            userAgent: request.headers.get('user-agent') || '',
            siteHost: request.headers.get('host') || undefined,
            isAdminSession: false,
          }
        );
      }
    }
  } catch {
    // Never block redirect on tracking error
  }

  if (!found) {
    return NextResponse.redirect(new URL('/', request.url), 307);
  }

  if (externalUrl) {
    return NextResponse.redirect(new URL(externalUrl), 307);
  }

  if (internalDemoPath) {
    return NextResponse.redirect(new URL(internalDemoPath, request.url), 307);
  }

  return NextResponse.redirect(new URL('/services', request.url), 307);
}
