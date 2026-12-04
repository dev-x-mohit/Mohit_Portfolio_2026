import { describe, expect, it, afterAll, vi } from 'vitest';
import nodemailer from 'nodemailer';
import { prisma } from '@/lib/db';
import {
  hashPassword,
  verifyPassword,
  validateWebhookUrl,
  escapeHtml,
  sanitizeHeaderValue,
} from '@/lib/security/crypto';
import { renderEmailTemplate } from '@/lib/email/templates';
import { getEmailProviderStatus, sendEmail } from '@/lib/email/provider';
import { contactSubmissionSchema } from '@/lib/leads/schema';
import { ingestAnalyticsBatch } from '@/lib/analytics/ingest';
import { getConversionFunnel, getOverviewMetrics, getPerformanceMetrics, resolveDateRange } from '@/lib/analytics/aggregate';
import { createLeadFromSubmission } from '@/lib/leads/service';
import { GET as getAdminOverview } from '@/app/api/admin/overview/route';
import { GET as getAdminLeads } from '@/app/api/admin/leads/route';
import { POST as privacyDeletePost } from '@/app/api/privacy/request/route';

const TEST_PREFIX = `vitest_${Date.now()}`;

describe('Security & Crypto Utilities', () => {
  it('hashes and verifies passwords with scrypt', async () => {
    const hash = await hashPassword('SuperStrongPassphrase!2026');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('SuperStrongPassphrase!2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPassphrase', hash)).toBe(false);
  });

  it('blocks SSRF webhook targets (localhost, private IPs, HTTP)', () => {
    expect(validateWebhookUrl('http://example.com/hook').valid).toBe(false);
    expect(validateWebhookUrl('https://localhost:3000/hook').valid).toBe(false);
    expect(validateWebhookUrl('https://127.0.0.1/hook').valid).toBe(false);
    expect(validateWebhookUrl('https://169.254.169.254/latest').valid).toBe(false);
    expect(validateWebhookUrl('https://10.0.0.5/hook').valid).toBe(false);
    expect(validateWebhookUrl('https://192.168.1.10/hook').valid).toBe(false);
    expect(validateWebhookUrl('https://hooks.slack.com/services/T00/B00/XXX').valid).toBe(true);
  });

  it('escapes HTML and prevents email header injection in templates', () => {
    const rendered = renderEmailTemplate(
      {
        subject: 'Hello {{name}}\r\nBcc: attacker@evil.com',
        bodyHtml: '<p>{{name}}: {{message}}</p>',
        bodyText: '{{name}}: {{message}}',
      },
      {
        name: 'Bob\r\nCc: bad@evil.com',
        email: 'bob@example.com',
        projectType: 'SaaS / Web App',
        message: '<script>alert(1)</script>',
        submissionReference: 'INQ-2026-TEST',
      }
    );

    expect(rendered.subject).not.toContain('\r');
    expect(rendered.subject).not.toContain('\n');
    expect(rendered.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(escapeHtml('<b>hi</b>')).toBe('&lt;b&gt;hi&lt;/b&gt;');
    expect(sanitizeHeaderValue('a\r\nb')).toBe('a b');
  });
});

describe('Contact Form Validation', () => {
  it('rejects invalid payloads and missing privacy acknowledgment', () => {
    const badEmail = contactSubmissionSchema.safeParse({
      name: 'Alice',
      email: 'not-an-email',
      projectType: 'SaaS / Web App',
      message: 'This is a valid length message.',
      privacyAcknowledged: true,
    });
    expect(badEmail.success).toBe(false);

    const noPrivacy = contactSubmissionSchema.safeParse({
      name: 'Alice',
      email: 'alice@example.com',
      projectType: 'SaaS / Web App',
      message: 'This is a valid length message.',
      privacyAcknowledged: false,
    });
    expect(noPrivacy.success).toBe(false);
  });
});

