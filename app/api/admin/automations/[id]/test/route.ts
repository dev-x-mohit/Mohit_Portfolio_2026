import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { evaluateConditions, runSingleWorkflow, type WorkflowCondition } from '@/lib/automation/engine';
import { recordAdminAuditLog } from '@/lib/auth/audit';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const workflow = await prisma.automationWorkflow.findUnique({ where: { id } });
  if (!workflow) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
  }

  const latestLead = await prisma.lead.findFirst({
    where: { archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  if (!latestLead) {
    return NextResponse.json(
      { error: 'Create or submit at least one lead first to run a live workflow test.' },
      { status: 400 }
    );
  }

  let conditions: WorkflowCondition[] = [];
  try {
    conditions = JSON.parse(workflow.conditionsJson);
  } catch {
    conditions = [];
  }

  const conditionsMatched = evaluateConditions(conditions, latestLead);
  const execution = await runSingleWorkflow(
    workflow.id,
    latestLead,
    workflow.triggerEvent,
    `test:${workflow.id}:${latestLead.id}:${Date.now()}`
  );

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'workflow_tested',
    targetType: 'AutomationWorkflow',
    targetId: workflow.id,
    summary: `Tested workflow "${workflow.name}" against ${latestLead.submissionReference}`,
  });

  return NextResponse.json({
    conditionsMatched,
    leadReference: latestLead.submissionReference,
    execution,
  });
}
