import crypto from 'crypto';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { ingestAnalyticsBatch } from '@/lib/analytics/ingest';
import { cleanBusinessNameForOutreach, extractPhoneForWhatsApp } from '@/lib/prospects/helpers';
import SamplePreviewClient from '@/components/preview/SamplePreviewClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const link = await prisma.prospectLink.findUnique({
    where: { slug: slug.toLowerCase() },
    include: { prospect: { select: { businessName: true, location: true } } },
  });
  if (!link) {
    return { title: 'Sample Preview | Mohit Lakhara' };
  }
  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  return {
    title: `${cleanName} — Sample Website Preview | Mohit Lakhara`,
    description: `Responsive mobile-first sample website concept prepared for ${cleanName} (${link.prospect.location}).`,
    robots: { index: false, follow: false },
  };
}

export default async function ProspectPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();

  const link = await prisma.prospectLink.findUnique({
    where: { slug: cleanSlug },
    include: { prospect: true },
  });

  if (!link) {
    notFound();
  }

  const admin = await getAdminSession();
  const isAdmin = Boolean(admin);

  if (!isAdmin) {
    try {
      const hdrs = await headers();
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
          userAgent: hdrs.get('user-agent') || '',
          siteHost: hdrs.get('host') || undefined,
          isAdminSession: false,
        }
      );
    } catch {
      // Never break preview rendering
    }
  }

  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  const phone = extractPhoneForWhatsApp(link.prospect.publicContactRoute);

  return (
    <SamplePreviewClient
      businessName={cleanName}
      niche={link.prospect.niche}
      location={link.prospect.location}
      phone={phone}
      slug={cleanSlug}
    />
  );
}
