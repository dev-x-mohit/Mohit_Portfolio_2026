import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from '@/lib/db';
import { generateRandomToken, sha256Hex } from '@/lib/security/crypto';

export const ADMIN_COOKIE_NAME = 'pi_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'ADMIN_SESSION_SECRET must be set to a strong secret (at least 16 characters) in production.'
      );
    }
    return new TextEncoder().encode('dev-only-insecure-session-secret-change-me');
  }
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  sub: string;
  sid: string;
  email: string;
  role: string;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: string;
  sessionId: string;
}

export async function createAdminSession(
  user: { id: string; email: string; role: string },
  userAgent?: string | null
): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  const rawTokenId = generateRandomToken(24);
  const tokenHash = sha256Hex(rawTokenId);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const session = await prisma.adminSession.create({
    data: {
      userId: user.id,
      tokenHash,
      userAgent: userAgent ? userAgent.slice(0, 180) : null,
      expiresAt,
    },
  });

  const jwt = await new SignJWT({
    sub: user.id,
    sid: session.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getSessionSecret());

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return { token: jwt, expiresAt, sessionId: session.id };
}

export async function verifyAdminToken(token: string): Promise<AuthenticatedAdmin | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret());
    const userId = typeof payload.sub === 'string' ? payload.sub : null;
    const sessionId = typeof payload.sid === 'string' ? payload.sid : null;
    if (!userId || !sessionId) return null;

    const session = await prisma.adminSession.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: { id: true, email: true, name: true, role: true },
        },
      },
    });

    if (!session || session.userId !== userId) return null;
    if (session.revokedAt !== null) return null;
    if (session.expiresAt.getTime() <= Date.now()) return null;

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAdminToken(token);
  } catch {
    return null;
  }
}

export async function revokeAdminSession(sessionId?: string): Promise<void> {
  if (sessionId) {
    await prisma.adminSession
      .update({
        where: { id: sessionId },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});
  }
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
