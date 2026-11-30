import { NextResponse } from 'next/server';
import { getAdminSession, type AuthenticatedAdmin } from './session';

/**
 * Validate same-origin for state-changing admin requests (CSRF defense-in-depth alongside SameSite=Lax).
 */
export function verifySameOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin) {
    // Allow non-browser API clients only when no Origin header is sent and Referer matches or is absent
    const referer = request.headers.get('referer');
    if (!referer || !host) return true;
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  try {
    const originHost = new URL(origin).host;
    return Boolean(host && originHost === host);
  } catch {
    return false;
  }
}

export async function requireAdminApi(
  request: Request
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  if (!verifySameOrigin(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Cross-origin request rejected' },
        { status: 403 }
      ),
    };
  }

  const admin = await getAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      ),
    };
  }

  return { ok: true, admin };
}
