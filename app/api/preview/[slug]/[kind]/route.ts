import { neon } from "@neondatabase/serverless";
import type { Sql } from "@/lib/bots-db";
import { KINDS, readFile, type FileKind } from "@/lib/preview-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The scroll video or a picture on one preview page. iPhones ask for a video in pieces, so a Range gets just that piece. */
export async function GET(request: Request, ctx: { params: Promise<{ slug: string; kind: string }> }) {
  const { slug, kind } = await ctx.params; if (!(KINDS as readonly string[]).includes(kind) || !process.env.DATABASE_URL) return new Response("Not found", { status: 404 });
  const f = await readFile(neon(process.env.DATABASE_URL) as unknown as Sql, slug.toLowerCase(), kind as FileKind).catch(() => null); if (!f) return new Response("Not found", { status: 404 });
  const size = f.bytes.length, head = { "Content-Type": f.mime, "Cache-Control": "private, max-age=86400", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes" }, m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (!m || (!m[1] && !m[2])) return new Response(new Uint8Array(f.bytes), { headers: { ...head, "Content-Length": String(size) } });
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (from > to || from >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  return new Response(new Uint8Array(f.bytes.subarray(from, to + 1)), { status: 206, headers: { ...head, "Content-Length": String(to - from + 1), "Content-Range": `bytes ${from}-${to}/${size}` } });
}
