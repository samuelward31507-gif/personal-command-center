import { isSlug, slugToken } from "@/lib/short-link";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** /m/little-italy-7hk3m9q → their review page. The page itself says so if the link was replaced or has expired. */
export async function GET(request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const slug = (await ctx.params).slug.toLowerCase();
  const to = isSlug(slug) ? `/review/${slugToken(slug)}` : "/review/not-found";
  return new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
}
