// Gathers what the send check needs. Takes the sql handle, so tests can run it on a local Postgres.
import { getHealth, getModes, isStopped, type Sql } from "@/lib/bots-db";
import { modeOf, personKey } from "@/lib/bots";
import { DEAD_AFTER, dmLimit, gate } from "@/lib/gate";
import { isSelling, nameKey, paused } from "@/lib/holds";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[];
export async function listHolds(sql: Sql, owner: string) {
  return rows(await sql`SELECT id, business, contact_id, created_at AS at FROM public.bot_holds WHERE owner_id = ${owner} AND released_at IS NULL ORDER BY created_at DESC LIMIT 200`);
}
/** Sam takes someone over. Anything a bot already wrote for them is dropped. */
export async function hold(sql: Sql, owner: string, business: string): Promise<{ ok: boolean; matched: boolean }> {
  const key = nameKey(business); if (!key) return { ok: false, matched: false };
  const c = rows(await sql`SELECT id, company FROM public.contacts WHERE owner_id = ${owner} AND trim(regexp_replace(regexp_replace(replace(lower(company), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) = ${key} LIMIT 2`);
  const id = c.length === 1 ? String(c[0].id) : null;
  await sql`INSERT INTO public.bot_holds (owner_id, business, name_key, contact_id) VALUES (${owner}, ${business.trim().slice(0, 160)}, ${key}, ${id}::uuid) ON CONFLICT (owner_id, name_key) WHERE released_at IS NULL DO NOTHING`;
  const waiting = rows(await sql`SELECT id, business, contact_id FROM public.bot_messages WHERE owner_id = ${owner} AND status IN ('waiting', 'approved')`).filter(m => nameKey(String(m.business)) === key || (id && String(m.contact_id) === id)).map(m => String(m.id));
  if (waiting.length) await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND id = ANY (${waiting}::uuid[])`;
  return { ok: true, matched: Boolean(id) };
}
export async function release(sql: Sql, owner: string, id: string): Promise<boolean> {
  return rows(await sql`UPDATE public.bot_holds SET released_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND released_at IS NULL RETURNING id`).length > 0;
}

/** Each version of a first message: how many got it, how many wrote back, and whether it's dead. */
export async function versions(sql: Sql, owner: string) {
  return rows(await sql`WITH f AS (SELECT DISTINCT ON (person_key) person_key, contact_id, variant, channel, occurred_at FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND person_key <> '' ORDER BY person_key, occurred_at)
    SELECT f.variant, f.channel, count(*)::int AS people, count(*) FILTER (WHERE r.k)::int AS answered, count(*) FILTER (WHERE r.warm)::int AS interested, count(*) FILTER (WHERE r.confused)::int AS confused
    FROM f LEFT JOIN LATERAL (SELECT bool_or(e.kind = 'reply') AS k, bool_or(e.mood IN ('interested', 'question', 'price')) AS warm, bool_or(e.mood = 'confused') AS confused FROM public.bot_events e WHERE e.owner_id = ${owner} AND e.person_key = f.person_key AND e.occurred_at >= f.occurred_at) r ON true
    WHERE f.variant <> '' GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 30`).map(r => ({ version: String(r.variant), channel: String(r.channel), people: Number(r.people), answered: Number(r.answered), interested: Number(r.interested), tookUsForACustomer: Number(r.confused), stopped: Number(r.people) >= DEAD_AFTER && Number(r.answered) === 0 }));
}

/** Which first messages are dead, by version and by subject line, on one channel. The send check, the outbox and the lab all ask this. */
export async function dead(sql: Sql, owner: string): Promise<(channel: string, variant: string, subject: string) => boolean> {
  const off = new Set(rows(await sql`WITH f AS (SELECT DISTINCT ON (person_key) person_key, variant, subject, channel, occurred_at FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND person_key <> '' ORDER BY person_key, occurred_at), g AS (SELECT f.*, EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = ${owner} AND e.person_key = f.person_key AND e.kind = 'reply' AND e.occurred_at >= f.occurred_at) AS answered FROM f)
    SELECT 'v' AS k, channel, variant AS name FROM g WHERE variant <> '' GROUP BY 2, 3 HAVING count(*) >= ${DEAD_AFTER} AND NOT bool_or(answered) UNION ALL SELECT 's', channel, subject FROM g WHERE subject <> '' GROUP BY 2, 3 HAVING count(*) >= ${DEAD_AFTER} AND NOT bool_or(answered)`).map(r => `${r.k}|${r.channel}|${r.name}`));
  return (channel, variant, subject) => (!!variant && off.has(`v|${channel}|${variant}`)) || (!!subject && off.has(`s|${channel}|${subject}`));
}
export type Ask = { job: string; channel: string; account: string; business: string; email: string; handle: string; contactId: string | null; text: string; variant: string; subject?: string };
/** Checks up to 100 messages at once. Everything shared is read once. */
export async function checkSends(sql: Sql, owner: string, asks: Ask[]) {
  const [off, modes, health, holds, gone, today, dms] = await Promise.all([paused(sql, owner), getModes(sql, owner), getHealth(sql, owner), listHolds(sql, owner), dead(sql, owner),
    sql`SELECT lower(account) AS a, count(*)::int AS n FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND channel = 'email' AND (occurred_at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date GROUP BY 1`,
    // Per channel: how long each account has been sending, its last warning, and how many new people it messaged today.
    sql`WITH f AS (SELECT DISTINCT ON (channel, person_key) channel, lower(account) AS a, occurred_at AS at FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND channel IN ('instagram', 'facebook', 'tiktok') AND person_key <> '' ORDER BY channel, person_key, occurred_at)
      SELECT f.channel, f.a, count(*) FILTER (WHERE (at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date)::int AS today, extract(day FROM now() - min(at))::int AS days,
        (SELECT extract(day FROM now() - max(w.occurred_at))::int FROM public.bot_events w WHERE w.owner_id = ${owner} AND w.kind = 'warning' AND w.channel = f.channel AND (w.account = '' OR lower(w.account) = f.a OR f.a = '') AND w.occurred_at > now() - interval '30 days') AS warned FROM f GROUP BY 1, 2`]);
  const dm = (channel: string, acct: string) => { const mine = rows(dms).filter(r => r.channel === channel && (r.a === acct || r.a === "" || !acct)), w = mine.map(r => r.warned).filter(x => x != null).map(Number); return { newToday: mine.reduce((n, r) => n + Number(r.today), 0), dmLimit: dmLimit(channel, acct, w.length ? Math.min(...w) - 1 : Math.max(0, ...mine.filter(r => r.a === acct).map(r => Number(r.days))), w.length > 0) }; };
  const fresh = new Map<string, number>();
  const used = new Map(rows(today).map(r => [String(r.a), Number(r.n)])), names = new Set(holds.map(h => nameKey(String(h.business)))), ids = new Set(holds.map(h => String(h.contact_id ?? ""))), out: { ok: boolean; why: string[] }[] = [];
  const seen = new Set<string>();
  for (const a of asks) {
    const pk = personKey(a), acct = a.account.toLowerCase();
    const [p] = rows(await sql`SELECT (SELECT contact_id::text FROM public.bot_events WHERE owner_id = ${owner} AND person_key = ${pk} AND contact_id IS NOT NULL LIMIT 1) AS cid,
      (SELECT id::text FROM public.contacts WHERE owner_id = ${owner} AND ${a.email}::text <> '' AND lower(trim(coalesce(email, ''))) = ${a.email} LIMIT 1) AS by_email,
      EXISTS (SELECT 1 FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'bounce' AND person_key = ${pk}) AS bounced`);
    const cid = a.contactId ?? (p?.cid ? String(p.cid) : p?.by_email ? String(p.by_email) : null), nk = nameKey(a.business);
    const other = rows(await sql`SELECT channel, business FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND channel <> ${a.channel} AND occurred_at > now() - interval '7 days'
      AND (person_key = ${pk} OR (${cid}::uuid IS NOT NULL AND contact_id = ${cid}::uuid) OR (${a.business}::text <> '' AND lower(trim(business)) = lower(trim(${a.business}::text)))) LIMIT 1`);
    const why = gate(a, { paused: off, stopped: await isStopped(sql, owner, { personKey: pk, contactId: cid, email: a.email, business: a.business }), mine: names.has(nk) || Boolean(cid && ids.has(cid)), mode: modes[a.job] ?? modeOf(a.job, {}),
      selling: await isSelling(sql, owner, a.business, cid), channelResting: health.channels.includes(a.channel), accountResting: health.accounts.find(x => x.account.toLowerCase() === acct)?.why ?? "", sentTodayFromAccount: used.get(acct) ?? 0,
      otherChannelThisWeek: other[0] ? String(other[0].channel).replace("_", " ") : "", bounced: p?.bounced === true, ...(d => ({ dmLimit: d.dmLimit, newToday: d.newToday + (fresh.get(a.channel + acct) ?? 0) }))(dm(a.channel, acct)), deadVersion: gone(a.channel, a.variant, a.subject ?? "") });
    if (!pk) why.push("Say who it's for: email, handle or business.");
    else if ((a.job === "cold_email" || a.job === "first_dm") && (seen.has(pk) || (nk && seen.has("n:" + nk)))) why.push("They're on this list twice.");
    if (!why.length) { seen.add(pk); if (nk) seen.add("n:" + nk); if (a.channel === "email") used.set(acct, (used.get(acct) ?? 0) + 1); if (a.job === "first_dm") fresh.set(a.channel + acct, (fresh.get(a.channel + acct) ?? 0) + 1); }
    out.push({ ok: !why.length, why });
  }
  return out;
}

/** People worth a call right now: anyone who looked at their mockup in the last day goes first, then people who wrote back and nobody answered. Calling them takes them off until they look again. */
export async function warmCalls(sql: Sql, owner: string) {
  return rows(await sql`SELECT c.id, c.first_name, c.last_name, c.company, c.phone, c.email, c.location, c.website, r.body, r.at AS replied_at, greatest(m.opens, v.opens)::int AS opens, m.last_open, v.last AS looked_at, v.dwell, v.devices, v.chose FROM public.contacts c
    LEFT JOIN LATERAL (SELECT body, occurred_at AS at FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind = 'reply' AND e.handled_at IS NULL AND e.occurred_at > now() - interval '7 days' AND e.mood NOT IN ('no', 'confused')
      AND NOT EXISTS (SELECT 1 FROM public.bot_events s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id AND s.kind = 'sent' AND s.occurred_at > e.occurred_at) ORDER BY e.occurred_at DESC LIMIT 1) r ON true
    LEFT JOIN LATERAL (SELECT sum(l.opens)::int AS opens, max(l.last_opened_at) AS last_open FROM public.website_lead_links l JOIN public.website_leads w ON w.id = l.lead_id AND w.owner_id = l.owner_id WHERE l.owner_id = c.owner_id AND w.contact_id = c.id AND w.stage = 'sent') m ON true
    LEFT JOIN LATERAL (SELECT count(*)::int AS opens, max(x.last_ping_at) AS last, sum(x.dwell_seconds)::int AS dwell, count(DISTINCT x.device_hash)::int AS devices, bool_or(x.opened_choose) AS chose FROM public.mockup_views x JOIN public.website_leads w ON w.id = x.lead_id AND w.owner_id = x.owner_id
      WHERE x.owner_id = c.owner_id AND w.contact_id = c.id AND NOT x.is_bot AND w.stage IN ('sent', 'approved') AND w.card_on_file_at IS NULL HAVING max(x.last_ping_at) > now() - interval '24 hours') v ON true
    WHERE c.owner_id = ${owner} AND coalesce(c.phone, '') <> '' AND (r.at IS NOT NULL OR v.last IS NOT NULL OR (m.opens >= 2 AND m.last_open > now() - interval '3 days'))
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id)
      AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND a.channel = 'call' AND a.occurred_at > greatest(coalesce(r.at, '-infinity'), coalesce(m.last_open, '-infinity'), coalesce(v.last, '-infinity')))
    ORDER BY v.last DESC NULLS LAST, r.at DESC NULLS LAST, m.last_open DESC LIMIT 20`);
}
