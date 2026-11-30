import { NextResponse } from 'next/server';
import { contactSubmissionSchema } from '@/lib/leads/schema';
import { createLeadFromSubmission } from '@/lib/leads/service';
import { checkRateLimit, getRateLimitClientKey } from '@/lib/security/rate-limit';

async function verifyTurnstileIfConfigured(token?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true;
  if (!token) return false;

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const rateKey = getRateLimitClientKey(request, 'contact-submit');
  const limit = checkRateLimit(rateKey, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many submissions. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || 'Please check the highlighted fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Honeypot check: silently accept to avoid tipping off bots, without saving
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      submissionReference: 'INQ-ACCEPTED',
    });
  }

  const captchaValid = await verifyTurnstileIfConfigured(parsed.data.turnstileToken);
  if (!captchaValid) {
    return NextResponse.json(
      { error: 'Security verification failed. Please retry.' },
      { status: 400 }
    );
  }

  try {
    const result = await createLeadFromSubmission(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        submissionReference: result.lead.submissionReference,
        deduplicated: result.deduplicated,
      },
      { status: result.deduplicated ? 200 : 201 }
    );
  } catch (err) {
    console.error('Contact submission failed:', err);
    return NextResponse.json(
      { error: 'Unable to save your inquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
