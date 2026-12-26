import type { NeonQueryFunction } from "@neondatabase/serverless";
import { claudeText } from "@/lib/ai-text";
import { loadWorkspace } from "@/lib/workspace-data";

type Sql = NeonQueryFunction<false, false>;

/**
 * After a free consultation call: draft the recap email and a proposal outline from everything on file
 * (call notes, research, deal discovery) into the "Send next step" task. Draft only; nothing is sent.
 * Prices are never invented: the outline leaves the price for Sam.
 */
export async function draftAuditFollowUp(sql: Sql, o: string, taskId: string, contactId: string): Promise<void> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return;
  const [c] = await sql`SELECT company, first_name, notes, website, niche FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${o}` as Record<string, string | null>[];
  if (!c) return;
  const acts = await sql`SELECT notes FROM public.contact_activities WHERE owner_id = ${o} AND contact_id = ${contactId}::uuid AND coalesce(notes,'') <> ''
    ORDER BY occurred_at DESC LIMIT 12` as { notes: string }[];
  const research = await sql`SELECT left(content::text, 3000) AS content FROM public.research_artifacts WHERE owner_id = ${o} AND contact_id = ${contactId}::uuid AND status <> 'archived'
    ORDER BY updated_at DESC LIMIT 1`.catch(() => []) as { content: string }[];
  const [deal] = await sql`SELECT discovery::text AS discovery, next_step FROM public.deals WHERE owner_id = ${o} AND contact_id = ${contactId}::uuid ORDER BY updated_at DESC LIMIT 1` as { discovery: string; next_step: string | null }[];
  const ws = await loadWorkspace(o);
  const me = ws.ownerFirstName || "Sam";
  const text = await claudeText({
    apiKey, label: "audit-followup", maxTokens: 1800, timeoutMs: 60_000,
    system: `You draft follow-ups for ${me} at ${ws.businessName || "Cinder"}, who just ran a free 15-minute consultation with a contractor about where they lose jobs (missed calls, slow replies, quotes nobody follows up, reviews, old leads). Write two parts in plain text:
RECAP EMAIL: under 140 words, to the owner, thanking them, listing the 2-3 biggest leaks found in their own words where possible, and proposing the fix as the next step with a short call to walk through it. No prices, no guarantees, no invented numbers, no "AI".
PROPOSAL OUTLINE: 4-6 short lines: their problems, what we'd build for each, what they'd see after. Leave price as "[set price]".
Only use facts from the notes. If notes are thin, keep it general and say what to fill in with [brackets].`,
    user: `Company: ${c.company}\nOwner: ${c.first_name || "unknown"}\nTrade: ${c.niche || "contractor"}\nNotes on file:\n${(c.notes || "").slice(0, 1500)}\nRecent activity:\n${acts.map(a => "- " + a.notes.slice(0, 300)).join("\n")}\nDiscovery: ${deal?.discovery?.slice(0, 1500) ?? "none"}\nResearch: ${research[0]?.content ?? "none"}`,
  });
  await sql`UPDATE public.tasks SET description = ${`Drafted for you. Check, fill any [brackets], then send.\n\n${text.trim()}`}, updated_at = now() WHERE id = ${taskId}::uuid AND owner_id = ${o}`;
}
