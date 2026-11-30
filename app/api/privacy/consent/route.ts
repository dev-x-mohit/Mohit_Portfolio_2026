import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/db';

const CONSENT_COOKIE = 'pi_consent';

const consentSchema = z.object({
  visitorToken: z.string().trim().min(8).max(128),
  analyticsAllowed: z.boolean(),
  functionalAllowed: z.boolean().optional().default(true),
  policyVersion: z.string().trim().max(32).optional().default('2026-01'),
});

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CONSENT_COOKIE)?.value;
  if (!raw) {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
    return NextResponse.json({
      recorded: false,
      consentMode: settings?.consentMode ?? 'implied',
      respectDnt: settings?.respectDnt ?? true,
      analyticsAllowed: (settings?.consentMode ?? 'implied') === 'implied',
    });
  }

  try {
    const parsed = JSON.parse(raw);
    return NextResponse.json({
      recorded: true,
      analyticsAllowed: Boolean(parsed.analyticsAllowed),
      functionalAllowed: Boolean(parsed.functionalAllowed ?? true),
      policyVersion: String(parsed.policyVersion || '2026-01'),
    });
  } catch {
    return NextResponse.json({ recorded: false, analyticsAllowed: false });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid consent payload' }, { status: 400 });
  }

  const record = await prisma.privacyConsent.upsert({
    where: { visitorToken: parsed.data.visitorToken },
    update: {
      analyticsAllowed: parsed.data.analyticsAllowed,
      functionalAllowed: parsed.data.functionalAllowed,
      policyVersion: parsed.data.policyVersion,
    },
    create: {
      visitorToken: parsed.data.visitorToken,
      analyticsAllowed: parsed.data.analyticsAllowed,
      functionalAllowed: parsed.data.functionalAllowed,
      policyVersion: parsed.data.policyVersion,
    },
  });

  const response = NextResponse.json({
    ok: true,
    analyticsAllowed: record.analyticsAllowed,
    functionalAllowed: record.functionalAllowed,
    policyVersion: record.policyVersion,
  });

  response.cookies.set(
    CONSENT_COOKIE,
    JSON.stringify({
      analyticsAllowed: record.analyticsAllowed,
      functionalAllowed: record.functionalAllowed,
      policyVersion: record.policyVersion,
    }),
    {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 180,
    }
  );

  return response;
}
