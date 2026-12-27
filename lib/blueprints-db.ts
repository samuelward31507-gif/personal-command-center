// Each client's own workflows. Everything about one client goes through tenant(), which is tied to that client's id: every question it asks the
// database names the client, and the tables refuse a row that points at someone else's. Takes the sql handle, so tests can run it on a real Postgres.
import { claudeText } from "@/lib/ai-text";
import { autoLock, copyProblem } from "@/lib/bots";
import type { Sql } from "@/lib/bots-db";
import { blanks, blueprintProblem, CLIENT_RULES, CLIENT_SAYS, clientGate, clientWaits, cleanVars, isClientTrigger, needsNumber, QUIET_DAYS, render, STARTERS, stepsOf, tells, toBlueprint, VARS, type ClientStep, type ClientTrigger, type VarKey, type Vars } from "@/lib/blueprints";
import { digits10, inTextingHours, isDoNotText } from "@/lib/client-runtime";
import { callCost, fromMood, INTENT_NAME, intentOf, isLevel, LEVELS, vibeOf, VIBE_NAME, type Definition, type Level } from "@/lib/flows";
import { holdFor, paused } from "@/lib/holds";
import { sendAlert } from "@/lib/notify";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString()), parse = (v: unknown) => (typeof v === "string" ? JSON.parse(v) : v), TZ = "America/Denver";
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ClientEvent = { trigger: ClientTrigger; key: string; name?: string; phone?: string; about?: string; ref?: string };
/** How a text leaves: over the client's own number, through the same door as everything else they send. Tests pass their own. */
export type Sender = (m: { projectId: string; phone: string; name: string; body: string }) => Promise<boolean>;
type Setup = Record<string, string>;
type Line = { projectId: string; setup: Setup };
type FlowRow = { id: string; name: string; trigger: ClientTrigger; level: Level; def: Definition; vars: Vars };
type Event = { id: string; trigger: ClientTrigger; name: string; phone: string; about: string; ref: string; at: string };
type State = { body: string; photo: string; asked: boolean; seq: number; been: string[]; since: string; reply: boolean };
type Say = { result: string; detail?: string; next?: string; wait?: { days: number; reply: boolean }; end?: "blocked" | "failed"; cost?: number; sent?: boolean };
export type Ran = { status: string; wrote: boolean };
const LIVE = (l: Level) => l === "approval" || l === "auto", lower = (a: Level, b: Level): Level => LEVELS[Math.min(LEVELS.indexOf(a), LEVELS.indexOf(b))];

/** The four starters, saved once each. One Sam changed or made himself is never touched. */
export async function ensureBlueprints(sql: Sql, owner: string): Promise<void> {
  const have = new Set(rows(await sql`SELECT key FROM public.client_blueprints WHERE owner_id = ${owner}`).map(r => s(r.key)));
  for (const b of STARTERS) { if (have.has(b.key)) continue; const bad = blueprintProblem(b.trigger, b.def); if (bad) throw new Error(`${b.key}: ${bad}`); await sql`INSERT INTO public.client_blueprints (owner_id, key, name, line, trigger, definition, version) VALUES (${owner}, ${b.key}, ${b.name}, ${b.line}, ${b.trigger}, ${JSON.stringify(b.def)}::jsonb, ${b.version}) ON CONFLICT (owner_id, key) DO NOTHING`; }
}

