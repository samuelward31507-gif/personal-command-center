import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { isOffer } from "@/lib/sell-next";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const r = await getAllowedSession(); return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; }

/** GET ?lead=: what this client has bought or passed on. */
export async function GET(request: Request) {
  const o = await owner(), lead = new URL(request.url).searchParams.get("lead");
  if (!o) return json({ error: "Unauthorized." }, 401);
  if (!isUuid(lead)) return json({ error: "Which client?" }, 400);
  try { return json({ offers: await neon(process.env.DATABASE_URL!)`SELECT offer, status, monthly::float AS monthly, decided_at FROM public.client_offers WHERE owner_id = ${o} AND lead_id = ${lead}::uuid` }); }
  catch (e) { console.error("Offers failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this." }, 500); }
}
/** POST {lead, offer, status, monthly?}: Sam sold it, they passed, or it ended. The amount is what he typed; nothing is assumed. */
export async function POST(request: Request) {
  const o = await owner(); if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as { lead?: string; offer?: string; status?: string; monthly?: unknown } | null, monthly = Number(b?.monthly ?? 0);
  if (!isUuid(b?.lead) || !isOffer(b?.offer) || !["sold", "passed", "ended"].includes(String(b?.status))) return json({ error: "Pick a client and what they bought." }, 400);
  if (!Number.isFinite(monthly) || monthly < 0 || monthly > 100_000) return json({ error: "Type the monthly amount as a number." }, 400);
  try {
    const r = await neon(process.env.DATABASE_URL!)`INSERT INTO public.client_offers (owner_id, lead_id, offer, status, monthly) SELECT ${o}, l.id, ${b!.offer}, ${b!.status}, ${b!.status === "sold" ? monthly : 0} FROM public.website_leads l WHERE l.id = ${b!.lead}::uuid AND l.owner_id = ${o}
      ON CONFLICT (lead_id, offer) DO UPDATE SET status = excluded.status, monthly = excluded.monthly, decided_at = now(), updated_at = now() RETURNING id`;
    return r.length ? json({ ok: true }) : json({ error: "That client wasn't found." }, 404);
  } catch (e) { console.error("Offer save failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't save that." }, 500); }
}
