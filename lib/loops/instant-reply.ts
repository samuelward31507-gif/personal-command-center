// Loop 4: instant reply to website form leads, at any hour. Never names a price, never opens with "AI".
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { autoSend, type AutoResult } from "@/lib/auto-send";
import type { WorkspaceSettings } from "@/lib/workspace";

export const BOOKING_LINK = "https://cal.com/audit-call/15min";

export function instantReplyCopy(ws: Pick<WorkspaceSettings, "ownerFirstName" | "businessName">, lead: { name: string; company: string; offer?: string }) {
  const first = lead.name.trim().split(/\s+/)[0] || "there";
  const what = lead.offer === "speed-test" ? "your speed test request" : "your form";
  const subject = `Got it, ${first}`;
  const body = [
    `Hi ${first},`,
    ``,
    `Thanks for reaching out${lead.company ? ` about ${lead.company}` : ""}. I got ${what} and I'll be in touch shortly.`,
    ``,
    `If it's easier to pick a time yourself, you can book a free consultation here: ${BOOKING_LINK}`,
    ``,
    ws.ownerFirstName || "Sam",
    ws.businessName,
  ].join("\n").trim();
  return { subject, body };
}

/** Sends the instant reply. Keyed per contact, so a second form fill never gets a second reply. */
export async function sendInstantReply(sql: NeonQueryFunction<false, false>, o: string, ws: WorkspaceSettings, contactId: string, lead: { name: string; company: string; email: string; offer?: string }): Promise<AutoResult> {
  if (!lead.email) return { status: "skipped", reason: "no email" };
  const { subject, body } = instantReplyCopy(ws, lead);
  return autoSend(sql, o, ws, { loop: "loop4", contactId, key: "instant-reply", to: lead.email, subject, body, anyHour: true });
}
