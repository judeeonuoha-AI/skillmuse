/**
 * Best-effort in-memory rate limiter for auth Server Actions (signup/login/forgot-password).
 *
 * This is intentionally simple and dependency-free to stay on the free tier: it lives in
 * the memory of whichever serverless instance handles the request, so it does not
 * coordinate across instances/regions. That's an acceptable tradeoff for a small
 * marketplace slowing down brute-force/spam attempts; Supabase Auth also enforces its
 * own server-side rate limits independently as the real backstop. If this app outgrows
 * a single-instance limiter, swap this for a shared store (e.g. Upstash Redis).
 */

const attempts = new Map<string, { count: number; resetAt: number }>();

// Periodically forget old entries so the Map doesn't grow unbounded.
const MAX_ENTRIES = 5000;

export function checkRateLimit(
  key: string,
  { maxAttempts, windowMs }: { maxAttempts: number; windowMs: number },
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    if (attempts.size > MAX_ENTRIES) attempts.clear();
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxAttempts) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
