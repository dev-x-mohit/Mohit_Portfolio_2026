import { prisma } from '@/lib/db';
import {
  classifyReferrer,
  detectBot,
  detectBrowserFamily,
  detectDeviceCategory,
  sanitizeMetadata,
  type AnalyticsBatchInput,
} from './schema';

export interface IngestContext {
  userAgent: string;
  siteHost?: string;
  isAdminSession: boolean;
}

export interface IngestResult {
  accepted: number;
  deduplicated: number;
  skippedReason?: string;
}

export async function ingestAnalyticsBatch(
  batch: AnalyticsBatchInput,
  ctx: IngestContext
): Promise<IngestResult> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });

  if (settings?.respectDnt && batch.dntEnabled) {
    return { accepted: 0, deduplicated: 0, skippedReason: 'dnt_respected' };
  }

  if (!batch.consentGranted && settings?.consentMode === 'explicit') {
    return { accepted: 0, deduplicated: 0, skippedReason: 'consent_not_granted' };
  }

  const isInternal = Boolean(settings?.excludeAdminTraffic && ctx.isAdminSession);
  const isBot = detectBot(ctx.userAgent);
  const deviceCategory = detectDeviceCategory(ctx.userAgent);
  const browserFamily = detectBrowserFamily(ctx.userAgent);
  const referrerCategory = classifyReferrer(batch.referrer, ctx.siteHost);

  // Filter out excluded paths (e.g. /admin)
  let excludedPaths: string[] = ['/admin'];
  if (settings?.excludedPathsJson) {
    try {
      const parsed = JSON.parse(settings.excludedPathsJson);
      if (Array.isArray(parsed)) excludedPaths = parsed;
    } catch {
      // keep default
    }
  }

  const filteredEvents = batch.events.filter(
    (ev) => !excludedPaths.some((prefix) => ev.path.startsWith(prefix))
  );

  if (filteredEvents.length === 0) {
    return { accepted: 0, deduplicated: 0, skippedReason: 'excluded_path' };
  }

  // Ensure session exists (race-safe against concurrent batches for the same sessionId)
  let existingSession = await prisma.analyticsSession.findUnique({
    where: { id: batch.sessionId },
    select: {
      id: true,
      pageViewCount: true,
      eventCount: true,
      engagementDurationMs: true,
    },
  });

  if (!existingSession) {
    // Check if visitorToken was seen before (returning visitor)
    const priorSession = await prisma.analyticsSession.findFirst({
      where: {
        visitorToken: batch.visitorToken,
        id: { not: batch.sessionId },
      },
      select: { id: true },
    });

    try {
      existingSession = await prisma.analyticsSession.create({
        data: {
          id: batch.sessionId,
          visitorToken: batch.visitorToken,
          isReturning: batch.isReturning || Boolean(priorSession),
          landingPage: batch.landingPage.slice(0, 300),
          exitPage: filteredEvents[filteredEvents.length - 1]?.path.slice(0, 300) ?? batch.landingPage,
          referrer: batch.referrer ? batch.referrer.slice(0, 500) : null,
          referrerCategory,
          utmSource: batch.utmSource ?? null,
          utmMedium: batch.utmMedium ?? null,
          utmCampaign: batch.utmCampaign ?? null,
          utmTerm: batch.utmTerm ?? null,
          utmContent: batch.utmContent ?? null,
          deviceCategory,
          browserFamily,
          isBot,
          isInternal,
          dntEnabled: batch.dntEnabled,
          consentGranted: batch.consentGranted,
        },
        select: {
          id: true,
          pageViewCount: true,
          eventCount: true,
          engagementDurationMs: true,
        },
      });
    } catch {
      // Another concurrent request created this session first
      existingSession = await prisma.analyticsSession.findUnique({
        where: { id: batch.sessionId },
        select: {
          id: true,
          pageViewCount: true,
          eventCount: true,
          engagementDurationMs: true,
        },
      });
    }
  }

  // Deduplicate by eventId
  const incomingIds = filteredEvents.map((e) => e.eventId);
  const existingEvents = await prisma.analyticsEvent.findMany({
    where: { eventId: { in: incomingIds } },
    select: { eventId: true },
  });
  const existingSet = new Set(existingEvents.map((e) => e.eventId));

  const newEvents = filteredEvents.filter((e) => !existingSet.has(e.eventId));
  const deduplicated = filteredEvents.length - newEvents.length;

  let addedPageViews = 0;
  let addedEvents = 0;
  let addedDurationMs = 0;

  for (const ev of newEvents) {
    try {
      await prisma.analyticsEvent.create({
        data: {
          sessionId: batch.sessionId,
          eventId: ev.eventId,
          name: ev.name,
          path: ev.path,
          sectionId: ev.sectionId ?? null,
          projectSlug: ev.projectSlug ?? null,
          ctaId: ev.ctaId ?? null,
          destinationCategory: ev.destinationCategory ?? null,
          referrerCategory,
          utmSource: batch.utmSource ?? null,
          utmMedium: batch.utmMedium ?? null,
          utmCampaign: batch.utmCampaign ?? null,
          formId: ev.formId ?? null,
          outcome: ev.outcome ?? null,
          durationMs: ev.durationMs ?? null,
          metadataJson: sanitizeMetadata(ev.metadata),
          createdAt: ev.timestamp ? new Date(ev.timestamp) : new Date(),
        },
      });
      if (ev.name === 'page_view') addedPageViews += 1;
      if (ev.name !== 'engagement_ping') addedEvents += 1;
      if (ev.durationMs && ev.durationMs > 0) {
        addedDurationMs += Math.min(ev.durationMs, 300_000);
      }
    } catch {
      // Ignore rare race-condition duplicate eventId
    }
  }

  const latestPath = filteredEvents[filteredEvents.length - 1]?.path;

  const updatedSession = await prisma.analyticsSession.update({
    where: { id: batch.sessionId },
    data: {
      pageViewCount: { increment: addedPageViews },
      eventCount: { increment: addedEvents },
      engagementDurationMs: { increment: addedDurationMs },
      exitPage: latestPath ? latestPath.slice(0, 300) : undefined,
      lastActivityAt: new Date(),
    },
    select: {
      engaged: true,
      pageViewCount: true,
      eventCount: true,
      engagementDurationMs: true,
    },
  });

  if (
    !updatedSession.engaged &&
    (updatedSession.pageViewCount >= 2 ||
      updatedSession.engagementDurationMs >= 15000 ||
      updatedSession.eventCount >= 3)
  ) {
    await prisma.analyticsSession.update({
      where: { id: batch.sessionId },
      data: { engaged: true },
    });
  }

  return {
    accepted: newEvents.length,
    deduplicated,
  };
}
