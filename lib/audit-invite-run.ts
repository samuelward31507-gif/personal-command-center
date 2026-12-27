import type { NeonQueryFunction } from "@neondatabase/serverless";
import type { WorkspaceSettings } from "@/lib/workspace";
import { sendThreadReply } from "@/lib/gmail-send";
import { wantsAudit } from "@/lib/audit-invite";

export async function inviteAuditReplies(sql: NeonQueryFunction<false,false>, owner: string, ws: WorkspaceSettings) {
  if (!ws.bookingLink.startsWith("https://")) return 0;
  const candidates = await sql`SELECT DISTINCT ON (m.contact_id) m.*
    FROM public.gmail_inbox m JOIN public.contacts c ON c.id=m.contact_id AND c.owner_id=m.owner_id
    WHERE m.owner_id=${owner} AND lower(c.email)=lower(m.from_addr) AND m.handled_at IS NULL
      AND lower(coalesce(c.status,'')) NOT IN ('do_not_contact','customer','duplicate')
      AND m.received_at > now()-interval '14 days'
      AND EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id=m.owner_id AND a.contact_id=c.id
        AND a.notes LIKE 'Email sent: %via Gmail%' AND split_part(split_part(a.notes,E'\\nThread: ',2),E'\\n',1)=m.thread_id)
      AND NOT EXISTS (SELECT 1 FROM public.gmail_inbox newer WHERE newer.owner_id=m.owner_id AND newer.contact_id=c.id AND newer.received_at>m.received_at)
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id=m.owner_id AND (s.contact_id=c.id OR s.email_normalized=lower(c.email)))
      AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id=m.owner_id AND h.released_at IS NULL AND h.contact_id=c.id)
      AND NOT EXISTS (SELECT 1 FROM public.contact_outreach o WHERE o.owner_id=m.owner_id AND o.contact_id=c.id AND o.status NOT IN ('active','interested'))
      AND NOT EXISTS (SELECT 1 FROM public.calendar_events e WHERE e.owner_id=m.owner_id AND e.contact_id=c.id AND e.status='scheduled' AND e.starts_at>now())
      AND NOT EXISTS (SELECT 1 FROM public.crm_send_claims k WHERE k.owner_id=m.owner_id AND k.contact_id=c.id AND k.step='audit_invite')
    ORDER BY m.contact_id,m.received_at DESC`;
  let sent = 0;
  for (const m of candidates.filter(m => wantsAudit(m.snippet || "",m.category)).slice(0,10)) {
    const result = await sendThreadReply(sql,owner,ws,{gmailMessageId:m.message_id,threadId:m.thread_id,to:m.from_addr,
      subject:m.subject,contactId:m.contact_id,account:m.account_email,automaticInvite:true,
      body:`Thanks for getting back to me. On the free consultation we’ll walk through how an enquiry becomes a paid job. I’ll send you the findings and what I’d fix first. Here are my available times:\n\n${ws.bookingLink}\n\nPick whichever works for you. A rough idea of how many enquiries you get and what a typical job is worth is plenty for our call.\n\n${ws.ownerFirstName}`});
    if (result.ok) {
      sent++;
      await sql`UPDATE public.gmail_inbox SET handled_at=now() WHERE owner_id=${owner} AND id=${m.id}`;
    }
  }
  return sent;
}
