import {
  ConfidenceLevel,
  LeadCategory,
  ResearchStatus,
  SupportedNiche,
  normalizeNiche,
} from './types';
import { PhoneValidationResult, validateAndNormalizePhone } from './phone';

export interface WebsiteObservation {
  url: string | null;
  exists: boolean | null; // null = not yet verified
  accessible: boolean | null;
  httpStatus: number | null;
  hasHttps: boolean | null;
  hasViewportMeta: boolean | null;
  hasBookingOrEnquiry: boolean | null;
  hasWhatsAppLink: boolean | null;
  responseTimeMs: number | null;
  mobileNotes: string;
  observedServices: string[];
  evidenceUrl: string | null;
  evidenceDate: string | null;
  blockedOrRestricted: boolean;
}

export interface LeadQualificationInput {
  businessName: string;
  categoryRaw: string;
  city: string;
  websiteUrl?: string | null;
  phoneRaw?: string | null;
  email?: string | null;
  contactSource?: string | null;
  decisionMaker?: string | null;
  verifiedOpportunity?: string | null;
  potentialBusinessValue?: string | null;
  isDuplicate?: boolean;
  websiteObservation?: Partial<WebsiteObservation>;
}

export interface LeadQualificationResult {
  businessName: string;
  niche: SupportedNiche;
  city: string;
  publicWebsiteUrl: string | null;
  websiteCategory: LeadCategory;
  phoneValidation: PhoneValidationResult;
  isUnsuitableEntity: boolean;
  unsuitableReason: string | null;
  confidence: ConfidenceLevel;
  researchStatus: ResearchStatus;
  verifiedOpportunity: string;
  evidenceUrl: string | null;
  evidenceDate: string | null;
  potentialBusinessValue: string;
  contactSource: string;
  decisionMaker: string;
  requiresVerification: boolean;
  missingFields: string[];
}

const UNSUITABLE_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\bDGD\b/i, reason: 'Government dispensary (Delhi Govt Dispensary)' },
  { pattern: /\bSPUHC\b/i, reason: 'Public primary urban health center' },
  { pattern: /\bFree Clinic\b/i, reason: 'Free/public charity clinic' },
  { pattern: /\bGovernment\b|\bGovt\.?\b|\bMunicipal\b|\bNagar Nigam\b/i, reason: 'Government or municipal entity' },
  { pattern: /\bPublic School\b|\bKendriya Vidyalaya\b/i, reason: 'Public school institution' },
  { pattern: /\bWhatsApp Business Greeting\b|\(Inbound\)/i, reason: 'Internal or automated greeting record, not a business' },
];

const AGGREGATOR_OR_SOCIAL_HOSTS = [
  'instagram.com',
  'facebook.com',
  'fb.com',
  'swiggy.com',
  'zomato.com',
  'eazydiner.com',
  'magicpin.in',
  'justdial.com',
  'indiamart.com',
  'practo.com',
  'business.site',
  'linktr.ee',
  'wa.me',
];

export function isAggregatorOrSocialUrl(url?: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return AGGREGATOR_OR_SOCIAL_HOSTS.some((host) => lower.includes(host));
}

export function detectUnsuitableEntity(businessName: string): { unsuitable: boolean; reason: string | null } {
  for (const rule of UNSUITABLE_PATTERNS) {
    if (rule.pattern.test(businessName)) {
      return { unsuitable: true, reason: rule.reason };
    }
  }
  return { unsuitable: false, reason: null };
}

/**
 * Performs a respectful, non-bypassing public HTTP check of a website.
 * Never bypasses CAPTCHAs, Cloudflare, or 403/401 restrictions — marks blockedOrRestricted instead.
 */
