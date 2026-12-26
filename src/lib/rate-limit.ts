/**
 * Lightweight in-memory sliding-window rate limiter for Next.js API routes.
 * Note: In multi-instance serverless deployments (e.g. Cloud Run / App Hosting),
 * each instance maintains its own window. Pair with CDN/WAF or Redis for global limits.
 */
interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();
let lastPruneAt = Date.now();
const PRUNE_INTERVAL_MS = 5 * 60 * 1000;

function pruneExpired(now: number, maxWindowMs: number) {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS) return;
  lastPruneAt = now;
  for (const [key, bucket] of store.entries()) {
    const active = bucket.timestamps.filter((t) => now - t < maxWindowMs);
    if (active.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now, Math.max(windowMs, 10 * 60 * 1000));

  const bucket = store.get(key) ?? { timestamps: [] };
  const active = bucket.timestamps.filter((t) => now - t < windowMs);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    bucket.timestamps = active;
    store.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  active.push(now);
  bucket.timestamps = active;
  store.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, limit - active.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Extracts a client IP address from proxy headers.
 * Prefers the rightmost proxy-appended entry in X-Forwarded-For to reduce spoofing risk
 * behind single/managed load balancers (Cloud Run / App Hosting).
 */
export function getClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}
