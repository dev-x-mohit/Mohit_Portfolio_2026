import { z } from 'zod';

export const ANALYTICS_EVENT_NAMES = [
  'page_view',
  'session_start',
  'section_view',
  'project_view',
  'project_link_click',
  'contact_cta_click',
  'social_link_click',
  'resume_download',
  'contact_form_start',
  'contact_form_submit',
  'contact_form_success',
  'contact_form_error',
  'navigation_click',
  'outbound_link_click',
  'engagement_ping',
  'web_vital',
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];

export const analyticsEventInputSchema = z.object({
  eventId: z.string().trim().min(6).max(100),
  name: z.enum(ANALYTICS_EVENT_NAMES),
  path: z.string().trim().min(1).max(300),
  sectionId: z.string().trim().max(100).optional(),
  projectSlug: z.string().trim().max(120).optional(),
  ctaId: z.string().trim().max(120).optional(),
  destinationCategory: z.string().trim().max(80).optional(),
  formId: z.string().trim().max(80).optional(),
  outcome: z.string().trim().max(60).optional(),
  durationMs: z.number().int().min(0).max(86_400_000).optional(),
  metadata: z
    .record(z.string().max(50), z.union([z.string().max(200), z.number(), z.boolean()]))
    .optional(),
  timestamp: z.number().int().optional(),
});

export const analyticsBatchSchema = z.object({
  sessionId: z.string().trim().min(8).max(120),
  visitorToken: z.string().trim().min(8).max(120),
  isReturning: z.boolean().optional().default(false),
  landingPage: z.string().trim().min(1).max(300),
  referrer: z.string().trim().max(500).optional(),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  utmTerm: z.string().trim().max(100).optional(),
  utmContent: z.string().trim().max(100).optional(),
  dntEnabled: z.boolean().optional().default(false),
  consentGranted: z.boolean().optional().default(true),
  events: z.array(analyticsEventInputSchema).min(1).max(30),
});

export type AnalyticsBatchInput = z.infer<typeof analyticsBatchSchema>;

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|linkedinbot|whatsapp|headless|puppeteer|playwright|lighthouse|curl|wget|python-requests/i;

export function detectBot(userAgent: string): boolean {
  if (!userAgent) return false;
  return BOT_PATTERN.test(userAgent);
}

export function detectDeviceCategory(userAgent: string): 'desktop' | 'mobile' | 'tablet' | 'bot' {
  if (detectBot(userAgent)) return 'bot';
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

export function detectBrowserFamily(userAgent: string): string {
  if (!userAgent) return 'Unknown';
  if (/edg\//i.test(userAgent)) return 'Edge';
  if (/opr\/|opera/i.test(userAgent)) return 'Opera';
  if (/chrome|crios/i.test(userAgent)) return 'Chrome';
  if (/firefox|fxios/i.test(userAgent)) return 'Firefox';
  if (/safari/i.test(userAgent)) return 'Safari';
  return 'Other';
}

export function classifyReferrer(
  referrer?: string,
  siteHost?: string
): 'direct' | 'search' | 'social' | 'referral' | 'internal' {
  if (!referrer || referrer.trim() === '') return 'direct';
  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return 'direct';
  }

  if (siteHost && host === siteHost.toLowerCase().split(':')[0]) {
    return 'internal';
  }

  if (
    /google\.|bing\.|duckduckgo\.|yahoo\.|baidu\.|yandex\.|ecosia\./i.test(host)
  ) {
    return 'search';
  }

  if (
    /linkedin\.|twitter\.|x\.com|t\.co|github\.|instagram\.|facebook\.|reddit\.|youtube\.|news\.ycombinator/i.test(
      host
    )
  ) {
    return 'social';
  }

  return 'referral';
}

const SENSITIVE_META_KEYS = /email|phone|password|token|secret|message|body|address|ip/i;

export function sanitizeMetadata(
  metadata?: Record<string, string | number | boolean>
): string | null {
  if (!metadata) return null;
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(metadata)) {
    if (SENSITIVE_META_KEYS.test(key)) continue;
    clean[key] = typeof val === 'string' ? val.slice(0, 200) : val;
  }
  return Object.keys(clean).length > 0 ? JSON.stringify(clean) : null;
}
