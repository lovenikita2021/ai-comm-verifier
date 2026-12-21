// In-memory sliding window. Each server instance keeps its own counts and they reset
// on redeploy; use a shared store (e.g. Redis) if you need a strict global limit.
const HOUR_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export function rateLimit(key: string, max = 15, windowMs = HOUR_MS) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] > windowMs) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    return { allowed: false, retryAfter: Math.ceil((recent[0] + windowMs - now) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { allowed: true, retryAfter: 0 };
}
