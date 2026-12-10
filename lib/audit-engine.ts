import type { NeonQueryFunction } from "@neondatabase/serverless";
import {
  WEB_SEARCH_TOOL, parseAuditOutput, collectSourceUrls, effectiveConfidence, extractLabeledLines, buildUserPrompt,
} from "@/lib/business-audit";
import { readSite, siteCheckLines } from "@/lib/site-check";
import { fetchPage } from "@/lib/website-text";

/** Fetch the homepage (timed) and read what it shows. Never throws. */
async function checkSite(website: string | null | undefined) {
  if (!website) return null;
  const url = /^https?:\/\//i.test(website) ? website : "https://" + website;
  const t = Date.now();
  const html = await fetchPage(url, 9000);
  return readSite(html, url, html ? Date.now() - t : null);
}

// The Business Audit engine, shared by the consultation page (/api/business-audit) and overnight pre-audits (/api/cron/pre-audit).
const MAX_CONTINUATIONS = 3;

export const systemPrompt = `You are Cinder's independent business-audit analyst for an AI agency. Audit the whole business; do not justify selling our current offer. Use web search across first-party website pages, service pages, reviews, social/public listings, contact and booking paths, and relevant competitors. Do not invent facts, tools, ads, complaints, metrics or operational behavior. Public research cannot prove private metrics such as missed calls, speed-to-lead, margins, close rate or capacity. Label these UNKNOWN and turn them into discovery questions.

Research the whole business, but WRITE A TIGHT REPORT: under 650 words, bullets not paragraphs, no tables, no methodology notes. The founder reads this right before a call, and the scorecard is useful even when nothing we sell fits. Use exactly these Markdown headings, in this order:
## Verdict — one line: Fit / Conditional fit / No fit for a free consultation, and the single biggest reason. Cinder sells a free consultation that finds where the business loses jobs, then a custom build priced to that business; there are no fixed plans to recommend. No sale is a valid outcome.
## Pitch — one line that starts with exactly one of: "Lead follow-up", "Website", "Reviews" or "Walk away", then " — " and the one piece of public evidence behind it. This is the leak to open the consultation call with. Use "Website" only when there is no website or it is clearly broken or outdated, "Reviews" only when reviews are thin, low or unanswered. When nothing solid stands out, use "Lead follow-up".
## Scorecard — grade each area A to F with one line of evidence (URL or the automated check). Grade only what you found; write "UNKNOWN" instead of guessing.
- Website: speed, mobile, clear services and service area, call-to-action, stale or broken pages (use the automated website check when given).
- Lead capture: how a homeowner can reach them (tap-to-call, form, booking, chat, text) and what happens after hours.
- Reviews: Google rating and review count, how recent the newest reviews are, whether the owner replies, plus Yelp/Facebook/BBB/Angi if found; recurring complaints in reviews (quote with source).
- Online presence: Google Business Profile completeness (hours, photos, services), social activity and last post date, and any ads you can verify (Google Ads Transparency Center, Meta Ad Library) or "no ads found".
- Competitors: the 2–3 nearby competitors that outrank them on Google, and their rating/review count, for comparison.
- Overall: one line.
## Business — 3–4 bullets: what they do, where, official website and how it was verified, likely decision-maker (or UNKNOWN). If similarly named businesses exist, one bullet naming them as "not this company".
## Top opportunities — at most 3, ranked. Each: the gap, the public evidence (with URL), and confidence.
## Red flags — at most 3 bullets, only if real (walk-away signals, conflicting data).
## Call plan — the opener (2 sentences, for a call the founder places manually), the meeting objective (1 line), and the 5 discovery questions that matter most.
## Future upsells — 2–4 bullets of things to offer LATER if they become a client (reactivation, Google Business Profile or website/form fixes, anything else the evidence supports). Each with the evidence that suggests it. Label these clearly as later, not part of the first build.
## Next CRM action — one line.
Skip anything not decision-relevant: no full ten-area audit, competitor deep dives, economics speculation, evidence-gap lists or source tables (sources are captured separately).
Clearly distinguish VERIFIED FACT, OBSERVATION, HYPOTHESIS and UNKNOWN. Other services may be recommended only as potential opportunities, not current capabilities. Never invent client results.

What Cinder sells (Dec 2026): a free 15-minute free consultation that finds where the business loses jobs (lead response, missed calls, quote follow-up, reviews, website, Google profile), then a custom build that fixes what the call found, priced to that business after the call. There are no fixed plans, tiers, guarantees or discounts to recommend or mention, and no prices: never quote one. Sold to any contractor or home-service trade (fence, concrete/hardscaping, roofing, remodeling, HVAC/plumbing, generators, cleaning, detailing). They keep their number and their software.
Things a build can include (options, never predetermined): replying to new leads and missed calls by text in seconds and booking the estimate, quote follow-up until a yes or no, review requests, reactivation of old leads and past customers, website and quote-form fixes, Google Business Profile fixes, owner alerts and a weekly report. Not offered yet: syncing with Housecall Pro/Jobber (set up when needed), Google LSA or Yelp lead capture.
Ideal fit: small and mid-size shops where the owner still answers the phone: owner-operated businesses, 1–5 crews, few Google reviews, ranking on page 2–5 of Google, thin or dated websites. Small and low-ranked shops are the target, not a reason to walk away: they have the most fixable gaps and the owner picks up. Bigger shops with a front desk are fine but harder to reach. Walk away only when: out of business, no working phone, outside the US, a competitor or vendor, or clearly not a service business.
Discovery questions include average job, what they clear per job, what happens to missed calls, wasted trips out of 10, first contact to signed, and review last 7 days of call log where relevant. Never promise day-one texting, a number of leads/sales, zero mistakes, or guaranteed outcomes.

Website identification comes first. If no website is supplied, find it. If a supplied website does not clearly belong to this business (name, location, phone or services do not match), say so. Never fabricate a URL. If several similarly named businesses exist, list them with the evidence that distinguishes them and choose only when location/contact evidence supports it.

Do not draft SMS or text messages. Do not invent statistics or promise results.

After the Markdown report, append exactly one fenced block tagged cinder-meta containing valid JSON with these keys:
\`\`\`cinder-meta
{"officialWebsite": "https://... or null", "websiteStatus": "verified|likely|ambiguous|not_found", "websiteEvidence": "why this site belongs to the business", "candidates": ["other similarly named businesses, if any"], "fitDecision": "fit|conditional_fit|no_fit|needs_clarification", "confidence": "low|medium|high", "confidenceRationale": "one or two sentences", "decisionMaker": "name and role, or UNKNOWN", "verifiedFacts": ["short fact — source URL"], "hypotheses": ["HYPOTHESIS or UNKNOWN items"], "nextCrmAction": "one concrete next step", "futureUpsells": ["short upsell idea — evidence"]}
\`\`\``;

