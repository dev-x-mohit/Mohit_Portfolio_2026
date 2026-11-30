import { NextResponse } from 'next/server';
import { getAdminSession, revokeAdminSession } from '@/lib/auth/session';
import { verifySameOrigin } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }

  const session = await getAdminSession();
  if (session) {
    await recordAdminAuditLog({
      adminUserId: session.id,
      action: 'admin_logout',
      targetType: 'AdminSession',
      targetId: session.sessionId,
      summary: 'Administrator signed out',
    });
  }

  await revokeAdminSession(session?.sessionId);
  return NextResponse.json({ ok: true });
}
