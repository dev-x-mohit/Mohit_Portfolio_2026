import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/session';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { prisma } from '@/lib/db';
import { getEmailProviderStatus, sendEmail } from '@/lib/email/provider';
import { renderColdOutreachHtml } from '@/lib/email/coldTemplate';

const TERMINAL_OR_REPLIED = new Set([
  'Replied',
  'Meeting',
  'Proposal',
  'Won',
  'Lost',
  'Rejected',
  'Do Not Contact',
]);

async function authorize(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() || '';
  if (cronSecret && authHeader) {
    const a = Buffer.from(cronSecret);
    const b = Buffer.from(authHeader);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { ok: true as const, adminId: null };
    }
  }
  const admin = await getAdminSession();
  if (admin) {
    return { ok: true as const, adminId: admin.id };
  }
  return { ok: false as const, adminId: null };
}

export async function GET(request: Request) {
  const auth = await authorize(request);
  if (!auth.ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const [dueFollowUps, scheduledEmails, readyForApproval] = await Promise.all([
    prisma.prospect.findMany({
      where: {
        nextFollowUpAt: { lte: now },
        status: { notIn: Array.from(TERMINAL_OR_REPLIED) },
      },
      orderBy: [{ nextFollowUpAt: 'asc' }, { leadScore: 'desc' }],
      select: {
        id: true,
        businessName: true,
        status: true,
        leadScore: true,
        nextFollowUpAt: true,
        nextAction: true,
      },
    }),
    prisma.prospectEmail.findMany({
      where: { status: 'scheduled' },
      orderBy: { scheduledFor: 'asc' },
      include: {
        prospect: { select: { id: true, businessName: true, status: true } },
      },
    }),
    prisma.prospect.findMany({
      where: { status: 'Ready for Approval' },
      orderBy: { leadScore: 'desc' },
      select: {
        id: true,
        businessName: true,
        leadScore: true,
        publicContactRoute: true,
      },
    }),
  ]);

  return NextResponse.json({
    dueFollowUps,
    scheduledEmails,
    readyForApproval,
    emailProviderStatus: getEmailProviderStatus(),
  });
}

export async function POST(request: Request) {
  const auth = await authorize(request);
  if (!auth.ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { action?: 'process_followups' | 'send_digest' | 'all' } = {};
  try {
    body = await request.json();
  } catch {
    body = { action: 'all' };
  }
  const action = body.action || 'all';
  const now = new Date();
  const providerStatus = getEmailProviderStatus();

  let sentFollowUps = 0;
  let cancelledFollowUps = 0;
  let failedFollowUps = 0;

  if (action === 'process_followups' || action === 'all') {
    const dueEmails = await prisma.prospectEmail.findMany({
      where: {
        status: 'scheduled',
        scheduledFor: { lte: now },
      },
      include: { prospect: true },
      take: 25,
    });

    for (const item of dueEmails) {
      if (TERMINAL_OR_REPLIED.has(item.prospect.status)) {
        await prisma.prospectEmail.update({
          where: { id: item.id },
          data: { status: 'cancelled', errorMessage: `Skipped: status is ${item.prospect.status}` },
        });
        cancelledFollowUps++;
        continue;
      }

      if (!providerStatus.configured) {
        failedFollowUps++;
        continue;
      }

      const baseUrl =
        process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/\/$/, '')}`
          : new URL(request.url).origin);
      const pixelUrl = item.trackingToken
        ? `${baseUrl}/api/track/open/${item.trackingToken}`
        : undefined;
      const html = renderColdOutreachHtml({
        bodyText: item.bodyText,
        trackingPixelUrl: pixelUrl,
      });
      const fromDomain = providerStatus.fromAddress?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
      const replyDomain = providerStatus.adminNotificationEmail?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
      const safeReplyTo =
        providerStatus.adminNotificationEmail && fromDomain && replyDomain === fromDomain
          ? providerStatus.adminNotificationEmail
          : undefined;

      const res = await sendEmail({
        to: item.toEmail,
        subject: item.subject,
        text: item.bodyText,
        html,
        replyTo: safeReplyTo,
      });

      if (res.ok) {
        await prisma.prospectEmail.update({
          where: { id: item.id },
          data: {
            status: 'sent',
            provider: res.provider,
            messageId: res.messageId ?? null,
            sentAt: now,
          },
        });
        await prisma.prospect.update({
          where: { id: item.prospectId },
          data: {
            lastContactedAt: now,
            nextFollowUpAt: null,
            activities: {
              create: {
                type: 'followup_sent',
                channel: 'email',
                summary: `Auto-sent scheduled follow-up email to ${item.toEmail}`,
              },
            },
          },
        });
        sentFollowUps++;
      } else {
        await prisma.prospectEmail.update({
          where: { id: item.id },
          data: { status: 'failed', errorMessage: res.error ?? 'Send failed' },
        });
        failedFollowUps++;
      }
    }
  }

  let digestSent = false;
  let digestError: string | null = null;

  if (action === 'send_digest' || action === 'all') {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
    const recipient =
      settings?.adminNotificationEmail?.trim() || providerStatus.adminNotificationEmail;

    if (!recipient) {
      digestError = 'No adminNotificationEmail configured in Settings or env.';
    } else if (!providerStatus.configured) {
      digestError = 'Email provider not configured.';
    } else {
      const [dueFollowUps, readyLeads] = await Promise.all([
        prisma.prospect.findMany({
          where: {
            nextFollowUpAt: { lte: now },
            status: { notIn: Array.from(TERMINAL_OR_REPLIED) },
          },
          orderBy: { leadScore: 'desc' },
        }),
        prisma.prospect.findMany({
          where: { status: 'Ready for Approval' },
          orderBy: { leadScore: 'desc' },
          take: 10,
        }),
      ]);

      const lines = [
        `Client Acquisition Daily Reminder (${now.toISOString().slice(0, 10)})`,
        '',
        `Follow-Ups Due Today: ${dueFollowUps.length}`,
        ...dueFollowUps.map(
          (p) => `- [${p.leadScore}/100] ${p.businessName} (${p.status}) -> ${p.nextAction}`
        ),
        '',
        `Ready for Approval: ${readyLeads.length}`,
        ...readyLeads.map(
          (p) => `- [${p.leadScore}/100] ${p.businessName} (${p.publicContactRoute})`
        ),
      ];
      const text = lines.join('\n');
      const res = await sendEmail({
        to: recipient,
        subject: `[Pipeline Reminder] ${dueFollowUps.length} follow-ups due · ${readyLeads.length} ready for approval`,
        text,
        html: `<pre style="font-family: monospace; font-size: 13px; line-height: 1.5;">${text}</pre>`,
      });
      digestSent = res.ok;
      if (!res.ok) digestError = res.error || 'Failed to send digest';
    }
  }

  if (auth.adminId) {
    await recordAdminAuditLog({
      adminUserId: auth.adminId,
      action: 'prospect_reminders_run',
      targetType: 'Prospect',
      summary: `Follow-ups sent: ${sentFollowUps}, cancelled: ${cancelledFollowUps}, digest: ${digestSent}`,
    });
  }

  return NextResponse.json({
    ok: true,
    sentFollowUps,
    cancelledFollowUps,
    failedFollowUps,
    digestSent,
    digestError,
  });
}
