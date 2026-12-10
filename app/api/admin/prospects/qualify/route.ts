import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { checkPublicWebsite, qualifyLead } from '@/lib/acquisition/qualify';
import { scoreQualifiedLead } from '@/lib/acquisition/score';
import { generatePersonalizedOutreach } from '@/lib/acquisition/outreach';
import { suggestNextAction } from '@/lib/acquisition/nextAction';

const qualifyRequestSchema = z.object({
  prospectId: z.string().min(1),
  runLiveWebsiteCheck: z.boolean().optional().default(false),
  regenerateDrafts: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = qualifyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }

  const prospect = await prisma.prospect.findUnique({
    where: { id: parsed.data.prospectId },
    include: { links: true },
  });

  if (!prospect) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  const shouldCheckSite =
    parsed.data.runLiveWebsiteCheck &&
    prospect.officialWebsite &&
    !prospect.officialWebsite.includes('wa.me/');

  const websiteObs = shouldCheckSite ? await checkPublicWebsite(prospect.officialWebsite) : undefined;

  const qualification = qualifyLead({
    businessName: prospect.businessName,
    categoryRaw: prospect.niche,
    city: prospect.location,
    websiteUrl: prospect.officialWebsite,
    phoneRaw: prospect.publicContactRoute,
    email: prospect.recipientEmail,
    contactSource: prospect.leadSource,
    decisionMaker: prospect.decisionMaker,
    verifiedOpportunity: prospect.verifiedProblem || undefined,
    websiteObservation: websiteObs,
  });

  const score = scoreQualifiedLead(qualification);
  const slug = prospect.links[0]?.slug;
  const previewUrl = slug ? `https://mohitlakhara.vercel.app/preview/${slug}` : null;

  const drafts = parsed.data.regenerateDrafts
    ? generatePersonalizedOutreach({
        businessName: prospect.businessName,
        niche: prospect.niche,
        city: prospect.location,
        websiteCategory: qualification.websiteCategory,
        verifiedOpportunity: qualification.verifiedOpportunity,
        websiteVerified: qualification.researchStatus === 'verified',
        previewUrl,
        communicationPermission: prospect.communicationPermission,
        stage: prospect.status,
        estimatedBudget: prospect.estimatedBudget,
      })
    : null;

  const nextAction = suggestNextAction({
    stage: prospect.status,
    communicationPermission: prospect.communicationPermission,
    researchStatus: qualification.researchStatus,
    verifiedProblem: qualification.verifiedOpportunity,
    hasPreviewLink: Boolean(slug),
    draftReviewStatus: drafts?.draftReviewStatus ?? prospect.draftReviewStatus,
    hasDrafts: Boolean(drafts?.primaryMessage || prospect.outreachDmDraft),
    lastReplyIsHuman: prospect.lastReplyIsHuman,
    lastResponse: prospect.lastResponse,
    nextFollowUpAt: prospect.nextFollowUpAt,
    proposalStatus: prospect.proposalStatus,
    deliveryError: prospect.lastDeliveryError,
  });

  const updated = await prisma.prospect.update({
    where: { id: prospect.id },
    data: {
      websiteCategory: qualification.websiteCategory,
      researchStatus: qualification.researchStatus,
      verifiedProblem: qualification.verifiedOpportunity || prospect.verifiedProblem,
      evidenceDate: qualification.evidenceDate ?? prospect.evidenceDate,
      sourceUrl: qualification.evidenceUrl ?? prospect.sourceUrl,
      leadScore: score.commercialScore,
      confidenceScore: score.confidenceScore,
      confidence: qualification.confidence,
      scoreBreakdownJson: JSON.stringify({
        commercialScore: score.commercialScore,
        confidenceScore: score.confidenceScore,
        overallPriority: score.overallPriority,
        factors: score.factors,
        confidenceFactors: score.confidenceFactors,
      }),
      nextAction: nextAction.label,
      ...(drafts && !drafts.blocked
        ? {
            outreachDmDraft: drafts.primaryMessage,
            outreachShortDraft: drafts.shortAlternative,
            outreachEmailDraft: drafts.emailDraft,
            outreachObjectionReplyDraft: drafts.objectionReply,
            draftReviewStatus: 'pending_review',
          }
        : {}),
      activities: {
        create: {
          type: 'qualification_run',
          channel: 'internal',
          summary: `Qualified as ${qualification.websiteCategory} | Commercial ${score.commercialScore}/100, Confidence ${score.confidenceScore}/100`,
        },
      },
    },
  });

  return NextResponse.json({
    prospect: updated,
    qualification,
    score,
    drafts,
    nextAction,
  });
}
