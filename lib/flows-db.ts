// The runner. It walks a workflow one step at a time and writes down what each step decided. Takes the sql handle, so tests can run it on a local Postgres.
// Nothing here can send. The one step that reaches a client hands its message to the bot desk, after the send check.
import { wakeGrok } from "@/lib/agent-ping";
import { claudeText } from "@/lib/ai-text";
import { randomUUID } from "node:crypto";
import { copyProblem, personKey, type Channel } from "@/lib/bots";
import { saveMessage, type Sql } from "@/lib/bots-db";
import { assumptions, changed, cleanDef, editRules, gateSay, withGuard, compileRules, COMPILE_PROMPT, defProblem, readback, readMade, type Made } from "@/lib/flow-compile";
import { cleanOptions } from "@/lib/client-links";
import { hashToken, newSigningToken } from "@/lib/esign";
import { aiCost, callCost, FLOWS, flowFits, flowOf, flowProblem, fromMood, INTENT_NAME, intentOf, isLevel, isTrigger, LEVELS, mustWait, PROMPTS, promptKey, recapDraft, replyDraft, RULES, splitGate, TRIGGER_SAYS, vibeOf, VIBE_NAME, type Definition, type FlowKey, type Intent, type Level, type Step, type Trigger } from "@/lib/flows";
import { checkSends, hold } from "@/lib/gate-db";
import { holdFor, isSelling } from "@/lib/holds";
import { alertCopy, alertsDue, heat, strongest, type AlertKind, type Seen } from "@/lib/mockup-views";
import { BOOK } from "@/lib/newsletter";
import { siteOrigin } from "@/lib/newsletter-db";
import { sendAlert, type Alert } from "@/lib/notify";
import { firstOf, QUIET, quietDaysFrom, quietDraft, stepDue, type QuietStep } from "@/lib/quiet-followups";
import { quietLeads, writeQuiet, type QuietLead } from "@/lib/quiet-followups-db";
import { proofLine } from "@/lib/proof";
import { proofFor } from "@/lib/proof-db";
import { versionOf } from "@/lib/website-agreement";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());

export type FlowEvent = { trigger: Trigger; key: string; contactId: string | null; business: string; first: string; email: string; channel: Channel; personKey: string; url: string;
  text?: string; mood?: string; at?: string; heat?: AlertKind; seen?: Seen; phone?: string; quiet?: { lead: QuietLead; step: QuietStep }; leadId?: string | null; notes?: string; about?: string };
type Ctx = { intent: Intent | null; subject: string; body: string; link: string; madeLink: string; hadLink: boolean; calls: number; bad: "" | "blocked" | "failed"; facts: string; mustAsk: boolean; note: Note };
/** What one step read, was told, wrote back and cost. Kept so a run can be opened and understood later. */
type Note = { input: string; prompt: string; output: string; verdict: string; cost: number };
const noNote = (): Note => ({ input: "", prompt: "", output: "", verdict: "", cost: 0 });
type Said = { result: string; detail?: string; next?: string; wait?: { days: number; reply: boolean } };
export type Trace = { id: string; kind: string; label: string; result: string; detail: string } & Partial<Note>;
type Way = { sql: Sql; owner: string; level: Level; dry: boolean; flow?: FlowKey; run?: string };
/** Shadow and tests only write down. Approval and Auto do things. */
const live = (w: Way) => !w.dry && (w.level === "approval" || w.level === "auto");
const aiKey = () => process.env.ANTHROPIC_API_KEY?.trim() || "";

/** The five workflows, each starting in Shadow. A changed workflow is saved as a new version; the level he picked stays as it is. */
export async function ensureFlows(sql: Sql, owner: string): Promise<void> {
  const have = new Map(rows(await sql`SELECT key, version FROM public.automations WHERE owner_id = ${owner}`).map(r => [s(r.key), n(r.version)]));
  for (const f of FLOWS) {
    if ((have.get(f.key) ?? 0) >= f.version) continue; const bad = flowProblem(f.def); if (bad) throw new Error(`${f.key}: ${bad}`);
    const [a] = rows(await sql`INSERT INTO public.automations AS x (owner_id, key, version) VALUES (${owner}, ${f.key}, ${f.version}) ON CONFLICT (owner_id, key) DO UPDATE SET version = greatest(x.version, excluded.version) RETURNING id`);
    await sql`INSERT INTO public.automation_versions (owner_id, automation_id, version, definition, summary) VALUES (${owner}, ${s(a.id)}::uuid, ${f.version}, ${JSON.stringify(f.def)}::jsonb, 'First version') ON CONFLICT (automation_id, version) DO NOTHING`;
  }
}
export async function levelOf(sql: Sql, owner: string, key: FlowKey): Promise<Level> {
  const [r] = rows(await sql`SELECT level FROM public.automations WHERE owner_id = ${owner} AND key = ${key}`); return isLevel(r?.level) ? r.level : "shadow";
}
/** True when the engine does this job for real, so the older code that did it steps aside. If the tables can't be read, the older code keeps going. */
export const isLive = async (sql: Sql, owner: string, key: FlowKey) => levelOf(sql, owner, key).then(l => l === "approval" || l === "auto", () => false);
export async function setLevel(sql: Sql, owner: string, key: FlowKey, level: Level): Promise<boolean> {
  await ensureFlows(sql, owner); return rows(await sql`UPDATE public.automations SET level = ${level}, level_changed_at = now() WHERE owner_id = ${owner} AND key = ${key} RETURNING id`).length > 0;
}

// ---- the steps
const who = (e: FlowEvent) => e.business || e.first || e.email || e.personKey.replace(/^[a-z_]+:/, "") || "Someone";
const seenIt = (w: Way, e: FlowEvent) => isSelling(w.sql, w.owner, e.business, e.contactId);
/** What the AI is told for one step: Sam's words first, then the rules he can't take off. */
const told = (st: Step) => { const k = promptKey(st); return k ? `${st.prompt?.trim() || PROMPTS[k]} ${RULES(k, BOOK)}` : ""; };
/** One AI call. Everything it was told and everything it said is kept. "" means it couldn't answer, and every caller has something to fall back on. */
async function ask(w: Way, x: Ctx, st: Step, user: string): Promise<string> {
  x.note.prompt = told(st); x.note.input = user; if (w.dry) { x.calls++; return ""; } if (!aiKey()) return "";
  x.calls++; const got = await claudeText({ apiKey: aiKey(), label: "automation", system: x.note.prompt, user, maxTokens: 600, timeoutMs: 25_000, onUsage: (i, o) => { x.note.cost += callCost(i, o); } }).catch(() => ""); x.note.output = got; return got;
}
const fill = (text: string, e: FlowEvent) => text.replace(/\{first\}/gi, e.first || "there").replace(/\{business\}/gi, who(e)).trim();
/** Everything on file about them, and nothing else. This is all the research, scoring and writing steps ever see. */
async function factsOf(w: Way, e: FlowEvent): Promise<string> {
  const [c] = e.contactId ? rows(await w.sql`SELECT c.company, c.first_name, c.niche, c.location, c.website, c.status, (SELECT l.stage FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id ORDER BY l.updated_at DESC LIMIT 1) AS stage,
      (SELECT count(*)::int FROM public.mockup_views v JOIN public.website_leads l ON l.id = v.lead_id WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND NOT v.is_bot) AS opens, (SELECT count(*)::int FROM public.bot_events b WHERE b.owner_id = c.owner_id AND b.contact_id = c.id AND b.kind = 'reply') AS replies FROM public.contacts c WHERE c.id = ${e.contactId}::uuid AND c.owner_id = ${w.owner}`) : [];
  const [k] = e.contactId ? rows(await w.sql`SELECT decision_maker, timeline, budget, objections FROM public.contact_intel WHERE contact_id = ${e.contactId}::uuid AND owner_id = ${w.owner}`) : [], proof = c && c.status !== "client" ? await proofFor(w.sql, w.owner, s(c.niche)) : null;
  const last = rows(await w.sql`SELECT kind, body FROM public.bot_events WHERE owner_id = ${w.owner} AND kind IN ('sent', 'reply') AND body <> '' AND (person_key = ${e.personKey} OR (${e.contactId}::uuid IS NOT NULL AND contact_id = ${e.contactId}::uuid)) ORDER BY occurred_at DESC LIMIT 6`).reverse();
  return [`Business: ${who(e)}`, e.first && `First name: ${e.first}`, c?.niche && `Type: ${s(c.niche)}`, c?.location && `Where: ${s(c.location)}`, c && `Website now: ${s(c.website) || "none on file"}`, c && `Status: ${c.status === "client" ? "a paying client" : "a prospect"}${c.stage ? `, website ${s(c.stage)}` : ""}`, c && `Mockup opens: ${n(c.opens)}`, c && `Replies so far: ${n(c.replies)}`, k?.decision_maker && `Who decides: ${s(k.decision_maker)}`, k?.timeline && `When they want it: ${s(k.timeline)}`, k?.objections && `What's holding them back: ${s(k.objections)}`, proof && `Closest example to show them: ${proofLine(proof.site)}`,
    e.text && `What they wrote: ${e.text.slice(0, 1200)}`, e.about && `What happened: ${e.about.slice(0, 600)}`, ...last.map(m => `${m.kind === "sent" ? "Sam" : "Them"}: ${s(m.body).slice(0, 300)}`)].filter(Boolean).join("\n");
}
/** A score from the facts alone, for when there's no AI to ask. */
const plainScore = (facts: string) => Math.min(10, 3 + (/Replies so far: [1-9]/.test(facts) ? 2 : 0) + (/Mockup opens: [1-9]/.test(facts) ? 2 : 0) + (/Mockup opens: ([3-9]|\d\d)/.test(facts) ? 1 : 0) + (/Website now: none/.test(facts) ? 1 : 0) + (intentOf(/What they wrote: (.*)/.exec(facts)?.[1] ?? "") === "interested" ? 1 : 0));

