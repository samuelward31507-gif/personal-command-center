// The Today stack: every person waiting on Sam, most important first, one job each. Pure ordering and wording.
import { cleanLink, dueLabel, isOverdue } from "@/lib/mockups";

export type StackThread = { k: string; name: string; body: string | null; at: string; draft: boolean; events: { kind: string; body: string; url: string }[]; messages: { id: string; body: string; reason: string; status: string; stuck: boolean }[]; lead: { stage: string; mockup_link: string; mockup_cover: string } | null };
export type StackLead = { id: string; contact_id: string | null; name: string; company: string; stage: string; mockup_link: string; mockup_cover?: string | null; mockup_due_at: string | null; notes?: string | null; stage_changed_at?: string | null; card_on_file_at?: string | null; asks?: number; ask?: string | null; ask_at?: string | null };
export type StackMeeting = { id: string; title: string; startsAt: string; status: string; outcome?: string | null; type?: string; contactId: string | null; dealId: string | null; contactName: string; contactCompany?: string };
export type Job = { key: string; name: string; head: string; said: string; draft: string; when: string; cover: string; main: { do: "approve" | "handled" | "sent"; id: string; label: string } | null; open: { label: string; href: string } | null; copy: string | null };

const DAY = 86_400_000;
export const quietDays = (iso: string | null | undefined, now: number) => { const t = iso ? Date.parse(iso) : NaN; return Number.isFinite(t) ? Math.max(0, Math.floor((now - t) / DAY)) : 0; };
const ago = (iso: string, now: number) => { const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000)); return m < 1 ? "Just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "day" : "days"} ago`; };
const own = (n: string) => n + (/s$/i.test(n) ? "'" : "'s");

export function buildStack(threads: StackThread[], leads: StackLead[], meetings: StackMeeting[], now: number, limit = 8): Job[] {
  const out: (Job & { rank: number })[] = [], busy = new Set(threads.map(t => t.k));
  for (const t of threads) {
    const wait = t.messages.find(m => m.status === "waiting"), said = [...t.events].reverse().find(e => e.kind === "reply")?.body || t.body || "", url = cleanLink([...t.events].reverse().find(e => e.url)?.url ?? "") || "";
    const base = { key: "t" + t.k, name: t.name, said, when: ago(t.at, now), cover: t.lead?.mockup_cover ?? "", copy: null };
    if (wait) out.push({ ...base, rank: 0, head: `Answer ${t.name}`, draft: wait.body, main: { do: "approve", id: wait.id, label: "Send reply" }, open: null });
    else out.push({ ...base, rank: 1, head: `Answer ${t.name}`, draft: "", main: url ? null : { do: "handled", id: t.k, label: "I handled it" }, open: url ? { label: "Open the conversation", href: url } : { label: "Read it", href: "/crm/messages" } });
  }
  for (const m of meetings) {
    const at = Date.parse(m.startsAt), who = m.contactCompany || m.contactName || m.title;
    if (m.status === "cancelled" || m.outcome || !(m.contactId || m.dealId) || !Number.isFinite(at) || at < now - 30 * 60000) continue;
    const time = new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    out.push({ rank: at - now < 2 * 3600000 ? -1 : 2, key: "m" + m.id, name: who, head: `Talk to ${who} at ${time}`, said: m.title, draft: "", when: "Today, " + time, cover: "", main: null, open: { label: "Open their record", href: m.dealId ? `/crm/deals/${m.dealId}` : `/crm?contact=${m.contactId}` }, copy: null });
  }
  for (const l of leads) {
    if (l.contact_id && busy.has(l.contact_id)) continue;
    const name = l.company || l.name, link = cleanLink(l.mockup_link) || "", quiet = quietDays(l.stage_changed_at, now), base = { key: "l" + l.id, name, draft: "", cover: l.mockup_cover ?? "", copy: link || null, open: link ? { label: "Open the mockup", href: link } : { label: "Add their mockup", href: "/crm/referrals/mockups?lead=" + l.id } };
    if (l.asks && l.ask) { out.push({ ...base, rank: 1.5, head: l.asks > 1 ? `${name} wants ${l.asks} changes` : `${name} wants a change`, said: l.ask, when: l.ask_at ? ago(l.ask_at, now) : "", main: null, copy: null, open: { label: "Open their page", href: l.contact_id ? `/crm/client/${l.contact_id}` : `/crm/referrals/mockups?lead=${l.id}` } }); continue; }
    if (l.stage === "approved" && l.card_on_file_at) continue; // signed for $0 upfront: it's being built, nothing to chase
    if (l.stage === "approved") out.push({ ...base, rank: 3, head: `Get ${name} signed`, said: `They said yes${quiet ? ` ${quiet} ${quiet === 1 ? "day" : "days"} ago` : " today"}. Send the agreement and the payment link.`, when: "Said yes", main: null });
    else if (l.stage === "booked" || l.stage === "in_progress") { const late = isOverdue(l, now), due = l.mockup_due_at ? dueLabel(l.mockup_due_at, now) : ""; out.push({ ...base, rank: late ? 4 : 5, head: link ? `Send ${name} their mockup` : `Finish ${own(name)} mockup`, said: [due ? due + "." : "", l.notes?.trim()].filter(Boolean).join(" ") || "Not sent yet.", when: link ? "Ready to send" : "In design", main: link ? { do: "sent", id: l.id, label: "I sent it" } : null }); }
    else if (l.stage === "sent" && quiet >= 3) out.push({ ...base, rank: 6 - Math.min(quiet, 30) / 100, head: `Check on ${name}`, said: l.notes?.trim() || "You sent the mockup and nothing has changed since.", when: `Quiet ${quiet} days`, main: null });
  }
  return out.sort((a, b) => a.rank - b.rank).slice(0, limit).map(({ rank: _rank, ...j }) => j);
}
