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
  const [result] = await sql`SELECT count(*)::int AS total FROM public.crm_email_due v
    LEFT JOIN public.crm_email_drafts d USING(owner_id,contact_id,step)
    WHERE v.owner_id=${String(session.user.id)} AND NOT coalesce(d.dismissed,false)`;
  return Response.json(result, {headers: {"Cache-Control": "private, no-store"}});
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
    const rows =
      await sql`SELECT d.contact_id AS id,d.step,d.subject,d.body,d.version,v.company,v.email,count(*) over()::int AS total
      FROM public.crm_email_drafts d JOIN public.crm_email_due v USING(owner_id,contact_id,step)
      WHERE owner_id=${owner} AND NOT dismissed ORDER BY (d.step='intro'),lower(v.company),d.contact_id LIMIT 50 OFFSET ${Math.min(100000, Math.max(0, Math.floor(Number(data.offset)) || 0))}`;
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
