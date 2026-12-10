export interface PhoneValidationResult {
  valid: boolean;
  normalizedE164Digits: string | null;
  display: string | null;
  isMobile: boolean;
  country: 'IN' | 'INTL' | 'UNKNOWN';
  reason: string;
  candidates: string[];
}

/**
 * Extracts valid Indian 10-digit mobile numbers (starting with 6-9) from a noisy string,
 * including concatenated numbers like "+918368276099919310561300".
 */
function extractIndianMobileCandidates(digits: string): string[] {
  const found = new Set<string>();
  // Match 91 followed by 10 digits starting 6-9, or standalone 10 digits starting 6-9
  const chunks = digits.match(/(?:91)?([6-9]\d{9})/g) || [];
  for (const chunk of chunks) {
    const ten = chunk.length === 12 && chunk.startsWith('91') ? chunk.slice(2) : chunk;
    if (/^[6-9]\d{9}$/.test(ten)) {
      found.add(`91${ten}`);
    }
  }
  return Array.from(found);
}

/**
 * Validates and normalizes phone numbers for WhatsApp outreach.
 * Rejects landlines (e.g. 011..., 0141..., 9111..., 91011...) and flags concatenated strings.
 */
export function validateAndNormalizePhone(raw?: string | null, defaultCountryCode = '91'): PhoneValidationResult {
  const input = String(raw || '').trim();
  if (!input || /^unknown$/i.test(input)) {
    return {
      valid: false,
      normalizedE164Digits: null,
      display: null,
      isMobile: false,
      country: 'UNKNOWN',
      reason: 'empty_phone',
      candidates: [],
    };
  }

  const digits = input.replace(/[^\d]/g, '');
  if (digits.length < 8) {
    return {
      valid: false,
      normalizedE164Digits: null,
      display: null,
      isMobile: false,
      country: 'UNKNOWN',
      reason: 'too_short',
      candidates: [],
    };
  }

  // Detect obvious Indian landlines before anything else:
  // e.g. 011266653171, 9101141077593, 911129913539, 01412345678, 911412345678
  const isIndianLandline =
    /^0[1-5]\d{7,10}$/.test(digits) ||
    /^910[1-5]\d{7,10}$/.test(digits) ||
    /^91(11|22|33|44|79|80|141|120|124)\d{6,8}$/.test(digits);

  if (isIndianLandline) {
    return {
      valid: false,
      normalizedE164Digits: null,
      display: null,
      isMobile: false,
      country: 'IN',
      reason: 'landline_not_whatsapp',
      candidates: [],
    };
  }

  // Handle concatenated numbers (> 15 digits, e.g. +918368276099919310561300)
  if (digits.length > 15) {
    const candidates = extractIndianMobileCandidates(digits);
    if (candidates.length === 1) {
      return {
        valid: true,
        normalizedE164Digits: candidates[0],
        display: `+${candidates[0]}`,
        isMobile: true,
        country: 'IN',
        reason: 'extracted_single_mobile_from_concatenated',
        candidates,
      };
    }
    return {
      valid: false,
      normalizedE164Digits: null,
      display: null,
      isMobile: false,
      country: 'UNKNOWN',
      reason: candidates.length > 1 ? 'multiple_concatenated_numbers' : 'concatenated_or_too_long',
      candidates,
    };
  }

  // Standard 10-digit Indian mobile number
  if (defaultCountryCode === '91' && /^[6-9]\d{9}$/.test(digits)) {
    const e164 = `91${digits}`;
    return {
      valid: true,
      normalizedE164Digits: e164,
      display: `+${e164}`,
      isMobile: true,
      country: 'IN',
      reason: 'valid_in_mobile',
      candidates: [e164],
    };
  }

  // 11-digit with leading 0 (09829011642)
  if (defaultCountryCode === '91' && /^0[6-9]\d{9}$/.test(digits)) {
    const e164 = `91${digits.slice(1)}`;
    return {
      valid: true,
      normalizedE164Digits: e164,
      display: `+${e164}`,
      isMobile: true,
      country: 'IN',
      reason: 'valid_in_mobile_stripped_zero',
      candidates: [e164],
    };
  }

  // 12-digit Indian mobile with 91 prefix
  if (/^91[6-9]\d{9}$/.test(digits)) {
    return {
      valid: true,
      normalizedE164Digits: digits,
      display: `+${digits}`,
      isMobile: true,
      country: 'IN',
      reason: 'valid_in_mobile_e164',
      candidates: [digits],
    };
  }

  // 13-digit Indian mobile with 910 prefix (mistyped +91098...)
  if (/^910[6-9]\d{9}$/.test(digits)) {
    const e164 = `91${digits.slice(3)}`;
    return {
      valid: true,
      normalizedE164Digits: e164,
      display: `+${e164}`,
      isMobile: true,
      country: 'IN',
      reason: 'valid_in_mobile_fixed_910',
      candidates: [e164],
    };
  }

  // International E.164 (10 to 15 digits, not starting with 0)
  if (/^[1-9]\d{9,14}$/.test(digits)) {
    // Reject if it starts with 91 but not 91[6-9] (already checked landlines above, catch remaining invalid IN)
    if (digits.startsWith('91') && digits.length === 12 && !/^91[6-9]/.test(digits)) {
      return {
        valid: false,
        normalizedE164Digits: null,
        display: null,
        isMobile: false,
        country: 'IN',
        reason: 'invalid_in_non_mobile_prefix',
        candidates: [],
      };
    }
    return {
      valid: true,
      normalizedE164Digits: digits,
      display: `+${digits}`,
      isMobile: true,
      country: 'INTL',
      reason: 'valid_intl_e164',
      candidates: [digits],
    };
  }

  return {
    valid: false,
    normalizedE164Digits: null,
    display: null,
    isMobile: false,
    country: 'UNKNOWN',
    reason: 'unrecognized_format',
    candidates: [],
  };
}