/** One client, and nothing but that client. Null when they aren't Sam's, or aren't a client yet. */
export async function tenant(sql: Sql, owner: string, clientId: string, send?: Sender) {
  if (!ID.test(clientId)) return null;
  const [who] = rows(await sql`SELECT c.id, coalesce(nullif(c.company, ''), trim(concat_ws(' ', c.first_name, c.last_name))) AS name, c.location, c.phone FROM public.contacts c WHERE c.id = ${clientId}::uuid AND c.owner_id = ${owner}
    AND (EXISTS (SELECT 1 FROM public.projects p WHERE p.owner_id = c.owner_id AND p.contact_id = c.id) OR EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND l.stage <> 'lost' AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL)))`); if (!who) return null;
  const id = s(who.id), name = s(who.name) || "This client";
  /** Their own phone line, when they have one. Found by their id, never by a number someone typed. */
  const line = async (): Promise<Line | null> => { const [r] = rows(await sql`SELECT p.id, o.setup FROM public.projects p JOIN public.client_ops o ON o.project_id = p.id AND o.owner_id = p.owner_id WHERE p.owner_id = ${owner} AND p.contact_id = ${id}::uuid ORDER BY (coalesce(o.setup->>'texting_number', '') <> '') DESC, p.created_at DESC LIMIT 1`); return r ? { projectId: s(r.id), setup: ((parse(r.setup) ?? {}) as Setup) } : null; };
  const flowRow = (r: Row): FlowRow => ({ id: s(r.id), name: s(r.name), trigger: r.trigger as ClientTrigger, level: r.level as Level, def: parse(r.definition) as Definition, vars: (parse(r.vars) ?? {}) as Vars });
  const flows = async (trigger: ClientTrigger | null = null) => rows(await sql`SELECT id, name, trigger, level, definition, vars FROM public.client_flows WHERE owner_id = ${owner} AND client_id = ${id}::uuid AND archived_at IS NULL AND (${trigger}::text IS NULL OR trigger = ${trigger}) ORDER BY created_at`).map(flowRow);
  const facts = async (l: Line | null, phone: string) => {
    const d = digits10(phone), [t] = l && d.length === 10 ? rows(await sql`SELECT bool_or(t.status = 'opted_out') AS out FROM public.client_threads t JOIN public.projects p ON p.id = t.project_id AND p.contact_id = ${id}::uuid WHERE t.owner_id = ${owner} AND right(regexp_replace(t.customer_phone, '[^0-9]', '', 'g'), 10) = ${d}`) : [];
    const [m] = rows(await sql`SELECT count(*)::int AS n FROM public.client_flow_messages WHERE owner_id = ${owner} AND client_id = ${id}::uuid AND channel = 'text' AND status = 'sent' AND sent_at > now() - interval '24 hours' AND right(regexp_replace(customer_phone, '[^0-9]', '', 'g'), 10) = ${d}`);
    return { paused: await paused(sql, owner), held: await holdFor(sql, owner, name, id), number: !!l?.setup.texting_number, phone: d.length === 10, optedOut: t?.out === true || (!!l && isDoNotText(l.setup, phone)), sentToday: n(m?.n) };
  };
  const answered = async (phone: string, since: string) => { const d = digits10(phone); return d.length === 10 && rows(await sql`SELECT 1 FROM public.client_texts x JOIN public.client_threads t ON t.id = x.thread_id JOIN public.projects p ON p.id = t.project_id AND p.contact_id = ${id}::uuid WHERE t.owner_id = ${owner} AND x.direction = 'in' AND x.author = 'customer' AND x.at > ${since}::timestamptz AND right(regexp_replace(t.customer_phone, '[^0-9]', '', 'g'), 10) = ${d} LIMIT 1`).length > 0; };
  /** A photo of theirs that has never been in a post. */
  const newPhoto = async (): Promise<string> => { const [p] = rows(await sql`SELECT ref FROM (SELECT 'site:' || f.id AS ref, f.created_at FROM public.client_site_files f JOIN public.client_sites k ON k.id = f.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE l.owner_id = ${owner} AND l.contact_id = ${id}::uuid AND f.kind = 'photo' AND f.removed_at IS NULL
      UNION ALL SELECT 'job:' || h.id, h.created_at FROM public.client_photos h JOIN public.projects p ON p.id = h.project_id WHERE p.owner_id = ${owner} AND p.contact_id = ${id}::uuid AND h.kind = 'after') x WHERE NOT EXISTS (SELECT 1 FROM public.client_flow_messages m WHERE m.client_id = ${id}::uuid AND m.photo_ref = x.ref AND m.status <> 'failed') ORDER BY created_at DESC LIMIT 1`); return s(p?.ref); };

  const step = async (f: FlowRow, e: Event, runId: string, level: Level, x: State, st: ClientStep): Promise<Say> => {
    const to = e.name || e.phone || "the customer", live = LIVE(level);
    if (st.kind === "stop") return { result: "Done" }; if (st.kind === "approval") { x.asked = true; return { result: "Waits for your OK", detail: "Whatever it writes next goes in your queue" }; }
    if (st.kind === "delay" || st.kind === "wait_reply") { const say = `${st.days} ${st.days === 1 ? "day" : "days"}`, reply = st.kind === "wait_reply"; if (reply && await answered(e.phone, e.at)) return { result: "They answered", next: st.yes }; return live ? { result: reply ? `Waiting up to ${say} for an answer` : `Waiting ${say}`, wait: { days: st.days!, reply } } : { result: `Would wait ${say}`, detail: "It goes straight on here so you can see the rest", next: reply ? st.no : st.next }; }
    if (st.kind === "photo") { x.photo = e.ref || await newPhoto(); return { result: x.photo ? "Picked a new photo" : "No new photo", next: x.photo ? st.yes : st.no }; }
    if (st.kind === "split") { let h = 2166136261; for (const c of `${f.id}:${e.phone || e.id}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } const a = (h >>> 0) % 100 < (st.share ?? 50); return { result: a ? "Version A" : "Version B", next: a ? st.yes : st.no }; }
    if (st.kind === "vibe") { const v = vibeOf(e.about); return { result: v ? `Yes, it ${VIBE_NAME[v]}` : "No", next: v ? st.yes : st.no }; } if (st.kind === "classify") { const i = fromMood(intentOf(e.about) ?? "") ?? "question"; return { result: INTENT_NAME[i], next: st.cases?.[i] }; }
    if (st.kind === "alert") { const subject = `${name}: ${render(st.text ?? "", f.vars, e.name)}`; return live ? { result: await sendAlert({ subject, lines: [to, e.about].filter(Boolean), link: { label: "Open them", path: `/crm/client/${id}` } }) ? "Emailed you" : "The email didn't send" } : { result: "Would email you", detail: subject }; }
    if (st.kind === "draft") {
      x.body = render(st.text ?? "", f.vars, e.name); let how = "", cost = 0; const key = process.env.ANTHROPIC_API_KEY?.trim();
      if (st.use === "write" && key) { const got = (await claudeText({ apiKey: key, label: "client workflow", system: `${render(st.prompt ?? "", f.vars)} ${CLIENT_RULES(f.vars)}`, user: [`Customer: ${e.name || "not given"}`, e.about && `What happened: ${e.about.slice(0, 800)}`].filter(Boolean).join("\n"), maxTokens: 400, timeoutMs: 25_000, onUsage: (i, o) => { cost += callCost(i, o); } }).catch(() => "")).trim(); if (got && got.length < 600 && !copyProblem(got) && !autoLock(got).some(w => !autoLock(x.body).includes(w))) { x.body = got; how = ". AI wrote it"; } else how = ". AI couldn't, so it used the fallback"; }
      return { result: `Wrote it${how}`, detail: x.body, cost };
    }
    // send
    const channel = st.use === "google" ? "google_post" : "text", l = await line(), stop = clientGate(channel, x.body, await facts(l, e.phone)); if (stop.length) return { result: "Stopped by the send check", detail: stop.join(" "), end: "blocked" };
    const wait = clientWaits(channel, x.body, x.asked, level, f.trigger); if (!live) return { result: channel === "google_post" ? "Would hand you the post" : wait.length ? "Would wait for you" : "Could go out by itself on Auto", detail: wait.join(". ") };
    const auto = level === "auto" && !wait.length, [m] = rows(await sql`INSERT INTO public.client_flow_messages (owner_id, client_id, run_id, trigger, channel, customer_name, customer_phone, body, original_body, photo_ref, reason, status, approved_by, decided_at) VALUES (${owner}, ${id}::uuid, ${runId}::uuid, ${f.trigger}, ${channel}, ${e.name}, ${e.phone}, ${x.body}, ${x.body}, ${x.photo}, ${wait.join(". ")}, ${auto ? "approved" : "waiting"}, ${auto ? "auto" : ""}, ${auto ? new Date().toISOString() : null}::timestamptz) RETURNING id`);
    if (!auto) return { result: "Waiting for your OK", detail: wait.join(". "), sent: true }; const r = await deliver(s(m.id)); return { result: r === "sent" ? `Texted ${to}` : r === "later" ? "Goes out in the morning" : "Didn't send", sent: r !== "failed", ...(r === "failed" ? { end: "failed" as const } : {}) };
  };
  /** Sends one approved text. It's claimed first so it can't go twice, and everything that could stop it is asked again. */
  const deliver = async (msg: string): Promise<"sent" | "later" | "failed"> => {
    const [m] = rows(await sql`SELECT m.*, f.level, e.at AS happened FROM public.client_flow_messages m JOIN public.client_flow_runs r ON r.id = m.run_id AND r.client_id = m.client_id JOIN public.client_flows f ON f.id = r.flow_id AND f.client_id = r.client_id JOIN public.client_flow_events e ON e.id = r.event_id AND e.client_id = r.client_id WHERE m.id = ${msg}::uuid AND m.owner_id = ${owner} AND m.client_id = ${id}::uuid AND m.status = 'approved' AND m.channel = 'text'`); if (!m) return "failed";
    const back = async (why: string) => { await sql`UPDATE public.client_flow_messages SET status = 'waiting', approved_by = '', decided_at = NULL, reason = ${why} WHERE id = ${msg}::uuid AND client_id = ${id}::uuid AND status = 'approved'`; return "later" as const; }, body = s(m.body), l = await line();
    if (m.approved_by === "auto" && m.level !== "auto") return back("The workflow isn't on Auto anymore"); if (m.approved_by === "auto" && autoLock(body).length) return back(autoLock(body)[0]);
    // Answering someone who just called is fine at any hour. Anything later keeps to 8 AM to 8 PM where they are.
    if (Date.now() - Date.parse(iso(m.happened)!) > 6e5 && !inTextingHours(l?.setup.timezone || TZ)) return "later"; const no = clientGate("text", body, await facts(l, s(m.customer_phone))); if (no.length) return back(no.join(" "));
    if (!rows(await sql`UPDATE public.client_flow_messages SET status = 'sending' WHERE id = ${msg}::uuid AND client_id = ${id}::uuid AND status = 'approved' RETURNING id`).length) return "failed";
    const ok = await (send ?? overTheirLine(sql, owner))({ projectId: l!.projectId, phone: s(m.customer_phone), name: s(m.customer_name), body }).catch(() => false);
    await sql`UPDATE public.client_flow_messages SET status = ${ok ? "sent" : "failed"}, sent_at = ${ok ? new Date().toISOString() : null}::timestamptz WHERE id = ${msg}::uuid AND client_id = ${id}::uuid AND status = 'sending'`;
    // One review ask per customer, ever, whichever part of Cinder asked.
    if (ok && m.trigger === "job_done") await sql`INSERT INTO public.client_reviews (owner_id, project_id, customer_phone, customer_name) SELECT ${owner}, p.id, ${s(m.customer_phone)}, ${s(m.customer_name)} FROM public.projects p WHERE p.id = ${l!.projectId}::uuid AND p.contact_id = ${id}::uuid AND p.owner_id = ${owner}`; return ok ? "sent" : "failed";
  };
  const carry = async (f: FlowRow, e: Event, runId: string, level: Level, from?: { step: string; state: State; replied: boolean }): Promise<Ran> => {
    const steps = stepsOf(f.def), x: State = from?.state ?? { body: "", photo: "", asked: false, seq: 0, been: [], since: "", reply: false }; let at: string | undefined = from?.step ?? f.def.start, resume = from, wrote = false, spent = 0, last = "";
    const finish = async (status: string, outcome: string) => { await sql`UPDATE public.client_flow_runs SET status = ${status}, outcome = ${outcome}, cost = cost + ${spent}, state = NULL, wake_at = NULL, finished_at = now() WHERE id = ${runId}::uuid AND client_id = ${id}::uuid`; return { status, wrote }; };
    try {
      while (at) {
        const st: ClientStep | undefined = steps[at]; if (!st) throw new Error(`There's no step called ${at}`); let r: Say; if (resume) { r = resume.state.reply ? (resume.replied ? { result: "They answered", next: st.yes } : { result: "No answer in time", next: st.no }) : { result: "The wait is over" }; resume = undefined; } else { if (x.been.includes(at)) throw new Error("It went in a circle"); x.been.push(at); r = await step(f, e, runId, level, x, st); }
        spent += r.cost ?? 0; if (r.sent) wrote = true; last = st.kind === "stop" ? st.label : r.result; await sql`INSERT INTO public.client_flow_steps (owner_id, client_id, run_id, seq, step_id, kind, label, result, detail, cost) VALUES (${owner}, ${id}::uuid, ${runId}::uuid, ${++x.seq}, ${at}, ${st.kind}, ${st.label}, ${r.result}, ${(r.detail ?? "").slice(0, 2000)}, ${r.cost ?? 0})`;
        if (r.wait) { x.since = new Date().toISOString(); x.reply = r.wait.reply; await sql`UPDATE public.client_flow_runs SET status = 'waiting', outcome = ${last}, cost = cost + ${spent}, wake_at = now() + make_interval(days => ${r.wait.days}), wake_step = ${at}, state = ${JSON.stringify(x)}::jsonb WHERE id = ${runId}::uuid AND client_id = ${id}::uuid`; return { status: "waiting", wrote }; }
        if (r.end) return await finish(r.end, last); at = r.next ?? st.next;
      }
      return await finish("done", last);
    } catch (err) { console.error("Client workflow failed", err instanceof Error ? err.message.slice(0, 200) : err); return finish("failed", "Stopped halfway"); }
  };
  const eventRow = (r: Row): Event => ({ id: s(r.id), trigger: r.trigger as ClientTrigger, name: s(r.customer_name), phone: s(r.customer_phone), about: s(r.about), ref: s(r.ref), at: iso(r.at)! });

  return {
    id, name, line, flows, newPhoto,
    /** What's already known, so deploying is one click. Nothing here is guessed: a blank with no answer on file stays empty. */
    async known(): Promise<Vars> {
      const l = await line(), [k] = rows(await sql`SELECT k.setup FROM public.client_sites k JOIN public.website_leads w ON w.id = k.lead_id WHERE w.owner_id = ${owner} AND w.contact_id = ${id}::uuid ORDER BY k.created_at DESC LIMIT 1`), site = ((parse(k?.setup) ?? {}) as Setup), [had] = rows(await sql`SELECT vars FROM public.client_flows WHERE owner_id = ${owner} AND client_id = ${id}::uuid ORDER BY created_at DESC LIMIT 1`), mine = ((parse(had?.vars) ?? {}) as Vars), o = l?.setup ?? {};
      return { business_name: mine.business_name || o.display_name || name, city: mine.city || s(who.location).split(",")[0].trim(), booking_url: mine.booking_url || o.booking_link || "", tone: mine.tone || "Friendly", hours: mine.hours || o.hours || site.hours || "", phone: nice(mine.phone || o.texting_number || site.phone || s(who.phone)), review_url: mine.review_url || o.review_link || "" };
    },
    /** A copy of a blueprint that belongs to this client only. Always starts in Shadow. */
    async deploy(blueprintId: string, vars: unknown): Promise<{ ok: true; id: string } | { error: string; field?: VarKey }> {
      const [b] = ID.test(blueprintId) ? rows(await sql`SELECT id, name, trigger, definition, version FROM public.client_blueprints WHERE id = ${blueprintId}::uuid AND owner_id = ${owner} AND archived_at IS NULL`) : []; if (!b || !isClientTrigger(b.trigger)) return { error: "That blueprint isn't here anymore." };
      const d = parse(b.definition) as Definition, v = cleanVars(vars, blanks(d)); if ("error" in v) return v; const bad = blueprintProblem(b.trigger, d) || Object.values(stepsOf(d)).map(st => (st.kind === "draft" ? copyProblem(render(st.text ?? "", v.ok, "Sam")) : "")).find(Boolean); if (bad) return { error: bad };
      const [f] = rows(await sql`INSERT INTO public.client_flows (owner_id, client_id, blueprint_id, blueprint_version, name, trigger, definition, vars, level) VALUES (${owner}, ${id}::uuid, ${s(b.id)}::uuid, ${n(b.version)}, ${s(b.name)}, ${b.trigger}, ${JSON.stringify(d)}::jsonb, ${JSON.stringify(v.ok)}::jsonb, 'shadow') ON CONFLICT (client_id, blueprint_id) WHERE archived_at IS NULL DO NOTHING RETURNING id`); return f ? { ok: true, id: s(f.id) } : { error: `${name} already has ${s(b.name)}.` };
    },
    /** Changing the blanks never changes the level. */
    async setVars(flowId: string, vars: unknown): Promise<{ ok: true } | { error: string; field?: VarKey }> {
      const f = (await flows()).find(x => x.id === flowId); if (!f) return { error: "That workflow isn't here." }; const v = cleanVars(vars, blanks(f.def)); if ("error" in v) return v; await sql`UPDATE public.client_flows SET vars = ${JSON.stringify(v.ok)}::jsonb WHERE id = ${flowId}::uuid AND owner_id = ${owner} AND client_id = ${id}::uuid`; return { ok: true };
    },
    async setLevel(flowId: string, level: Level): Promise<{ ok: true } | { error: string }> {
      const f = (await flows()).find(x => x.id === flowId); if (!f) return { error: "That workflow isn't here." }; if (LIVE(level) && needsNumber(f.trigger) && !(await line())?.setup.texting_number) return { error: `${name} has no business number connected yet, so it can only run in Shadow.` };
      await sql`UPDATE public.client_flows SET level = ${level}, level_changed_at = now() WHERE id = ${flowId}::uuid AND owner_id = ${owner} AND client_id = ${id}::uuid`; return { ok: true };
    },
    async archive(flowId: string): Promise<boolean> { return ID.test(flowId) && rows(await sql`UPDATE public.client_flows SET archived_at = now(), level = 'off' WHERE id = ${flowId}::uuid AND owner_id = ${owner} AND client_id = ${id}::uuid AND archived_at IS NULL RETURNING id`).length > 0; },
    /** Something happened at this client's business. Each of their workflows that listens for it runs once. `took` is true when one of them has the customer covered. */
    async event(e: ClientEvent): Promise<{ ran: number; took: boolean }> {
      const mine = (await flows(e.trigger)).filter(f => f.level !== "off"); if (!mine.length) return { ran: 0, took: false };
      await sql`INSERT INTO public.client_flow_events (owner_id, client_id, trigger, event_key, customer_name, customer_phone, about, ref) VALUES (${owner}, ${id}::uuid, ${e.trigger}, ${e.key}, ${(e.name ?? "").slice(0, 120)}, ${(e.phone ?? "").slice(0, 40)}, ${(e.about ?? "").slice(0, 2000)}, ${e.ref ?? ""}) ON CONFLICT (client_id, event_key) DO NOTHING`;
      const [ev] = rows(await sql`SELECT * FROM public.client_flow_events WHERE owner_id = ${owner} AND client_id = ${id}::uuid AND event_key = ${e.key}`), x = eventRow(ev); let ran = 0, took = false;
      for (const f of mine) { const [r] = rows(await sql`INSERT INTO public.client_flow_runs (owner_id, client_id, flow_id, event_id, level) VALUES (${owner}, ${id}::uuid, ${f.id}::uuid, ${x.id}::uuid, ${f.level}) ON CONFLICT (flow_id, event_id) DO NOTHING RETURNING id`); if (!r) continue; ran++; const got = await carry(f, x, s(r.id), f.level); if (LIVE(f.level) && got.wrote) took = true; } return { ran, took };
    },
    /** Runs whose wait is over, or whose customer just answered. Carries on at the lower of the level it started on and the level now. */
    async wake(phone = ""): Promise<number> {
      const d = digits10(phone); let woke = 0; const due = rows(d.length === 10 ? await sql`SELECT r.id FROM public.client_flow_runs r JOIN public.client_flow_events e ON e.id = r.event_id AND e.client_id = r.client_id WHERE r.owner_id = ${owner} AND r.client_id = ${id}::uuid AND r.wake_at IS NOT NULL AND r.state->>'reply' = 'true' AND right(regexp_replace(e.customer_phone, '[^0-9]', '', 'g'), 10) = ${d} LIMIT 20` : await sql`SELECT id FROM public.client_flow_runs WHERE owner_id = ${owner} AND client_id = ${id}::uuid AND wake_at <= now() ORDER BY wake_at LIMIT 20`);
      for (const w of due) {
        const [r] = rows(await sql`UPDATE public.client_flow_runs SET wake_at = NULL, status = 'running' WHERE id = ${s(w.id)}::uuid AND client_id = ${id}::uuid AND wake_at IS NOT NULL RETURNING id, flow_id, event_id, level, state, wake_step`); if (!r) continue; woke++;
        const [f] = rows(await sql`SELECT id, name, trigger, level, definition, vars, archived_at FROM public.client_flows WHERE id = ${s(r.flow_id)}::uuid AND client_id = ${id}::uuid`), [e] = rows(await sql`SELECT * FROM public.client_flow_events WHERE id = ${s(r.event_id)}::uuid AND client_id = ${id}::uuid`), level = lower(r.level as Level, f.level as Level);
        if (f.archived_at || !LIVE(level)) { await sql`UPDATE public.client_flow_runs SET status = 'done', outcome = 'Turned down while it waited', state = NULL, finished_at = now() WHERE id = ${s(r.id)}::uuid AND client_id = ${id}::uuid`; continue; }
        const state = parse(r.state) as State, ev = eventRow(e); await carry(flowRow(f), ev, s(r.id), level, { step: s(r.wake_step), state, replied: !!phone || (state.reply && await answered(ev.phone, state.since)) });
      } return woke;
    },
    /** His call on a message waiting for him. A Google post is his to put up, so "posted" is him saying it's there. */
    async decide(msg: string, action: "approve" | "skip" | "posted", body?: string): Promise<{ ok: true; say: string } | { error: string }> {
      if (!ID.test(msg)) return { error: "That one isn't here." }; if (action === "skip") return rows(await sql`UPDATE public.client_flow_messages SET status = 'skipped', decided_at = now() WHERE id = ${msg}::uuid AND owner_id = ${owner} AND client_id = ${id}::uuid AND status IN ('waiting', 'approved') RETURNING id`).length ? { ok: true, say: "Skipped" } : { error: "That one was already handled." };
      const [m] = rows(await sql`SELECT channel, body FROM public.client_flow_messages WHERE id = ${msg}::uuid AND owner_id = ${owner} AND client_id = ${id}::uuid AND status = 'waiting'`); if (!m) return { error: "That one was already handled." }; const text = (body ?? s(m.body)).trim().slice(0, 1500), bad = text ? copyProblem(text) : "The message is empty."; if (bad) return { error: bad };
      if ((m.channel === "google_post") !== (action === "posted")) return { error: m.channel === "google_post" ? "Post it, then say it's posted." : "Approve it to send it." };
      if (action === "posted") { await sql`UPDATE public.client_flow_messages SET status = 'sent', approved_by = 'sam', body = ${text}, decided_at = now(), sent_at = now() WHERE id = ${msg}::uuid AND client_id = ${id}::uuid AND status = 'waiting'`; return { ok: true, say: "Marked posted" }; }
      await sql`UPDATE public.client_flow_messages SET status = 'approved', approved_by = 'sam', body = ${text}, decided_at = now() WHERE id = ${msg}::uuid AND client_id = ${id}::uuid AND status = 'waiting'`; const r = await deliver(msg);
      if (r === "sent") return { ok: true, say: "Sent" }; const [now] = rows(await sql`SELECT status, reason FROM public.client_flow_messages WHERE id = ${msg}::uuid AND client_id = ${id}::uuid`); return now?.status === "approved" ? { ok: true, say: "Goes out in the morning" } : { error: s(now?.reason) || "It didn't send. Check their number." };
    },
    /** Approved texts that were waiting for daytime. */
    async flush(): Promise<number> { let k = 0; for (const m of rows(await sql`SELECT id FROM public.client_flow_messages WHERE owner_id = ${owner} AND client_id = ${id}::uuid AND status = 'approved' AND channel = 'text' ORDER BY decided_at LIMIT 40`)) if (await deliver(s(m.id)) === "sent") k++; return k; },
    /** True when one of their own workflows handles this for real, so the older code that did it steps aside. */
    async covers(trigger: ClientTrigger): Promise<boolean> { return (await flows(trigger)).some(f => LIVE(f.level)); },
    async activity(days = 7): Promise<Activity> { return activity(sql, owner, id, days); },
  };
}
export type Tenant = NonNullable<Awaited<ReturnType<typeof tenant>>>;