export async function checkPublicWebsite(url: string, timeoutMs = 8000): Promise<WebsiteObservation> {
  const checkedAt = new Date().toISOString().slice(0, 10);
  const trimmed = url.trim();
  const fullUrl = trimmed.includes('://') ? trimmed : `https://${trimmed}`;

  const base: WebsiteObservation = {
    url: fullUrl,
    exists: null,
    accessible: null,
    httpStatus: null,
    hasHttps: fullUrl.startsWith('https://'),
    hasViewportMeta: null,
    hasBookingOrEnquiry: null,
    hasWhatsAppLink: null,
    responseTimeMs: null,
    mobileNotes: '',
    observedServices: [],
    evidenceUrl: fullUrl,
    evidenceDate: checkedAt,
    blockedOrRestricted: false,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();

  try {
    const res = await fetch(fullUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioSiteAudit/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const elapsed = Date.now() - started;
    base.httpStatus = res.status;
    base.responseTimeMs = elapsed;
    base.hasHttps = res.url.startsWith('https://');
    base.evidenceUrl = res.url;

    if (res.status === 401 || res.status === 403 || res.status === 429) {
      base.exists = true;
      base.accessible = false;
      base.blockedOrRestricted = true;
      base.mobileNotes = `Access restricted (HTTP ${res.status}); manual browser check needed.`;
      return base;
    }

    if (!res.ok) {
      base.exists = res.status < 500;
      base.accessible = false;
      base.mobileNotes = `Site returned HTTP ${res.status}.`;
      return base;
    }

    const html = (await res.text()).slice(0, 250_000);
    const lower = html.toLowerCase();

    if (/cf-turnstile|g-recaptcha|hcaptcha|verify you are human/i.test(html)) {
      base.exists = true;
      base.accessible = false;
      base.blockedOrRestricted = true;
      base.mobileNotes = 'Site gated by anti-bot check; not bypassed.';
      return base;
    }

    base.exists = true;
    base.accessible = true;
    base.hasViewportMeta = /<meta[^>]+name=["']viewport["']/i.test(html);
    base.hasWhatsAppLink = /wa\.me\/|api\.whatsapp\.com/i.test(html);
    base.hasBookingOrEnquiry =
      /<form\b/i.test(html) ||
      /\b(book|appointment|reserve|reservation|enquire|enquiry|contact us|whatsapp)\b/i.test(lower);

    const issues: string[] = [];
    if (!base.hasHttps) issues.push('Not serving over HTTPS');
    if (!base.hasViewportMeta) issues.push('Missing mobile viewport meta tag');
    if (!base.hasWhatsAppLink && !base.hasBookingOrEnquiry) {
      issues.push('No clear booking, enquiry form, or WhatsApp CTA found in initial HTML');
    }
    if (elapsed > 3000) issues.push(`Slow initial response (${elapsed}ms)`);

    base.mobileNotes = issues.length > 0 ? issues.join('; ') : 'HTTPS, viewport meta, and basic enquiry cues present.';
    return base;
  } catch (err) {
    base.exists = null;
    base.accessible = false;
    base.mobileNotes =
      err instanceof Error && err.name === 'AbortError'
        ? `Request timed out after ${timeoutMs}ms`
        : 'Could not reach host during public check';
    return base;
  } finally {
    clearTimeout(timer);
  }
}

export function qualifyLead(input: LeadQualificationInput): LeadQualificationResult {
  const niche = normalizeNiche(input.categoryRaw);
  const phoneValidation = validateAndNormalizePhone(input.phoneRaw);
  const entityCheck = detectUnsuitableEntity(input.businessName);
  const rawWebsite = input.websiteUrl?.trim() || null;
  const cleanWebsite = rawWebsite && !/^none$/i.test(rawWebsite) ? rawWebsite : null;
  const obs = input.websiteObservation;

  const missingFields: string[] = [];
  if (!phoneValidation.valid && !input.email) missingFields.push('reachable_contact');
  if (!input.decisionMaker || /^unknown$/i.test(input.decisionMaker)) missingFields.push('decision_maker');
  if (!obs?.evidenceDate) missingFields.push('website_verification_date');

  // 1. Duplicate, invalid or unsuitable
  if (input.isDuplicate || entityCheck.unsuitable || (!phoneValidation.valid && !input.email && !cleanWebsite)) {
    return {
      businessName: input.businessName.trim(),
      niche,
      city: input.city.trim() || 'Unknown',
      publicWebsiteUrl: cleanWebsite,
      websiteCategory: 'duplicate_invalid_unsuitable',
      phoneValidation,
      isUnsuitableEntity: entityCheck.unsuitable,
      unsuitableReason: entityCheck.reason || (input.isDuplicate ? 'Duplicate record' : 'No valid contact or website'),
      confidence: 'High',
      researchStatus: 'verified',
      verifiedOpportunity: '',
      evidenceUrl: obs?.evidenceUrl || cleanWebsite,
      evidenceDate: obs?.evidenceDate || null,
      potentialBusinessValue: 'None — deprioritized',
      contactSource: input.contactSource || 'Google Maps',
      decisionMaker: input.decisionMaker || 'UNKNOWN',
      requiresVerification: false,
      missingFields,
    };
  }

  // 2. Social/Aggregator-only or no website URL -> No website found (requires verification)
  if (!cleanWebsite || isAggregatorOrSocialUrl(cleanWebsite)) {
    const hasSocialEvidence = Boolean(cleanWebsite && isAggregatorOrSocialUrl(cleanWebsite));
    return {
      businessName: input.businessName.trim(),
      niche,
      city: input.city.trim() || 'Unknown',
      publicWebsiteUrl: cleanWebsite,
      websiteCategory: 'no_website_requires_verification',
      phoneValidation,
      isUnsuitableEntity: false,
      unsuitableReason: null,
      confidence: hasSocialEvidence ? 'Medium' : 'Low',
      researchStatus: hasSocialEvidence ? 'in_progress' : 'unresearched',
      verifiedOpportunity:
        input.verifiedOpportunity?.trim() ||
        (hasSocialEvidence
          ? `Listed via third-party platform (${cleanWebsite}) without an observed standalone website; verify whether a custom domain exists before outreach.`
          : 'No website URL recorded in source listing; verify on Google Search/Maps before claiming no website exists.'),
      evidenceUrl: obs?.evidenceUrl || cleanWebsite,
      evidenceDate: obs?.evidenceDate || null,
      potentialBusinessValue:
        input.potentialBusinessValue?.trim() ||
        'Direct customer discovery and enquiries without third-party listing dependency.',
      contactSource: input.contactSource || 'Google Maps',
      decisionMaker: input.decisionMaker || 'UNKNOWN',
      requiresVerification: true,
      missingFields,
    };
  }

  // 3. Existing website checked & restricted or unverified -> Insufficient evidence
  if (!obs || obs.blockedOrRestricted || obs.exists === null) {
    return {
      businessName: input.businessName.trim(),
      niche,
      city: input.city.trim() || 'Unknown',
      publicWebsiteUrl: cleanWebsite,
      websiteCategory: 'insufficient_evidence',
      phoneValidation,
      isUnsuitableEntity: false,
      unsuitableReason: null,
      confidence: 'Unverified',
      researchStatus: obs?.blockedOrRestricted ? 'inconclusive' : 'unresearched',
      verifiedOpportunity: input.verifiedOpportunity?.trim() || '',
      evidenceUrl: obs?.evidenceUrl || cleanWebsite,
      evidenceDate: obs?.evidenceDate || null,
      potentialBusinessValue: input.potentialBusinessValue?.trim() || 'Unknown until website is inspected.',
      contactSource: input.contactSource || 'Google Maps',
      decisionMaker: input.decisionMaker || 'UNKNOWN',
      requiresVerification: true,
      missingFields,
    };
  }

  // 4. Existing website accessible — check if there is a verified opportunity
  const detectedIssues: string[] = [];
  if (obs.hasHttps === false) detectedIssues.push('Site is not using HTTPS');
  if (obs.hasViewportMeta === false) detectedIssues.push('Missing mobile viewport configuration');
  if (obs.hasBookingOrEnquiry === false && obs.hasWhatsAppLink === false) {
    detectedIssues.push('No clear booking, enquiry, or WhatsApp contact CTA observed');
  }
  if (typeof obs.responseTimeMs === 'number' && obs.responseTimeMs > 3000) {
    detectedIssues.push(`Slow initial load (${obs.responseTimeMs}ms)`);
  }

  const opportunityText = input.verifiedOpportunity?.trim() || detectedIssues.join('; ');

  if (opportunityText) {
    return {
      businessName: input.businessName.trim(),
      niche,
      city: input.city.trim() || 'Unknown',
      publicWebsiteUrl: cleanWebsite,
      websiteCategory: 'existing_website_opportunity',
      phoneValidation,
      isUnsuitableEntity: false,
      unsuitableReason: null,
      confidence: obs.accessible ? 'High' : 'Medium',
      researchStatus: 'verified',
      verifiedOpportunity: opportunityText,
      evidenceUrl: obs.evidenceUrl || cleanWebsite,
      evidenceDate: obs.evidenceDate || new Date().toISOString().slice(0, 10),
      potentialBusinessValue:
        input.potentialBusinessValue?.trim() ||
        'Higher mobile enquiry conversion and faster customer access to key services.',
      contactSource: input.contactSource || 'Google Maps',
      decisionMaker: input.decisionMaker || 'UNKNOWN',
      requiresVerification: false,
      missingFields,
    };
  }

  // 5. Website appears adequate -> deprioritize
  return {
    businessName: input.businessName.trim(),
    niche,
    city: input.city.trim() || 'Unknown',
    publicWebsiteUrl: cleanWebsite,
    websiteCategory: 'website_adequate_deprioritize',
    phoneValidation,
    isUnsuitableEntity: false,
    unsuitableReason: null,
    confidence: 'High',
    researchStatus: 'verified',
    verifiedOpportunity: 'Website already has HTTPS, mobile viewport, and enquiry/booking cues.',
    evidenceUrl: obs.evidenceUrl || cleanWebsite,
    evidenceDate: obs.evidenceDate || new Date().toISOString().slice(0, 10),
    potentialBusinessValue: 'Low incremental value from a basic rebuild; deprioritize.',
    contactSource: input.contactSource || 'Google Maps',
    decisionMaker: input.decisionMaker || 'UNKNOWN',
    requiresVerification: false,
    missingFields,
  };
}
