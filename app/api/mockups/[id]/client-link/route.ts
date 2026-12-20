import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { newSigningToken, hashToken } from "@/lib/esign";
import { publicOrigin } from "@/lib/kickoff-link";
import { cleanOptions, httpsUrl } from "@/lib/client-links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const s = await getAllowedSession(); return s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; }

/** GET: the latest review link and close link for a mockup lead, with what the client did. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!UUID.test(id)) return fail("Which lead?", 400);
  if (!process.env.DATABASE_URL) return fail("Database not configured.", 503);
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT DISTINCT ON (kind) kind, status, payload, responses, viewed_at, responded_at, created_at
    FROM public.website_lead_links WHERE owner_id = ${me} AND lead_id = ${id}::uuid AND status <> 'void' ORDER BY kind, created_at DESC`;
  return Response.json({ links: rows.map(r => ({ kind: r.kind, status: r.status, payload: r.payload, responses: r.responses, viewedAt: r.viewed_at, respondedAt: r.responded_at, createdAt: r.created_at })) }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * POST { kind: "review" } → a new mockup review link (needs the lead's mockup link).
 * POST { kind: "close", options: [...], agreementUrl } → a new close link with Sam's own options and agreement.
 * A new link replaces the open one of the same kind. The full link is returned once; only its hash is stored.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!UUID.test(id)) return fail("Which lead?", 400);
  if (!process.env.DATABASE_URL) return fail("Database not configured.", 503);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const kind = body?.kind === "close" ? "close" : body?.kind === "review" ? "review" : null;
  if (!kind) return fail("Choose a review link or a close link.", 400);
  const sql = neon(process.env.DATABASE_URL);
  const [lead] = await sql`SELECT id, name, company, stage, mockup_link FROM public.website_leads WHERE id = ${id}::uuid AND owner_id = ${me} LIMIT 1`;
  if (!lead) return fail("Lead not found.", 404);
  if (lead.stage === "lost") return fail("This lead is marked lost. Move it back first.", 400);
  const business = String(lead.company || lead.name || "").slice(0, 120);
  const mockupUrl = httpsUrl(lead.mockup_link);
  let payload: Record<string, unknown>;
  if (kind === "review") {
    if (!mockupUrl) return fail("Save the mockup link (https) on this lead first.", 400);
    payload = { business, mockupUrl };
  } else {
    const opts = cleanOptions(body?.options);
    if ("error" in opts) return fail(opts.error, 400);
    const agreementUrl = httpsUrl(body?.agreementUrl);
    if (!agreementUrl) return fail("Add the link to your website agreement (https) so the client can read it before they accept.", 400);
    payload = { business, options: opts.ok, agreementUrl, mockupUrl };
  }
  const token = newSigningToken();
  await sql`UPDATE public.website_lead_links SET status = 'void', updated_at = now() WHERE owner_id = ${me} AND lead_id = ${id}::uuid AND kind = ${kind} AND status = 'open'`;
  await sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, payload) VALUES (${me}, ${id}::uuid, ${kind}, ${hashToken(token)}, ${JSON.stringify(payload)}::jsonb)`;
  return Response.json({ url: `${publicOrigin(request.url)}/${kind === "review" ? "review" : "choose"}/${token}` }, { headers: { "Cache-Control": "no-store" } });
}
