import { neon } from "@neondatabase/serverless";
import { isUuid } from "@/lib/agent-api";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { ensureSite, filesOf, iso, rows } from "@/lib/client-site-db";
import { siteOrigin } from "@/lib/newsletter-db";
import { sendOnboard } from "@/lib/paid";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function at(lead: unknown) { const u = await getAllowedSession(), owner = u?.data?.session && u?.data?.user?.id ? String(u.data.user.id) : ""; return owner && isUuid(lead) && process.env.DATABASE_URL ? { sql: neon(process.env.DATABASE_URL) as unknown as Sql, owner, lead: lead as string } : null; }
async function view(x: NonNullable<Awaited<ReturnType<typeof at>>>) {
  if (!await ensureSite(x.sql, x.owner, x.lead)) return null; const [k] = rows(await x.sql`SELECT id, token, onboard, onboard_done_at, onboard_sent_at, onboard_24_at, onboard_72_at, onboard_note FROM public.client_sites WHERE lead_id = ${x.lead}::uuid AND owner_id = ${x.owner}`);
  return { url: `${siteOrigin()}/onboard/${k.token}`, answers: k.onboard, doneAt: iso(k.onboard_done_at), sentAt: iso(k.onboard_sent_at), reminded: [k.onboard_24_at, k.onboard_72_at].filter(Boolean).length, note: String(k.onboard_note ?? ""), photos: (await filesOf(x.sql, String(k.id))).filter(f => f.kind === "photo") };
}
/** GET ?lead=: the link and what they've answered. POST { lead } sends it, once, from cinderrevenue.com. */
export async function GET(request: Request) { const x = await at(new URL(request.url).searchParams.get("lead")); if (!x) return reply({ error: "Unauthorized" }, 401); try { const v = await view(x); return v ? reply(v) : reply({ error: "They haven't paid yet." }, 409); } catch (e) { console.error("Onboarding view failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "Couldn't load that." }, 500); } }
export async function POST(request: Request) { const b = await request.json().catch(() => null), x = await at(b?.lead); if (!x) return reply({ error: "Unauthorized" }, 401); try { const had = await view(x); if (!had) return reply({ error: "They haven't paid yet." }, 409); const r = await sendOnboard(x.sql, x.owner, x.lead, "first"); return reply({ ...await view(x), did: r }); } catch (e) { console.error("Onboarding send failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "That didn't send. Copy the link instead." }, 500); } }
