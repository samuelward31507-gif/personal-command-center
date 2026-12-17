import type { NeonQueryFunction } from "@neondatabase/serverless";
import {
  CAMPAIGN_NICHES,
  TEMPLATE_SETS,
  fillTemplate,
  hiringIntro,
  hiringRole,
  mergeFor,
  trackOf,
  type EmailStep,
} from "@/lib/email-outreach";
import type { WorkspaceSettings } from "@/lib/workspace";

type Candidate = {
  contact_id: string;
  company: string;
  name: string;
  location: string;
  niche: string;
  notes: string;
  step: EmailStep;
};
export function renderEmailDraft(c: Candidate, ws: WorkspaceSettings) {
  const m = mergeFor(c, ws),
    role = hiringRole(c.notes || "");
  const tpl =
    c.step === "intro" && role
      ? hiringIntro(m, role)
      : TEMPLATE_SETS[trackOf(c.niche)][c.step];
  return {
    id: c.contact_id,
    step: c.step,
    subject: fillTemplate(tpl.subject, m),
    body: fillTemplate(tpl.body, m),
  };
}
export async function prepareEmailDrafts(
  sql: NeonQueryFunction<false, false>,
  owner: string,
  ws: WorkspaceSettings,
) {
  const contacts =
    (await sql`SELECT v.* FROM public.crm_email_due v WHERE v.owner_id=${owner} AND v.niche = ANY(${CAMPAIGN_NICHES}::text[]) AND (v.step = 'intro' OR (v.niche = 'Restaurant website' OR EXISTS (SELECT 1 FROM public.contact_activities ia WHERE ia.contact_id = v.contact_id AND ia.notes LIKE 'Email sent: intro%' AND ia.occurred_at >= '2026-12-15T21:00:00Z')))
    AND NOT EXISTS(SELECT 1 FROM public.crm_email_drafts d WHERE d.owner_id=v.owner_id AND d.contact_id=v.contact_id AND d.step=v.step)
    ORDER BY (v.step='intro'), v.contact_id LIMIT 1000`) as Candidate[];
  if (!contacts.length) return;
  const drafts = contacts.map(c => renderEmailDraft(c, ws));
  await sql`INSERT INTO public.crm_email_drafts(owner_id,contact_id,step,subject,body)
    SELECT ${owner},id,step,subject,body FROM jsonb_to_recordset(${JSON.stringify(drafts)}::jsonb) AS d(id uuid, step text,subject text,body text)
    ON CONFLICT DO NOTHING`;
}
