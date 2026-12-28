import { neon } from "@neondatabase/serverless";
import type { Sql } from "@/lib/bots-db";
import { loadPreview } from "@/lib/preview-db";
import { PreviewView } from "./view";

export const dynamic = "force-dynamic";

/** One client's mockup, hosted here: the scroll video, the whole desktop page and how it looks on a phone. Private by its address, and never on a deployment of its own. */
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.toLowerCase(), p = process.env.DATABASE_URL ? await loadPreview(neon(process.env.DATABASE_URL) as unknown as Sql, slug).catch(e => { console.error("Preview failed", e instanceof Error ? e.message.slice(0, 200) : e); return null; }) : null;
  return p ? <PreviewView p={p} /> : <main className="pv pv-none"><h1>This preview isn&rsquo;t open</h1><p>The address may be wrong, or it was replaced. Text Sam and he&rsquo;ll send you the right one.</p></main>;
}
