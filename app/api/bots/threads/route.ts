import { ownershipOf } from "@/lib/ownership-db";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { after } from "next/server";
import { isUuid } from "@/lib/agent-api";
import { wakeGrok } from "@/lib/agent-ping";
import { decide, getThread, isStopped, listThreads, start, write } from "@/lib/bots-db";
import { dealFromChat, finish, takeBack, unfinish } from "@/lib/deal-from-chat";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}
const fail = (e: unknown) => { console.error("Bot desk failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this. Try again in a minute." }, 500); };

type Q = NeonQueryFunction<false, false>;
/** One conversation with the person's mockup and contact details. */
async function detail(sql: Q, o: string, key: string) {
  const [t, leads, contacts] = await Promise.all([getThread(sql, o, key),
    isUuid(key) ? sql`SELECT w.id, w.stage, w.mockup_link, w.mockup_cover, w.mockup_video, w.stage_changed_at, w.card_on_file_at, w.paid_at, w.company, w.name, w.website_price, w.source, w.notes,
        (SELECT max(l.viewed_at) FROM public.website_lead_links l WHERE l.owner_id = w.owner_id AND l.lead_id = w.id) AS viewed_at,
        EXISTS (SELECT 1 FROM public.website_lead_links l WHERE l.owner_id = w.owner_id AND l.lead_id = w.id AND l.kind = 'review' AND l.status <> 'void') AS tracked
      FROM public.website_leads w WHERE w.owner_id = ${o} AND w.contact_id = ${key}::uuid ORDER BY w.updated_at DESC LIMIT 1` : [],
    isUuid(key) ? sql`SELECT id, company, first_name, last_name, phone, email, website, location FROM public.contacts WHERE owner_id = ${o} AND id = ${key}::uuid` : []]);
  // Asked fresh every time, so the screen and the send check can never disagree about who said stop.
  const last = [...t.events, ...t.messages].at(-1), stopped = await isStopped(sql, o, { personKey: String(last?.person_key ?? key), contactId: isUuid(key) ? key : null, email: String(last?.person_key ?? "").startsWith("e:") ? String(last?.person_key).slice(2) : "", business: String(last?.business ?? "") });
  const lead = (leads as { id: string; card_on_file_at: string | null }[])[0] ?? null;
  return { ...t, stopped, lead: lead && { ...lead, own: lead.card_on_file_at ? await ownershipOf(sql, o, String(lead.id)) : null }, contact: (contacts as unknown[])[0] ?? null };
}

/** GET: the list (?tab, ?q), one conversation (?key), or everyone Sam goes through in one go (?go=1): the people waiting plus every open deal. */
export async function GET(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  const p = new URL(request.url).searchParams, key = (p.get("key") ?? "").slice(0, 220);
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (p.get("go")) {
      const [threads, open] = await Promise.all([listThreads(sql, o, "needs", ""), sql`SELECT contact_id::text AS k FROM public.website_leads WHERE owner_id = ${o} AND contact_id IS NOT NULL AND stage IN ('booked', 'in_progress', 'sent', 'approved') ORDER BY stage_changed_at DESC LIMIT 30`]);
      const keys = [...new Set([...threads.slice(0, 25).map(t => String(t.k)), ...(open as { k: string }[]).map(x => x.k)])], full = await Promise.all(keys.map(async k => [k, await detail(sql, o, k)] as const));
      return json({ threads, full: Object.fromEntries(full) });
    }
    if (!key) {
      const tab = p.get("tab") === "all" ? "all" : p.get("tab") === "waiting" ? "waiting" : "needs";
      const threads = await listThreads(sql, o, tab, (p.get("q") ?? "").trim().slice(0, 80));
      return json({ threads });
    }
    return json(await detail(sql, o, key));
  } catch (e) { return fail(e); }
}

/** POST: Sam's decision on a draft (approve, skip, retry), that a reply is dealt with (handled, and unhandled to undo it), a message he typed himself (write), taking one back (undo), or making them a deal (deal). */
export async function POST(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as { action?: string; id?: string; key?: string; body?: string; business?: string; channel?: string; to?: string; subject?: string; replies?: unknown; drafts?: unknown } | null;
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (b?.action === "handled" && b.key) return json({ ok: true, ...await finish(sql, o, b.key.slice(0, 220)) });
    if (b?.action === "unhandled") { const ids = (v: unknown) => (Array.isArray(v) ? v.map(String) : []); await unfinish(sql, o, ids(b.replies), ids(b.drafts)); return json({ ok: true }); }
    if (b?.action === "undo" && isUuid(b.id)) { const r = await takeBack(sql, o, b.id); return json(r, r.ok ? 200 : 409); }
    if (b?.action === "deal" && b.key) { const r = await dealFromChat(sql, o, b.key.slice(0, 220), (await loadWorkspace(o)).mockupDueHours); return json(r, r.ok ? 200 : 409); }
    if (b?.action === "start") {
      const s = (v: unknown) => (typeof v === "string" ? v : ""), r = await start(sql, o, { business: s(b.business), channel: s(b.channel), to: s(b.to), subject: s(b.subject), body: s(b.body) });
      if (r.ok) after(() => wakeGrok("message_approved", "", o));
      return json(r, r.ok ? 200 : 409);
    }
    if (b?.action === "write" && b.key && typeof b.body === "string") {
      const r = await write(sql, o, b.key.slice(0, 220), b.body);
      if (r.ok) after(() => wakeGrok("message_approved", "", o));
      return json(r, r.ok ? 200 : 409);
    }
    if ((b?.action === "approve" || b?.action === "skip" || b?.action === "retry") && isUuid(b.id)) {
      const r = await decide(sql, o, b.id, b.action, typeof b.body === "string" ? b.body : undefined);
      if (r.ok && b.action !== "skip") after(() => wakeGrok("message_approved", "", o));
      return json(r, r.ok ? 200 : 409);
    }
    return json({ error: "Nothing to do." }, 400);
  } catch (e) { return fail(e); }
}