type ProviderPayload = { content?: unknown[]; stop_reason?: string; error?: { type?: string; message?: string } };

export class ProviderHttpError extends Error {
  constructor(public httpStatus: number, public errorType: unknown, public providerMessage: unknown) { super("provider_http_error"); }
}

/** One audit = one or more Messages calls; pause_turn is continued with the paused content, per the server-tools docs. */
export async function runResearch(apiKey: string, model: string, userPrompt: string, deadline: number) {
  const messages: Array<{ role: "user" | "assistant"; content: unknown }> = [{ role: "user", content: userPrompt }];
  const allBlocks: unknown[] = [];
  let stopReason = "";
  for (let attempt = 0; attempt <= MAX_CONTINUATIONS; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 5_000) { const e = new Error("Research budget exhausted"); e.name = "TimeoutError"; throw e; }
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model,
        // Adaptive thinking counts against max_tokens on current models; leave room for it plus the report.
        max_tokens: 16000,
        system: systemPrompt,
        messages,
        tools: [{ type: WEB_SEARCH_TOOL, name: "web_search", max_uses: 12 }],
      }),
      signal: AbortSignal.timeout(remaining),
    });
    const payload: ProviderPayload = await response.json().catch(() => ({}));
    if (!response.ok) throw new ProviderHttpError(response.status, payload?.error?.type, payload?.error?.message);
    const content = Array.isArray(payload.content) ? payload.content : [];
    allBlocks.push(...content);
    stopReason = String(payload.stop_reason ?? "");
    if (stopReason !== "pause_turn") break;
    messages.push({ role: "assistant", content });
  }
  return { blocks: allBlocks, stopReason };
}


export type AuditRunInput = {
  sql: NeonQueryFunction<false, false>; ownerId: string; apiKey: string; model: string;
  companyName: string; website: string | null; location: string; context: string;
  contactId: string | null; dealId: string | null; deadline: number;
};

/** Research one business and save the consultation under ownerId. Throws ProviderHttpError / TimeoutError; returns null when the model wrote no report. */
export async function researchAndSave(i: AuditRunInput) {
  const { sql, ownerId, companyName, website, contactId, dealId } = i;
  const title = ("Business audit — " + companyName).slice(0, 240);
  // Look at their homepage ourselves first, so the website grade rests on what the page actually does.
  const check = await checkSite(website).catch(() => null);
  const prompt = buildUserPrompt({ companyName, website, location: i.location, context: i.context }) + (check ? "\n\n" + siteCheckLines(check) : "");
  const { blocks, stopReason } = await runResearch(i.apiKey, i.model, prompt, i.deadline);
  const text = (blocks as Array<{ type?: string; text?: unknown }>).filter(b => b?.type === "text" && typeof b.text === "string").map(b => b.text as string).join("").trim();
  const { report, meta } = parseAuditOutput(text);
  if (!report) return { ok: false as const, stopReason, blocks: blocks.length };
  const sourceUrls = collectSourceUrls(blocks, report);
  const fallback = extractLabeledLines(report);
  const facts = meta?.verifiedFacts.length ? meta.verifiedFacts : fallback.facts;
  const hypotheses = meta?.hypotheses.length ? meta.hypotheses : fallback.hypotheses;
  const confidence = effectiveConfidence(meta, sourceUrls.length);
  const truncated = stopReason === "max_tokens" || stopReason === "pause_turn";
  const content = (truncated ? "> ⚠️ This report may be incomplete: research stopped before finishing.\n\n" : "") + report;
  const saved = await sql`INSERT INTO public.research_artifacts
    (owner_id, contact_id, deal_id, artifact_type, title, source_urls, verified_facts, hypotheses, confidence, content, status, researched_at)
    VALUES (${ownerId}, ${contactId}::uuid, ${dealId}::uuid, 'audit_prep',
      ${title}, ${JSON.stringify(sourceUrls)}::jsonb,
      ${JSON.stringify(facts)}::jsonb, ${JSON.stringify(hypotheses)}::jsonb,
      ${confidence}, ${content.slice(0, 20000)}, 'draft', now())
    RETURNING id, created_at`;
  return { ok: true as const, id: String(saved[0].id), createdAt: saved[0].created_at, title, content, sourceUrls, facts, hypotheses, confidence, meta, truncated, stopReason };
}
