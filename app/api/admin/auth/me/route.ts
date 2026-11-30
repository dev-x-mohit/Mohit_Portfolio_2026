import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';

export async function GET() {
  const session = await getAdminSession();
  if (session) {
    return NextResponse.json({
      authenticated: true,
      needsBootstrap: false,
      user: {
        id: session.id,
        email: session.email,
        name: session.name,
        role: session.role,
      },
    });
  }

  const adminCount = await prisma.adminUser.count();
  return NextResponse.json({
    authenticated: false,
    needsBootstrap: adminCount === 0,
    bootstrapTokenRequired:
      process.env.NODE_ENV === 'production' &&
      Boolean(process.env.ADMIN_BOOTSTRAP_TOKEN),
  });
}
