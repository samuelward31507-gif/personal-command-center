import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { prepareEmailDrafts } from "@/lib/email-drafts";
import { loadWorkspace } from "@/lib/workspace-data";
const fail = (error: string, status: number) =>
  Response.json({ error }, { status });
export async function GET() {
  const session = (await getAllowedSession())?.data;
  if (!session?.session || !session.user?.id) return fail("Sign in required.", 401);
  const sql = neon(process.env.DATABASE_URL!);
  const owner = String(session.user.id);
  const [result] = await sql`SELECT count(*)::int AS total,
    (SELECT count(*)::int FROM public.gmail_accounts WHERE owner_id=${owner}) AS inboxes,
    (SELECT coalesce(bool_or(enabled),false) FROM public.autopilot WHERE owner_id=${owner}) AS enabled,
    (SELECT count(*)::int FROM public.contact_activities WHERE owner_id=${owner} AND occurred_at > now()-interval '24 hours' AND notes LIKE 'Email sent: %via Gmail%') AS sent,
    (SELECT count(*)::int FROM public.contact_activities WHERE owner_id=${owner} AND occurred_at > now()-interval '24 hours' AND notes LIKE 'Email reply:%') AS replies
    FROM public.crm_email_due v
    LEFT JOIN public.crm_email_drafts d USING(owner_id,contact_id,step)
    WHERE v.owner_id=${owner} AND NOT coalesce(d.dismissed,false)`;
  const bookings = await sql`SELECT e.contact_id AS "contactId", e.starts_at AS "startsAt",
      coalesce(nullif(trim(c.company),''), nullif(trim(concat_ws(' ',c.first_name,c.last_name)),''),'Contact') AS company
    FROM public.calendar_events e JOIN public.contacts c ON c.id=e.contact_id AND c.owner_id=e.owner_id
    WHERE e.owner_id=${owner} AND e.provider='cal_ai' AND e.status IN ('scheduled','completed')
      AND e.title ~* '(^|[^a-z])audit([^a-z]|$)' AND e.created_at > now()-interval '7 days'
      AND EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id=e.owner_id
        AND a.contact_id=e.contact_id AND a.notes LIKE 'Email sent: %via Gmail%' AND a.occurred_at <= e.created_at)
    ORDER BY e.created_at DESC`;
  return Response.json({ ...result, bookings }, {headers: {"Cache-Control": "private, no-store"}});
}
export async function POST(req: Request) {
  const s = (await getAllowedSession())?.data;
  if (!s?.session || !s.user?.id) return fail("Sign in required.", 401);
  const owner = String(s.user.id),
    sql = neon(process.env.DATABASE_URL!);
  const data = await req.json().catch(() => null);
  if (!data) return fail("Invalid request.", 400);
  if (data.action === "list") {
    await prepareEmailDrafts(sql, owner, await loadWorkspace(owner));
    const step = ["intro", "follow_up", "breakup"].includes(data.step) ? String(data.step) : "";
    const rows =
      await sql`SELECT d.contact_id AS id,d.step,d.subject,d.body,d.version,v.company,v.email,count(*) over()::int AS total
      FROM public.crm_email_drafts d JOIN public.crm_email_due v USING(owner_id,contact_id,step)
      WHERE owner_id=${owner} AND NOT dismissed AND (${step} = '' OR d.step=${step}) ORDER BY (d.step='intro'),lower(v.company),d.contact_id LIMIT 50 OFFSET ${Math.min(100000, Math.max(0, Math.floor(Number(data.offset)) || 0))}`;
    const [settings] = await sql`SELECT enabled, per_day FROM public.autopilot WHERE owner_id=${owner}`;
    return Response.json({ rows, automation: {enabled: !!settings?.enabled, perDay: settings?.per_day ?? 40} });
  }
  if (
    !["save", "dismiss"].includes(data.action) ||
    typeof data.subject !== "string" ||
    typeof data.body !== "string" ||
    !data.subject.trim() ||
    !data.body.trim() ||
    data.subject.length > 200 ||
    data.body.length > 10000 ||
    !Number.isInteger(data.version)
  )
    return fail("Check the subject and message.", 400);
  const rows =
    await sql`UPDATE public.crm_email_drafts SET subject=${data.subject},body=${data.body},dismissed=${data.action === "dismiss"},version=version+1
    WHERE owner_id=${owner} AND contact_id::text=${String(data.id)} AND step=${String(data.step)} AND version=${data.version} RETURNING version`;
  return rows.length
    ? Response.json(rows[0])
    : fail("This draft changed. Refresh to see its latest version.", 409);
}
