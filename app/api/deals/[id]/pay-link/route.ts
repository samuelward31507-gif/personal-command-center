import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { createPayLink, stripeReady, toCents } from "@/lib/stripe-pay";
import { sendDirectEmail } from "@/lib/gmail-send";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** GET: is Stripe set up. POST { amount, label, email? }: make a link for that amount; email it to the client if asked. */
export async function GET() {
  const s = await getAllowedSession();
  if (!s?.data?.user?.id) return fail("Unauthorized", 401);
  return Response.json({ ready: stripeReady() });
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await getAllowedSession();
  const owner = s?.data?.user?.id ? String(s.data.user.id) : "";
  if (!owner) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  if (!uuid.test(id)) return fail("Invalid deal.", 400);
  if (!stripeReady()) return fail("Stripe isn't connected yet. Add STRIPE_SECRET_KEY in Vercel, then try again.", 503);
  const body = await request.json().catch(() => null) as { amount?: unknown; label?: unknown; email?: unknown } | null;
  const cents = toCents(body?.amount);
  if (!cents) return fail("Type an amount between $1 and $100,000.", 400);
  if (!process.env.DATABASE_URL) return fail("Not configured.", 503);
  const sql = neon(process.env.DATABASE_URL);
  const [d] = await sql`SELECT d.id, d.title, d.contact_id, c.email, c.first_name, c.company FROM public.deals d
    LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id WHERE d.id = ${id}::uuid AND d.owner_id = ${owner} LIMIT 1`;
  if (!d) return fail("Deal not found.", 404);
  const label = (typeof body?.label === "string" && body.label.trim()) || `${String(d.company || d.title || "Your build")}, Cinder Revenue Company`;
  try {
    const link = await createPayLink({ cents, label, dealId: id });
    const dollars = (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
    if (d.contact_id) await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
      VALUES (${owner}, ${d.contact_id}::uuid, 'note', 'note', 'other', ${`Payment link made: ${dollars} for ${label}\n${link.url}`})`.catch(() => {});
    let emailed: string | null = null, emailError: string | null = null;
    if (body?.email === true) {
      const to = String(d.email ?? "").trim();
      const ws = await loadWorkspace(owner);
      const first = String(d.first_name ?? "").trim().split(/\s+/)[0] || "";
      const r = await sendDirectEmail(sql, owner, ws, { to, contactId: d.contact_id ? String(d.contact_id) : null, kind: "payment link",
        subject: `Your payment link: ${dollars}`,
        body: `${first ? `Hey ${first}` : "Hey"},\n\nHere's the payment link for ${label}: ${dollars}.\n\n${link.url}\n\nIt goes through Stripe, so card details never touch us. Reply here if anything looks off.\n\n${ws.ownerFirstName || "Sam"}\nCinder Revenue Company\ncinderrevenue.com` });
      if (r.ok) emailed = to; else emailError = "error" in r ? String(r.error) : "Email failed.";
    }
    return Response.json({ url: link.url, amount: dollars, emailed, emailError }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Couldn't make the link.", 502);
  }
}
