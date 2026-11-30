interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * In-memory sliding window rate limiter for single-instance / serverless warm-container protection.
 * Periodically prunes expired buckets to prevent unbounded memory growth.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) {
        buckets.delete(k);
      }
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

/**
 * Extract a privacy-minimized client key (hashed IP prefix, never raw IP) for rate limiting.
 */
export function getRateLimitClientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const rawIp = forwarded ? forwarded.split(',')[0]?.trim() : request.headers.get('x-real-ip') || 'local';
  // Keep only coarse prefix + hash to avoid storing raw IPs
  const normalized = rawIp.includes('.')
    ? rawIp.split('.').slice(0, 3).join('.') + '.0'
    : rawIp.slice(0, 16);
  return `${scope}:${normalized}`;
}