describe('Analytics Ingestion, Deduplication, Funnel & Privacy Deletion', () => {
  const sessionId = `${TEST_PREFIX}_ses_1`;
  const visitorToken = `${TEST_PREFIX}_vis_1`;

  afterAll(async () => {
    await prisma.analyticsSession.deleteMany({
      where: { visitorToken: { startsWith: TEST_PREFIX } },
    });
    await prisma.privacyConsent.deleteMany({
      where: { visitorToken: { startsWith: TEST_PREFIX } },
    });
    await prisma.lead.deleteMany({
      where: { email: { startsWith: TEST_PREFIX } },
    });
  });

  it('ingests events, deduplicates identical eventIds, and respects DNT', async () => {
    const first = await ingestAnalyticsBatch(
      {
        sessionId,
        visitorToken,
        isReturning: false,
        landingPage: '/',
        referrer: 'https://google.com/search?q=mohit',
        utmSource: 'google',
        utmCampaign: 'portfolio_launch',
        dntEnabled: false,
        consentGranted: true,
        events: [
          { eventId: `${TEST_PREFIX}_e1`, name: 'session_start', path: '/' },
          { eventId: `${TEST_PREFIX}_e2`, name: 'page_view', path: '/' },
          { eventId: `${TEST_PREFIX}_e3`, name: 'section_view', path: '/', sectionId: 'about-preview' },
          { eventId: `${TEST_PREFIX}_e4`, name: 'project_view', path: '/projects/soloflow', projectSlug: 'soloflow' },
          { eventId: `${TEST_PREFIX}_e5`, name: 'contact_cta_click', path: '/', ctaId: 'hero_cta' },
        ],
      },
      {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0',
        isAdminSession: false,
      }
    );

    expect(first.accepted).toBe(5);
    expect(first.deduplicated).toBe(0);

    // Resend duplicate eventIds
    const second = await ingestAnalyticsBatch(
      {
        sessionId,
        visitorToken,
        isReturning: false,
        landingPage: '/',
        dntEnabled: false,
        consentGranted: true,
        events: [
          { eventId: `${TEST_PREFIX}_e1`, name: 'session_start', path: '/' },
          { eventId: `${TEST_PREFIX}_e2`, name: 'page_view', path: '/' },
        ],
      },
      {
        userAgent: 'Mozilla/5.0 Chrome/126.0.0.0',
        isAdminSession: false,
      }
    );
    expect(second.accepted).toBe(0);
    expect(second.deduplicated).toBe(2);

    // DNT enabled should skip ingestion when respectDnt is true
    const dntRes = await ingestAnalyticsBatch(
      {
        sessionId: `${TEST_PREFIX}_ses_dnt`,
        visitorToken: `${TEST_PREFIX}_vis_dnt`,
        isReturning: false,
        landingPage: '/',
        dntEnabled: true,
        consentGranted: true,
        events: [{ eventId: `${TEST_PREFIX}_e_dnt`, name: 'page_view', path: '/' }],
      },
      { userAgent: 'Mozilla/5.0', isAdminSession: false }
    );
    expect(dntRes.accepted).toBe(0);
    expect(dntRes.skippedReason).toBe('dnt_respected');
  }, 20000);

  it('persists lead, prevents duplicate submission, and runs automation even without Resend key', async () => {
    const email = `redwolfevil18+${Date.now()}@gmail.com`;
    const idem = `${TEST_PREFIX}_idem_1`;

    const res1 = await createLeadFromSubmission({
      name: 'Test Prospect',
      email,
      organization: 'Test Corp',
      projectType: 'SaaS / Web App',
      budgetRange: '$5k – $15k',
      timeline: '1 – 2 months',
      message: 'We need a production Next.js SaaS dashboard built.',
      preferredContactMethod: 'Email',
      privacyAcknowledged: true,
      website: '',
      idempotencyKey: idem,
      attribution: {
        sessionId,
        firstTouchSource: 'google',
        firstTouchCampaign: 'portfolio_launch',
      },
    });

    expect(res1.deduplicated).toBe(false);
    expect(res1.lead.submissionReference).toMatch(/^INQ-\d{4}-[A-F0-9]+$/);
    expect(res1.automationSummary.triggered).toBeGreaterThanOrEqual(1);

    // Duplicate idempotencyKey returns existing lead without creating a new one
    const res2 = await createLeadFromSubmission({
      name: 'Test Prospect',
      email,
      projectType: 'SaaS / Web App',
      message: 'We need a production Next.js SaaS dashboard built.',
      privacyAcknowledged: true,
      website: '',
      idempotencyKey: idem,
    });
    expect(res2.deduplicated).toBe(true);
    expect(res2.lead.id).toBe(res1.lead.id);
  }, 30000);

  it('aggregates overview metrics and conversion funnel accurately', async () => {
    const window = resolveDateRange('7d');
    const overview = await getOverviewMetrics(window);
    expect(overview.uniqueVisitors.value).toBeGreaterThanOrEqual(1);
    expect(overview.contactSubmissions.value).toBeGreaterThanOrEqual(1);

    const funnel = await getConversionFunnel(window, 'portfolio_launch');
    expect(funnel.stages[0].count).toBeGreaterThanOrEqual(1);
    expect(funnel.attributedProjects.some((p) => p.slug === 'soloflow')).toBe(true);

    // Verify web_vital ingestion and performance aggregation
    const perfIngest = await ingestAnalyticsBatch(
      {
        sessionId,
        visitorToken,
        isReturning: false,
        landingPage: '/projects',
        dntEnabled: false,
        consentGranted: true,
        events: [
          {
            eventId: `${TEST_PREFIX}_wv_lcp`,
            name: 'web_vital',
            path: '/projects',
            durationMs: 1420,
            metadata: { metric: 'LCP', value: 1420, rating: 'good', unit: 'ms' },
          },
          {
            eventId: `${TEST_PREFIX}_wv_ttfb`,
            name: 'web_vital',
            path: '/projects',
            durationMs: 210,
            metadata: { metric: 'TTFB', value: 210, rating: 'good', unit: 'ms' },
          },
        ],
      },
      { userAgent: 'Mozilla/5.0 Chrome/120.0', isAdminSession: false }
    );
    expect(perfIngest.accepted).toBe(2);

    const perf = await getPerformanceMetrics(resolveDateRange('7d'));
    expect(perf.totalSamples).toBeGreaterThanOrEqual(2);
    const lcpVital = perf.vitals.find((v) => v.metric === 'LCP');
    expect(lcpVital?.samples).toBeGreaterThanOrEqual(1);
    expect(lcpVital?.p75).not.toBeNull();
  }, 20000);

  it('deletes visitor analytics on privacy deletion request', async () => {
    const req = new Request('http://localhost/api/privacy/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorToken }),
    });
    const res = await privacyDeletePost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.deletedSessions).toBeGreaterThanOrEqual(1);
  }, 20000);
});

