import { EMAIL_LEAD_NICHE, parseEmailLeads, ratingNote } from "@/lib/agent-api";
import { agentGuard, agentJson } from "@/lib/agent-route";
import { timeZoneFor } from "@/lib/local-time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/agent/email-leads: partners and restaurants Grok found on public pages (Dec 10 2026). Saved as leads with
 * their own niche, which picks their own approved emails and keeps them off the call list. Anyone already in the CRM
 * (by email or by phone) or on the do-not-contact list is skipped; nothing existing is changed.
 */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const parsed = parseEmailLeads(await request.json().catch(() => null));
  if ("error" in parsed) return agentJson({ error: parsed.error }, 400);
  try {
    const have = await g.sql`SELECT lower(trim(coalesce(email, ''))) AS e, right(regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g'), 10) AS p FROM public.contacts WHERE owner_id = ${g.owner}
      UNION SELECT coalesce(email_normalized, ''), right(coalesce(phone_normalized, ''), 10) FROM public.contact_suppressions WHERE owner_id = ${g.owner}` as { e: string; p: string }[];
    const emails = new Set(have.map(r => r.e).filter(Boolean)), phones = new Set(have.map(r => r.p).filter(p => p.length === 10));
    let added = 0, duplicates = 0;
    for (const l of parsed.leads) {
      const ten = l.phone.replace(/\D/g, "");
      if (emails.has(l.email) || (ten && phones.has(ten))) { duplicates++; continue; }
      const [first, ...rest] = l.name.split(/\s+/);
      const notes = [ratingNote(l.rating, l.reviews), l.list === "restaurant_website" ? (l.website ? "Website: thin" : "Website: none") : "", l.notes, `Email (${l.emailType}): ${l.emailSource}`, "Found by Grok"].filter(Boolean).join("\n");
      await g.sql`INSERT INTO public.contacts (owner_id, first_name, last_name, company, role, email, phone, status, source, notes, website, location, niche, time_zone)
        VALUES (${g.owner}, ${first || ""}, ${rest.join(" ")}, ${l.organization}, ${l.list === "partner" ? "Partner" : l.name ? "Owner" : ""}, ${l.email}, ${l.phone}, 'lead', 'Grok',
          ${notes}, ${l.website}, ${l.location}, ${EMAIL_LEAD_NICHE[l.list]}, ${timeZoneFor(l.location) ?? ""})`;
      emails.add(l.email); if (ten) phones.add(ten); added++;
    }
    return agentJson({ added, duplicates, rejected: parsed.rejected }, 201);
  } catch (e) {
    console.error("Agent email leads failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not add the leads." }, 500);
  }
}
