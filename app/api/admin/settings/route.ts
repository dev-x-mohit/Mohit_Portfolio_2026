import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { getEmailProviderStatus } from '@/lib/email/provider';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { ensureSystemDefaults } from '@/lib/seed/defaults';

const settingsUpdateSchema = z.object({
  adminNotificationEmail: z.string().trim().email().or(z.literal('')).optional(),
  ownerName: z.string().trim().min(2).max(100).optional(),
  analyticsRetentionDays: z.number().int().min(7).max(730).optional(),
  consentMode: z.enum(['implied', 'explicit']).optional(),
  respectDnt: z.boolean().optional(),
  excludeAdminTraffic: z.boolean().optional(),
  automationEnabled: z.boolean().optional(),
  timezone: z.string().trim().min(2).max(60).optional(),
  template: z
    .object({
      key: z.string().trim().min(2).max(80),
      subject: z.string().trim().min(1).max(200),
      bodyHtml: z.string().min(1).max(20000),
      bodyText: z.string().min(1).max(10000),
      enabled: z.boolean(),
    })
    .optional(),
  runRetentionCleanup: z.boolean().optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  await ensureSystemDefaults();

  const [settings, templates, auditLogs, outboxCounts] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: 'default' } }),
    prisma.emailTemplate.findMany({ orderBy: { key: 'asc' } }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: { adminUser: { select: { email: true, name: true } } },
    }),
    prisma.outboxTask.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  return NextResponse.json({
    settings,
    templates,
    auditLogs,
    outboxCounts,
    emailStatus: getEmailProviderStatus(),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid settings payload' },
      { status: 400 }
    );
  }

  const d = parsed.data;

  if (d.runRetentionCleanup) {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
    const days = settings?.analyticsRetentionDays ?? 180;
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const deleted = await prisma.analyticsSession.deleteMany({
      where: { startedAt: { lt: cutoff } },
    });
    await recordAdminAuditLog({
      adminUserId: auth.admin.id,
      action: 'retention_cleanup',
      targetType: 'AnalyticsSession',
      summary: `Purged ${deleted.count} analytics sessions older than ${days} days`,
    });
    return NextResponse.json({ ok: true, purgedSessions: deleted.count });
  }

  if (d.template) {
    const updatedTpl = await prisma.emailTemplate.update({
      where: { key: d.template.key },
      data: {
        subject: d.template.subject,
        bodyHtml: d.template.bodyHtml,
        bodyText: d.template.bodyText,
        enabled: d.template.enabled,
      },
    });
    await recordAdminAuditLog({
      adminUserId: auth.admin.id,
      action: 'email_template_updated',
      targetType: 'EmailTemplate',
      targetId: updatedTpl.id,
      summary: `Updated email template "${updatedTpl.key}"`,
    });
    return NextResponse.json({ template: updatedTpl });
  }

  const updated = await prisma.siteSettings.update({
    where: { id: 'default' },
    data: {
      ...(d.adminNotificationEmail !== undefined
        ? { adminNotificationEmail: d.adminNotificationEmail }
        : {}),
      ...(d.ownerName !== undefined ? { ownerName: d.ownerName } : {}),
      ...(d.analyticsRetentionDays !== undefined
        ? { analyticsRetentionDays: d.analyticsRetentionDays }
        : {}),
      ...(d.consentMode !== undefined ? { consentMode: d.consentMode } : {}),
      ...(d.respectDnt !== undefined ? { respectDnt: d.respectDnt } : {}),
      ...(d.excludeAdminTraffic !== undefined
        ? { excludeAdminTraffic: d.excludeAdminTraffic }
        : {}),
      ...(d.automationEnabled !== undefined
        ? { automationEnabled: d.automationEnabled }
        : {}),
      ...(d.timezone !== undefined ? { timezone: d.timezone } : {}),
    },
  });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'settings_updated',
    targetType: 'SiteSettings',
    targetId: 'default',
    summary: 'Updated portfolio intelligence settings',
  });

  return NextResponse.json({ settings: updated });
}
