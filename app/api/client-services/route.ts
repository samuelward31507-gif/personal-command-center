import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { ADDON_APPROVED } from "@/lib/addon-agreement";
import { hashToken, newSigningToken } from "@/lib/esign";
import { publicOrigin } from "@/lib/kickoff-link";
import { isOffer } from "@/lib/sell-next";
import { stopAddon, stripeReady, toCents } from "@/lib/stripe-pay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const r = await getAllowedSession(); return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; }
type Sql = NeonQueryFunction<false, false>;
const list = (sql: Sql, o: string, lead: string) => sql`SELECT id, name, offer, monthly::float AS monthly, status, opened_at, approved_at, approved_by, started_at, ended_at, created_at FROM public.client_services WHERE owner_id = ${o} AND lead_id = ${lead}::uuid AND status <> 'void' ORDER BY created_at LIMIT 50`;

/** GET ?lead=: the add-ons this client has, had, or has been offered. */
export async function GET(request: Request) {
  const o = await owner(), lead = new URL(request.url).searchParams.get("lead"); if (!o) return json({ error: "Unauthorized." }, 401); if (!isUuid(lead)) return json({ error: "Which client?" }, 400);
  try { return json({ services: await list(neon(process.env.DATABASE_URL!), o, lead as string) }); } catch (e) { console.error("Services failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this." }, 500); }
}
/** POST {lead, action}: offer (makes a link, sends nothing), cancel (turns an unanswered link off), end (stops billing for one add-on). */
export async function POST(request: Request) {
  const o = await owner(); if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as Record<string, unknown> | null; if (!isUuid(b?.lead)) return json({ error: "Which client?" }, 400);
  const sql = neon(process.env.DATABASE_URL!), lead = b!.lead as string;
  try {
    if (b!.action === "offer") {
      if (!ADDON_APPROVED) return json({ error: "Read the add-on terms and tell Claude they're good first." }, 400);
      const name = typeof b!.name === "string" ? b!.name.replace(/\s+/g, " ").trim().slice(0, 80) : "", cents = toCents(b!.monthly), offer = isOffer(b!.offer) && b!.offer !== "plan" ? b!.offer : "";
      const includes = (Array.isArray(b!.includes) ? b!.includes : []).map(x => String(x).trim().slice(0, 120)).filter(Boolean).slice(0, 8);
      if (name.length < 2) return json({ error: "Say what you're adding." }, 400); if (!cents) return json({ error: "Type the monthly price." }, 400);
      const [l] = await sql`SELECT stage FROM public.website_leads WHERE id = ${lead}::uuid AND owner_id = ${o}` as { stage: string }[];
      if (l?.stage !== "live") return json({ error: "Add-ons start once their site is live." }, 400);
      if ((await sql`SELECT 1 FROM public.client_services WHERE owner_id = ${o} AND lead_id = ${lead}::uuid AND status IN ('active', 'approving') AND lower(name) = lower(${name}) LIMIT 1` as unknown[]).length) return json({ error: `They already have ${name}.` }, 409);
      const token = newSigningToken();
      // A new link for the same thing turns the old one off, so an old price can't be approved.
      await sql`UPDATE public.client_services SET status = 'void', updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid AND status = 'offered' AND lower(name) = lower(${name})`;
      await sql`INSERT INTO public.client_services (owner_id, lead_id, name, monthly, includes, offer, token_hash) VALUES (${o}, ${lead}::uuid, ${name}, ${cents / 100}, ${JSON.stringify(includes)}::jsonb, ${offer}, ${hashToken(token)})`;
      return json({ url: `${publicOrigin(request.url)}/add/${token}`, services: await list(sql, o, lead) });
    }
    if (b!.action === "cancel" && isUuid(b!.id)) await sql`UPDATE public.client_services SET status = 'void', updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid AND id = ${b!.id as string}::uuid AND status = 'offered'`;
    else if (b!.action === "end" && isUuid(b!.id)) {
      const [s] = await sql`SELECT stripe_item, stripe_subscription FROM public.client_services WHERE owner_id = ${o} AND lead_id = ${lead}::uuid AND id = ${b!.id as string}::uuid AND status = 'active'` as { stripe_item: string; stripe_subscription: string }[];
      if (!s) return json({ error: "That one isn't running." }, 409);
      if (!stripeReady()) return json({ error: "Stripe isn't connected, so billing couldn't be stopped. Nothing changed." }, 503);
      // Billing stops first. If Stripe says no, it still shows as running, because they're still paying for it.
      try { await stopAddon({ item: s.stripe_item, subscription: s.stripe_subscription }); } catch (e) { return json({ error: `${e instanceof Error ? e.message : "Stripe didn't stop it."} Nothing changed.` }, 502); }
      await sql`UPDATE public.client_services SET status = 'ended', ended_at = now(), updated_at = now() WHERE owner_id = ${o} AND id = ${b!.id as string}::uuid`;
    } else return json({ error: "Nothing to do." }, 400);
    return json({ services: await list(sql, o, lead) });
  } catch (e) { console.error("Service save failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't save that. Try again." }, 500); }
}
