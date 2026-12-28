import { launchBlock, watch } from "@/lib/client-care-db";
import { onContact } from "@/lib/flows-db";
import { after } from "next/server";
import { wakeGrok } from "@/lib/agent-ping";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { cleanDays, isTimed } from "@/lib/workspace";
import { cleanLink, isStage, moveProblem, mockupDueAt } from "@/lib/mockups";
import { commissionsToVoid, toCents } from "@/lib/referrals";
import { cancelFollowups } from "@/lib/quiet-followups-db";
import { recordPayment } from "@/lib/referrals-run";
import { loadWorkspace, saveWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Mockup pipeline for referred and website leads (migration 0117). Booked → Mockup in progress → Mockup sent →
// Approved → Paid → Live, or Lost with a reason. Moving a lead to Paid with the amount that cleared records the
// payment and creates its referral commissions. Leads are never deleted: Lost keeps them, with the reason.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
const notReady = (e: unknown) => /website_lead|referral_(claims|commissions|partners)|lead_id|payment_id|due_on/.test(e instanceof Error ? e.message : String(e));
const NOT_READY = "The mockup pipeline isn't in the database yet. Apply db/migrations/0116 and 0117 after Sam approves them.";
const order = (v: unknown) => (Array.isArray(v) ? [...new Set(v.map(String).filter(x => UUID.test(x)))].slice(0, 400) : []);
const rank = (sql: NeonQueryFunction<false, false>, o: string, ids: string[]) => sql`UPDATE public.website_leads l SET board_rank = x.n FROM unnest(${ids}::uuid[]) WITH ORDINALITY AS x(id, n) WHERE l.id = x.id AND l.owner_id = ${o}`;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
const money = (v: unknown) => toCents(typeof v === "number" ? v : String(v ?? "")) / 100;
const dateOr = (v: unknown, fallback: string) => { const s = text(v, 30); return s && Number.isFinite(Date.parse(s)) ? new Date(s).toISOString() : fallback; };
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}

/** GET: every lead with its winning referrer, payments received and commissions; plus the due-hours setting. */
export async function GET() {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  const ws = await loadWorkspace(o);
  try {
    const [leads, partners] = await Promise.all([
      sql`SELECT l.*, w.partner_id, w.partner_name, w.claim_source, w.claims,
            coalesce((SELECT sum(amount - discount) FROM public.website_lead_payments p WHERE p.lead_id = l.id AND p.kind = 'website' AND p.bounced_at IS NULL), 0) AS received,
            (SELECT e.channel FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND e.kind IN ('sent', 'reply') ORDER BY e.occurred_at LIMIT 1) AS origin,
            coalesce((SELECT max(e.occurred_at) FILTER (WHERE e.kind = 'stop') >= coalesce(max(e.occurred_at) FILTER (WHERE e.kind = 'reply'), '-infinity') FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND e.kind IN ('stop', 'reply')), false) AS said_no,
            coalesce((SELECT max(e.occurred_at) FILTER (WHERE e.kind = 'reply') > coalesce(max(e.occurred_at) FILTER (WHERE e.kind = 'sent'), '-infinity') FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND e.kind IN ('sent', 'reply')), false) AS wrote_back, v.view_opens, v.last_view_at, q.asks, q.ask, q.ask_at
          FROM public.website_leads l
          LEFT JOIN LATERAL (SELECT c.partner_id, rp.name AS partner_name, c.source AS claim_source, count(*) OVER () AS claims
            FROM public.referral_claims c JOIN public.referral_partners rp ON rp.id = c.partner_id
            WHERE c.lead_id = l.id ORDER BY c.claimed_at, c.created_at LIMIT 1) w ON true
          LEFT JOIN LATERAL (SELECT count(*)::int AS asks, (array_agg(e.body ORDER BY e.created_at))[1] AS ask, min(e.created_at) AS ask_at
            FROM public.client_edits e JOIN public.client_sites s ON s.id = e.site_id WHERE s.lead_id = l.id AND e.status <> 'done') q ON true
          LEFT JOIN LATERAL (SELECT count(*)::int AS view_opens, max(x.last_ping_at) AS last_view_at FROM public.mockup_views x WHERE x.lead_id = l.id AND NOT x.is_bot) v ON true
          WHERE l.owner_id = ${o} ORDER BY l.board_rank NULLS FIRST, l.mockup_due_at NULLS LAST, l.created_at DESC LIMIT 1000`,
      sql`SELECT id, name, code FROM public.referral_partners WHERE owner_id = ${o} ORDER BY name LIMIT 500`,
    ]);
    return reply({ ready: true, dueHours: ws.mockupDueHours, stageDays: ws.stageDays, leads, partners });
  } catch (e) {
    if (notReady(e)) return reply({ ready: false, error: NOT_READY, dueHours: ws.mockupDueHours, leads: [], partners: [] });
    console.error("Mockups GET failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't load the mockup pipeline." }, 500);
  }
}

