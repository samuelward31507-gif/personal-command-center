import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { channels, outcomes } from "@/lib/outreach-desk";

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
export async function POST(req: Request) {
  const user = (await getAllowedSession())?.data?.user;
  if (!user?.id)
    return Response.json({ error: "Sign in required." }, { status: 401 });
  const b = await req.json().catch(() => null);
  if (
    !b ||
    !uuid.test(b.id) ||
    !uuid.test(b.eventId) ||
    !Object.hasOwn(channels, b.channel) ||
    !Object.hasOwn(outcomes, b.result) ||
    typeof b.notes !== "string" ||
    b.notes.length > 2500
  )
    return Response.json({ error: "Invalid outcome." }, { status: 400 });
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    WITH event AS (
      INSERT INTO public.contact_activities(id,owner_id,contact_id,channel,action,outcome,outreach_channel,notes)
      SELECT ${b.eventId}::uuid,${user.id},id,'note','note',${b.result},${b.channel},${b.notes}
      FROM public.contacts WHERE owner_id=${user.id} AND id=${b.id}::uuid
      ON CONFLICT (id) DO NOTHING RETURNING *
    ), pause AS (
      UPDATE public.contact_outreach o SET status=CASE WHEN e.outcome='do_not_contact' THEN 'do_not_contact' ELSE 'parked' END, updated_at=now()
      FROM event e WHERE o.owner_id=e.owner_id AND o.contact_id=e.contact_id AND o.status='active'
      AND e.outcome IN ('do_not_contact','reply_received','meeting_booked') RETURNING o.id
    ), suppression AS (
      INSERT INTO public.contact_suppressions(owner_id,contact_id,email_normalized,source)
      SELECT e.owner_id,e.contact_id,lower(trim(coalesce(c.email,''))),'outreach desk' FROM event e JOIN public.contacts c ON c.id=e.contact_id
      WHERE e.outcome='do_not_contact' ON CONFLICT(owner_id,contact_id) DO NOTHING
    )
    SELECT occurred_at FROM event UNION ALL SELECT occurred_at FROM public.contact_activities
    WHERE id=${b.eventId}::uuid AND owner_id=${user.id} AND contact_id=${b.id}::uuid LIMIT 1`;
  return rows.length
    ? Response.json({ at: rows[0].occurred_at })
    : Response.json(
        { error: "Contact or activity unavailable." },
        { status: 404 },
      );
}
