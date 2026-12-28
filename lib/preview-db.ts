// The preview page the CRM hosts itself, so a mockup never needs its own deployment: a scroll video, the full desktop page and a phone picture at /preview/their-name-7hk3m9q.
// It's the same private link the review page uses, so opens, alerts and approvals all land in one place.
import type { Sql } from "@/lib/bots-db";
import { hashToken } from "@/lib/esign";
import { siteOrigin } from "@/lib/newsletter-db";
import { isSlug, newSlug, slugToken } from "@/lib/short-link";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), https = (v: unknown) => (/^https:\/\/[^\s<>"']+$/i.test(s(v)) ? s(v) : "");
export const KINDS = ["video", "desktop", "mobile"] as const;
export type FileKind = (typeof KINDS)[number];
export const MAX_FILE = 4_300_000;

/** The file's real type, from its first bytes. */
export function mediaType(b: Uint8Array): string {
  const at = (i: number, t: string) => [...t].every((c, n) => b[i + n] === c.charCodeAt(0));
  if (at(4, "ftyp")) return "video/mp4"; if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "video/webm";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg"; if (b[0] === 0x89 && at(1, "PNG")) return "image/png"; return at(0, "RIFF") && at(8, "WEBP") ? "image/webp" : "";
}
export async function saveFile(sql: Sql, owner: string, leadId: string, kind: FileKind, bytes: Uint8Array): Promise<{ ok: true; url: string } | { ok: false; error: string; status: number }> {
  const type = mediaType(bytes); if (!bytes.length || bytes.length > MAX_FILE) return { ok: false, error: "Keep each file under 4.3 MB. Lower the video's bitrate or save the picture as WebP.", status: 413 };
  if (kind === "video" ? !type.startsWith("video/") : !type.startsWith("image/")) return { ok: false, error: kind === "video" ? "The scroll video has to be MP4 or WebM." : "Send a JPG, PNG or WebP.", status: 415 };
  const [l] = rows(await sql`SELECT stage FROM public.website_leads WHERE id = ${leadId}::uuid AND owner_id = ${owner}`); if (!l) return { ok: false, error: "No deal with that id.", status: 404 };
  await sql`INSERT INTO public.preview_files (owner_id, lead_id, kind, mime, size, data) VALUES (${owner}, ${leadId}::uuid, ${kind}, ${type}, ${bytes.length}, decode(${Buffer.from(bytes).toString("base64")}, 'base64'))`;
  return { ok: true, url: await previewLink(sql, owner, leadId) };
}
/** This deal's preview address. Made the first time there's something to show, then it never changes. "" when there's nothing yet. */
export async function previewLink(sql: Sql, owner: string, leadId: string, look = false): Promise<string> {
  const at = (slug: string) => `${siteOrigin()}/preview/${slug}`;
  const [k] = rows(await sql`SELECT payload ->> 'slug' AS slug FROM public.website_lead_links WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid AND kind = 'review' AND status <> 'void' AND payload ? 'slug' AND expires_at > now() ORDER BY created_at DESC LIMIT 1`); if (isSlug(k?.slug)) return at(k.slug);
  const [l] = rows(await sql`SELECT coalesce(nullif(company, ''), name) AS name, mockup_link, (mockup_video <> '' OR mockup_cover <> '' OR mockup_link <> '' OR EXISTS (SELECT 1 FROM public.preview_files f WHERE f.lead_id = l.id)) AS has FROM public.website_leads l WHERE id = ${leadId}::uuid AND owner_id = ${owner} AND stage <> 'lost'`); if (!l?.has || look) return "";
  const slug = newSlug(s(l.name)); await sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, payload, expires_at) VALUES (${owner}, ${leadId}::uuid, 'review', ${hashToken(slugToken(slug))}, ${JSON.stringify({ business: s(l.name).slice(0, 120), mockupUrl: https(l.mockup_link), slug })}::jsonb, now() + interval '400 days')`; return at(slug);
}
export type Preview = { slug: string; token: string; business: string; status: string; video: string; videoType: string; desktop: string; mobile: string; site: string; stage: string };
export async function loadPreview(sql: Sql, slug: string): Promise<Preview | null> {
  if (!isSlug(slug)) return null; const token = slugToken(slug);
  const [k] = rows(await sql`SELECT k.status, k.payload, l.id, l.stage, l.mockup_video, l.mockup_cover, l.mockup_link, coalesce(nullif(l.company, ''), l.name) AS name, (SELECT coalesce(json_object_agg(f.kind, json_build_array(f.id, f.mime)), '{}') FROM (SELECT DISTINCT ON (kind) kind, id, mime FROM public.preview_files WHERE lead_id = l.id ORDER BY kind, created_at DESC) f) AS files
    FROM public.website_lead_links k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id WHERE k.token_hash = ${hashToken(token)} AND k.kind = 'review' AND k.status <> 'void' AND k.expires_at > now() AND l.stage <> 'lost' LIMIT 1`); if (!k) return null;
  const f = k.files as Partial<Record<FileKind, [string, string]>>, own = (x: FileKind) => (f[x] ? `/api/preview/${slug}/${x}?v=${f[x]![0].slice(0, 8)}` : "");
  return { slug, token, business: s(k.name), status: s(k.status), stage: s(k.stage), video: own("video") || https(k.mockup_video), videoType: f.video?.[1] ?? "", desktop: own("desktop") || https(k.mockup_cover), mobile: own("mobile"), site: https(k.mockup_link) };
}
export async function readFile(sql: Sql, slug: string, kind: FileKind): Promise<{ mime: string; bytes: Buffer } | null> {
  if (!isSlug(slug)) return null; const [r] = rows(await sql`SELECT f.mime, encode(f.data, 'base64') AS data FROM public.website_lead_links k JOIN public.preview_files f ON f.lead_id = k.lead_id AND f.owner_id = k.owner_id WHERE k.token_hash = ${hashToken(slugToken(slug))} AND k.kind = 'review' AND k.status <> 'void' AND k.expires_at > now() AND f.kind = ${kind} ORDER BY f.created_at DESC LIMIT 1`);
  return r ? { mime: s(r.mime), bytes: Buffer.from(s(r.data), "base64") } : null;
}
/** A real person opened it. One count per visit. Hot from this moment, whatever any workflow is set to. */
export async function recordOpen(sql: Sql, owner: string, leadId: string): Promise<void> {
  await sql`WITH l AS (UPDATE public.website_leads SET preview_opened_at = coalesce(preview_opened_at, now()), preview_last_open_at = now(), preview_open_count = preview_open_count + 1 WHERE id = ${leadId}::uuid AND owner_id = ${owner} RETURNING contact_id)
    UPDATE public.contacts c SET preview_opened_at = coalesce(c.preview_opened_at, now()), preview_open_count = c.preview_open_count + 1 FROM l WHERE c.id = l.contact_id AND c.owner_id = ${owner}`;
}
