import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { prisma } from '@/lib/db';
import { updateProspectSchema } from '@/lib/prospects/schema';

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
    (data.logContact?.markContacted && ['Discovered', 'Researching', 'Qualified', 'Ready for Approval'].includes(existing.status)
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
      ...(data.decisionMaker !== undefined ? { decisionMaker: data.decisionMaker } : {}),
      ...(data.publicContactRoute !== undefined ? { publicContactRoute: data.publicContactRoute } : {}),
      ...(data.contactVerificationStatus !== undefined
        ? { contactVerificationStatus: data.contactVerificationStatus }
        : {}),
      ...(data.serviceOffer !== undefined ? { serviceOffer: data.serviceOffer } : {}),
      ...(data.estimatedBudget !== undefined ? { estimatedBudget: data.estimatedBudget } : {}),
      ...(data.confidence !== undefined ? { confidence: data.confidence } : {}),
      ...(data.estimatedHours !== undefined ? { estimatedHours: data.estimatedHours } : {}),
      ...(data.outreachEmailDraft !== undefined ? { outreachEmailDraft: data.outreachEmailDraft } : {}),
      ...(data.outreachDmDraft !== undefined ? { outreachDmDraft: data.outreachDmDraft } : {}),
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
    ['Replied', 'Meeting', 'Proposal', 'Won', 'Lost', 'Rejected', 'Do Not Contact'].includes(nextStatus)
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
