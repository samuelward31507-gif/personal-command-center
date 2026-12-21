import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { newSigningToken, hashToken } from "@/lib/esign";
import { publicOrigin } from "@/lib/kickoff-link";
import { cleanOptions, httpsUrl } from "@/lib/client-links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const s = await getAllowedSession(); return s?.data?.user?.id ? String(s.data.user.id) : ""; }

/** GET: the latest review and close link for a deal, with what the client did. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!uuid.test(id)) return fail("Invalid deal.", 400);
  if (!process.env.DATABASE_URL) return fail("Not configured.", 503);
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT DISTINCT ON (kind) kind, status, payload, responses, viewed_at, responded_at, created_at
    FROM public.deal_client_links WHERE owner_id = ${me} AND deal_id = ${id}::uuid AND status <> 'void' ORDER BY kind, created_at DESC`;
  return Response.json({ links: rows.map(r => ({ kind: r.kind, status: r.status, payload: r.payload, responses: r.responses, viewedAt: r.viewed_at, respondedAt: r.responded_at, createdAt: r.created_at })) }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * POST { kind: "review" } → a new mockup review link (needs the deal's mockup link).
 * POST { kind: "close", options: [...], agreementUrl } → a new close link with Sam's own options and agreement.
 * A new link replaces the open one of the same kind. The full link is returned once; only its hash is stored.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!uuid.test(id)) return fail("Invalid deal.", 400);
  if (!process.env.DATABASE_URL) return fail("Not configured.", 503);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const kind = body?.kind === "close" ? "close" : body?.kind === "review" ? "review" : null;
  if (!kind) return fail("Choose a review link or a close link.", 400);
  const sql = neon(process.env.DATABASE_URL);
  const [d] = await sql`SELECT d.id, d.track, d.website, d.title, c.company FROM public.deals d
    LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id WHERE d.id = ${id}::uuid AND d.owner_id = ${me} LIMIT 1`;
  if (!d) return fail("Deal not found.", 404);
  if (d.track !== "website") return fail("Client links are for website deals.", 400);
  const web = (d.website && typeof d.website === "object" ? d.website : {}) as Record<string, unknown>;
  const business = String(d.company || String(d.title).split(/,| — /)[0] || "").slice(0, 120);
  let payload: Record<string, unknown>;
  if (kind === "review") {
    const mockupUrl = httpsUrl(web.mockupUrl);
    if (!mockupUrl) return fail("Add the mockup link (https) to the deal first.", 400);
    payload = { business, mockupUrl };
  } else {
    const opts = cleanOptions(body?.options);
    if ("error" in opts) return fail(opts.error, 400);
    const agreementUrl = httpsUrl(body?.agreementUrl);
    if (!agreementUrl) return fail("Add the link to your website agreement (https) so the client can read it before they accept.", 400);
    payload = { business, options: opts.ok, agreementUrl, mockupUrl: httpsUrl(web.mockupUrl) };
  }
  const token = newSigningToken();
  await sql`UPDATE public.deal_client_links SET status = 'void', updated_at = now() WHERE owner_id = ${me} AND deal_id = ${id}::uuid AND kind = ${kind} AND status = 'open'`;
  await sql`INSERT INTO public.deal_client_links (owner_id, deal_id, kind, token_hash, payload) VALUES (${me}, ${id}::uuid, ${kind}, ${hashToken(token)}, ${JSON.stringify(payload)}::jsonb)`;
  return Response.json({ url: `${publicOrigin(request.url)}/${kind === "review" ? "review" : "choose"}/${token}` }, { headers: { "Cache-Control": "no-store" } });
}
