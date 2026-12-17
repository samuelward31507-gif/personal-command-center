import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isTokenShape } from "@/lib/esign";
import { allowEvent, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const validDate = (value: string) => {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

async function ownerId() {
  const session = (await getAllowedSession())?.data;
  return session?.session && session.user?.id ? String(session.user.id) : null;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const token = params.get("token");
  const project = params.get("project") ?? "";
  const owner = token === null ? await ownerId() : null;
  if (token !== null ? !isTokenShape(token) : !owner || !UUID.test(project)) return reply({ error: "Client access required." }, 403);
  if (!process.env.DATABASE_URL) return reply({ error: "Scope changes are unavailable." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  try {
    const changes = token === null
      ? await sql`SELECT c.id, c.title, c.scope, c.fee_cents, c.delivery_date::text, c.status, c.decided_by, c.decided_at,
            m.id AS milestone_id, m.status AS delivery_status
          FROM public.project_scope_changes c LEFT JOIN public.project_milestones m
            ON m.scope_change_id = c.id AND m.owner_id = c.owner_id AND m.project_id = c.project_id
          WHERE c.project_id = ${project}::uuid AND c.owner_id = ${owner} ORDER BY c.created_at DESC`
      : await sql`SELECT c.id, c.title, c.scope, c.fee_cents, c.delivery_date::text, c.status, c.decided_by, c.decided_at,
            m.status AS delivery_status
          FROM public.project_scope_changes c JOIN public.client_ops o ON o.project_id = c.project_id AND o.owner_id = c.owner_id
          LEFT JOIN public.project_milestones m ON m.scope_change_id = c.id AND m.owner_id = c.owner_id AND m.project_id = c.project_id
          WHERE o.portal_token = ${token} AND c.status <> 'withdrawn' ORDER BY c.created_at DESC`;
    return reply({ changes });
  } catch {
    return reply({ error: "Couldn’t load scope changes." }, 500);
  }
}

export async function POST(request: Request) {
  const b = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return reply({ error: "Invalid request." }, 400);
  if (!process.env.DATABASE_URL) return reply({ error: "Scope changes are unavailable." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  const id = text(b.id);
  try {
    if (b.action === "approve" || b.action === "decline") {
      const name = text(b.name);
      const token = b.token;
      if (!isTokenShape(token) || !UUID.test(id) || !name || name.length > 120) return reply({ error: "Enter your full name to record your decision." }, 400);
      if (!(await allowEvent("scope-decision", clientIp(request), 20, 60))) return reply({ error: "Try again later." }, 429);
      const status = b.action === "approve" ? "approved" : "declined";
      // The winning decision, delivery milestone, and any billable entry commit together.
      const [changed] = await sql`WITH decision AS (
        UPDATE public.project_scope_changes c SET status = ${status}, decided_by = ${name}, decided_at = now()
        FROM public.client_ops o
        WHERE c.id = ${id}::uuid AND c.status = 'pending' AND o.project_id = c.project_id
          AND o.owner_id = c.owner_id AND o.portal_token = ${token}
        RETURNING c.*
      ), charge AS (
        INSERT INTO public.revenue_entries (owner_id, project_id, deal_id, contact_id, title, revenue_type, amount, source_key)
        SELECT d.owner_id, d.project_id, s.deal_id, p.contact_id, d.title, 'one_time', d.fee_cents::numeric / 100, 'scope-change:' || d.id::text
        FROM decision d JOIN public.signing_requests s ON s.id = d.agreement_id JOIN public.projects p ON p.id = d.project_id
        WHERE d.status = 'approved' AND d.fee_cents > 0
      ), delivery AS (
        INSERT INTO public.project_milestones (owner_id, project_id, title, description, status, due_at, scope_change_id)
        SELECT d.owner_id, d.project_id, 'Scope changes · ' || d.title, d.scope, 'todo',
          d.delivery_date::timestamp AT TIME ZONE 'UTC' + interval '17 hours', d.id
        FROM decision d WHERE d.status = 'approved'
      ) SELECT id FROM decision`;
      return changed ? reply({ ok: true }) : reply({ error: "This change is no longer awaiting your decision. Reload to see its status." }, 409);
    }

    const owner = await ownerId();
    const project = text(b.project);
    if (!owner || !UUID.test(project)) return reply({ error: "Client access required." }, 403);
    if (b.action === "withdraw" && UUID.test(id)) {
      const [row] = await sql`UPDATE public.project_scope_changes SET status = 'withdrawn'
        WHERE id = ${id}::uuid AND project_id = ${project}::uuid AND owner_id = ${owner} AND status = 'pending' RETURNING id`;
      return row ? reply({ ok: true }) : reply({ error: "This change is no longer pending." }, 409);
    }
    if (b.action !== "publish") return reply({ error: "Unknown action." }, 400);
    const title = text(b.title), scope = text(b.scope), fee = text(b.fee), delivery = text(b.delivery);
    const cents = Math.round(Number(fee) * 100);
    if (!title || title.length > 140 || !scope || scope.length > 4000 ||
        !/^\d{1,7}(\.\d{1,2})?$/.test(fee) || !validDate(delivery)) {
      return reply({ error: "Enter a title, scope, one-time fee, and delivery date." }, 400);
    }
    const [row] = await sql`INSERT INTO public.project_scope_changes (owner_id, project_id, agreement_id, title, scope, fee_cents, delivery_date)
      SELECT p.owner_id, p.id, s.id, ${title}, ${scope}, ${cents}, ${delivery}::date
      FROM public.projects p JOIN public.client_ops o ON o.project_id = p.id AND o.owner_id = p.owner_id
      JOIN public.signing_requests s ON s.deal_id = p.deal_id AND s.owner_id = p.owner_id AND s.status = 'signed'
      WHERE p.id = ${project}::uuid AND p.owner_id = ${owner} AND o.portal_token IS NOT NULL
      ORDER BY s.signed_at DESC NULLS LAST, s.id DESC LIMIT 1 RETURNING id`;
    return row ? reply({ ok: true }, 201) : reply({ error: "Publish requires a signed agreement and an active client portal." }, 409);
  } catch {
    return reply({ error: "Couldn’t save the scope change." }, 500);
  }
}
