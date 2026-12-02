const buckets = new Map<string, { count: number; reset: number }>();

/** Per server instance only. A Worker isolate restart clears it. Cloudflare rate limiting is a later step. */
export function rateLimited(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  if (buckets.size > 5000) buckets.clear();
  const row = buckets.get(key);
  if (!row || now > row.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  row.count += 1;
  return row.count > limit;
}