describe('Admin API Authorization', () => {
  it('blocks unauthenticated requests to protected admin routes with 401', async () => {
    const req1 = new Request('http://localhost/api/admin/overview');
    const res1 = await getAdminOverview(req1);
    expect(res1.status).toBe(401);

    const req2 = new Request('http://localhost/api/admin/leads');
    const res2 = await getAdminLeads(req2);
    expect(res2.status).toBe(401);
  });
});

describe('Email Provider & Nodemailer Fallback', () => {
  it('falls back to nodemailer when Resend fails and SMTP is configured', async () => {
    const prevEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      EMAIL_FROM: process.env.EMAIL_FROM,
      SMTP_HOST: process.env.SMTP_HOST,
      SMTP_PORT: process.env.SMTP_PORT,
      SMTP_USER: process.env.SMTP_USER,
      SMTP_PASS: process.env.SMTP_PASS,
      SMTP_FROM: process.env.SMTP_FROM,
    };

    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Mohit <noreply@example.com>';
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'smtp@example.com';
    process.env.SMTP_PASS = 'app-password';
    process.env.SMTP_FROM = 'Mohit <smtp@example.com>';

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('Resend outage', { status: 503 }));

    const sendMailMock = vi.fn().mockResolvedValue({ messageId: '<smtp-123@example.com>' });
    const transportSpy = vi
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail: sendMailMock } as unknown as ReturnType<typeof nodemailer.createTransport>);

    try {
      const status = getEmailProviderStatus();
      expect(status.provider).toBe('resend');
      expect(status.backupProvider).toBe('nodemailer');
      expect(status.backupConfigured).toBe(true);

      const result = await sendEmail({
        to: 'client@example.com',
        subject: 'Fallback Test',
        html: '<p>Hello</p>',
        text: 'Hello',
      });

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(transportSpy).toHaveBeenCalledTimes(1);
      expect(sendMailMock).toHaveBeenCalledTimes(1);
      expect(result.ok).toBe(true);
      expect(result.provider).toBe('nodemailer');
      expect(result.messageId).toBe('<smtp-123@example.com>');
    } finally {
      fetchSpy.mockRestore();
      transportSpy.mockRestore();
      for (const [key, val] of Object.entries(prevEnv)) {
        if (val === undefined) delete process.env[key];
        else process.env[key] = val;
      }
    }
  });
});
