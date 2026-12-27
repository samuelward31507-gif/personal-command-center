import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import type { Sql } from "@/lib/bots-db";
import { syncOne, takeEvent } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";
import { readMailEvent, verifyResend } from "@/lib/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const ok = (b: Record<string, unknown> = { received: true }, status = 200) => Response.json(b, { status });

/** What happened to each email, from Resend. Bounces, spam complaints and unsubscribes take the person off every list right here. */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim() ?? "", owner = process.env.CINDER_OWNER_ID?.trim(); if (!secret || !owner || !process.env.DATABASE_URL) return ok({ error: "Not set up." }, 503);
  const raw = await request.text(), id = request.headers.get("svix-id"); if (raw.length > 512_000) return ok({ error: "Too large." }, 413);
  if (!verifyResend(raw, { id, timestamp: request.headers.get("svix-timestamp"), signature: request.headers.get("svix-signature") }, secret)) return ok({ error: "Bad signature." }, 400);
  let body: unknown; try { body = JSON.parse(raw); } catch { return ok({ error: "Bad body." }, 400); }
  const e = readMailEvent(body); if (!e) return ok({ received: true, ignored: true });
  try {
    const sql = neon(process.env.DATABASE_URL) as unknown as Sql, r = await takeEvent(sql, owner, id!, e);
    if (r.left?.fresh) after(async () => {
      const [p] = await sql`SELECT id FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND email = ${e.email}` as { id: string }[]; if (p) await syncOne(sql, owner, p.id);
      if (e.kind === "complained" || r.left!.open) await sendAlert({ subject: e.kind === "complained" ? `${r.left!.name} marked your newsletter as spam` : `${r.left!.name} left your newsletter`, lines: [e.kind === "complained" ? "They're off every list and won't be emailed again." : e.kind === "bounced" ? "Their email bounced. Check you have the right address." : "They're a client or an open deal, so only the newsletter stopped. Everything else is as it was."], link: { label: "Open Subscribers", path: "/crm/newsletter?view=subscribers" } });
    });
    return ok({ received: true, kept: r.kept });
  } catch (x) { console.error("Resend event failed", x instanceof Error ? x.message.slice(0, 200) : x); return ok({ error: "Couldn't record it." }, 500); } // Resend sends it again
}
