// Copy-and-send drafts for people Sam has just talked to. Nothing here sends anything. No I/O — unit tested.

export type DraftKind = "info_text" | "info_dm" | "info_email" | "info_email_time" | "followup_text" | "stay_in_touch";

/** 35-second explainer video. Same URL as FIRST_CALL_VIDEO in lib/sms-templates (kept import-free so tests run in plain node). */
export const FIRST_CALL_VIDEO = "https://cinderrevenue.com/first-call";

/** The two info emails Sam picks between: more work (owners with room) or time back (owners who are slammed). */
export const INFO_EMAIL_STYLES = [{ kind: "info_email" as const, label: "More work" }, { kind: "info_email_time" as const, label: "Time back" }];
export type DraftInput = { firstName: string; company: string; pain?: string; me: string; bookingLink: string };

export const isPool = (company: string) => /\bpools?\b|\bspas?\b|swim|aquatic/i.test(company);

// First name for greetings; skips it when the "name" is really the company (e.g. "Tripp Fence").
export const contactFirstName = (name: string, company: string) => { const f = (name || "").trim().split(/\s+/)[0] ?? ""; return f && f.toLowerCase() !== (company || "").trim().split(/\s+/)[0]?.toLowerCase() ? f : ""; };

// Personal video page: cinderrevenue.com/watch opens with their name and shows the demo texting as their business.
export function displayCompany(company: string) {
  return (company || "").replace(/[,\s]+(llc|l\.l\.c\.|inc\.?|incorporated|co\.|corp\.?|ltd\.?)$/i, "").trim();
}
export function watchLink(firstName: string, company: string) {
  const q = new URLSearchParams();
  const n = (firstName || "").trim().slice(0, 40), b = displayCompany(company).slice(0, 40);
  if (n) q.set("n", n);
  if (b) q.set("b", b);
  const qs = q.toString();
  return "https://cinderrevenue.com/watch" + (qs ? "?" + qs : "");
}

function sentence(pain?: string) {
  const p = (pain ?? "").trim().replace(/[.!?]+$/, "");
  return p ? ` Like you said, ${p.charAt(0).toLowerCase()}${p.slice(1)}.` : "";
}

export function buildDraft(kind: DraftKind, i: DraftInput): { subject?: string; body: string } {
  const name = i.firstName ? ` ${i.firstName}` : "";
  const co = i.company || "your business";
  const pain = sentence(i.pain);
  switch (kind) {
    case "info_text":
      return { body: `Hey${name}, it's ${i.me}, we just talked.${pain} On a free 15-min consultation I'll find where ${co} is losing jobs and what I'd fix first, and you keep the list either way. Tomorrow morning or afternoon? Or grab a time here: ${i.bookingLink}` };
    case "info_dm":
      return { body: `Hey${name}, ${i.me} from the call earlier, sending this so you have my info.${pain} Quick version: a free 15-min consultation of where ${co} is losing jobs, and you keep the findings either way. Morning or afternoon tomorrow, or grab a time here: ${i.bookingLink}` };
    case "info_email":
      return { subject: `The estimate request we discussed`, body: `Hi${name},

Thanks for the call.${pain} I’d like to offer ${displayCompany(co) || co} a free consultation. We’ll spend 15 minutes looking at how many requests turn into estimates, how many estimates turn into jobs and where follow-up might pay off.

I’ll send you a short report with the estimated dollar impact and the first fix I’d make. You can book the consultation here: ${i.bookingLink}

${i.me}
Cinder Revenue Company` };
    case "info_email_time":
      return { subject: "After-hours calls", body: `Hi${name},

Thanks for talking today.${pain} My free consultation would start with the work that follows you home: returning calls, finding estimate times and chasing payments.

In 15 minutes we can walk through a typical week. I’ll send you a written plan showing what takes the most time and what I’d change first. Pick a time for the consultation here: ${i.bookingLink}

${i.me}
Cinder Revenue Company` };
    case "followup_text":
      return { body: `Hey${name}, Sam with Cinder. Still happy to do that free 15-min consultation for ${displayCompany(co) || co}: where leads and quotes slip, and what I'd fix first. Morning or afternoon tomorrow?` };
    case "stay_in_touch":
      return { body: `Appreciate you taking the call${name ? "," + name : ""}. If you ever need help with anything tech, like your website, Google reviews or getting back to leads faster, just text me. ${i.me}, Cinder` };
  }
}
