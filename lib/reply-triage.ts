import type { NeonQueryFunction } from "@neondatabase/serverless";
import { claudeText } from "@/lib/ai-text";
import { loadWorkspace } from "@/lib/workspace-data";
import { loopAllowed } from "@/lib/automation-switch";

type Sql = NeonQueryFunction<false, false>;
export type ReplyKind = "interested" | "question" | "not_now" | "wrong_person" | "not_interested" | "other";
const LABEL: Record<ReplyKind, string> = { interested: "Interested", question: "Asked a question", not_now: "Not right now", wrong_person: "Wrong person", not_interested: "Not interested", other: "Replied" };

/**
 * Sort a cold-email reply and line up the next step, so Sam never has to read and decide.
 * Drafts only: nothing is sent here. Interested → loop 1 answers it with the booking link on its own (when loop 1 is on;
 * otherwise a task with a ready reply). Question / wrong person → a task with a ready reply.
 * Not now → follow-up date set + task for that day. Not interested → noted, no task.
 * Never throws: a failed sort just leaves the reply logged as before.
 */
export async function triageReply(sql: Sql, o: string, contactId: string, from: string, snippet: string): Promise<void> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey || !snippet.trim()) return;
  try {
    const [c] = await sql`SELECT company, first_name FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${o}` as { company: string | null; first_name: string | null }[];
    if (!c) return;
    const ws = await loadWorkspace(o);
    const me = ws.ownerFirstName || "Sam";
    const raw = await claudeText({
      apiKey, label: "reply-triage", maxTokens: 800, timeoutMs: 30_000,
      system: `You sort replies to cold emails from ${me}, who offers contractors a free 15-minute consultation on where they lose jobs (missed calls, quotes nobody follows up, slow replies). Return ONLY JSON: {"kind":"interested|question|not_now|wrong_person|not_interested|other","follow_up_days":number|null,"reply":"..."}.
- interested: open to the consultation or a call. reply: short, warm, offers the booking link ${ws.bookingLink || "(booking link)"} or asks for a good time and number.
- question: asks something. reply: answer plainly in 1-3 sentences, then offer the consultation.
- not_now: busy, maybe later, try in spring etc. follow_up_days: when to try again (default 30). reply: one line thanking them and saying you'll check back.
- wrong_person: reply asks politely who handles it and for their email.
- not_interested / other: reply "".
Replies are plain text, under 70 words, no "AI", no promises or guarantees, signed "${me}".`,
      user: `Company: ${c.company ?? "unknown"}\nFrom: ${from}\nTheir reply (may be cut off):\n${snippet.slice(0, 1200)}`,
    });
    const m = raw.match(/\{[\s\S]*\}/);
    const j = m ? JSON.parse(m[0]) as { kind?: string; follow_up_days?: number | null; reply?: string } : {};
    const kind: ReplyKind = (["interested", "question", "not_now", "wrong_person", "not_interested", "other"] as const).find(k => k === j.kind) ?? "other";
    const reply = String(j.reply ?? "").trim().slice(0, 1500);
    const who = c.company || from;
    await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes, occurred_at)
      VALUES (${o}, ${contactId}::uuid, 'note', 'note', 'other', ${`Reply sorted: ${LABEL[kind]}${reply ? `\nDrafted answer:\n${reply}` : ""}`}, now())`;
    if (kind === "not_now") {
      const days = Math.min(180, Math.max(7, Number(j.follow_up_days) || 30));
      await sql`UPDATE public.contacts SET follow_up_at = now() + make_interval(days => ${days}) WHERE id = ${contactId}::uuid AND owner_id = ${o}`;
      await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id)
        VALUES (${o}, ${`Check back with ${who}`}, ${`They said not right now. Check back today. Drafted note:\n\n${reply}`}, 'todo', 'medium', now() + make_interval(days => ${days}), ${contactId}::uuid)`.catch(() => {});
    } else if (kind === "interested" && await loopAllowed(sql, o, "loop1").catch(() => false)) {
      // Loop 1 sends the answer and the nudges. No task, so the same yes never gets two answers.
    } else if (kind === "interested" || kind === "question" || kind === "wrong_person") {
      await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id)
        VALUES (${o}, ${`Answer ${who}: ${LABEL[kind].toLowerCase()}`}, ${`Their reply: ${snippet.slice(0, 400)}\n\nDrafted answer (copy into Gmail):\n\n${reply}`}, 'todo', 'high', now(), ${contactId}::uuid)`.catch(() => {});
    }
  } catch (e) {
    console.error("reply triage failed", e instanceof Error ? e.name : typeof e);
  }
}
