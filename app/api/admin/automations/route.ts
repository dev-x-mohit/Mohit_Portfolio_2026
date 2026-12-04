import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { getEmailProviderStatus } from '@/lib/email/provider';
import { validateWebhookUrl } from '@/lib/security/crypto';

const workflowSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional(),
  triggerEvent: z.enum(['contact_submitted', 'lead_status_changed', 'followup_due']),
  conditions: z
    .array(
      z.object({
        field: z.enum(['projectType', 'budgetRange', 'campaignSource', 'leadStatus']),
        operator: z.enum(['equals', 'contains', 'not_equals']),
        value: z.string().trim().min(1).max(120),
      })
    )
    .max(10)
    .default([]),
  actions: z
    .array(
      z.object({
        type: z.enum([
          'send_acknowledgment_email',
          'notify_owner',
          'change_lead_status',
          'assign_priority',
          'add_tag',
          'send_webhook',
          'schedule_followup',
          'flag_manual_review',
        ]),
        status: z.string().max(40).optional(),
        priority: z.string().max(40).optional(),
        tag: z.string().max(40).optional(),
        webhookUrl: z.string().max(500).optional(),
        hoursFromNow: z.number().int().min(1).max(720).optional(),
      })
    )
    .min(1)
    .max(10),
  enabled: z.boolean().default(true),
  maxRetries: z.number().int().min(1).max(5).default(3),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const [workflows, executions, deliveries, prospectEmails, dueFollowUpsCount] = await Promise.all([
    prisma.automationWorkflow.findMany({ orderBy: { createdAt: 'asc' } }),
    prisma.automationExecution.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        workflow: { select: { name: true } },
        lead: { select: { name: true, submissionReference: true } },
      },
    }),
    prisma.emailDelivery.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      select: {
        id: true,
        templateKey: true,
        recipientEmail: true,
        subject: true,
        provider: true,
        status: true,
        attempts: true,
        errorMessage: true,
        sentAt: true,
        createdAt: true,
      },
    }),
    prisma.prospectEmail.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        prospect: { select: { id: true, businessName: true, status: true } },
      },
    }),
    prisma.prospect.count({
      where: {
        nextFollowUpAt: { lte: new Date() },
        status: { notIn: ['Replied', 'Meeting', 'Proposal', 'Won', 'Lost', 'Rejected', 'Do Not Contact'] },
      },
    }),
  ]);

  return NextResponse.json({
    workflows,
    executions,
    deliveries,
    prospectEmails,
    dueFollowUpsCount,
    emailStatus: getEmailProviderStatus(),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = workflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid workflow configuration' },
      { status: 400 }
    );
  }

  for (const action of parsed.data.actions) {
    if (action.type === 'send_webhook') {
      const check = validateWebhookUrl(action.webhookUrl || '');
      if (!check.valid) {
        return NextResponse.json({ error: check.reason || 'Invalid webhook URL' }, { status: 400 });
      }
    }
  }

  const created = await prisma.automationWorkflow.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      triggerEvent: parsed.data.triggerEvent,
      conditionsJson: JSON.stringify(parsed.data.conditions),
      actionsJson: JSON.stringify(parsed.data.actions),
      enabled: parsed.data.enabled,
      maxRetries: parsed.data.maxRetries,
    },
  });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'workflow_created',
    targetType: 'AutomationWorkflow',
    targetId: created.id,
    summary: `Created workflow "${created.name}"`,
  });

  return NextResponse.json({ workflow: created }, { status: 201 });
}
