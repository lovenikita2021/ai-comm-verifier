import { clientIp, rateLimit } from "../../../lib/rateLimit";

export const runtime = "nodejs";

const PLANS = ["starter", "team"];

const reply = (status: number, code: string) =>
  Response.json({ code }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const clean = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "");
  const reservation = {
    plan: clean(body?.plan),
    name: clean(body?.name),
    email: clean(body?.email),
    business: clean(body?.business),
  };
  if (!PLANS.includes(reservation.plan) || !reservation.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reservation.email)) {
    return reply(400, "bad_request");
  }

  // Never report success unless the request was actually delivered somewhere.
  const url = process.env.RESERVATION_WEBHOOK_URL;
  if (!url) return reply(503, "not_configured");

  if (!rateLimit(`reserve:${clientIp(request.headers)}`, 5).allowed) return reply(429, "rate_limited");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...reservation, createdAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? reply(200, "ok") : reply(502, "upstream");
  } catch {
    return reply(502, "upstream");
  }
}
