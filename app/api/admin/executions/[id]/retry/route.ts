import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/csrf';
import { retryExecutionById } from '@/lib/automation/engine';
import { recordAdminAuditLog } from '@/lib/auth/audit';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const execution = await retryExecutionById(id);
    await recordAdminAuditLog({
      adminUserId: auth.admin.id,
      action: 'execution_retried',
      targetType: 'AutomationExecution',
      targetId: id,
      summary: `Manually retried execution ${id}`,
    });
    return NextResponse.json({ execution });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Retry failed' },
      { status: 400 }
    );
  }
}
