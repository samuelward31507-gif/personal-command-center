import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import type { Sql } from "@/lib/bots-db";
import { listPage } from "@/lib/list-page";
import { accept, isToken, syncOne } from "@/lib/newsletter-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ token: string }> };
const bad = (status = 404) => listPage("This link doesn't work", "Reply to Sam and he'll add you himself.", "", status);

/** Where an invite to the weekly email leads. Nobody is added until they press the button. */
export async function GET(_r: Request, ctx: Ctx) {
  return isToken((await ctx.params).token) ? listPage("One short email a week", "Something you can try on your business in ten minutes. Unsubscribe anytime.", "Add me") : bad();
}
export async function POST(_r: Request, ctx: Ctx) {
  const { token } = await ctx.params, owner = process.env.CINDER_OWNER_ID?.trim(); if (!isToken(token) || !owner || !process.env.DATABASE_URL) return bad();
  try {
    const sql = neon(process.env.DATABASE_URL) as unknown as Sql; if (!await accept(sql, owner, token)) return bad();
    after(async () => { const [p] = await sql`SELECT id FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND token = ${token}` as { id: string }[]; if (p) await syncOne(sql, owner, p.id); });
    return listPage("You're on the list", "You'll get the next one. Talk soon, Sam");
  } catch (e) { console.error("Subscribe failed", e instanceof Error ? e.message.slice(0, 200) : e); return listPage("That didn't work", "Try again in a minute.", "Try again", 500); }
}
