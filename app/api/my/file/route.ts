import { neon } from "@neondatabase/serverless";
import { isTokenShape } from "@/lib/esign";
import { isUuid } from "@/lib/agent-api";
import { getAllowedSession } from "@/lib/auth/server";
import { rows } from "@/lib/client-site-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET ?id=&token=: one uploaded file, for the client who sent it. Without a token, only Sam signed in. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams, id = q.get("id"), token = q.get("token"), no = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!isUuid(id) || !process.env.DATABASE_URL) return no();
  try {
    const sql = neon(process.env.DATABASE_URL); let found;
    if (token) { if (!isTokenShape(token)) return no(); found = await sql`SELECT f.mime, f.filename, encode(f.data, 'base64') AS b FROM public.client_site_files f JOIN public.client_sites s ON s.id = f.site_id WHERE f.id = ${id as string}::uuid AND s.token = ${token} AND f.removed_at IS NULL`; }
    else { const r = await getAllowedSession(), o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; if (!o) return no(); found = await sql`SELECT mime, filename, encode(data, 'base64') AS b FROM public.client_site_files WHERE id = ${id as string}::uuid AND owner_id = ${o}`; }
    const [f] = rows(found); if (!f) return no();
    const pic = String(f.mime).startsWith("image/") && !q.get("save");
    return new Response(new Uint8Array(Buffer.from(String(f.b), "base64")), { headers: { "Content-Type": String(f.mime), "Content-Disposition": `${pic ? "inline" : "attachment"}; filename="${String(f.filename).replace(/["\\]/g, "")}"`, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Cache-Control": "private, max-age=86400", "X-Robots-Tag": "noindex" } });
  } catch (e) { console.error("Client file failed", { name: e instanceof Error ? e.name : typeof e }); return no(); }
}