const TESTS: Record<string, (w: Way, e: FlowEvent) => Promise<[boolean, string]>> = {
  warm: async (_w, e) => [!!e.seen && alertsDue(e.seen).length > 0, e.seen ? `${heat(e.seen)}. ${e.seen.opens} ${e.seen.opens === 1 ? "open" : "opens"}, ${e.seen.devices} ${e.seen.devices === 1 ? "device" : "devices"}, ${e.seen.dwell} seconds` : "No visits"],
  looked_today: async (_w, e) => [!!e.quiet?.lead.lookedToday, e.quiet?.lead.lookedToday ? "They opened it in the last 24 hours" : "Not in the last 24 hours"],
  unanswered: async (w, e) => { const [r] = rows(await w.sql`SELECT channel FROM public.bot_events WHERE owner_id = ${w.owner} AND kind = 'sent' AND occurred_at > ${e.at ?? new Date().toISOString()}::timestamptz AND (person_key = ${e.personKey} OR (${e.contactId}::uuid IS NOT NULL AND contact_id = ${e.contactId}::uuid)) LIMIT 1`); return [!r, r ? "Someone already wrote back" : "Nobody has written back"]; },
  open_deal: async (w, e) => { const l = await dealOf(w, e); return [!!l, l ? "Yes" : "No website deal yet, so there's nothing to sign"]; },
};
async function dealOf(w: Way, e: FlowEvent): Promise<Row | null> {
  if (!e.contactId) return null; return rows(await w.sql`SELECT id, company, name, stage, mockup_link, website_price FROM public.website_leads WHERE owner_id = ${w.owner} AND contact_id = ${e.contactId}::uuid AND stage NOT IN ('lost', 'paid', 'live') AND card_on_file_at IS NULL ORDER BY updated_at DESC LIMIT 1`)[0] ?? null;
}
const RUN: Record<Step["kind"], (w: Way, e: FlowEvent, x: Ctx, st: Step) => Promise<Said>> = {
  check: async (w, e, _x, st) => { const t = TESTS[st.use ?? ""]; if (!t) throw new Error(`No check called ${st.use}`); const [yes, detail] = await t(w, e); return { result: yes ? "Yes" : "No", detail, next: yes ? st.yes : st.no }; },
  vibe: async (_w, e, _x, st) => { const v = vibeOf(e.text ?? "", e.mood); return { result: v ? `Yes, it ${VIBE_NAME[v]}` : "No", detail: `"${(e.text ?? "").slice(0, 240)}"`, next: v ? st.yes : st.no }; },
  classify: async (w, e, x, st) => {
    x.note.input = (e.text ?? "").slice(0, 1200); let how = "From the words"; x.intent = fromMood(e.mood ?? ""); if (x.intent) how = "Grok sorted it"; else x.intent = intentOf(e.text ?? "");
    if (!x.intent && w.dry) { x.calls++; how = "Not clear from the words. AI reads these when it runs for real"; }
    else if (!x.intent && aiKey()) { const got = (await ask(w, x, st, (e.text ?? "").slice(0, 1200))).toLowerCase().trim(); x.intent = fromMood(got); if (x.intent) how = "AI read it"; }
    if (!x.intent) { x.intent = "question"; if (!w.dry) how = "Not clear, so it's treated as a question"; }
    return { result: INTENT_NAME[x.intent], detail: how, next: st.cases?.[x.intent] };
  },
  freeze: async (w, e) => { const name = who(e); if (!live(w)) return { result: "Would freeze them", detail: `Nothing automatic would reach ${name} until you hand them back` }; const r = await hold(w.sql, w.owner, name); if (!r.ok) throw new Error("There's no name to hold them by"); return { result: "Frozen", detail: `Nothing automatic reaches ${name} until you hand them back. Drafts waiting for them were dropped` }; },
  alert: async (w, e, x, st) => {
    const name = who(e), open = { label: "Open them", path: e.contactId ? `/crm/client/${e.contactId}` : "/crm/messages" };
    const a: Alert = st.use === "note" ? { subject: fill(st.text ?? "", e).slice(0, 160), lines: [...(e.text ? [`"${e.text.slice(0, 400)}"`] : []), ...(e.about ? [e.about.slice(0, 400)] : []), ...(x.facts ? [x.facts.slice(0, 600)] : [])], link: open } : st.use === "heat" && e.heat && e.seen ? { ...alertCopy(e.heat, name, e.seen, e.phone), link: { label: "Open Today", path: "/crm/needs-you" } } : st.use === "vibe" ? { subject: `${name} needs you, not a bot`, lines: [`Their reply ${VIBE_NAME[vibeOf(e.text ?? "", e.mood) ?? "confused"]}:`, `"${(e.text ?? "").slice(0, 400)}"`, "Everything automatic is off for them until you hand them back."], link: open } : { subject: `${name} wants to partner`, lines: [`"${(e.text ?? "").slice(0, 400)}"`], link: open };
    if (!live(w)) return { result: "Would email you", detail: a.subject }; if (await sendAlert(a)) return { result: "Emailed you", detail: a.subject }; x.bad = "failed"; return { result: "The email didn't send", detail: a.subject };
  },
  // Only ever fills an empty date. A day Sam picked himself stays.
  bump: async (w, e) => { if (!e.contactId) return { result: "No contact to move" }; if (!live(w)) return { result: "Would move them up" }; const r = rows(await w.sql`UPDATE public.contacts SET follow_up_at = (now() AT TIME ZONE 'America/Denver')::date, updated_at = now() WHERE id = ${e.contactId}::uuid AND owner_id = ${w.owner} AND follow_up_at IS NULL RETURNING id`); return { result: r.length ? "Moved to today" : "Already on your list" }; },
  snooze: async (w, e) => { if (!e.contactId) return { result: "No contact to set a date on" }; if (!live(w)) return { result: "Would set a date 30 days out" }; const r = rows(await w.sql`UPDATE public.contacts SET follow_up_at = (now() AT TIME ZONE 'America/Denver')::date + 30, updated_at = now() WHERE id = ${e.contactId}::uuid AND owner_id = ${w.owner} AND (follow_up_at IS NULL OR follow_up_at <= (now() AT TIME ZONE 'America/Denver')::date) RETURNING id`); return { result: r.length ? "Set for 30 days from now" : "You already have a date for them" }; },
  draft: async (w, e, x, st) => {
    if (st.use === "quiet") { const q = e.quiet!, d = quietDraft(q.step, q.lead); x.subject = d.subject; x.body = d.body; return { result: `Wrote the day ${q.step.replace("day_", "")} message`, detail: x.body }; }
    if (st.use === "recap") {
      let points: string[] = []; const notes = (e.notes ?? "").trim();
      if (notes) points = (await ask(w, x, st, notes.slice(0, 3000))).split("\n").map(l => l.replace(/^[-*•\d.)\s]+/, "").trim()).filter(l => l && l.length < 180).slice(0, 4);
      const d = recapDraft({ first: e.first, business: e.business, link: x.link, points, hasLink: x.hadLink }); x.subject = d.subject; x.body = d.body; return { result: "Wrote the recap", detail: x.body };
    }
    // Sam's own words, or AI following his instructions. If the AI can't, or breaks a copy rule, his fallback goes in its place.
    if (st.use === "write" || st.use === "text") {
      let body = fill(st.text ?? "", e), how = ""; if (st.use === "write") { x.facts ||= await factsOf(w, e); const got = await ask(w, x, st, x.facts), bad = copyProblem(got); if (got && got.length < 900 && !bad) { body = got; how = ". AI wrote it"; } else if (w.dry) how = ". AI writes this when it runs for real"; else if (body) how = bad ? `. AI broke a rule, so this is your fallback` : ". AI didn't answer, so this is your fallback"; }
      if (!body) { if (w.dry) body = "(AI writes this one from what's on file)"; else { x.bad = "failed"; return { result: "Nothing was written", detail: "AI didn't answer and there's no fallback text on this step" }; } }
      x.body = body; x.subject = e.channel === "email" ? (e.trigger === "reply" ? `Re: ${e.business || "your website"}` : `Quick one for ${e.business || e.first || "you"}`) : ""; x.note.output = body; return { result: `Wrote it${how}`, detail: body };
    }
    const seen = await seenIt(w, e), base = replyDraft(x.intent ?? "question", { first: e.first, business: e.business, seen, book: BOOK }); let body = base, how = "";
    if (x.intent === "question") { // the only answer that can't come from a template
      const got = await ask(w, x, st, `Business: ${e.business}\nTheir message: ${(e.text ?? "").slice(0, 1500)}`);
      if (w.dry) how = "AI answers the question itself when it runs for real. This is the fallback"; else if (got && got.length < 600 && !copyProblem(got)) { body = got; how = "AI wrote this one"; }
    }
    x.body = body; x.subject = e.channel === "email" ? `Re: ${e.business || "your website"}` : ""; return { result: `Wrote an answer${how ? `. ${how}` : ""}`, detail: body };
  },
  close_link: async (w, e, x) => {
    const l = await dealOf(w, e); if (!l) return { result: "No open deal" };
    if (n(l.website_price) > 0) return { result: "Left to you", detail: `You already priced this one at $${n(l.website_price).toLocaleString("en-US")}, so make the link yourself` };
    const [had] = rows(await w.sql`SELECT id FROM public.website_lead_links WHERE owner_id = ${w.owner} AND lead_id = ${s(l.id)}::uuid AND kind = 'close' AND status IN ('open', 'chosen') AND expires_at > now() LIMIT 1`);
    if (had) { x.hadLink = true; return { result: "They already have one", detail: "Making another would break the one you sent" }; }
    if (!live(w)) { x.link = "(their signing link)"; return { result: "Would make a $0 upfront, $149 a month link" }; }
    const opts = cleanOptions([{ name: "Website", setup: 0, monthly: 149, includes: [] }]); if ("error" in opts) throw new Error(opts.error);
    const token = newSigningToken(), url = s(l.mockup_link), [k] = rows(await w.sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, payload) VALUES (${w.owner}, ${s(l.id)}::uuid, 'close', ${hashToken(token)}, ${JSON.stringify({ business: s(l.company || l.name).slice(0, 120), options: opts.ok, agreement: versionOf(opts.ok[0]), mockupUrl: /^https:\/\//i.test(url) ? url : null })}::jsonb) RETURNING id`);
    x.madeLink = s(k.id); x.link = `${siteOrigin()}/choose/${token}`; return { result: "Made a $0 upfront, $149 a month link" };
  },
  send: async (w, e, x, st) => {
    const stop = (result: string, detail: string): Said => { x.bad = "blocked"; return { result, detail }; };
    if (!e.personKey || e.personKey.startsWith("b:")) return stop("Can't send", "There's no email or DM to answer on. Text them yourself");
    const seen = await seenIt(w, e), always = ALWAYS[e.trigger] ?? "", wait = mustWait({ text: `${x.subject} ${x.body}`, intent: x.intent, seen, always });
    const job = wait.some(r => /price|payment/.test(r)) ? "quote" : st.use ?? "reply";
    const [check] = await checkSends(w.sql, w.owner, [{ job, channel: e.channel, account: "", business: e.business, email: e.email, handle: e.personKey.startsWith("e:") ? "" : e.personKey.replace(/^[a-z_]+:/, ""), contactId: e.contactId, text: x.body, variant: "" }]), { ask: asks, block } = splitGate(check.why); if (x.mustAsk && !wait.length) wait.push("You asked to see this one first"); if (!e.contactId && !wait.length) wait.push("They aren't matched to a contact, so nobody can say if they've seen a mockup");
    x.note.input = x.body; x.note.verdict = block.length ? `Stopped: ${block.join(" ")}` : asks.length || wait.length ? "Clear to write. You OK it first" : "Clear"; if (block.length) return stop("Stopped by the send check", block.join(" "));
    if (asks.length && !wait.length) wait.push("You OK this kind of message yourself"); if (w.level === "approval" && !wait.length) wait.push("This workflow is on Approval");
    if (!live(w)) return { result: wait.length ? "Would wait for you" : "Could go out by itself on Auto", detail: wait.join(". ") };
    if (e.quiet) { const r = await writeQuiet(w.sql, w.owner, async (...a) => { const m = await saveMessage(...a); if (m.ok && w.run) await w.sql`UPDATE public.bot_messages SET run_id = ${w.run}::uuid WHERE id = ${m.id}::uuid AND owner_id = ${w.owner}`; return m; }, e.quiet.lead, e.quiet.step); return r.ok ? { result: "In your queue", detail: wait.join(". ") } : stop("Not saved", r.error || "This step was already written"); }
    const r = await saveMessage(w.sql, w.owner, { bot: "Cinder", job, channel: e.channel, business: e.business, email: e.email, personKey: e.personKey, contactId: e.contactId, subject: e.channel === "email" ? x.subject : "", body: x.body, reason: e.trigger === "reply" ? `They said: "${(e.text ?? "").slice(0, 160)}"` : ALWAYS[e.trigger] ?? "", url: e.url, variant: "" }, { wait: wait.length > 0 });
    if (!r.ok) return stop("Not saved", r.error); if (w.run) await w.sql`UPDATE public.bot_messages SET run_id = ${w.run}::uuid WHERE id = ${r.id}::uuid AND owner_id = ${w.owner}`; return r.status === "approved" ? { result: "Handed to Grok to send" } : { result: "In your queue", detail: wait.join(". ") || "You OK this kind of message yourself" };
  },
  stop: async () => ({ result: "Done" }),
  // Reads what's on file and sums it up. It never looks anything up outside the CRM, and never writes to their record.
  research: async (w, e, x, st) => { const facts = await factsOf(w, e), got = await ask(w, x, st, facts); x.facts = got ? `${facts}\nSummary: ${got}` : facts; x.note.output = got || facts; return { result: got ? "Summed up what's on file" : "Read what's on file", detail: got || facts }; },
  score: async (w, e, x, st) => {
    x.facts ||= await factsOf(w, e); const got = await ask(w, x, st, x.facts), m = /^\D{0,12}(10|[1-9])\b\s*[:.,-]?\s*([\s\S]*)/.exec(got), at = m ? Number(m[1]) : plainScore(x.facts), yes = at >= (st.min ?? 6);
    return { result: `${at} out of 10`, detail: `${m?.[2].trim().slice(0, 240) || (w.dry ? "AI scores this when it runs for real. This one is counted from what's on file" : "Counted from what's on file")}. ${yes ? "At or over" : "Under"} your ${st.min ?? 6}`, next: yes ? st.yes : st.no };
  },
  gate: async (w, e, x, st) => {
    if (st.use === "holds") { const held = await holdFor(w.sql, w.owner, e.business, e.contactId); x.note.verdict = held ? "On hold" : "Not on hold"; return { result: held ? "You have them" : "Not on hold", detail: held ? "You took this one over, so nothing automatic reaches them" : "", next: held ? st.no : st.yes }; }
    const [c] = e.personKey ? await checkSends(w.sql, w.owner, [{ job: "reply", channel: e.channel, account: "", business: e.business, email: e.email, handle: e.personKey.startsWith("e:") ? "" : e.personKey.replace(/^[a-z_]+:/, ""), contactId: e.contactId, text: x.body, variant: "" }]) : [{ why: ["There's no email or DM for them."] }], { block } = splitGate(c.why);
    x.note.verdict = block.length ? `Stopped: ${block.join(" ")}` : "Clear"; return { result: block.length ? "Can't message them" : "Clear to message", detail: block.join(" "), next: block.length ? st.no : st.yes };
  },
  approval: async (_w, _e, x) => { x.mustAsk = true; x.note.verdict = "Waits for you"; return { result: "Waits for your OK", detail: "Whatever it writes next goes in your queue" }; },
  delay: async (w, _e, _x, st) => { const d = st.days ?? 1, say = `${d} ${d === 1 ? "day" : "days"}`; return live(w) ? { result: `Waiting ${say}`, wait: { days: d, reply: false } } : { result: `Would wait ${say}`, detail: "It goes straight on here so you can see the rest" }; },
  wait_reply: async (w, e, _x, st) => {
    const d = st.days ?? 3, say = `${d} ${d === 1 ? "day" : "days"}`; if (await wroteBack(w, e, e.at ?? null)) return { result: "They wrote back", next: st.yes };
    return live(w) ? { result: `Waiting up to ${say} for a reply`, wait: { days: d, reply: true } } : { result: `Would wait up to ${say} for a reply`, detail: "No reply yet, so this follows the path for no reply", next: st.no };
  },
  split: async (w, e, _x, st) => { const a = bucket(`${w.flow ?? ""}:${e.contactId || e.personKey || e.key}`) < (st.share ?? 50); return { result: a ? "Version A" : "Version B", detail: `${st.share ?? 50}% get A. The same person always gets the same one`, next: a ? st.yes : st.no }; },
};
/** Only an answer to somebody's own message may ever go out by itself. Everything else is Sam starting a conversation, so he sees it first. */
const ALWAYS: Partial<Record<Trigger, string>> = { mockup_quiet: "Follow-ups after a mockup always do", consult_ended: "It follows a consultation", mockup_opened: "They've seen their mockup", signup: "They signed up on your website", went_live: "They're a client", change_request: "They're a client", payment_failed: "It's about a payment" };
/** 0 to 99, the same every time for the same person. */
export function bucket(k: string): number { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; return (h >>> 0) % 100; }
async function wroteBack(w: Way, e: FlowEvent, since: string | null): Promise<boolean> {
  if (!since || (!e.personKey && !e.contactId)) return false; return rows(await w.sql`SELECT 1 FROM public.bot_events WHERE owner_id = ${w.owner} AND kind = 'reply' AND occurred_at > ${since}::timestamptz AND ((${e.personKey}::text <> '' AND person_key = ${e.personKey}) OR (${e.contactId}::uuid IS NOT NULL AND contact_id = ${e.contactId}::uuid))
    UNION ALL SELECT 1 FROM public.contact_activities WHERE owner_id = ${w.owner} AND ${e.contactId}::uuid IS NOT NULL AND contact_id = ${e.contactId}::uuid AND outcome = 'reply_received' AND occurred_at > ${since}::timestamptz LIMIT 1`).length > 0;
}

type Saved = { x: Ctx; been: string[]; seq: number; since: string; reply: boolean };
type Walked = { steps: Trace[]; x: Ctx; pause?: { step: string; until: Date; state: Saved } };
type From = { step: string; state: Saved; replied: boolean };
/** Walks one workflow over one event. It can't loop: a step already taken ends the run. `was` holds the turns an old run took, so a replay changes only what was edited. */
async function walk(w: Way, d: Definition, e: FlowEvent, onStep: (t: Trace, seq: number) => Promise<void> = async () => {}, o: { from?: From; was?: Map<string, string> } = {}): Promise<Walked> {
  const x: Ctx = o.from?.state.x ?? { intent: null, subject: "", body: "", link: "", madeLink: "", hadLink: false, calls: 0, bad: "", facts: "", mustAsk: false, note: noNote() }, steps: Trace[] = [], been = new Set<string>(o.from?.state.been); let at: string | undefined = o.from?.step ?? d.start, seq = o.from?.state.seq ?? 0, resume = o.from, paused = false;
  try {
    while (at) {
      const st: Step | undefined = d.steps[at]; if (!st) throw new Error(`There's no step called ${at}`); let said: Said; x.note = noNote();
      if (resume) { said = resume.state.reply ? (resume.replied ? { result: "They wrote back", next: st.yes } : { result: "No reply in time", next: st.no }) : { result: "The wait is over" }; resume = undefined; }
      else { if (been.has(at)) throw new Error("It went in a circle"); been.add(at); try { said = await RUN[st.kind](w, e, x, st); } catch (err) { x.bad = "failed"; said = { result: "Failed", detail: err instanceof Error ? err.message.slice(0, 200) : "Unknown" }; } }
      const then = o.was?.get(at); if (then && !x.bad && REPLAYS_AS_WAS.has(st.kind) && (said.next ?? st.next) !== then) { said = { result: then === st.yes ? "Yes" : "No", detail: "The answer it got at the time", next: then }; }
      const t = { id: at, kind: st.kind, label: st.label, result: said.result, detail: said.detail ?? "", ...x.note }; steps.push(t); await onStep(t, ++seq); if (x.bad) break;
      if (said.wait) { paused = true; return { steps, x, pause: { step: at, until: new Date(Date.now() + said.wait.days * 864e5), state: { x, been: [...been], seq, since: new Date().toISOString(), reply: said.wait.reply } } }; }
      at = said.next ?? st.next;
    }
  } finally {
    // A signing link nobody will ever be sent is switched off again.
    if (x.madeLink && !paused && (x.bad || ![...been].some(id => d.steps[id]?.kind === "send"))) await w.sql`UPDATE public.website_lead_links SET status = 'void', updated_at = now() WHERE id = ${x.madeLink}::uuid AND owner_id = ${w.owner} AND status = 'open'`;
  }
  return { steps, x };
}
/** These read the world as it is now. In a replay they answer what they answered then. */
const REPLAYS_AS_WAS = new Set<string>(["check", "gate", "wait_reply"]);

export type RunResult = { flow: FlowKey; status: "done" | "blocked" | "failed" | "waiting"; outcome: string; level: Level };
type Auto = { id: string; key: FlowKey; level: Level; version: number; trigger: Trigger; def: Definition };
const parse = (v: unknown) => (typeof v === "string" ? JSON.parse(v) : v);
/** Takes one run from wherever it is to its end, or to its next wait, and writes down every step. */
async function carry(w: Way, a: Pick<Auto, "key" | "def">, runId: string, e: FlowEvent, o: { from?: From; was?: Map<string, string> } = {}): Promise<RunResult> {
  const { sql, owner } = w; let spent = 0;
  try {
    const { steps, x, pause } = await walk({ ...w, flow: a.key, run: runId }, a.def, e, async (t, seq) => { spent += t.cost ?? 0; await sql`INSERT INTO public.automation_run_steps (owner_id, run_id, seq, step_id, kind, label, result, detail, input, prompt, output, verdict, cost) VALUES (${owner}, ${runId}::uuid, ${seq}, ${t.id}, ${t.kind}, ${t.label}, ${t.result}, ${t.detail.slice(0, 4000)}, ${(t.input ?? "").slice(0, 6000)}, ${(t.prompt ?? "").slice(0, 6000)}, ${(t.output ?? "").slice(0, 6000)}, ${(t.verdict ?? "").slice(0, 600)}, ${t.cost ?? 0})`; }, o);
    const last = steps.at(-1);
    if (pause) { await sql`UPDATE public.automation_runs SET outcome = ${last?.result ?? "Waiting"}, cost = cost + ${spent}, wake_at = ${pause.until.toISOString()}::timestamptz, wake_step = ${pause.step}, state = ${JSON.stringify(pause.state)}::jsonb WHERE id = ${runId}::uuid`; return { flow: a.key, status: "waiting", outcome: last?.result ?? "Waiting", level: w.level }; }
    const status = x.bad || "done", outcome = last?.kind === "stop" ? last.label : last?.result ?? "";
    await sql`UPDATE public.automation_runs SET status = ${status}, outcome = ${outcome}, cost = cost + ${spent}, state = NULL, finished_at = now() WHERE id = ${runId}::uuid`; return { flow: a.key, status, outcome, level: w.level };
  } catch (err) { console.error("Automation failed", { flow: a.key, message: err instanceof Error ? err.message.slice(0, 200) : "" }); await sql`UPDATE public.automation_runs SET status = 'failed', outcome = 'Stopped halfway', finished_at = now() WHERE id = ${runId}::uuid`.catch(() => {}); return { flow: a.key, status: "failed", outcome: "Stopped halfway", level: w.level }; }
}
/** Every workflow that isn't archived, with the steps in force. The guardrail is first, then the built-in ones, then his. */
async function allFlows(sql: Sql, owner: string): Promise<Auto[]> {
  const place = (k: string) => { const i = FLOWS.findIndex(f => f.key === k); return i < 0 ? 99 : i; };
  return rows(await sql`SELECT a.id, a.key, a.level, a.version, a.trigger, v.definition FROM public.automations a JOIN public.automation_versions v ON v.automation_id = a.id AND v.version = a.version WHERE a.owner_id = ${owner} AND a.archived_at IS NULL ORDER BY a.created_at, a.id`)
    .flatMap((r): Auto[] => { const trigger = flowOf(r.key)?.trigger ?? r.trigger; return isLevel(r.level) && isTrigger(trigger) ? [{ id: s(r.id), key: s(r.key), level: r.level, version: n(r.version), trigger, def: parse(r.definition) as Definition }] : []; }).sort((p, q) => place(p.key) - place(q.key));
}
/** Something happened. Every workflow that listens for it runs once, the guardrail first. This never throws: a broken workflow can't take down the thing that set it off. */
export async function emit(sql: Sql, owner: string, e: FlowEvent, only?: FlowKey): Promise<RunResult[]> {
  const out: RunResult[] = [];
  try {
    await ensureFlows(sql, owner);
    for (const a of (await allFlows(sql, owner)).filter(f => f.trigger === e.trigger && f.level !== "off" && (!only || f.key === only))) {
      const [run] = rows(await sql`INSERT INTO public.automation_runs (owner_id, automation_id, version, level, event_key, contact_id, business, event) VALUES (${owner}, ${a.id}::uuid, ${a.version}, ${a.level}, ${e.key}, ${e.contactId}::uuid, ${who(e)}, ${JSON.stringify(e)}::jsonb) ON CONFLICT (automation_id, event_key) DO NOTHING RETURNING id`);
      if (run) out.push(await carry({ sql, owner, level: a.level, dry: false }, a, s(run.id), e));
    }
    // Anything that was waiting for this person to write back carries on now.
    if (e.trigger === "reply") await wakeRuns(sql, owner, e);
  } catch (err) { console.error("Automations skipped", err instanceof Error ? err.message.slice(0, 200) : err); }
  return out;
}
const lower = (a: Level, b: Level): Level => LEVELS[Math.min(LEVELS.indexOf(a), LEVELS.indexOf(b))];
/** Picks up runs whose wait is over, or whose person just wrote back. Claiming one is a single update, so two callers can't both take it. It carries on at the lower of the level it started on and the level now. */
export async function wakeRuns(sql: Sql, owner: string, by?: FlowEvent): Promise<number> {
  const due = rows(by ? await sql`SELECT r.id, r.wake_at FROM public.automation_runs r WHERE r.owner_id = ${owner} AND r.wake_at IS NOT NULL AND r.state->>'reply' = 'true' AND r.event->>'key' <> ${by.key} AND ((${by.contactId}::uuid IS NOT NULL AND r.contact_id = ${by.contactId}::uuid) OR (${by.personKey}::text <> '' AND r.event->>'personKey' = ${by.personKey})) LIMIT 20`
    : await sql`SELECT id, wake_at FROM public.automation_runs WHERE owner_id = ${owner} AND wake_at <= now() ORDER BY wake_at LIMIT 25`); let woke = 0;
  for (const d of due) {
    const [r] = rows(await sql`UPDATE public.automation_runs r SET wake_at = NULL FROM public.automations a WHERE r.id = ${s(d.id)}::uuid AND r.wake_at IS NOT NULL AND a.id = r.automation_id RETURNING r.id, r.level, r.event, r.state, r.wake_step, r.version, r.automation_id, a.key, a.level AS now_level, a.archived_at`); if (!r) continue; woke++;
    const level = isLevel(r.level) && isLevel(r.now_level) ? lower(r.level, r.now_level) : "off"; if (level === "off" || r.archived_at) { await sql`UPDATE public.automation_runs SET status = 'done', outcome = 'Turned off while it waited', state = NULL, finished_at = now() WHERE id = ${s(r.id)}::uuid`; continue; }
    const [v] = rows(await sql`SELECT definition FROM public.automation_versions WHERE automation_id = ${s(r.automation_id)}::uuid AND version = ${n(r.version)}`), e = parse(r.event) as FlowEvent, state = parse(r.state) as Saved, w: Way = { sql, owner, level, dry: false };
    await carry(w, { key: s(r.key), def: parse(v.definition) as Definition }, s(r.id), e, { from: { step: s(r.wake_step), state, replied: !!by || (state.reply && await wroteBack(w, e, state.since)) } });
  }
  return woke;
}

// ---- turning what happened into events
const blank = { url: "", email: "", first: "", contactId: null as string | null };
/** A reply the bot desk just logged. Read back from the database, so it's matched to the right contact. */
export async function replyEvent(sql: Sql, owner: string, eventKey: string): Promise<FlowEvent | null> {
  const [r] = rows(await sql`SELECT e.*, c.first_name, c.email AS cemail, c.company FROM public.bot_events e LEFT JOIN public.contacts c ON c.id = e.contact_id AND c.owner_id = e.owner_id WHERE e.owner_id = ${owner} AND e.event_key = ${eventKey} AND e.kind = 'reply'`); return r ? fromReply(r) : null;
}
const fromReply = (r: Row): FlowEvent => { const business = s(r.business) || s(r.company), pk = s(r.person_key); return { trigger: "reply", key: `reply:${s(r.event_key)}`, contactId: r.contact_id ? s(r.contact_id) : null, business, first: firstOf(s(r.first_name), business), email: pk.startsWith("e:") ? pk.slice(2) : s(r.cemail).trim().toLowerCase(), channel: (r.channel === "facebook_group" ? "facebook" : s(r.channel)) as Channel, personKey: pk, url: s(r.url), text: s(r.body), mood: s(r.mood), at: iso(r.occurred_at)! }; };
/** Replies older than a day are history being filled in, not something to answer. */
export async function onReplies(sql: Sql, owner: string, replies: { key: string; at: string }[]): Promise<void> {
  let handed = false;
  for (const r of replies.filter(x => Date.now() - Date.parse(x.at) < 864e5)) { const e = await replyEvent(sql, owner, r.key).catch(() => null); if (e && (await emit(sql, owner, e)).some(x => x.outcome === "Handed to Grok to send")) handed = true; }
  if (handed) await wakeGrok("message_approved", "", owner).catch(() => {});
}
/** A reply that came straight into Gmail. True when a workflow took it, so the older sorting leaves it alone. */
export async function onGmailReply(sql: Sql, owner: string, contactId: string, v: { from: string; snippet: string; at: string }): Promise<boolean> {
  const [c] = rows(await sql`SELECT first_name, company, lower(trim(coalesce(email, ''))) AS email FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${owner}`); if (!c) return false;
  const email = (/<([^>]+)>/.exec(v.from)?.[1] ?? v.from).trim().toLowerCase() || s(c.email), business = s(c.company);
  const r = await emit(sql, owner, { trigger: "reply", key: `gmail:${contactId}:${v.at}`, contactId, business, first: firstOf(s(c.first_name), business), email, channel: "email", personKey: personKey({ email }), url: "", text: v.snippet, mood: "", at: v.at }), on = (x: RunResult) => x.level === "approval" || x.level === "auto";
  if (r.some(x => x.outcome === "Handed to Grok to send")) await wakeGrok("message_approved", "", owner).catch(() => {});
  // The router has it, or the guardrail just froze them. Either way nothing else may answer.
  return r.some(x => on(x) && x.status !== "failed" && (x.flow === "reply_router" || (x.flow === "vibe_check" && x.outcome !== "Sounds fine")));
}
/** Someone opened their mockup. True when the engine told Sam, so the older alert doesn't tell him twice. */
export async function onHeat(sql: Sql, owner: string, h: { leadId: string; contactId: string | null; name: string; phone: string; kind: AlertKind; seen: Seen; linkId: string }): Promise<boolean> {
  const r = await emit(sql, owner, { ...blank, trigger: "mockup_opened", key: `heat:${h.linkId}:${h.kind}`, contactId: h.contactId, business: h.name, channel: "other", personKey: "", leadId: h.leadId, phone: h.phone, heat: h.kind, seen: h.seen });
  return r.some(x => x.flow === "mockup_heat" && x.status === "done" && (x.level === "approval" || x.level === "auto"));
}
/** Every morning, before the older follow-ups run. When the chase is on for real it writes the drafts and the older job stands down. */
export async function chaseQuiet(sql: Sql, owner: string, now = new Date()): Promise<{ on: boolean; looked: number }> {
  const on = await isLive(sql, owner, "quiet_chase"); let looked = 0;
  for (const l of await quietLeads(sql, owner)) { const step = stepDue(l.sentOn, l.used, now); if (!step) continue; looked++; await emit(sql, owner, quietEvent(l, step, now)); }
  return { on, looked };
}
// The day is part of the key only when they were called instead, so the step is still open tomorrow.
const quietEvent = (l: QuietLead, step: QuietStep, now: Date): FlowEvent => ({ trigger: "mockup_quiet", key: `quiet:${l.leadId}:${l.sentOn}:${step}${l.lookedToday ? `:looking:${now.toISOString().slice(0, 10)}` : ""}`, contactId: l.contactId, business: l.business, first: l.first, email: l.email, channel: l.channel, personKey: l.key, url: l.url, leadId: l.leadId, quiet: { lead: l, step } });
/** Sam marked a consultation Showed. */
export async function consultEvent(sql: Sql, owner: string, meetingId: string): Promise<FlowEvent | null> {
  const [r] = rows(await sql`SELECT v.id, v.starts_at, c.id AS cid, c.first_name, c.company, lower(trim(coalesce(c.email, ''))) AS email, t.channel, t.person_key, t.url,
      (SELECT string_agg(a.notes, E'\n' ORDER BY a.occurred_at) FROM public.contact_activities a WHERE a.owner_id = v.owner_id AND a.contact_id = c.id AND a.occurred_at >= v.starts_at AND a.notes NOT LIKE 'Meeting outcome:%' AND a.notes NOT LIKE 'Email %' AND trim(a.notes) <> '') AS notes
    FROM public.calendar_events v JOIN public.contacts c ON c.id = v.contact_id AND c.owner_id = v.owner_id LEFT JOIN LATERAL (SELECT CASE WHEN e.channel = 'facebook_group' THEN 'facebook' ELSE e.channel END AS channel, e.person_key, e.url FROM public.bot_events e WHERE e.owner_id = v.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply') AND e.person_key <> '' AND e.person_key NOT LIKE 'b:%' AND e.channel NOT IN ('linkedin', 'other') ORDER BY (e.kind = 'reply') DESC, e.occurred_at DESC LIMIT 1) t ON true
    WHERE v.id = ${meetingId}::uuid AND v.owner_id = ${owner} AND v.outcome = 'showed'`); if (!r) return null;
  const business = s(r.company), talk = !!r.person_key; return { trigger: "consult_ended", key: `consult:${s(r.id)}`, contactId: s(r.cid), business, first: firstOf(s(r.first_name), business), email: s(r.email), channel: (talk ? s(r.channel) : "email") as Channel, personKey: talk ? s(r.person_key) : personKey({ email: s(r.email) }), url: s(r.url), notes: s(r.notes) };
}
/** Something about one contact: a signup, a launch, a change request or a failed payment. Uses the channel they last talked on, or email. */
async function contactEvent(sql: Sql, owner: string, trigger: Trigger, contactId: string, key: string, about: string): Promise<FlowEvent | null> {
  const [r] = rows(await sql`SELECT c.first_name, c.company, lower(trim(coalesce(c.email, ''))) AS email, t.channel, t.person_key, t.url FROM public.contacts c LEFT JOIN LATERAL (SELECT CASE WHEN e.channel = 'facebook_group' THEN 'facebook' ELSE e.channel END AS channel, e.person_key, e.url FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply') AND e.person_key <> '' AND e.person_key NOT LIKE 'b:%' AND e.channel NOT IN ('linkedin', 'other') ORDER BY (e.kind = 'reply') DESC, e.occurred_at DESC LIMIT 1) t ON true WHERE c.id = ${contactId}::uuid AND c.owner_id = ${owner}`); if (!r) return null;
  const business = s(r.company), talk = !!r.person_key, first = firstOf(s(r.first_name), business); return { trigger, key: `${trigger}:${key}`, contactId, business: business || first, first, email: s(r.email), channel: (talk ? s(r.channel) : "email") as Channel, personKey: talk ? s(r.person_key) : personKey({ email: s(r.email) }), url: s(r.url), at: new Date().toISOString(), about };
}
/** Tells every workflow that listens. Never throws, so the page or payment that set it off always finishes. */
export async function onContact(sql: Sql, owner: string, trigger: "signup" | "went_live" | "change_request" | "payment_failed", contactId: string | null, key: string, about = ""): Promise<void> {
  if (!contactId) return; try { const e = await contactEvent(sql, owner, trigger, contactId, key, about); if (e) await emit(sql, owner, e); } catch (err) { console.error("Automations skipped", err instanceof Error ? err.message.slice(0, 200) : err); }
}
/** Consultations he marked Showed that didn't get their run at the time. */
export async function sweepConsults(sql: Sql, owner: string): Promise<void> {
  for (const r of rows(await sql`SELECT id FROM public.calendar_events WHERE owner_id = ${owner} AND outcome = 'showed' AND outcome_at > now() - interval '2 days' AND contact_id IS NOT NULL LIMIT 20`)) { const e = await consultEvent(sql, owner, s(r.id)); if (e) await emit(sql, owner, e); }
}

// ---- Test on Last 50
export type Sample = { name: string; channel: string; said: string; body: string; verdict: string; why: string; steps: Trace[] };
export type TestResult = { looked: number; matched: number; wouldSend: number; wouldWait: number; blocked: number; other: number; samples: Sample[]; calls: number; cost: number };
/** Runs a workflow over the 50 newest real leads and reports what it would have done. It only reads: nothing is saved, sent or asked of an AI. */
export async function testFlow(sql: Sql, owner: string, key: FlowKey, now = new Date()): Promise<TestResult> {
  const f = (await allFlows(sql, owner)).find(x => x.key === key); if (!f) throw new Error("No such automation"); const ids = rows(await sql`SELECT id FROM public.contacts WHERE owner_id = ${owner} AND status <> 'client' ORDER BY created_at DESC, id LIMIT 50`).map(r => s(r.id)), events: FlowEvent[] = [];
  if (f.trigger === "reply") events.push(...rows(await sql`SELECT DISTINCT ON (e.contact_id) e.*, c.first_name, c.email AS cemail, c.company FROM public.bot_events e JOIN public.contacts c ON c.id = e.contact_id WHERE e.owner_id = ${owner} AND e.contact_id = ANY (${ids}::uuid[]) AND e.kind = 'reply' AND e.body <> '' ORDER BY e.contact_id, e.occurred_at DESC`).map(fromReply));
  if (f.trigger === "mockup_opened") for (const r of rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, coalesce(l.phone, '') AS phone, count(*)::int AS opens, count(DISTINCT v.device_hash)::int AS devices, sum(v.dwell_seconds)::int AS dwell, max(v.max_scroll_pct)::int AS scroll, bool_or(v.opened_choose) AS chose
      FROM public.mockup_views v JOIN public.website_leads l ON l.id = v.lead_id WHERE v.owner_id = ${owner} AND NOT v.is_bot AND l.contact_id = ANY (${ids}::uuid[]) GROUP BY l.id`)) { const seen = { opens: n(r.opens), devices: n(r.devices), dwell: n(r.dwell), scroll: n(r.scroll), chose: r.chose === true }; events.push({ ...blank, trigger: "mockup_opened", key: "test", contactId: s(r.contact_id), business: s(r.name), channel: "other", personKey: "", phone: s(r.phone), seen, heat: strongest(alertsDue(seen)) ?? undefined }); }
  // The step they'd be on today, whether or not the real one already went out.
  if (f.trigger === "mockup_quiet") for (const l of await quietLeads(sql, owner, { all: true })) { if (!ids.includes(l.contactId)) continue; const d = quietDaysFrom(l.sentOn, now), step = QUIET.filter(([, k]) => k <= d).at(-1)?.[0]; if (step) events.push(quietEvent(l, step, now)); }
  if (f.trigger === "consult_ended") for (const r of rows(await sql`SELECT DISTINCT ON (contact_id) id FROM public.calendar_events WHERE owner_id = ${owner} AND outcome = 'showed' AND contact_id = ANY (${ids}::uuid[]) ORDER BY contact_id, starts_at DESC`)) { const e = await consultEvent(sql, owner, s(r.id)); if (e) events.push(e); }
  const CLIENTS: Partial<Record<Trigger, () => Promise<unknown>>> = { signup: () => sql`SELECT id AS cid, notes AS about FROM public.contacts WHERE owner_id = ${owner} AND id = ANY (${ids}::uuid[]) AND source LIKE 'Website%'`,
    went_live: () => sql`SELECT contact_id AS cid, '' AS about FROM public.website_leads WHERE owner_id = ${owner} AND contact_id IS NOT NULL AND live_at IS NOT NULL ORDER BY live_at DESC LIMIT 50`, change_request: () => sql`SELECT DISTINCT ON (l.contact_id) l.contact_id AS cid, e.body AS about FROM public.client_edits e JOIN public.client_sites k ON k.id = e.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE e.owner_id = ${owner} AND l.contact_id IS NOT NULL ORDER BY l.contact_id, e.created_at DESC LIMIT 50`,
    payment_failed: () => sql`SELECT DISTINCT l.contact_id AS cid, 'Their monthly payment failed.' AS about FROM public.stripe_events e JOIN public.website_leads l ON l.id = e.lead_id WHERE e.owner_id = ${owner} AND e.outcome = 'card_failed' AND l.contact_id IS NOT NULL LIMIT 50` };
  for (const r of rows(await CLIENTS[f.trigger]?.() ?? [])) { const e = await contactEvent(sql, owner, f.trigger, s(r.cid), "test", s(r.about)); if (e) events.push(e); }
  const out: TestResult = { looked: CLIENTS[f.trigger] && f.trigger !== "signup" ? events.length : ids.length, matched: events.length, wouldSend: 0, wouldWait: 0, blocked: 0, other: 0, samples: [], calls: 0, cost: 0 };
  for (const e of events) {
    // As if it were on Auto, so he sees the most it could ever do.
    const { steps, x } = await walk({ sql, owner, level: "auto", dry: true, flow: key }, f.def, e), last = steps.at(-1)!, sent = steps.find(t => t.kind === "send"), verdict = x.bad ? "Blocked" : sent ? (sent.result.startsWith("Would wait") ? "Waits for you" : "Sends") : last.kind === "stop" ? last.label : last.result;
    if (x.bad) out.blocked++; else if (sent) { if (verdict === "Sends") out.wouldSend++; else out.wouldWait++; } else out.other++;
    out.calls += x.calls; out.samples.push({ name: who(e), channel: e.channel, said: (e.text ?? "").slice(0, 200), body: steps.some(t => t.kind === "draft") ? x.body : "", verdict, why: last.detail, steps });
  }
  // Something worth reading first: real drafts, then blocks, then the rest.
  out.samples.sort((a, b) => Number(!!b.body) - Number(!!a.body) || Number(b.verdict === "Blocked") - Number(a.verdict === "Blocked")); out.cost = aiCost(out.calls); return out;
}

// ---- what the page shows
export type FlowRow = { key: FlowKey; level: Level; runs: number; blocked: number; failed: number; last: string | null; lastSaid: string; cost: number; name: string; line: string; trigger: Trigger; version: number; def: Definition; mine: boolean };
export type RunRow = { id: string; flow: FlowKey; level: Level; name: string; contactId: string | null; status: string; outcome: string; at: string; replay: boolean; wakeAt: string | null; cost: number };
const statusOf = (r: Row) => (r.wake_at ? "waiting" : r.status === "running" && Date.now() - Date.parse(iso(r.started_at)!) > 6e5 ? "failed" : s(r.status));
const runRow = (x: Row): RunRow => { const status = statusOf(x); return { id: s(x.id), flow: s(x.key), level: x.level as Level, name: s(x.business), contactId: x.contact_id ? s(x.contact_id) : null, status, outcome: s(x.outcome) || (status === "failed" ? "Stopped halfway" : "Running"), at: iso(x.started_at)!, replay: !!x.replay_of, wakeAt: iso(x.wake_at), cost: n(x.cost) }; };
export async function loadFlows(sql: Sql, owner: string): Promise<{ flows: FlowRow[]; runs: RunRow[] }> {
  await ensureFlows(sql, owner);
  const [a, r, all] = await Promise.all([sql`SELECT a.key, a.name, a.line, count(r.id)::int AS runs, count(r.id) FILTER (WHERE r.status = 'blocked')::int AS blocked, count(r.id) FILTER (WHERE r.status = 'failed')::int AS failed, coalesce(sum(r.cost), 0)::float AS cost, max(r.started_at) AS last, (array_agg(r.outcome ORDER BY r.started_at DESC) FILTER (WHERE r.id IS NOT NULL))[1] AS said
      FROM public.automations a LEFT JOIN public.automation_runs r ON r.automation_id = a.id AND r.replay_of IS NULL AND r.started_at > now() - interval '30 days' WHERE a.owner_id = ${owner} GROUP BY a.id`,
    sql`SELECT r.id, a.key, r.level, r.business, r.contact_id, r.outcome, r.started_at, r.status, r.wake_at, r.replay_of, r.cost FROM public.automation_runs r JOIN public.automations a ON a.id = r.automation_id WHERE r.owner_id = ${owner} ORDER BY r.started_at DESC LIMIT 200`, allFlows(sql, owner)]);
  return { flows: all.map((f): FlowRow => { const x = rows(a).find(z => z.key === f.key), own = flowOf(f.key); return { key: f.key, level: f.level, runs: n(x?.runs), blocked: n(x?.blocked), failed: n(x?.failed), last: iso(x?.last), lastSaid: s(x?.said), cost: n(x?.cost), name: own?.name ?? s(x?.name), line: own?.line ?? s(x?.line), trigger: f.trigger, version: f.version, def: f.def, mine: !own }; }), runs: rows(r).map(runRow) };
}
export type StepRow = Trace & { at: string } & Note;
export type RunFull = RunRow & { flowName: string; trigger: Trigger; version: number; def: Definition; steps: StepRow[]; can: string; from: string | null; replays: { id: string; at: string; outcome: string }[]; ai: boolean; before: { id: string; result: string; output: string }[] };
/** One run, all of it: the version it ran on, and for every step what it read, was told, wrote, decided and cost. */
export async function loadRun(sql: Sql, owner: string, id: string): Promise<RunFull | null> {
  const [r] = rows(await sql`SELECT r.*, a.key, a.name, a.trigger, v.definition FROM public.automation_runs r JOIN public.automations a ON a.id = r.automation_id JOIN public.automation_versions v ON v.automation_id = r.automation_id AND v.version = r.version WHERE r.id = ${id}::uuid AND r.owner_id = ${owner}`); if (!r) return null;
  const [st, re, old] = await Promise.all([sql`SELECT * FROM public.automation_run_steps WHERE run_id = ${id}::uuid AND owner_id = ${owner} ORDER BY seq`, sql`SELECT id, started_at, outcome FROM public.automation_runs WHERE owner_id = ${owner} AND replay_of = ${id}::uuid ORDER BY started_at DESC LIMIT 20`, r.replay_of ? sql`SELECT step_id, result, output, detail FROM public.automation_run_steps WHERE run_id = ${s(r.replay_of)}::uuid AND owner_id = ${owner} ORDER BY seq` : []]), own = flowOf(r.key), def = parse(r.definition) as Definition, over = parse(r.state) as { prompts?: Record<string, string> } | null;
  for (const [k, p] of Object.entries(over?.prompts ?? {})) if (def.steps[k]) def.steps[k].prompt = p;
  return { ...runRow(r), flowName: own?.name ?? s(r.name), trigger: (own?.trigger ?? s(r.trigger)) as Trigger, version: n(r.version), def, from: r.replay_of ? s(r.replay_of) : null, ai: !!aiKey(), can: r.event ? "" : "This run is from before replays were kept.", replays: rows(re).map(x => ({ id: s(x.id), at: iso(x.started_at)!, outcome: s(x.outcome) })), before: rows(old).map(x => ({ id: s(x.step_id), result: s(x.result), output: s(x.output) || s(x.detail) })),
    steps: rows(st).map(t => ({ id: s(t.step_id), kind: s(t.kind), label: s(t.label), result: s(t.result), detail: s(t.detail), at: iso(t.at)!, input: s(t.input), prompt: s(t.prompt), output: s(t.output), verdict: s(t.verdict), cost: n(t.cost) })) };
}
/** Runs one old event again with one instruction changed. It's always Shadow, whatever the workflow is on, so nothing can go out. The steps that read the world answer what they did then. */
export async function replayRun(sql: Sql, owner: string, id: string, step: string, prompt: string): Promise<{ id: string } | { error: string }> {
  const r = await loadRun(sql, owner, id); if (!r) return { error: "That run isn't here." }; if (r.can) return { error: r.can }; const st = r.def.steps[step]; if (!st || !promptKey(st)) return { error: "That step has no prompt to change." }; if (!prompt.trim()) return { error: "The prompt is empty." };
  const [o] = rows(await sql`SELECT automation_id, event, contact_id FROM public.automation_runs WHERE id = ${id}::uuid AND owner_id = ${owner}`), def = structuredClone(r.def); def.steps[step].prompt = prompt.trim().slice(0, 1500);
  const prompts = Object.fromEntries(Object.entries(def.steps).filter(([, x]) => x.prompt).map(([k, x]) => [k, x.prompt!])), [run] = rows(await sql`INSERT INTO public.automation_runs (owner_id, automation_id, version, level, event_key, contact_id, business, event, replay_of) VALUES (${owner}, ${s(o.automation_id)}::uuid, ${r.version}, 'shadow', ${"replay:" + randomUUID()}, ${o.contact_id ? s(o.contact_id) : null}::uuid, ${r.name}, ${JSON.stringify(parse(o.event))}::jsonb, ${id}::uuid) RETURNING id`);
  await carry({ sql, owner, level: "shadow", dry: false }, { key: r.flow, def }, s(run.id), parse(o.event) as FlowEvent, { was: new Map(r.steps.slice(0, -1).map((x, i) => [x.id, r.steps[i + 1].id])) });
  await sql`UPDATE public.automation_runs SET state = ${JSON.stringify({ prompts })}::jsonb WHERE id = ${s(run.id)}::uuid`; return { id: s(run.id) };
}

// ---- making and changing them
export type Preview = Made & { how: "ai" | "rules"; readback: string[]; assumes: string[]; gate: { ok: boolean; say: string } };
/** A sentence in, a checked workflow out. Nothing is saved. AI writes it when there's a key, twice at most, and the plain rules take over if it can't. */
export async function compile(text: string): Promise<Preview | { error: string }> {
  const show = (m: Made, how: "ai" | "rules"): Preview => ({ ...m, how, readback: readback(m.trigger, m.def), assumes: assumptions(m.trigger, m.def, m.guessed), gate: gateSay(m.trigger, m.def) }); let why = "";
  if (aiKey()) for (let i = 0; i < 2; i++) { const got = await claudeText({ apiKey: aiKey(), label: "automation compile", system: COMPILE_PROMPT, user: `${text}${why ? `\n\nYour last answer couldn't be used: ${why}. Fix that.` : ""}`, timeoutMs: 28_000 }).catch(() => ""); if (!got) break; const m = readMade(got); if (!("error" in m)) return show(m, "ai"); why = m.error; }
  const m = compileRules(text); return "error" in m ? m : show(m, "rules");
}
export type Change = { def: Definition; how: "ai" | "rules"; readback: string[]; assumes: string[]; gate: { ok: boolean; say: string } };
/** The same thing for a workflow that's open: say what should be different and get the whole new set of steps back. Nothing is saved, and what sets it off can't change. */
export async function recompile(sql: Sql, owner: string, key: FlowKey, now: unknown, text: string): Promise<Change | { error: string }> {
  const f = (await allFlows(sql, owner)).find(x => x.key === key); if (!f) return { error: "That automation isn't here." }; const cur = cleanDef(now), bad = defProblem(f.trigger, cur), base = bad ? f.def : cur;
  const show = (def: Definition, how: "ai" | "rules"): Change => ({ def, how, readback: readback(f.trigger, def), assumes: assumptions(f.trigger, def), gate: gateSay(f.trigger, def) }); let why = "";
  if (aiKey()) for (let i = 0; i < 2; i++) { const got = await claudeText({ apiKey: aiKey(), label: "automation change", system: COMPILE_PROMPT, user: `This workflow already runs. Change only what Sam asks and keep every other step, id, prompt and message exactly as it is. The trigger stays "${f.trigger}".\n\nNow: ${JSON.stringify({ trigger: f.trigger, def: base })}\n\nSam's change: ${text}${why ? `\n\nYour last answer couldn't be used: ${why}. Fix that.` : ""}`, maxTokens: 6000, timeoutMs: 28_000 }).catch(() => ""); if (!got) break; const m = readMade(got); if (!("error" in m) && m.trigger === f.trigger) return show(withGuard(f.trigger, m.def), "ai"); why = "error" in m ? m.error : "the trigger changed"; }
  const r = editRules(f.trigger, base, text); return "error" in r ? r : show(r.def, "rules");
}
/** Saves a new one. It always starts in Shadow. */
export async function createFlow(sql: Sql, owner: string, b: { name: string; line: string; trigger: unknown; def: unknown; ask: string }): Promise<{ key: string } | { error: string }> {
  if (!isTrigger(b.trigger)) return { error: "Pick what sets it off." }; const def = cleanDef(b.def), bad = defProblem(b.trigger, def); if (bad) return { error: bad }; const name = b.name.trim().slice(0, 48); if (!name) return { error: "Give it a name." }; const key = `c_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const [a] = rows(await sql`INSERT INTO public.automations (owner_id, key, version, name, line, trigger, ask) VALUES (${owner}, ${key}, 1, ${name}, ${b.line.trim().slice(0, 80)}, ${b.trigger}, ${b.ask.slice(0, 1000)}) RETURNING id`);
  await sql`INSERT INTO public.automation_versions (owner_id, automation_id, version, definition, summary) VALUES (${owner}, ${s(a.id)}::uuid, 1, ${JSON.stringify(def)}::jsonb, 'First version')`; return { key };
}
type Saved2 = { version: number; summary: string } | { error: string; status: 400 | 404 | 409 };
/** Every change is a new version and the old ones are never touched. A changed workflow goes back to Shadow, because what he trusted was the old one. */
export async function saveFlow(sql: Sql, owner: string, key: FlowKey, base: number, raw: unknown, restored: number | null = null): Promise<Saved2> {
  const f = (await allFlows(sql, owner)).find(x => x.key === key); if (!f) return { error: "That automation isn't here.", status: 404 }; if (f.version !== base) return { error: "It changed in another tab. Reload to see the newest version.", status: 409 };
  const def = cleanDef(raw), bad = defProblem(f.trigger, def); if (bad) return { error: bad, status: 400 }; const summary = restored ? `Went back to version ${restored}` : changed(f.def, def); if (!summary) return { error: "Nothing changed.", status: 400 };
  const next = n(rows(await sql`SELECT max(version) AS v FROM public.automation_versions WHERE automation_id = ${f.id}::uuid`)[0]?.v) + 1, made = rows(await sql`INSERT INTO public.automation_versions (owner_id, automation_id, version, definition, summary, restored_from) VALUES (${owner}, ${f.id}::uuid, ${next}, ${JSON.stringify(def)}::jsonb, ${summary}, ${restored}) ON CONFLICT (automation_id, version) DO NOTHING RETURNING version`); if (!made.length) return { error: "It changed in another tab. Reload to see the newest version.", status: 409 };
  await sql`UPDATE public.automations SET version = ${next}, level_changed_at = CASE WHEN level IN ('approval', 'auto') THEN now() ELSE level_changed_at END, level = CASE WHEN level IN ('approval', 'auto') THEN 'shadow' ELSE level END WHERE id = ${f.id}::uuid AND version = ${base}`; return { version: next, summary };
}
export async function rollback(sql: Sql, owner: string, key: FlowKey, base: number, to: number): Promise<Saved2> {
  const [v] = rows(await sql`SELECT v.definition FROM public.automation_versions v JOIN public.automations a ON a.id = v.automation_id WHERE a.owner_id = ${owner} AND a.key = ${key} AND v.version = ${to}`); return v ? saveFlow(sql, owner, key, base, parse(v.definition), to) : { error: "That version isn't here.", status: 404 };
}
export type VersionRow = { version: number; summary: string; at: string; restoredFrom: number | null; def: Definition; runs: number };
export async function versionsOf(sql: Sql, owner: string, key: FlowKey): Promise<VersionRow[]> {
  return rows(await sql`SELECT v.version, v.summary, v.created_at, v.restored_from, v.definition, (SELECT count(*)::int FROM public.automation_runs r WHERE r.automation_id = v.automation_id AND r.version = v.version AND r.replay_of IS NULL) AS runs FROM public.automation_versions v JOIN public.automations a ON a.id = v.automation_id WHERE a.owner_id = ${owner} AND a.key = ${key} ORDER BY v.version DESC LIMIT 100`).map(r => ({ version: n(r.version), summary: s(r.summary) || (n(r.version) === 1 ? "First version" : "Changed"), at: iso(r.created_at)!, restoredFrom: r.restored_from == null ? null : n(r.restored_from), def: parse(r.definition) as Definition, runs: n(r.runs) }));
}
/** Puts one of his own away. Its history stays; it just stops running and leaves the list. */
export async function archiveFlow(sql: Sql, owner: string, key: FlowKey): Promise<boolean> { return !flowOf(key) && rows(await sql`UPDATE public.automations SET archived_at = now(), level = 'off', level_changed_at = now() WHERE owner_id = ${owner} AND key = ${key} AND archived_at IS NULL RETURNING id`).length > 0; }
