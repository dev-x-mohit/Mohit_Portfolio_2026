import { resolveMx, resolve4 } from 'dns/promises';

const PLACEHOLDER_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'doe.com',
  'test.com',
  'localhost',
  'mailinator.com',
]);

export interface EmailVerificationResult {
  validSyntax: boolean;
  hasMx: boolean;
  mxRecords: string[];
  reason?: string;
}

export async function verifyEmailDomain(email: string): Promise<EmailVerificationResult> {
  const trimmed = email.trim().toLowerCase();
  const match = trimmed.match(/^[^\s@]+@([^\s@]+\.[^\s@]+)$/);
  if (!match) {
    return { validSyntax: false, hasMx: false, mxRecords: [], reason: 'Invalid email format' };
  }

  const domain = match[1];
  if (PLACEHOLDER_DOMAINS.has(domain)) {
    return {
      validSyntax: true,
      hasMx: false,
      mxRecords: [],
      reason: `Placeholder domain "${domain}" cannot receive email`,
    };
  }

  try {
    const mx = await resolveMx(domain);
    if (mx && mx.length > 0) {
      return {
        validSyntax: true,
        hasMx: true,
        mxRecords: mx.sort((a, b) => a.priority - b.priority).map((r) => r.exchange),
      };
    }
  } catch {
    // Fall through to A-record check per RFC 5321
  }

  try {
    const a = await resolve4(domain);
    if (a && a.length > 0) {
      return {
        validSyntax: true,
        hasMx: true,
        mxRecords: a,
        reason: 'No MX record; domain has A record fallback',
      };
    }
  } catch {
    // No DNS record
  }

  return {
    validSyntax: true,
    hasMx: false,
    mxRecords: [],
    reason: `No MX mail server found for "${domain}" — this address will likely bounce`,
  };
}
