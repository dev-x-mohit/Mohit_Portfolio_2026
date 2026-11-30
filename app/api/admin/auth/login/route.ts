import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { verifyPassword } from '@/lib/security/crypto';
import { checkRateLimit, getRateLimitClientKey } from '@/lib/security/rate-limit';
import { createAdminSession } from '@/lib/auth/session';
import { verifySameOrigin } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';

const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }

  const rateKey = getRateLimitClientKey(request, 'admin-login');
  const limit = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please try again later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email or password format' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.adminUser.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    await recordAdminAuditLog({
      adminUserId: user.id,
      action: 'admin_login_failed',
      targetType: 'AdminUser',
      targetId: user.id,
      summary: 'Failed login attempt',
    });
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const session = await createAdminSession(
    { id: user.id, email: user.email, role: user.role },
    request.headers.get('user-agent')
  );

  await recordAdminAuditLog({
    adminUserId: user.id,
    action: 'admin_login',
    targetType: 'AdminSession',
    targetId: session.sessionId,
    summary: 'Administrator signed in',
  });

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}
