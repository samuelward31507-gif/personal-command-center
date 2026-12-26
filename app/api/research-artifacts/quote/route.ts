import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getAllowedSession();
  const owner = session?.data?.session && session.data.user?.id;
  if (!owner) return Response.json({ error: "Sign in to continue." }, { status: 401 });
  const { auditId } = (await request.json().catch(() => null)) ?? {};
  if (typeof auditId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(auditId)) {
    return Response.json({ error: "Choose a saved audit." }, { status: 400 });
  }
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database unavailable." }, { status: 503 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const [, rows] = await sql.transaction([
      sql`SELECT id FROM public.research_artifacts
        WHERE id = ${auditId}::uuid AND owner_id = ${owner} AND artifact_type = 'audit_prep' FOR UPDATE`,
      sql`WITH audit AS (
        SELECT id, title, contact_id, deal_id FROM public.research_artifacts
        WHERE id = ${auditId}::uuid AND owner_id = ${owner}
          AND artifact_type = 'audit_prep' AND status <> 'archived'
      ), created AS (
        INSERT INTO public.deals (owner_id, contact_id, title, service_type, stage, source, next_step)
        SELECT ${owner}, contact_id, left('Custom quote — ' || regexp_replace(title, '^Business audit — ', ''), 240),
          'custom_ai_implementation', 'proposal', 'Free consultation', 'Prepare the custom quote'
        FROM audit WHERE deal_id IS NULL
        RETURNING id
      ), linked AS (
        UPDATE public.research_artifacts r SET deal_id = created.id, updated_at = now()
        FROM created WHERE r.id = ${auditId}::uuid AND r.owner_id = ${owner}
        RETURNING r.deal_id
      )
      SELECT deal_id FROM linked
      UNION ALL
      SELECT d.id FROM audit JOIN public.deals d ON d.id = audit.deal_id AND d.owner_id = ${owner}`,
    ]);
    if (!rows[0]) return Response.json({ error: "Audit unavailable." }, { status: 404 });
    return Response.json({ dealId: rows[0].deal_id });
  } catch (error) {
    console.error("Audit quote handoff failed", { name: error instanceof Error ? error.name : typeof error });
    return Response.json({ error: "Couldn’t open a quote from this audit." }, { status: 500 });
  }
}