/**
 * POST { action: "add_lead", name, company?, email?, phone?, source?, partner_id?, booked_at? }
 * POST { action: "move", id, stage, sale_amount?, discount?, cleared_on?, lost_reason? }
 *   order?: the ids of that column, top to bottom, after the drop · undo?: { at, signed } puts back what a move he just made had changed
 * POST { action: "order", id, order } — the same column, in a new order
 * POST { action: "update", id, mockup_link?, mockup_video?, mockup_cover?, notes?, mockup_due_at?, website_price?, existing_client? }
 * POST { action: "limit", stage, days } — how long a deal can sit in that stage before the board flags it
 * POST { action: "claim", id, partner_id, source: "link" | "named", claimed_on? } — earliest claim wins
 * POST { action: "payment", id, amount, discount?, kind?, cleared_on? } — a later installment, as it clears
 * POST { action: "bounced", payment_id } — a recorded payment didn't clear: void its unpaid commissions (paid stay paid)
 */
export async function POST(req: Request) {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  const sql = neon(process.env.DATABASE_URL);
  const now = new Date().toISOString();
  try {
    if (b?.action === "add_lead") {
      const name = text(b.name, 200), company = text(b.company, 200);
      if (!name && !company) return reply({ error: "Add a name or a business." }, 400);
      const bookedAt = dateOr(b.booked_at, now);
      const hours = (await loadWorkspace(o)).mockupDueHours;
      const source = ["referral", "website", "other"].includes(String(b.source)) ? String(b.source) : "website";
      const [lead] = await sql`INSERT INTO public.website_leads (owner_id, name, company, email, phone, source, booked_at, mockup_due_at, notes)
        VALUES (${o}, ${name}, ${company}, ${text(b.email, 200).toLowerCase()}, ${text(b.phone, 40)}, ${source}, ${bookedAt}::timestamptz, ${mockupDueAt(bookedAt, hours)}::timestamptz, ${text(b.notes, 2000)})
        RETURNING *`;
      // Every deal has a business record, so it gets a page and counts in the funnel.
      const who = company || name;
      const [known] = await sql`SELECT id FROM public.contacts WHERE owner_id = ${o} AND lower(trim(company)) = ${who.toLowerCase()} ORDER BY created_at LIMIT 1`;
      const [person] = known ? [known] : await sql`INSERT INTO public.contacts (owner_id, first_name, company, email, phone, status, source, notes) VALUES (${o}, ${name}, ${who}, ${text(b.email, 200).toLowerCase()}, ${text(b.phone, 40)}, 'prospect', 'Deals', 'Added from their deal.') RETURNING id`;
      await sql`UPDATE public.website_leads SET contact_id = ${String(person.id)}::uuid WHERE id = ${String(lead.id)}::uuid AND owner_id = ${o}`;
      lead.contact_id = person.id;
      const pid = typeof b.partner_id === "string" && UUID.test(b.partner_id) ? b.partner_id : null;
      if (pid) await sql`INSERT INTO public.referral_claims (owner_id, lead_id, partner_id, source, claimed_at)
        SELECT ${o}, ${String(lead.id)}::uuid, id, 'named', ${bookedAt}::timestamptz FROM public.referral_partners WHERE id = ${pid}::uuid AND owner_id = ${o}
        ON CONFLICT (lead_id, partner_id) DO NOTHING`;
      return reply({ lead });
    }

    if (b?.action === "bounced") {
      const pay = typeof b.payment_id === "string" && UUID.test(b.payment_id) ? b.payment_id : null;
      if (!pay) return reply({ error: "Which payment?" }, 400);
      const ks = await sql`SELECT id, status, voided_at, payment_id FROM public.referral_commissions WHERE owner_id = ${o} AND payment_id = ${pay}::uuid`;
      const ids = commissionsToVoid(ks.map(k => ({ id: String(k.id), status: String(k.status), voidedAt: k.voided_at ? String(k.voided_at) : null, paymentId: String(k.payment_id) })), pay);
      await sql`UPDATE public.website_lead_payments SET bounced_at = now() WHERE id = ${pay}::uuid AND owner_id = ${o} AND bounced_at IS NULL`;
      if (ids.length) await sql`UPDATE public.referral_commissions SET voided_at = now(), void_reason = 'Client payment did not clear.'
        WHERE owner_id = ${o} AND id = ANY(${ids}::uuid[]) AND status <> 'paid' AND voided_at IS NULL`;
      return reply({ voided: ids.length, keptPaid: ks.filter(k => k.status === "paid").length });
    }

    if (b?.action === "limit") {
      const days = cleanDays(b.days); if (!isTimed(b.stage)) return reply({ error: "Which stage?" }, 400); if (!days) return reply({ error: "Pick a number of days, 1 to 90." }, 400);
      const ws = await loadWorkspace(o); await saveWorkspace(o, { ...ws, stageDays: { ...ws.stageDays, [b.stage]: days } }); return reply({ ok: true });
    }

    const id = typeof b?.id === "string" && UUID.test(b.id) ? b.id : null;
    if (!id) return reply({ error: "Which lead?" }, 400);

    if (b?.action === "order") { const ids = order(b.order); if (!ids.includes(id)) return reply({ error: "Which order?" }, 400); await rank(sql, o, ids); return reply({ ok: true }); }

    // A move he takes straight back: the stage, its clock, the signature it stamped and the follow-ups it stopped. Never once money or a saved card is involved.
    if (b?.action === "move" && b.undo && typeof b.undo === "object") {
      const u = b.undo as { at?: unknown; signed?: unknown }, stage = String(b.stage), ids = order(b.order);
      if (!["booked", "in_progress", "sent", "approved"].includes(stage)) return reply({ error: "That can't be undone." }, 400);
      const [cur] = await sql`SELECT stage, stage_changed_at FROM public.website_leads WHERE id = ${id}::uuid AND owner_id = ${o} AND paid_at IS NULL AND card_on_file_at IS NULL AND live_at IS NULL AND stage_changed_at > now() - interval '2 minutes'`;
      if (!cur) return reply({ error: "Too late to undo. Drag it back instead." }, 409);
      const [lead] = await sql`UPDATE public.website_leads SET stage = ${stage}, stage_changed_at = ${dateOr(u.at, now)}::timestamptz, updated_at = now(), signed_at = CASE WHEN ${u.signed === true} THEN signed_at ELSE NULL END WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING *`;
      if (stage === "sent") {
        const f = await sql`UPDATE public.mockup_followups SET status = 'queued', at = now() WHERE owner_id = ${o} AND lead_id = ${id}::uuid AND status = 'cancelled' AND at >= ${new Date(String(cur.stage_changed_at)).toISOString()}::timestamptz RETURNING message_id`;
        const m = f.map(r => r.message_id).filter(Boolean).map(String);
        if (m.length) await sql`UPDATE public.bot_messages SET status = 'waiting', updated_at = now() WHERE owner_id = ${o} AND id = ANY (${m}::uuid[]) AND status = 'replaced'`; // back to waiting for his OK, even if he had approved it
      }
      if (ids.length) await rank(sql, o, ids);
      return reply({ lead });
    }

    if (b?.action === "move") {
      const problem = moveProblem(b.stage, { saleAmount: b.sale_amount, lostReason: b.lost_reason });
      if (problem) return reply({ error: problem }, 400);
      const stage = String(b.stage);
      const [cur] = await sql`SELECT stage FROM public.website_leads WHERE id = ${id}::uuid AND owner_id = ${o}`;
      if (!cur) return reply({ error: "Lead not found." }, 404);
      // Nothing is marked live until its checklist is done.
      if (stage === "live" && cur.stage !== "live") { const block = await launchBlock(sql as never, o, id); if (block) return reply({ error: block, launch: true }, 409); }
      const clearedAt = dateOr(b.cleared_on, now);
      const [lead] = await sql`UPDATE public.website_leads SET stage = ${stage}, stage_changed_at = now(), updated_at = now(), board_rank = NULL,
          lost_reason = CASE WHEN ${stage} = 'lost' THEN ${text(b.lost_reason, 300)} ELSE lost_reason END,
          mockup_outcome = CASE WHEN ${stage} = 'lost' THEN 'no' WHEN ${stage} IN ('paid', 'live') THEN 'yes_paid' ELSE '' END, nurture_status = CASE WHEN ${stage} = 'sent' THEN nurture_status ELSE '' END, resurface_at = CASE WHEN ${stage} = 'sent' THEN resurface_at ELSE NULL END,
          signed_at = CASE WHEN ${stage} IN ('approved','paid','live') AND signed_at IS NULL THEN now() ELSE signed_at END,
          paid_at = CASE WHEN ${stage} = 'paid' AND paid_at IS NULL THEN ${clearedAt}::timestamptz ELSE paid_at END,
          live_at = CASE WHEN ${stage} = 'live' AND live_at IS NULL THEN now() ELSE live_at END,
          website_price = CASE WHEN ${stage} = 'paid' AND website_price IS NULL THEN ${money(b.sale_amount)} ELSE website_price END
        WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING *`;
      const ids = order(b.order); if (ids.includes(id)) await rank(sql, o, ids);
      if (stage !== "sent") await cancelFollowups(sql, o, { leadId: id }); // they moved on, so the quiet follow-ups stop
      let created = 0, reason: string | undefined;
      if (stage === "paid" && cur.stage !== "paid") {
        const r = await recordPayment(sql, o, id, { kind: "website", amount: money(b.sale_amount), discount: money(b.discount ?? 0), clearedAt, note: "Recorded when moved to Paid." });
        created = r.created; reason = r.reason;
        after(() => wakeGrok("client_paid", String(lead.company || lead.name || ""), o));
      }
      if (stage === "live" && cur.stage !== "live") after(async () => { await onContact(sql as never, o, "went_live", lead.contact_id ? String(lead.contact_id) : null, id); const [k] = await sql`SELECT id FROM public.client_sites WHERE owner_id = ${o} AND lead_id = ${id}::uuid`; if (k) await watch(sql as never, o, String(k.id)); });
      return reply({ lead, commissionsCreated: created, reason });
    }

    if (b?.action === "payment") {
      const amount = money(b.amount);
      if (amount <= 0) return reply({ error: "Add the amount that cleared." }, 400);
      const kind = b.kind === "monthly" ? "monthly" : "website";
      const r = await recordPayment(sql, o, id, { kind, amount, discount: money(b.discount ?? 0), clearedAt: dateOr(b.cleared_on, now), note: text(b.note, 300) });
      if (!r.paymentId) return reply({ error: r.reason || "Lead not found." }, 404);
      return reply({ paymentId: r.paymentId, commissionsCreated: r.created, reason: r.reason });
    }

    if (b?.action === "update") {
      const link = b.mockup_link === undefined ? undefined : cleanLink(b.mockup_link);
      if (link === null) return reply({ error: "The mockup link must be a full https:// address." }, 400);
      const video = b.mockup_video === undefined ? undefined : cleanLink(b.mockup_video), cover = b.mockup_cover === undefined ? undefined : cleanLink(b.mockup_cover);
      if (video === null || cover === null) return reply({ error: "The video and cover must be full https:// addresses." }, 400);
      const due = b.mockup_due_at === undefined ? undefined : dateOr(b.mockup_due_at, "");
      if (due === "") return reply({ error: "Pick a real due date." }, 400);
      const price = b.website_price === undefined || b.website_price === "" ? undefined : money(b.website_price);
      const [lead] = await sql`UPDATE public.website_leads SET updated_at = now(),
          mockup_link = coalesce(${link ?? null}, mockup_link),
          mockup_video = coalesce(${video ?? null}, mockup_video),
          mockup_cover = coalesce(${cover ?? null}, mockup_cover),
          notes = coalesce(${b.notes === undefined ? null : text(b.notes, 2000)}, notes),
          mockup_due_at = coalesce(${due ?? null}::timestamptz, mockup_due_at),
          website_price = coalesce(${price ?? null}, website_price),
          existing_client = coalesce(${typeof b.existing_client === "boolean" ? b.existing_client : null}, existing_client)
        WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING *`;
      return lead ? reply({ lead }) : reply({ error: "Lead not found." }, 404);
    }

    if (b?.action === "claim") {
      const pid = typeof b.partner_id === "string" && UUID.test(b.partner_id) ? b.partner_id : null;
      if (!pid) return reply({ error: "Pick a partner." }, 400);
      const source = b.source === "link" ? "link" : "named";
      const rows = await sql`INSERT INTO public.referral_claims (owner_id, lead_id, partner_id, source, claimed_at)
        SELECT ${o}, l.id, p.id, ${source}, ${dateOr(b.claimed_on, now)}::timestamptz
        FROM public.website_leads l, public.referral_partners p
        WHERE l.id = ${id}::uuid AND l.owner_id = ${o} AND p.id = ${pid}::uuid AND p.owner_id = ${o}
        ON CONFLICT (lead_id, partner_id) DO NOTHING RETURNING id`;
      return rows.length ? reply({ ok: true }) : reply({ error: "That partner already claims this lead, or the lead wasn't found." }, 409);
    }

    if (isStage(b?.action)) return reply({ error: "Use action: move." }, 400);
    return reply({ error: "Unknown action." }, 400);
  } catch (e) {
    if (notReady(e)) return reply({ error: NOT_READY }, 503);
    console.error("Mockups POST failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't save." }, 500);
  }
}
