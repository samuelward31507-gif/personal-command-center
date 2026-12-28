import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import { isTokenShape } from "@/lib/esign";
import { assetsArrived } from "@/lib/client-care-db";
import { filesOf, rows } from "@/lib/client-site-db";
import { sendAlert } from "@/lib/notify";
import { asSetup, cleanOnboard, onboardProblem, type Onboard } from "@/lib/onboard";
import { allowEvent } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
const GONE = "This link isn't active. Text Sam and he'll send you a new one.";
async function find(token: unknown) {
  if (!isTokenShape(token) || !process.env.DATABASE_URL) return null; const sql = neon(process.env.DATABASE_URL);
  const [s] = rows(await sql`SELECT k.id, k.owner_id, k.lead_id, k.onboard, k.onboard_done_at, l.stage, l.company, l.name, l.email, l.phone, l.contact_id, l.card_on_file_at, c.phone AS cphone, c.email AS cemail, c.website FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id WHERE k.token = ${token as string} LIMIT 1`);
  return s && s.stage !== "lost" && (s.stage === "paid" || s.stage === "live" || s.card_on_file_at) ? { sql, s, id: String(s.id) } : null;
}
/** GET ?token=: what's already known, so they only fix it. */
export async function GET(request: Request) {
  try {
    const f = await find(new URL(request.url).searchParams.get("token")); if (!f) return reply({ error: GONE }, 404); const { s } = f, had = (s.onboard ?? {}) as Partial<Onboard>;
    return reply({ done: !!s.onboard_done_at, business: String(s.company || s.name || ""), form: { business: String(s.company || ""), phone: String(s.cphone || s.phone || ""), email: String(s.cemail || s.email || ""), ...had }, photos: (await filesOf(f.sql as never, f.id)).filter(x => x.kind === "photo") });
  } catch (e) { console.error("Onboarding load failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "Couldn't load this page. Try again." }, 500); }
}
/** POST { token, form }: all six at once. Saved on the client's own record, and their setup page is filled in with the same answers. */
export async function POST(request: Request) {
  const raw = await request.text().catch(() => ""); if (raw.length > 20_000) return reply({ error: "That's too long." }, 413); let b: Record<string, unknown> | null = null; try { b = JSON.parse(raw); } catch { /* handled below */ }
  try {
    const f = await find(b?.token); if (!f) return reply({ error: GONE }, 404); const { sql, s, id } = f; if (!await allowEvent("onboard", id, 30, 60)) return reply({ error: "Give it a minute and try again." }, 429);
    const o = cleanOnboard(b!.form), photos = (await filesOf(sql as never, id)).filter(x => x.kind === "photo").length, bad = onboardProblem(o, photos); if (bad) return reply({ error: bad.say, field: bad.field }, 400);
    await sql`UPDATE public.client_sites SET onboard = ${JSON.stringify(o)}::jsonb, onboard_done_at = coalesce(onboard_done_at, now()), setup = setup || ${JSON.stringify(asSetup(o))}::jsonb, updated_at = now() WHERE id = ${id}::uuid`;
    const name = String(s.company || s.name || "A client"); after(() => assetsArrived(sql as never, String(s.owner_id), id, false));
    if (!s.onboard_done_at) after(() => sendAlert({ subject: `${name} finished onboarding`, lines: [`${o.noDomain ? "They need a domain" : `Domain: ${o.domain}${o.registrar ? ` at ${o.registrar}` : ""}`}. ${photos} ${photos === 1 ? "photo" : "photos"}.`, `Services: ${o.services.join(", ")}. Area: ${o.area}.`, `New customers go to ${[o.phone, o.email].filter(Boolean).join(" and ")}.`], link: { label: "Open their record", path: s.contact_id ? `/crm/client/${s.contact_id}` : "/crm/client-success" } }));
    return reply({ ok: true });
  } catch (e) { console.error("Onboarding save failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "That didn't save. Try again, or text Sam." }, 500); }
}
