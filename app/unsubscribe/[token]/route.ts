import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import type { Sql } from "@/lib/bots-db";
import { listPage } from "@/lib/list-page";
import { isToken, syncOne, unsubscribe } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ token: string }> };
const DONE = () => listPage("You're unsubscribed", "You won't get another newsletter from Cinder.");

/** Opening the link shows one button. Nothing changes until it's pressed. */
export async function GET(_r: Request, ctx: Ctx) {
  const { token } = await ctx.params; if (token === "test") return listPage("This is a test copy", "In the real one, this button takes someone off the list.");
  if (!isToken(token)) return listPage("This link doesn't work", "Reply to any email from Sam and he'll take you off himself.", "", 404);
  return listPage("Stop these emails?", "One tap and you're off every Cinder newsletter.", "Unsubscribe");
}
/** The button, and the Unsubscribe button in Gmail and Apple Mail, which post here on their own. */
export async function POST(_r: Request, ctx: Ctx) {
  const { token } = await ctx.params, owner = process.env.CINDER_OWNER_ID?.trim(); if (!isToken(token)) return listPage("This link doesn't work", "Reply to any email from Sam and he'll take you off himself.", "", 404);
  if (!owner || !process.env.DATABASE_URL) return listPage("That didn't work", "Reply to any email from Sam and he'll take you off himself.", "", 503);
  try {
    const sql = neon(process.env.DATABASE_URL) as unknown as Sql, r = await unsubscribe(sql, owner, token); if (!r) return listPage("This link doesn't work", "Reply to any email from Sam and he'll take you off himself.", "", 404);
    if (r.fresh) after(async () => {
      const [p] = await sql`SELECT id FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND token = ${token}` as { id: string }[]; if (p) await syncOne(sql, owner, p.id);
      if (r.open) await sendAlert({ subject: `${r.name} left your newsletter`, lines: ["They're a client or an open deal, so only the newsletter stopped. Everything else is as it was."], link: { label: "Open Subscribers", path: "/crm/newsletter?view=subscribers" } });
    });
    return DONE();
  } catch (e) { console.error("Unsubscribe failed", e instanceof Error ? e.message.slice(0, 200) : e); return listPage("That didn't work", "Try again in a minute, or reply to any email from Sam and he'll take you off himself.", "Try again", 500); }
}
