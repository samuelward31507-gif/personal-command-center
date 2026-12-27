import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { isList } from "@/lib/newsletter";
import { accept, getIssue, join, leave, loadNewsletter, newsletterFrom, saveIssue, sendIssue, sendTest, syncOne, syncWaiting, unschedule } from "@/lib/newsletter-db";
import { alertTo } from "@/lib/notify";
import { resendReady } from "@/lib/resend";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } }), str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").slice(0, max) : "");
async function open() { const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }

/** GET: everything on the Newsletter page. */
export async function GET() {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  try { const [d, ws] = await Promise.all([loadNewsletter(me.sql, me.o), loadWorkspace(me.o)]); return json({ ...d, address: ws.address, from: newsletterFrom(), testTo: alertTo(), ready: resendReady() }); }
  catch (e) { console.error("Newsletter failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load the newsletter. Try again in a minute." }, 500); }
}
/** POST { action }: save, test, send, unschedule, settle, add, yes, remove, drip. Nothing here sends to a list except `send`, and only on Sam's press. */
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  const { sql, o } = me, b = await request.json().catch(() => null) as Record<string, unknown> | null, id = typeof b?.id === "string" && UUID.test(b.id) ? b.id : null, address = async () => (await loadWorkspace(o)).address;
  try {
    if (b?.action === "save") {
      if (!isList(b.list)) return json({ error: "Pick a list." }, 400);
      const got = await saveIssue(sql, o, id, { list: b.list, title: str(b.title, 160), subject: str(b.subject, 160), preview: str(b.preview, 200), body: str(b.body, 40_000) });
      return got ? json({ ok: true, id: got }) : json({ error: "That one already went out, so it can't be changed." }, 409);
    }
    if (b?.action === "add") {
      if (!isList(b.list) || b.agreed !== true) return json({ error: "Only add people who asked for it." }, 400);
      const r = await join(sql, o, { email: str(b.email, 200), first: str(b.first, 60).trim(), list: b.list, source: "Added by Sam", consent: "Sam says they asked to be added" });
      if (!r) return json({ error: "That email address doesn't look right." }, 400); if (!r.joined) return json({ error: "That address bounced or marked you as spam before, so it stays off." }, 409);
      after(() => syncOne(sql, o, r.id)); return json({ ok: true, say: "Added" });
    }
    if (!id) return json({ error: "Which one?" }, 400);
    if (b?.action === "test" || b?.action === "send" || b?.action === "unschedule") {
      const r = b.action === "test" ? await sendTest(sql, o, id, alertTo(), await address()) : b.action === "send" ? await sendIssue(sql, o, id, await address(), typeof b.at === "string" && b.at ? b.at : null) : await unschedule(sql, o, id);
      return r.ok ? json(r) : json({ error: r.error }, 409);
    }
    if (b?.action === "settle") { // Resend didn't answer. Sam looked, and says whether it went.
      const i = await getIssue(sql, o, id); if (i?.status !== "check") return json({ error: "That one's already settled." }, 409);
      if (b.went === true) await sql`UPDATE public.newsletter_issues SET status = 'sent', sent_at = coalesce(sent_at, now()), error = '' WHERE id = ${id}::uuid AND owner_id = ${o}`;
      else await sql`UPDATE public.newsletter_issues SET status = 'draft', scheduled_at = NULL, error = '', updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${o}`;
      return json({ ok: true, say: b.went === true ? "Marked as sent" : "Back in drafts" });
    }
    if (b?.action === "yes" || b?.action === "remove") {
      const [p] = await sql`SELECT token, email FROM public.newsletter_subscribers WHERE id = ${id}::uuid AND owner_id = ${o}` as { token: string; email: string }[]; if (!p) return json({ error: "They're not here any more." }, 404);
      if (b.action === "yes") { if (!await accept(sql, o, p.token)) return json({ error: "That address can't be added." }, 409); } else await leave(sql, o, { email: p.email }, "unsubscribed", "Sam took them off");
      after(() => syncOne(sql, o, id)); return json({ ok: true, say: b.action === "yes" ? "On the weekly" : "Taken off every list" });
    }
    if (b?.action === "drip") {
      const days = Math.round(Number(b.days)), on = b.on === true, r = await sql`UPDATE public.newsletter_drip_steps SET subject = ${str(b.subject, 160)}, body = ${str(b.body, 20_000)}, delay_days = ${Number.isFinite(days) ? Math.min(90, Math.max(0, days)) : 1},
        enabled_at = CASE WHEN ${on} THEN coalesce(enabled_at, now()) ELSE NULL END, updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING id` as unknown[];
      return r.length ? json({ ok: true, say: on ? "On for everyone who joins from now" : "Saved" }) : json({ error: "That step isn't here." }, 404);
    }
    if (b?.action === "sync") return json({ ok: true, ...await syncWaiting(sql, o) });
    return json({ error: "What should happen?" }, 400);
  } catch (e) { console.error("Newsletter action failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't work. Try again." }, 500); }
}
