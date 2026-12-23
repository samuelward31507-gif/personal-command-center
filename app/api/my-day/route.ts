import { warmCalls } from "@/lib/gate-db";
import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { GROUP_LABELS, type QueueItem } from "@/lib/my-day";
import { loadMyDay } from "@/lib/my-day-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  return neon(process.env.DATABASE_URL);
}
async function currentUser() {
  const result = await getAllowedSession();
  return result?.data?.session && result?.data?.user?.id ? { id: String(result.data.user.id) } : null;
}
/**
 * GET /api/my-day?today=YYYY-MM-DD&dayEnd=ISO&windowEnd=ISO
 * today/dayEnd come from the browser so "today" means the owner's local day.
 */
export async function GET(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return fail("Unauthorized", 401);
    const params = new URL(request.url).searchParams;
    const today = params.get("today") ?? "";
    const dayEnd = params.get("dayEnd") ?? "";
    const windowEnd = params.get("windowEnd") ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || Number.isNaN(Date.parse(dayEnd)) || Number.isNaN(Date.parse(windowEnd))) {
      return fail("today, dayEnd and windowEnd are required.", 400);
    }
    // Call mode asks for a full calling day; Today keeps the short default.
    const rawCap = Number(params.get("prospects"));
    const newProspects = Number.isInteger(rawCap) && rawCap > 0 ? Math.min(rawCap, 1500) : undefined;
    const { items, now } = await loadMyDay(db(), user.id, today, dayEnd, windowEnd, newProspects);
    // Warm people first: they wrote back, or keep opening their mockup. In their own words, so Sam knows how to open.
    const warm = (await warmCalls(db(), user.id).catch(() => [])).map((w, i): QueueItem => {
      const name = [w.first_name, w.last_name].filter(Boolean).join(" "), who = String(w.company || name || "Someone");
      return { id: `warm:${w.id}`, group: "revenue", status: "today", rank: -100 + i, title: w.body ? `${who} wrote back` : `${who} keeps opening their mockup`, why: w.body ? `They said: "${String(w.body).slice(0, 200)}"` : `Opened ${w.opens} times. Call while it's on their mind.`,
        lastActivity: null, due: null, href: `/crm/call?contact=${w.id}`, contact: { id: String(w.id), name, company: String(w.company ?? ""), phone: String(w.phone), website: String(w.website ?? "") }, callable: true };
    });
    const hot = new Set(warm.map(w => w.contact!.id));
    return Response.json({ items: [...warm, ...items.filter(i => !i.contact || !hot.has(i.contact.id))], groups: GROUP_LABELS, generatedAt: now }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("My Day queue failed", { name: error instanceof Error ? error.name : typeof error, message: error instanceof Error ? error.message.slice(0, 200) : "" });
    return fail("Could not build today's queue.", 500);
  }
}
