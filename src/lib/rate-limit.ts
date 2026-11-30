type Bucket = number[];

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 1000;

function pruneExpired(now: number, windowMs: number): void {
  if (buckets.size <= MAX_BUCKETS) return;
  const cutoff = now - windowMs;
  for (const [key, timestamps] of buckets) {
    const active = timestamps.filter((t) => t > cutoff);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      buckets.set(key, active);
    }
  }
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((t) => t > cutoff);

  if (recent.length === 0) {
    buckets.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  buckets.set(key, recent);
  if (recent.length >= maxAttempts) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordRateLimitFailure(key: string, windowMs: number): void {
  const now = Date.now();
  pruneExpired(now, windowMs);
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((t) => t > cutoff);
  recent.push(now);
  buckets.set(key, recent);
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}
