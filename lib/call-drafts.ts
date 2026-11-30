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
  const books = isPool(i.company) ? "books a design consult" : "books the estimate";
  const what = `anyone who calls while you're busy, or fills out your form, gets a text back in under 10 seconds and ${books} themselves`;
  const video = watchLink(i.firstName, i.company);
  switch (kind) {
    case "info_text":
      return { body: `Hey${name}, it's ${i.me}, we just talked.${pain} That's what I fix: ${what}. Here's 40 seconds of what it'd look like for ${co}: ${video}\n\nEasiest is I show you live in 15 min. Tomorrow morning or afternoon? Or grab a time here: ${i.bookingLink}` };
    case "info_dm":
      return { body: `Hey${name}, ${i.me} from the call earlier, sending this so you have my info.${pain} Quick version: ${what}. 40-sec video of how it'd look for ${co}: ${video}\n\n15 min to see it live? Morning or afternoon tomorrow, or grab a time here: ${i.bookingLink}` };
    case "info_email":
      return { subject: `The estimate request we discussed`, body: `Hi${name},

Thanks for the call.${pain} Here's what a homeowner would see after a missed call to ${displayCompany(co) || co}:

${video}

They can describe the job and pick an available time. You get the details with the appointment. If you'd like to walk through one of your own estimate requests together, here's my calendar: ${i.bookingLink}

${i.me}
Cinder Revenue Company` };
    case "info_email_time":
      return { subject: "After-hours calls", body: `Hi${name},

Thanks for talking today.${pain} Here's the part I'd start with: when someone calls after hours, a text asks what they need and lets them choose an available time. In the morning, you can see who's booked and who still needs a call.

Here's the customer view: ${video}

If you want to work out which calls should still come straight to you, you can pick a time here: ${i.bookingLink}

${i.me}
Cinder Revenue Company` };
    case "followup_text":
      return { body: `Hey${name}, Sam with Cinder. Here's a quick 35-second video on why the first company to call back usually gets the job: ${FIRST_CALL_VIDEO}\n\nWant me to show you how it'd work for ${displayCompany(co) || co}? Morning or afternoon tomorrow?` };
    case "stay_in_touch":
      return { body: `Appreciate you taking the call${name ? "," + name : ""}. If you ever need help with anything tech, like your website, Google reviews or getting back to leads faster, just text me. ${i.me}, Cinder` };
  }
}
