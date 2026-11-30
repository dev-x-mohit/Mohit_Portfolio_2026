import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { validateWebhookUrl } from '@/lib/security/crypto';

const updateWorkflowSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(400).nullable().optional(),
  enabled: z.boolean().optional(),
  maxRetries: z.number().int().min(1).max(5).optional(),
  conditions: z.array(z.any()).max(10).optional(),
  actions: z.array(z.any()).min(1).max(10).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.automationWorkflow.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = updateWorkflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid workflow update' }, { status: 400 });
  }

  if (parsed.data.actions) {
    for (const action of parsed.data.actions) {
      if (action?.type === 'send_webhook') {
        const check = validateWebhookUrl(String(action.webhookUrl || ''));
        if (!check.valid) {
          return NextResponse.json({ error: check.reason || 'Invalid webhook URL' }, { status: 400 });
        }
      }
    }
  }

  const updated = await prisma.automationWorkflow.update({
    where: { id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
      ...(parsed.data.enabled !== undefined ? { enabled: parsed.data.enabled } : {}),
      ...(parsed.data.maxRetries !== undefined ? { maxRetries: parsed.data.maxRetries } : {}),
      ...(parsed.data.conditions !== undefined
        ? { conditionsJson: JSON.stringify(parsed.data.conditions) }
        : {}),
      ...(parsed.data.actions !== undefined
        ? { actionsJson: JSON.stringify(parsed.data.actions) }
        : {}),
    },
  });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'workflow_updated',
    targetType: 'AutomationWorkflow',
    targetId: id,
    summary: `Updated workflow "${updated.name}" (enabled=${updated.enabled})`,
  });

  return NextResponse.json({ workflow: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.automationWorkflow.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
  }
  if (existing.isSystemDefault) {
    return NextResponse.json(
      { error: 'System default workflow cannot be deleted; disable it instead.' },
      { status: 400 }
    );
  }

  await prisma.automationWorkflow.delete({ where: { id } });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'workflow_deleted',
    targetType: 'AutomationWorkflow',
    targetId: id,
    summary: `Deleted workflow "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
