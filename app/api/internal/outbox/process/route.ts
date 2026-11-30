import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/session';
import { processOutboxTasks } from '@/lib/automation/engine';

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() || '';

  let authorized = false;
  if (cronSecret && authHeader) {
    const a = Buffer.from(cronSecret);
    const b = Buffer.from(authHeader);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      authorized = true;
    }
  }

  if (!authorized) {
    const admin = await getAdminSession();
    if (admin) authorized = true;
  }

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await processOutboxTasks(20);
  return NextResponse.json({ ok: true, ...result });
}