/** The client runtime's own sender: their number, the opt-out line, their do-not-text list, and logged on the conversation. */
const overTheirLine = (sql: Sql, owner: string): Sender => async m => {
  const run = await import("@/lib/client-runtime-run"), db = sql as unknown as Parameters<typeof run.clientById>[0], c = await run.clientById(db, owner, m.projectId); if (!c?.setup.texting_number) return false; const t = await run.thread(db, c, m.phone, "workflow"); if (t.status === "opted_out") return false; return run.sendToCustomer(db, c, t.id, m.phone, m.body, "ai");
};

// ---- where events come from
/** Something happened on a client's phone line. Never throws, so the call or text that set it off always finishes the old way if this can't. */
export async function lineEvent(sql: Sql, owner: string, projectId: string, e: ClientEvent): Promise<boolean> {
  try { const [p] = rows(await sql`SELECT contact_id FROM public.projects WHERE id = ${projectId}::uuid AND owner_id = ${owner} AND contact_id IS NOT NULL`); const t = p ? await tenant(sql, owner, s(p.contact_id)) : null; if (!t) return false; if (e.trigger === "customer_text") await t.wake(e.phone); return (await t.event(e)).took; } catch (err) { console.error("Client workflow skipped", err instanceof Error ? err.message.slice(0, 200) : err); return false; }
}
/** True when a client's own workflow has this covered. If it can't be read, the older code keeps going. */
export async function lineCovered(sql: Sql, owner: string, projectId: string, trigger: ClientTrigger): Promise<boolean> {
  return rows(await sql`SELECT 1 FROM public.client_flows f JOIN public.projects p ON p.contact_id = f.client_id AND p.owner_id = f.owner_id WHERE f.owner_id = ${owner} AND p.id = ${projectId}::uuid AND f.client_id = p.contact_id AND f.trigger = ${trigger} AND f.level IN ('approval', 'auto') AND f.archived_at IS NULL LIMIT 1`.catch(() => [])).length > 0;
}
const weekOf = (d: Date) => { const x = new Date(d.toLocaleDateString("en-CA", { timeZone: TZ }) + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10); };
/** A few times a day: quotes that went quiet, jobs that finished, this week's photo, waits that are over, and texts that were waiting for morning. One client at a time, and one failing never stops the next. */
export async function sweepClients(sql: Sql, owner: string, now = new Date(), send?: Sender): Promise<{ clients: number; ran: number; woke: number; sent: number }> {
  const out = { clients: 0, ran: 0, woke: 0, sent: 0 };
  for (const c of rows(await sql`SELECT DISTINCT client_id FROM public.client_flows WHERE owner_id = ${owner} AND archived_at IS NULL AND level <> 'off' LIMIT 500`)) {
    try {
      const t = await tenant(sql, owner, s(c.client_id), send); if (!t) continue; out.clients++; const has = new Set((await t.flows()).filter(f => f.level !== "off").map(f => f.trigger)), fire = async (e: ClientEvent) => { out.ran += (await t.event(e)).ran; };
      if (has.has("quote_quiet")) for (const q of rows(await sql`SELECT q.id, q.customer_name, q.customer_phone FROM public.client_quotes q JOIN public.projects p ON p.id = q.project_id AND p.owner_id = q.owner_id WHERE q.owner_id = ${owner} AND p.contact_id = ${t.id}::uuid AND q.status = 'open' AND q.kind = 'quote' AND NOT q.chase_paused AND (q.valid_until IS NULL OR q.valid_until >= current_date) AND q.sent_on <= current_date - ${QUIET_DAYS}::int AND q.sent_on > current_date - 30 ORDER BY q.sent_on LIMIT 50`)) await fire({ trigger: "quote_quiet", key: `quote:${s(q.id)}`, name: s(q.customer_name), phone: s(q.customer_phone), about: "They got a quote and haven't answered it." });
      if (has.has("job_done")) for (const j of rows(await sql`SELECT t.id, t.customer_name, t.customer_phone, greatest(coalesce(t.job_steps->>'installed', ''), coalesce(t.job_steps->>'walk', '')) AS day FROM public.client_threads t JOIN public.projects p ON p.id = t.project_id AND p.owner_id = t.owner_id WHERE t.owner_id = ${owner} AND p.contact_id = ${t.id}::uuid AND t.stage = 'won' AND t.hidden_at IS NULL AND t.status <> 'opted_out' AND greatest(coalesce(t.job_steps->>'installed', ''), coalesce(t.job_steps->>'walk', '')) >= (current_date - 7)::text
        AND NOT EXISTS (SELECT 1 FROM public.client_reviews r WHERE r.project_id = t.project_id AND right(regexp_replace(r.customer_phone, '[^0-9]', '', 'g'), 10) = right(regexp_replace(t.customer_phone, '[^0-9]', '', 'g'), 10)) LIMIT 50`)) await fire({ trigger: "job_done", key: `job:${s(j.id)}:${s(j.day)}`, name: s(j.customer_name), phone: s(j.customer_phone), about: "Their job was just finished." });
      if (has.has("weekly_photo")) { const ref = await t.newPhoto(); if (ref) await fire({ trigger: "weekly_photo", key: `week:${weekOf(now)}`, ref }); } out.woke += await t.wake(); out.sent += await t.flush();
    } catch (e) { console.error("A client's workflows were skipped", e instanceof Error ? e.message.slice(0, 200) : e); }
  } return out;
}

