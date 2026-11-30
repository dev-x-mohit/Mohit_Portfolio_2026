import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { LEAD_PRIORITIES, LEAD_STATUSES } from '@/lib/leads/schema';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { triggerAutomationsForLead } from '@/lib/automation/engine';

const updateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  followUpAt: z.string().nullable().optional(),
  needsManualReview: z.boolean().optional(),
  archive: z.boolean().optional(),
  note: z.string().trim().min(1).max(3000).optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      notes: {
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { name: true, email: true } } },
      },
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 40,
      },
      emailDeliveries: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      executions: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { workflow: { select: { name: true } } },
      },
    },
  });

  if (!lead) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  return NextResponse.json({ lead });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
  }

  const data = parsed.data;
  const activities: { type: string; summary: string }[] = [];

  if (data.status && data.status !== existing.status) {
    activities.push({
      type: 'status_changed',
      summary: `Status updated from ${existing.status} to ${data.status}`,
    });
  }
  if (data.priority && data.priority !== existing.priority) {
    activities.push({
      type: 'priority_changed',
      summary: `Priority updated from ${existing.priority} to ${data.priority}`,
    });
  }
  if (data.archive === true && !existing.archivedAt) {
    activities.push({ type: 'archived', summary: 'Lead archived' });
  } else if (data.archive === false && existing.archivedAt) {
    activities.push({ type: 'restored', summary: 'Lead restored from archive' });
  }

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(data.status ? { status: data.status } : {}),
      ...(data.priority ? { priority: data.priority } : {}),
      ...(data.tags ? { tagsJson: JSON.stringify(data.tags) } : {}),
      ...(data.followUpAt !== undefined
        ? { followUpAt: data.followUpAt ? new Date(data.followUpAt) : null }
        : {}),
      ...(data.needsManualReview !== undefined
        ? { needsManualReview: data.needsManualReview }
        : {}),
      ...(data.archive === true ? { archivedAt: new Date(), status: 'Archived' } : {}),
      ...(data.archive === false
        ? { archivedAt: null, status: existing.status === 'Archived' ? 'New' : existing.status }
        : {}),
    },
  });

  if (data.note) {
    await prisma.leadNote.create({
      data: {
        leadId: id,
        authorId: auth.admin.id,
        content: data.note,
      },
    });
    activities.push({ type: 'note_added', summary: 'Internal note added' });
  }

  for (const act of activities) {
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        type: act.type,
        summary: act.summary,
        actorType: 'admin',
        actorId: auth.admin.id,
      },
    });
  }

  if (data.status && data.status !== existing.status) {
    await triggerAutomationsForLead(
      'lead_status_changed',
      updated,
      `${updated.status}:${Date.now()}`
    );
  }

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'lead_updated',
    targetType: 'Lead',
    targetId: id,
    summary: `Updated lead ${existing.submissionReference}`,
  });

  return NextResponse.json({ lead: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  await prisma.lead.delete({ where: { id } });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'lead_deleted',
    targetType: 'Lead',
    targetId: id,
    summary: `Permanently deleted lead ${existing.submissionReference}`,
  });

  return NextResponse.json({ ok: true });
}
