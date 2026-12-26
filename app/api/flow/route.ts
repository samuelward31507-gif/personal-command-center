import { neon } from "@neondatabase/serverless";
import { EMAIL_ONLY } from "@/lib/call-rules";
import { getAllowedSession } from "@/lib/auth/server";
import { CONVERSATIONS, ATTEMPT_LIMIT } from "@/lib/call-outcomes";
import { STEP_GAP_DAYS } from "@/lib/email-outreach";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type Touch = { k: "C" | "E"; at: string; label: string };
export type FlowLead = { plan: boolean; id: string; company: string; location: string; niche: string; phone: string; email: string; grade: string; kind: "linkedin" | "warm" | "cold"; hiring: string; angle: string;
  stage: "new" | "sequence" | "call" | "replied" | "booked" | "done"; touches: Touch[]; next: { label: string; at: string | null; who: "you" | "auto" | null } };

const OUT: Record<string, string> = { no_answer: "no answer", voicemail: "voicemail", gatekeeper: "gatekeeper", wrong_number: "wrong number", connected: "talked", callback_requested: "call back", interested: "interested", meeting_booked: "audit booked", send_info: "send info", not_interested: "not interested", not_a_fit: "not a fit", do_not_contact: "do not contact" };
const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram message", facebook: "Facebook message", tiktok: "TikTok message", text: "Text" };
const EMAIL: Record<string, string> = { intro: "Intro email", follow_up: "Follow-up email", breakup: "Last email" };