// ---- what Cinder did for one client
export type ActivityKind = "call" | "booking" | "quote" | "review" | "post" | "answer" | "change";
export type ActivityItem = { kind: ActivityKind; who: string; detail: string; at: string };
export type Activity = { items: ActivityItem[]; counts: Partial<Record<ActivityKind, number>>; checks: { looked: number; up: number } };
/** Read only from things that really went out or got saved. Shadow runs, drafts and failed texts are never in it. Customers are a first name or the end of a number. */
async function activity(sql: Sql, owner: string, id: string, days: number): Promise<Activity> {
  const [all, [c]] = await Promise.all([sql`WITH mine AS (SELECT p.id FROM public.projects p WHERE p.owner_id = ${owner} AND p.contact_id = ${id}::uuid)
      SELECT CASE m.trigger WHEN 'missed_call' THEN 'call' WHEN 'quote_quiet' THEN 'quote' WHEN 'weekly_photo' THEN 'post' ELSE 'answer' END AS kind, m.customer_name AS name, m.customer_phone AS phone, CASE WHEN m.trigger = 'weekly_photo' THEN m.body ELSE '' END AS detail, m.sent_at AS at FROM public.client_flow_messages m WHERE m.owner_id = ${owner} AND m.client_id = ${id}::uuid AND m.status = 'sent' AND m.trigger <> 'job_done'
      UNION ALL SELECT 'call', t.customer_name, t.customer_phone, '', x.at FROM public.client_texts x JOIN public.client_threads t ON t.id = x.thread_id WHERE t.project_id IN (SELECT id FROM mine) AND x.direction = 'out' AND x.ok AND x.author = 'template' AND x.status NOT IN ('failed', 'undelivered') AND EXISTS (SELECT 1 FROM public.client_texts b WHERE b.thread_id = t.id AND b.author = 'system' AND b.body LIKE 'Missed call%' AND b.at <= x.at AND b.at > x.at - interval '2 minutes')
      UNION ALL SELECT 'booking', t.customer_name, t.customer_phone, to_char(a.starts_at AT TIME ZONE ${TZ}, 'FMMon FMDD'), a.created_at FROM public.client_appointments a JOIN public.client_threads t ON t.id = a.thread_id WHERE a.project_id IN (SELECT id FROM mine) AND a.status <> 'canceled'
      UNION ALL SELECT 'quote', q.customer_name, q.customer_phone, '', q.last_step_at FROM public.client_quotes q WHERE q.project_id IN (SELECT id FROM mine) AND q.steps_sent > 0 AND q.last_step_at IS NOT NULL
      UNION ALL SELECT 'review', r.customer_name, r.customer_phone, '', r.sent_at FROM public.client_reviews r WHERE r.project_id IN (SELECT id FROM mine)
      UNION ALL SELECT 'change', '', '', e.body, e.done_at FROM public.client_edits e JOIN public.client_sites k ON k.id = e.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE l.owner_id = ${owner} AND l.contact_id = ${id}::uuid AND e.status = 'done' AND e.done_at IS NOT NULL ORDER BY at DESC LIMIT 400`,
    sql`SELECT count(*)::int AS looked, count(*) FILTER (WHERE x.up)::int AS up FROM public.client_site_checks x JOIN public.client_sites k ON k.id = x.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE l.owner_id = ${owner} AND l.contact_id = ${id}::uuid AND x.at > now() - make_interval(days => ${days})`]) as [Row[], Row[]];
  const from = Date.now() - days * 864e5, items = all.filter(r => r.at && Date.parse(iso(r.at)!) >= from).map(r => { const d = digits10(s(r.phone)), f = s(r.name).trim().split(/\s+/)[0]; return { kind: r.kind as ActivityKind, who: f || (d ? `number ending ${d.slice(-2)}` : ""), detail: s(r.detail).slice(0, 160), at: iso(r.at)! }; }), counts: Activity["counts"] = {}; for (const i of items) counts[i.kind] = (counts[i.kind] ?? 0) + 1; return { items: items.slice(0, 40), counts, checks: { looked: n(c?.looked), up: n(c?.up) } };
}

