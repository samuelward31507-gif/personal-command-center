import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { iconsIn, isLogoSized, readPicture } from "@/lib/pictures";
import { fetchPublicFile, fetchPublicPage } from "@/lib/safe-fetch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Real pictures for the round mark beside a name.
//   GET                     who has a picture: the ones Sam put on, and the websites a logo can come from
//   GET ?contact=<id>       the picture he put on them
//   GET ?site=<domain>      the logo that business's own website offers. Nothing (204) when it hasn't got a sharp one
//   POST { contact, data }  put a picture on someone (a small square image as base64) · { contact, remove: true } takes it off
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, DOMAIN = /^(?=.{4,200}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
const image = (b: Uint8Array, mime: string, days: number) => new Response(b as BodyInit, { headers: { "Content-Type": mime, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Cache-Control": `private, max-age=${days * 86400}` } });
async function owner() { const r = await getAllowedSession(); return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; }

export async function GET(req: Request) {
  const o = await owner(); if (!o) return reply({ error: "Unauthorized" }, 401);
  const q = new URL(req.url).searchParams, contact = q.get("contact"), site = q.get("site")?.toLowerCase(), sql = neon(process.env.DATABASE_URL!);
  if (contact !== null) {
    if (!UUID.test(contact)) return reply({ error: "Who?" }, 400);
    const [r] = await sql`SELECT mime, data FROM public.contact_photos WHERE owner_id = ${o} AND contact_id = ${contact}::uuid`;
    return r ? image(new Uint8Array(Buffer.from(String(r.data), "base64")), String(r.mime), 365) : reply({ error: "No picture" }, 404); // the address changes with every new picture
  }
  if (site !== undefined) {
    const none = () => new Response(null, { status: 204, headers: { "Cache-Control": "private, max-age=259200" } });
    if (!DOMAIN.test(site)) return none();
    // Only a website he already has on file. This isn't a way to fetch any address.
    const [known] = await sql`SELECT 1 AS y FROM public.contacts WHERE owner_id = ${o} AND strpos(lower(website), ${site}) > 0 LIMIT 1`; if (!known) return none();
    const page = await fetchPublicPage(`https://${site}/`, 6000), base = page.html ? page.finalUrl : `https://${site}/`;
    for (const u of iconsIn(page.html, base)) { const b = await fetchPublicFile(u, 400_000), p = b && readPicture(b); if (b && isLogoSized(p)) return image(b, p.mime, 30); }
    return none();
  }
  const people = await sql`SELECT c.id, coalesce(nullif(trim(c.company), ''), trim(concat_ws(' ', c.first_name, c.last_name))) AS name, trim(concat_ws(' ', c.first_name, c.last_name)) AS person, c.website, (extract(epoch FROM p.updated_at) * 1000)::bigint AS v
    FROM public.contacts c LEFT JOIN public.contact_photos p ON p.contact_id = c.id AND p.owner_id = c.owner_id WHERE c.owner_id = ${o} AND (p.contact_id IS NOT NULL OR coalesce(c.website, '') <> '') ORDER BY c.updated_at LIMIT 5000`;
  return reply({ people: people.map(r => ({ id: String(r.id), name: String(r.name ?? ""), person: String(r.person ?? ""), site: String(r.website ?? ""), photo: r.v == null ? null : String(r.v) })) });
}

export async function POST(req: Request) {
  const o = await owner(); if (!o) return reply({ error: "Unauthorized" }, 401);
  if (Number(req.headers.get("content-length") ?? 0) > 300_000) return reply({ error: "That picture is too big." }, 413);
  const b = await req.json().catch(() => null) as { contact?: unknown; data?: unknown; remove?: unknown } | null, id = typeof b?.contact === "string" && UUID.test(b.contact) ? b.contact : null; if (!id) return reply({ error: "Who?" }, 400);
  const sql = neon(process.env.DATABASE_URL!);
  if (b?.remove === true) { await sql`DELETE FROM public.contact_photos WHERE owner_id = ${o} AND contact_id = ${id}::uuid`; return reply({ ok: true }); }
  const data = typeof b?.data === "string" ? b.data : "", pic = data.length <= 200_000 && /^[A-Za-z0-9+/]+={0,2}$/.test(data) ? readPicture(new Uint8Array(Buffer.from(data, "base64"))) : null;
  if (!pic || pic.w > 512 || pic.h > 512) return reply({ error: "That doesn't look like a picture. Use a PNG, JPEG or WebP." }, 400);
  const [r] = await sql`INSERT INTO public.contact_photos (contact_id, owner_id, mime, data) SELECT id, owner_id, ${pic.mime}, ${data} FROM public.contacts WHERE id = ${id}::uuid AND owner_id = ${o}
    ON CONFLICT (contact_id) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, updated_at = now() WHERE contact_photos.owner_id = EXCLUDED.owner_id RETURNING (extract(epoch FROM updated_at) * 1000)::bigint AS v`;
  return r ? reply({ ok: true, v: String(r.v) }) : reply({ error: "They aren't in your CRM any more." }, 404);
}