/** GET /api/flow — every lead, where it is in the calls + emails sequence, and what happens next (and who does it). */
export async function GET() {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  if (!o) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database not configured." }, { status: 503 });
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT c.id, c.company, coalesce(c.location,'') AS location, coalesce(c.niche,'') AS niche, coalesce(c.phone,'') AS phone, coalesce(c.email,'') AS email,
      coalesce(substring(c.notes from 'Lead grade:\\s*([ABC])'), '') AS grade,
      CASE WHEN coalesce(c.source,'') ILIKE '%linkedin%' OR coalesce(c.notes,'') ILIKE '%found on LinkedIn%' THEN 'linkedin'
           WHEN coalesce(c.notes,'') LIKE '%Hiring:%' OR coalesce(c.notes,'') LIKE '%WARM:%' THEN 'warm' ELSE 'cold' END AS kind,
      coalesce(trim(substring(c.notes from 'Hiring:\\s*([^\n(·]+)')), '') AS hiring, coalesce(trim(substring(c.notes from 'Angle:\\s*([^\n]+)')), '') AS angle, c.follow_up_at,
      EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id) AS suppressed,
      EXISTS (SELECT 1 FROM public.deals d WHERE d.owner_id = c.owner_id AND d.contact_id = c.id AND d.stage IN ('meeting_booked','meeting_held','proposal','negotiation','won')) AS booked,
      coalesce((SELECT json_agg(json_build_object('a', a.action, 'o', a.outcome, 'n', left(a.notes, 40), 't', a.occurred_at) ORDER BY a.occurred_at)
        FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id
          AND ((a.action = 'outbound_call' AND a.outcome <> 'initiated') OR a.notes LIKE 'Email sent:%' OR a.notes LIKE 'Email reply:%')), '[]') AS acts,
      -- What the bots sent them, and whether they wrote back.
      coalesce((SELECT json_agg(json_build_object('k', e.kind, 'c', e.channel, 't', e.occurred_at, 'h', e.handled_at IS NOT NULL) ORDER BY e.occurred_at) FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply')), '[]') AS bot,
      EXISTS (SELECT 1 FROM public.website_leads w WHERE w.owner_id = c.owner_id AND w.contact_id = c.id AND w.stage <> 'lost') AS deal
    FROM public.contacts c WHERE c.owner_id = ${o} AND coalesce(c.company,'') <> '' ORDER BY c.updated_at DESC LIMIT 2000` as Record<string, unknown>[];
  const now = Date.now(), today = new Date(); today.setHours(23, 59, 59, 999);
  const conv = CONVERSATIONS as string[];
  const leads: FlowLead[] = rows.map(c => {
    const acts = (c.acts as { a: string; o: string; n: string; t: string }[]) ?? [];
    const touches: Touch[] = []; let replied = false, closed = false, noContact = 0, lastEmail = "", lastEmailAt = "";
    for (const a of acts) {
      if (a.a === "outbound_call") {
        touches.push({ k: "C", at: a.t, label: OUT[a.o] ?? a.o });
        if (["no_answer", "voicemail", "gatekeeper"].includes(a.o)) noContact++; else noContact = 0;
        if (["not_interested", "not_a_fit", "do_not_contact", "wrong_number"].includes(a.o)) closed = true;
        if (a.o === "meeting_booked") c.booked = true;
        if (conv.includes(a.o) && a.o !== "not_interested" && a.o !== "not_a_fit") closed = false;
      } else if (a.n.startsWith("Email sent:")) {
        const step = (/Email sent: (\w+)/.exec(a.n)?.[1]) ?? "intro";
        touches.push({ k: "E", at: a.t, label: EMAIL[step] ?? "Email" }); lastEmail = step; lastEmailAt = a.t;
      } else if (a.n.startsWith("Email reply:")) replied = true;
    }
    const fu = c.follow_up_at ? new Date(String(c.follow_up_at) + (String(c.follow_up_at).length === 10 ? "T12:00:00" : "")) : null;
    const calls = touches.filter(t => t.k === "C").length;
    let stage: FlowLead["stage"] = "sequence";
    if (c.booked) stage = "booked";
    else if (c.suppressed || closed || (noContact >= ATTEMPT_LIMIT && !fu)) stage = "done";
    else if (replied) stage = "replied";
    else if (calls === 0 && c.phone) stage = "new";
    else if (fu && fu.getTime() <= today.getTime()) stage = "call";
    // What happens next, and who does it.
    let next: FlowLead["next"] = { label: "", at: null, who: null };
    const emailNext = (() => {
      if (!c.email || c.suppressed || replied) return null;
      if (!lastEmail) return { label: "Intro email", at: null };
      const gap = lastEmail === "intro" ? STEP_GAP_DAYS.follow_up : lastEmail === "follow_up" ? STEP_GAP_DAYS.breakup : null;
      if (gap == null) return null;
      return { label: lastEmail === "intro" ? "Follow-up email" : "Last email", at: new Date(Date.parse(lastEmailAt) + gap * 86400000).toISOString() };
    })();
    if (stage === "booked") next = { label: "In Deals", at: null, who: null };
    else if (stage === "done") next = { label: "Finished", at: null, who: null };
    else if (stage === "replied") next = { label: "Answer their reply (drafted)", at: null, who: "you" };
    else if (stage === "new") next = { label: "Call #1", at: null, who: "you" };
    else if (fu && (!emailNext?.at || fu.getTime() <= Date.parse(emailNext.at))) next = { label: `Call #${calls + 1}`, at: fu.toISOString(), who: "you" };
    else if (emailNext) next = { label: emailNext.label, at: emailNext.at, who: "auto" };
    else if (fu) next = { label: `Call #${calls + 1}`, at: fu.toISOString(), who: "you" };
    void now;
    // The bots work these, not the call plan: leads that are emailed only, and anyone who has only heard from Grok.
    const bot = (c.bot as { k: string; c: string; t: string; h: boolean }[]) ?? [], byBot = !acts.length && !fu && (EMAIL_ONLY.includes(String(c.niche)) || bot.length > 0 || c.deal === true);
    if (byBot && !c.suppressed && !c.booked) {
      for (const b of bot) if (b.k === "sent") touches.push({ k: "E", at: b.t, label: CHANNEL[b.c] ?? "Message" });
      const wrote = bot.some(b => b.k === "reply"), last = bot[bot.length - 1];
      stage = wrote ? "replied" : touches.length ? "sequence" : "new";
      next = c.deal ? { label: "In Deals", at: null, who: null } : wrote ? last?.k === "reply" && !last.h ? { label: "Answer them", at: null, who: "you" } : { label: "Waiting to hear back", at: null, who: null }
        : touches.length ? { label: "Waiting to hear back", at: null, who: null } : c.email ? { label: "Grok emails them", at: null, who: null } : { label: "Needs an email", at: null, who: null };
    }
    return { plan: !byBot, id: String(c.id), company: String(c.company), location: String(c.location), niche: String(c.niche), phone: String(c.phone), email: String(c.email), grade: String(c.grade), kind: String(c.kind) as FlowLead["kind"], hiring: String(c.hiring), angle: String(c.angle), stage, touches, next };
  });
  // "New" = never called, capped at today's 100, best grades first. The rest wait for the next day.
  const rank = (g: string) => (g === "A" ? 0 : g === "B" ? 1 : g === "C" ? 2 : 3);
  const fresh = leads.filter(l => l.stage === "new").sort((x, y) => rank(x.grade) - rank(y.grade) || (x.kind === "cold" ? 1 : 0) - (y.kind === "cold" ? 1 : 0));
  fresh.slice(100).forEach(l => { l.stage = "sequence"; if (l.next.label === "Call #1") l.next = { label: "Call #1 (queued)", at: null, who: "you" }; });
  return Response.json({ leads, plan: { calls: 4, emails: 3, days: 14 } }, { headers: { "Cache-Control": "no-store" } });
}