// ---- Sam's own view across his clients
/** A number the way people write it, since customers read it. */
const nice = (p: string) => { const d = digits10(p); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p; };
/** `ai` means AI writes a new one each time and these words are the backup. */
export type Said = { text: string; ai: boolean };
export type BlueprintRow = { id: string; key: string; name: string; line: string; trigger: ClientTrigger; tells: string[]; words: Said[]; needs: VarKey[]; starter: boolean; from: string; clients: string[] };
export type ClientFlowRow = { id: string; blueprintId: string; clientId: string; client: string; name: string; trigger: ClientTrigger; level: Level; vars: Vars; needs: VarKey[]; tells: string[]; words: Said[]; runs: number; last: string | null; said: string; cost: number; ready: boolean };
export type ClientMessageRow = { id: string; clientId: string; client: string; flow: string; channel: "text" | "google_post"; to: string; body: string; photo: string; reason: string; at: string; status: string };
export type ClientRunRow = { id: string; clientId: string; client: string; flow: string; level: Level; status: string; outcome: string; who: string; at: string; steps: { label: string; result: string; detail: string }[] };
export type Desk = { blueprints: BlueprintRow[]; clients: { id: string; name: string; number: boolean }[]; flows: ClientFlowRow[]; waiting: ClientMessageRow[]; runs: ClientRunRow[] };
export async function loadDesk(sql: Sql, owner: string, only: string | null = null): Promise<Desk> {
  await ensureBlueprints(sql, owner);
  const [b, c, f, m, r] = await Promise.all([sql`SELECT * FROM public.client_blueprints WHERE owner_id = ${owner} AND archived_at IS NULL ORDER BY created_at, id`,
    sql`SELECT c.id, coalesce(nullif(c.company, ''), trim(concat_ws(' ', c.first_name, c.last_name))) AS name, EXISTS (SELECT 1 FROM public.projects p JOIN public.client_ops o ON o.project_id = p.id WHERE p.owner_id = c.owner_id AND p.contact_id = c.id AND coalesce(o.setup->>'texting_number', '') <> '') AS number FROM public.contacts c WHERE c.owner_id = ${owner} AND (${only}::uuid IS NULL OR c.id = ${only}::uuid)
      AND (EXISTS (SELECT 1 FROM public.projects p WHERE p.owner_id = c.owner_id AND p.contact_id = c.id) OR EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND l.stage <> 'lost' AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL))) ORDER BY 2 LIMIT 500`,
    sql`SELECT f.*, coalesce(nullif(c.company, ''), c.first_name) AS client, (SELECT count(*)::int FROM public.client_flow_runs r WHERE r.client_id = f.client_id AND r.flow_id = f.id AND r.started_at > now() - interval '30 days') AS runs, x.started_at AS last, x.outcome AS said, (SELECT coalesce(sum(r.cost), 0)::float FROM public.client_flow_runs r WHERE r.client_id = f.client_id AND r.flow_id = f.id) AS cost FROM public.client_flows f JOIN public.contacts c ON c.id = f.client_id AND c.owner_id = f.owner_id
      LEFT JOIN LATERAL (SELECT r.started_at, r.outcome FROM public.client_flow_runs r WHERE r.client_id = f.client_id AND r.flow_id = f.id ORDER BY r.started_at DESC LIMIT 1) x ON true WHERE f.owner_id = ${owner} AND f.archived_at IS NULL AND (${only}::uuid IS NULL OR f.client_id = ${only}::uuid) ORDER BY client, f.created_at LIMIT 1000`,
    sql`SELECT m.*, coalesce(nullif(c.company, ''), c.first_name) AS client, f.name AS flow FROM public.client_flow_messages m JOIN public.contacts c ON c.id = m.client_id AND c.owner_id = m.owner_id JOIN public.client_flow_runs r ON r.id = m.run_id AND r.client_id = m.client_id JOIN public.client_flows f ON f.id = r.flow_id AND f.client_id = r.client_id WHERE m.owner_id = ${owner} AND (${only}::uuid IS NULL OR m.client_id = ${only}::uuid) AND m.status IN ('waiting', 'approved') ORDER BY m.created_at LIMIT 200`,
    sql`SELECT r.id, r.client_id, r.level, r.status, r.outcome, r.started_at, coalesce(nullif(c.company, ''), c.first_name) AS client, f.name AS flow, e.customer_name, e.customer_phone, (SELECT coalesce(json_agg(json_build_object('label', t.label, 'result', t.result, 'detail', t.detail) ORDER BY t.seq), '[]') FROM public.client_flow_steps t WHERE t.client_id = r.client_id AND t.run_id = r.id) AS steps FROM public.client_flow_runs r JOIN public.contacts c ON c.id = r.client_id AND c.owner_id = r.owner_id JOIN public.client_flows f ON f.id = r.flow_id AND f.client_id = r.client_id JOIN public.client_flow_events e ON e.id = r.event_id AND e.client_id = r.client_id WHERE r.owner_id = ${owner} AND (${only}::uuid IS NULL OR r.client_id = ${only}::uuid) ORDER BY r.started_at DESC LIMIT 60`]) as Row[][];
  const have = new Map(c.map(x => [s(x.id), x.number === true])), starter = new Set(STARTERS.map(x => x.key)), words = (d: Definition) => Object.values(stepsOf(d)).filter(x => x.kind === "draft").map(x => ({ text: x.text ?? "", ai: x.use === "write" }));
  return { clients: c.map(x => ({ id: s(x.id), name: s(x.name), number: x.number === true })),
    blueprints: b.map(x => { const d = parse(x.definition) as Definition, t = x.trigger as ClientTrigger; return { id: s(x.id), key: s(x.key), name: s(x.name), line: s(x.line), trigger: t, tells: tells(t, d), words: words(d), needs: blanks(d), starter: starter.has(s(x.key)), from: s(x.source_flow), clients: f.filter(y => s(y.blueprint_id) === s(x.id)).map(y => s(y.client_id)) }; }),
    flows: f.map(x => { const d = parse(x.definition) as Definition, t = x.trigger as ClientTrigger; return { id: s(x.id), blueprintId: s(x.blueprint_id), clientId: s(x.client_id), client: s(x.client), name: s(x.name), trigger: t, level: isLevel(x.level) ? x.level : "shadow", vars: (parse(x.vars) ?? {}) as Vars, needs: blanks(d), tells: tells(t, d), words: words(d), runs: n(x.runs), last: iso(x.last), said: s(x.said), cost: n(x.cost), ready: !needsNumber(t) || !!have.get(s(x.client_id)) }; }),
    waiting: m.map(x => ({ id: s(x.id), clientId: s(x.client_id), client: s(x.client), flow: s(x.flow), channel: x.channel as "text", to: s(x.customer_name) || s(x.customer_phone), body: s(x.body), photo: s(x.photo_ref), reason: s(x.reason), at: iso(x.created_at)!, status: s(x.status) })),
    runs: r.map(x => ({ id: s(x.id), clientId: s(x.client_id), client: s(x.client), flow: s(x.flow), level: x.level as Level, status: s(x.status), outcome: s(x.outcome), who: s(x.customer_name) || s(x.customer_phone), at: iso(x.started_at)!, steps: parse(x.steps) as ClientRunRow["steps"] })) };
}
/** Makes a blueprint out of one of Cinder's own workflows, from the version in force. */
export async function saveBlueprint(sql: Sql, owner: string, flowKey: string, name: string, f: { name: string; line: string; trigger: Parameters<typeof toBlueprint>[0]["trigger"]; def: Definition }): Promise<{ id: string; dropped: string[] } | { error: string }> {
  const b = toBlueprint(f); if ("error" in b) return b; const title = name.trim().slice(0, 48) || f.name, key = "f_" + flowKey.replace(/^c_/, "").slice(0, 36);
  const [r] = rows(await sql`INSERT INTO public.client_blueprints AS x (owner_id, key, name, line, trigger, definition, source_flow) VALUES (${owner}, ${key}, ${title}, ${f.line.slice(0, 80)}, ${b.trigger}, ${JSON.stringify(b.def)}::jsonb, ${flowKey}) ON CONFLICT (owner_id, key) DO UPDATE SET name = excluded.name, line = excluded.line, trigger = excluded.trigger, definition = excluded.definition, version = x.version + 1, archived_at = NULL RETURNING id`); return { id: s(r.id), dropped: b.dropped };
}
/** Puts away one Sam made. Clients who already have a copy keep it. */
export const archiveBlueprint = async (sql: Sql, owner: string, id: string) => ID.test(id) && rows(await sql`UPDATE public.client_blueprints SET archived_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} AND source_flow <> '' AND archived_at IS NULL RETURNING id`).length > 0;
export { VARS, CLIENT_SAYS };
