import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { prisma } from '@/lib/db';
import { updateProspectSchema } from '@/lib/prospects/schema';
import { canContactProspect } from '@/lib/acquisition/nextAction';

const bounceSchema = z.object({
  emailId: z.string().min(1),
  reason: z.string().trim().max(300).optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const prospect = await prisma.prospect.findUnique({
    where: { id },
    include: {
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
      emails: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      links: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!prospect) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  return NextResponse.json({ prospect });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.prospect.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = updateProspectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
  }

  const data = parsed.data;

  // Enforce opt-out and channel permission before logging outbound contact
  if (data.logContact?.markContacted) {
    const permCheck = canContactProspect(
      data.communicationPermission ?? existing.communicationPermission,
      data.status ?? existing.status
    );
    if (!permCheck.allowed) {
      return NextResponse.json(
        { error: permCheck.reason || 'Outreach blocked by communication permission or Do not contact status.' },
        { status: 403 }
      );
    }
  }

  const activities: { type: string; summary: string; channel?: string }[] = [];

  if (data.status && data.status !== existing.status) {
    activities.push({
      type: 'status_changed',
      summary: `Status changed from ${existing.status} to ${data.status}`,
      channel: 'internal',
    });
  }

  if (data.logContact) {
    activities.push({
      type: 'contact_logged',
      summary: `${data.logContact.channel.toUpperCase()}: ${data.logContact.summary}`,
      channel: data.logContact.channel,
    });
  }

  if (data.notes !== undefined && data.notes !== existing.notes && !data.logContact) {
    activities.push({
      type: 'note_updated',
      summary: 'Updated prospect notes',
      channel: 'internal',
    });
  }

  const nextStatus =
    data.status ??
    (data.logContact?.markContacted &&
    ['New', 'Discovered', 'Researching', 'Qualified', 'Ready for Approval', 'Contact planned'].includes(existing.status)
      ? 'Contacted'
      : undefined);

  if (nextStatus && nextStatus !== existing.status && !data.status) {
    activities.push({
      type: 'status_changed',
      summary: `Status auto-advanced from ${existing.status} to ${nextStatus} after outreach`,
      channel: 'internal',
    });
  }

  const updated = await prisma.prospect.update({
    where: { id },
    data: {
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(data.communicationPermission !== undefined ? { communicationPermission: data.communicationPermission } : {}),
      ...(data.draftReviewStatus !== undefined ? { draftReviewStatus: data.draftReviewStatus } : {}),
      ...(data.websiteCategory !== undefined ? { websiteCategory: data.websiteCategory } : {}),
      ...(data.researchStatus !== undefined ? { researchStatus: data.researchStatus } : {}),
      ...(data.verifiedProblem !== undefined ? { verifiedProblem: data.verifiedProblem } : {}),
      ...(data.evidenceDate !== undefined ? { evidenceDate: data.evidenceDate } : {}),
      ...(data.sourceUrl !== undefined ? { sourceUrl: data.sourceUrl } : {}),
      ...(data.decisionMaker !== undefined ? { decisionMaker: data.decisionMaker } : {}),
      ...(data.publicContactRoute !== undefined ? { publicContactRoute: data.publicContactRoute } : {}),
      ...(data.contactVerificationStatus !== undefined
        ? { contactVerificationStatus: data.contactVerificationStatus }
        : {}),
      ...(data.serviceOffer !== undefined ? { serviceOffer: data.serviceOffer } : {}),
      ...(data.leadScore !== undefined ? { leadScore: data.leadScore } : {}),
      ...(data.confidenceScore !== undefined ? { confidenceScore: data.confidenceScore } : {}),
      ...(data.estimatedBudget !== undefined ? { estimatedBudget: data.estimatedBudget } : {}),
      ...(data.estimatedDealValueInr !== undefined ? { estimatedDealValueInr: data.estimatedDealValueInr } : {}),
      ...(data.confidence !== undefined ? { confidence: data.confidence } : {}),
      ...(data.estimatedHours !== undefined ? { estimatedHours: data.estimatedHours } : {}),
      ...(data.proposalStatus !== undefined ? { proposalStatus: data.proposalStatus } : {}),
      ...(data.lostReason !== undefined ? { lostReason: data.lostReason } : {}),
      ...(data.lastReplyIsHuman !== undefined ? { lastReplyIsHuman: data.lastReplyIsHuman } : {}),
      ...(data.timeSpentMinutes !== undefined ? { timeSpentMinutes: data.timeSpentMinutes } : {}),
      ...(data.outreachEmailDraft !== undefined ? { outreachEmailDraft: data.outreachEmailDraft } : {}),
      ...(data.outreachDmDraft !== undefined ? { outreachDmDraft: data.outreachDmDraft } : {}),
      ...(data.outreachShortDraft !== undefined ? { outreachShortDraft: data.outreachShortDraft } : {}),
      ...(data.outreachObjectionReplyDraft !== undefined
        ? { outreachObjectionReplyDraft: data.outreachObjectionReplyDraft }
        : {}),
      ...(data.outreachFollowUpDraft !== undefined ? { outreachFollowUpDraft: data.outreachFollowUpDraft } : {}),
      ...(data.lastContactedAt !== undefined
        ? { lastContactedAt: data.lastContactedAt ? new Date(data.lastContactedAt) : null }
        : data.logContact
          ? { lastContactedAt: new Date() }
          : {}),
      ...(data.nextFollowUpAt !== undefined
        ? { nextFollowUpAt: data.nextFollowUpAt ? new Date(data.nextFollowUpAt) : null }
        : {}),
      ...(data.lastResponse !== undefined ? { lastResponse: data.lastResponse } : {}),
      ...(data.nextAction !== undefined ? { nextAction: data.nextAction } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
      ...(activities.length > 0
        ? {
            activities: {
              create: activities,
            },
          }
        : {}),
    },
    include: {
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
      emails: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      links: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (
    nextStatus &&
    [
      'Replied',
      'Discovery conversation',
      'Proposal sent',
      'Negotiation',
      'Meeting',
      'Proposal',
      'Won',
      'Lost',
      'Rejected',
      'Do Not Contact',
      'Do not contact',
    ].includes(nextStatus)
  ) {
    await prisma.prospectEmail.updateMany({
      where: { prospectId: id, status: 'scheduled' },
      data: { status: 'cancelled', errorMessage: `Cancelled: status moved to ${nextStatus}` },
    });
  }

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'prospect_updated',
    targetType: 'Prospect',
    targetId: id,
    summary:
      activities.map((a) => a.summary).join(' | ') || `Updated prospect ${existing.businessName}`,
  });

  return NextResponse.json({ prospect: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.prospect.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  await prisma.prospect.delete({ where: { id } });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'prospect_deleted',
    targetType: 'Prospect',
    targetId: id,
    summary: `Deleted prospect ${existing.businessName} (${existing.normalizedDomain})`,
  });

  return NextResponse.json({ ok: true });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = bounceSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid bounce payload' }, { status: 400 });
  }

  const email = await prisma.prospectEmail.findFirst({
    where: { id: parsed.data.emailId, prospectId: id },
  });
  if (!email) {
    return NextResponse.json({ error: 'Email record not found' }, { status: 404 });
  }

  const reason = parsed.data.reason || 'Marked as bounced / wrong email address';
  await prisma.$transaction([
    prisma.prospectEmail.update({
      where: { id: email.id },
      data: { status: 'bounced', errorMessage: reason },
    }),
    prisma.prospectEmail.updateMany({
      where: { prospectId: id, status: 'scheduled' },
      data: { status: 'cancelled', errorMessage: 'Cancelled: initial email bounced' },
    }),
    prisma.prospect.update({
      where: { id },
      data: {
        recipientEmail: null,
        contactVerificationStatus: 'Email Bounced - Needs Re-check',
        nextFollowUpAt: null,
        nextAction: `Email ${email.toEmail} bounced/wrong — verify /contact page or use WhatsApp/Phone`,
        activities: {
          create: {
            type: 'email_bounced',
            channel: 'email',
            summary: `Marked ${email.toEmail} as bounced/wrong. Scheduled follow-ups cancelled.`,
          },
        },
      },
    }),
  ]);

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'prospect_email_bounced',
    targetType: 'Prospect',
    targetId: id,
    summary: `Marked ${email.toEmail} as bounced/wrong`,
  });

  return NextResponse.json({ ok: true });
}
