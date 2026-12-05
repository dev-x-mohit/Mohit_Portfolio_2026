import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { ingestAnalyticsBatch } from '@/lib/analytics/ingest';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  let targetPath = '/';
  let channel = 'outreach';

  if (cleanSlug) {
    try {
      const link = await prisma.prospectLink.findUnique({
        where: { slug: cleanSlug },
        select: {
          id: true,
          prospectId: true,
          targetPath: true,
          channel: true,
          clickCount: true,
          firstClickedAt: true,
        },
      });

      if (link) {
        const isExternal =
          link.targetPath.startsWith('https://') || link.targetPath.startsWith('http://');
        targetPath = isExternal
          ? link.targetPath
          : link.targetPath.startsWith('/')
            ? link.targetPath
            : '/';
        channel = link.channel || 'outreach';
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
            type: 'link_clicked',
            channel: 'link',
            summary: `Clicked tracked link /go/${cleanSlug} (→ ${targetPath})`,
          },
        });

        const admin = await getAdminSession();
        const uid = crypto.randomUUID().slice(0, 12);
        await ingestAnalyticsBatch(
          {
            sessionId: `go_${cleanSlug}_${uid}`,
            visitorToken: `prospect_${link.prospectId}`,
            isReturning: link.clickCount > 0,
            landingPage: targetPath,
            utmSource: 'outreach',
            utmMedium: channel,
            utmCampaign: 'client_acquisition',
            utmContent: cleanSlug,
            dntEnabled: false,
            consentGranted: true,
            events: [
              {
                eventId: `go_start_${uid}`,
                name: 'session_start',
                path: targetPath,
                ctaId: `outreach_${cleanSlug}`,
                metadata: {
                  slug: cleanSlug,
                  prospectId: link.prospectId,
                },
              },
              {
                eventId: `go_view_${uid}`,
                name: 'page_view',
                path: targetPath,
                ctaId: `outreach_${cleanSlug}`,
              },
            ],
          },
          {
            userAgent: request.headers.get('user-agent') || '',
            siteHost: request.headers.get('host') || undefined,
            isAdminSession: Boolean(admin),
          }
        );
      }
    } catch {
      // Never block redirect on tracking error
    }
  }

  const dest =
    targetPath.startsWith('https://') || targetPath.startsWith('http://')
      ? new URL(targetPath)
      : new URL(targetPath, request.url);
  if (cleanSlug) {
    dest.searchParams.set('utm_source', 'outreach');
    dest.searchParams.set('utm_medium', channel);
    dest.searchParams.set('utm_campaign', 'client_acquisition');
    dest.searchParams.set('utm_content', cleanSlug);
  }
  return NextResponse.redirect(dest, 307);
}
