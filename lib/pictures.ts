// Pictures for the round mark beside a name: what counts as a real image, and which icon on a website is worth showing.
export type Pic = { mime: "image/png" | "image/jpeg" | "image/webp"; w: number; h: number };
/** Reads the bytes, never the label. Null for anything that isn't a plain PNG, JPEG or WebP with a size we can read. */
export function readPicture(b: Uint8Array): Pic | null {
  const u16 = (i: number) => (b[i] << 8) | b[i + 1], le = (i: number, n: number) => { let v = 0; for (let k = n - 1; k >= 0; k--) v = v * 256 + b[i + k]; return v; }, tag = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  const ok = (mime: Pic["mime"], w: number, h: number) => (w > 0 && h > 0 && w <= 8000 && h <= 8000 ? { mime, w, h } : null);
  if (b.length > 24 && b[0] === 0x89 && tag(1, "PNG") && tag(12, "IHDR")) return ok("image/png", u16(16) * 65536 + u16(18), u16(20) * 65536 + u16(22));
  if (b.length > 30 && tag(0, "RIFF") && tag(8, "WEBP")) {
    if (tag(12, "VP8X")) return ok("image/webp", le(24, 3) + 1, le(27, 3) + 1);
    if (tag(12, "VP8L")) { const v = le(21, 4); return ok("image/webp", (v % 16384) + 1, (Math.floor(v / 16384) % 16384) + 1); }
    if (tag(12, "VP8 ")) return ok("image/webp", le(26, 2) % 16384, le(28, 2) % 16384);
    return null;
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null; const m = b[i + 1]; if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return ok("image/jpeg", u16(i + 7), u16(i + 5));
    if (m === 0xda || m === 0xd9) return null; i += 2 + u16(i + 2);
  }
  return null;
}
/** Square enough and sharp enough to sit in a circle. A 16 or 32 pixel browser icon isn't. */
export const isLogoSized = (p: Pic | null): p is Pic => !!p && Math.min(p.w, p.h) >= 48 && Math.max(p.w, p.h) / Math.min(p.w, p.h) <= 1.25;

/** The icons a page says it has, best first, then the usual address. Only ones a browser would show as a picture. */
export function iconsIn(html: string, base: string): string[] {
  const found: { url: string; score: number }[] = [];
  for (const [tag] of html.slice(0, 400_000).matchAll(/<link\b[^>]{0,2000}>/gi)) {
    const at = (n: string) => { const m = new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return m?.[1] ?? m?.[2] ?? m?.[3] ?? ""; }, rel = at("rel").toLowerCase(), href = at("href").replace(/&amp;/g, "&").trim();
    if (!href || !/(^|\s)(apple-touch-icon(-precomposed)?|icon)(\s|$)/.test(rel) || /^data:/i.test(href) || /\.(svg|ico)(\?|$)/i.test(href)) continue;
    const size = Math.max(0, ...[...at("sizes").matchAll(/(\d+)x\d+/gi)].map(m => Number(m[1]))) || (rel.includes("apple") ? 180 : 32);
    try { const u = new URL(href, base); if (/^https?:$/.test(u.protocol)) found.push({ url: u.toString(), score: size >= 48 ? 10_000 - Math.abs(size - 180) : size }); } catch { /* not an address */ }
  }
  let usual = ""; try { usual = new URL("/apple-touch-icon.png", base).toString(); } catch { /* no site */ }
  return [...new Set([...found.sort((a, b) => b.score - a.score).map(f => f.url), usual].filter(Boolean))].slice(0, 4);
}
