import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/security/crypto';
import { checkRateLimit, getRateLimitClientKey } from '@/lib/security/rate-limit';
import { createAdminSession } from '@/lib/auth/session';
import { verifySameOrigin } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { ensureSystemDefaults } from '@/lib/seed/defaults';

const bootstrapSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  password: z.string().min(12).max(200),
  bootstrapToken: z.string().optional(),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
  }

  const rateKey = getRateLimitClientKey(request, 'admin-bootstrap');
  const limit = checkRateLimit(rateKey, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const existingCount = await prisma.adminUser.count();
  if (existingCount > 0) {
    return NextResponse.json(
      { error: 'Initial administrator is already configured.' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = bootstrapSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input. Password must be at least 12 characters.' },
      { status: 400 }
    );
  }

  const configuredToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim();
  if (process.env.NODE_ENV === 'production') {
    if (!configuredToken || configuredToken.length < 16) {
      return NextResponse.json(
        {
          error:
            'Web bootstrap is disabled in production without ADMIN_BOOTSTRAP_TOKEN. Use `npm run db:seed` with ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD.',
        },
        { status: 403 }
      );
    }

    const submitted = parsed.data.bootstrapToken?.trim() || '';
    const expectedBuf = Buffer.from(configuredToken);
    const submittedBuf = Buffer.from(submitted);
    if (
      expectedBuf.length !== submittedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, submittedBuf)
    ) {
      return NextResponse.json({ error: 'Invalid bootstrap token' }, { status: 403 });
    }
  }

  await ensureSystemDefaults();

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.adminUser.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: 'OWNER',
    },
  });

  await createAdminSession(
    { id: user.id, email: user.email, role: user.role },
    request.headers.get('user-agent')
  );

  await recordAdminAuditLog({
    adminUserId: user.id,
    action: 'admin_bootstrap',
    targetType: 'AdminUser',
    targetId: user.id,
    summary: 'Initial administrator account created',
  });

  return NextResponse.json(
    {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    },
    { status: 201 }
  );
}
