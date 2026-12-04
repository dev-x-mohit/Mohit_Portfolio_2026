import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { prisma } from '@/lib/db';
import { getEmailProviderStatus, sendEmail } from '@/lib/email/provider';

const sendColdEmailSchema = z.object({
  to: z.string().trim().email(),
  subject: z.string().trim().min(2).max(250),
  body: z.string().trim().min(10).max(6000),
  scheduleFollowUpDays: z.number().int().min(0).max(30).optional().default(0),
  followUpSubject: z.string().trim().max(250).optional(),
  followUpBody: z.string().trim().max(6000).optional(),
});

function toHtml(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');
  return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.6; color: #1e293b;">${escaped}</div>`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const prospect = await prisma.prospect.findUnique({ where: { id } });
  if (!prospect) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  if (prospect.status === 'Do Not Contact') {
    return NextResponse.json(
      { error: 'Prospect is marked Do Not Contact. Cannot send outreach.' },
      { status: 400 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = sendColdEmailSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid email payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const providerStatus = getEmailProviderStatus();
  if (!providerStatus.configured) {
    return NextResponse.json(
      {
        error:
          'Email provider is not configured. Set RESEND_API_KEY + EMAIL_FROM (or SMTP_HOST, SMTP_USER, SMTP_PASS) in your environment variables.',
      },
      { status: 400 }
    );
  }

  const { to, subject, body, scheduleFollowUpDays, followUpSubject, followUpBody } = parsed.data;
  const result = await sendEmail({
    to,
    subject,
    text: body,
    html: toHtml(body),
    replyTo: providerStatus.adminNotificationEmail || undefined,
  });

  const now = new Date();
  const emailRecord = await prisma.prospectEmail.create({
    data: {
      prospectId: id,
      type: 'initial',
      toEmail: to,
      subject,
      bodyText: body,
      status: result.ok ? 'sent' : 'failed',
      provider: result.provider,
      messageId: result.messageId ?? null,
      errorMessage: result.error ?? null,
      sentAt: result.ok ? now : null,
    },
  });

  if (!result.ok) {
    await prisma.prospectActivity.create({
      data: {
        prospectId: id,
        type: 'email_failed',
        channel: 'email',
        summary: `Failed to send cold email to ${to}: ${result.error || 'Unknown error'}`,
      },
    });
    return NextResponse.json(
      { error: result.error || 'Failed to send email', email: emailRecord },
      { status: 502 }
    );
  }

  let scheduledFollowUp = null;
  const followUpDate =
    scheduleFollowUpDays > 0
      ? new Date(now.getTime() + scheduleFollowUpDays * 24 * 60 * 60 * 1000)
      : null;

  if (followUpDate && followUpBody?.trim()) {
    scheduledFollowUp = await prisma.prospectEmail.create({
      data: {
        prospectId: id,
        type: 'followup',
        toEmail: to,
        subject: followUpSubject?.trim() || `Re: ${subject}`,
        bodyText: followUpBody.trim(),
        status: 'scheduled',
        scheduledFor: followUpDate,
      },
    });
  }

  const updatedProspect = await prisma.prospect.update({
    where: { id },
    data: {
      recipientEmail: to,
      status: ['Discovered', 'Researching', 'Qualified', 'Ready for Approval'].includes(prospect.status)
        ? 'Contacted'
        : prospect.status,
      lastContactedAt: now,
      nextFollowUpAt: followUpDate ?? prospect.nextFollowUpAt,
      activities: {
        create: [
          {
            type: 'email_sent',
            channel: 'email',
            summary: `Sent cold email to ${to} (${result.provider})`,
          },
          ...(scheduledFollowUp
            ? [
                {
                  type: 'followup_scheduled',
                  channel: 'email',
                  summary: `Scheduled Day-${scheduleFollowUpDays} follow-up for ${followUpDate!.toISOString().slice(0, 10)}`,
                },
              ]
            : []),
        ],
      },
    },
  });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'prospect_cold_email_sent',
    targetType: 'Prospect',
    targetId: id,
    summary: `Sent cold email to ${prospect.businessName} (${to})`,
  });

  return NextResponse.json({
    ok: true,
    email: emailRecord,
    scheduledFollowUp,
    prospect: updatedProspect,
  });
}
