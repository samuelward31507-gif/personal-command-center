// The website agreement a client signs on the close link, written from the option they pick. Plain English, one screen.
// Sam has to approve this wording before a close link can use it: set APPROVED to true only on his word.
import type { CloseOption } from "./client-links";

export const APPROVED = true; // Sam, Dec 24 2026: "deploy, agreement's good"
export const AGREEMENT_VERSION = "website-2026-12-24";
export type Clause = { title: string; text: string };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function websiteAgreement(business: string, o: CloseOption): Clause[] {
  const now = o.now ?? o.setup, rest = Math.round((o.setup - now) * 100) / 100, who = business || "you";
  return [
    { title: "Who this is between", text: `Samuel Ward, doing business as Cinder Revenue Company ("Cinder"), and ${who} ("you").` },
    { title: "What you're getting", text: `${o.name}${o.includes.length ? `: ${o.includes.join("; ")}` : ""}. You see the site and can ask for changes before it goes live.` },
    { title: "What you pay", text: `${usd(o.setup)} to build it. ${rest > 0 ? `${usd(now)} today, and ${usd(rest)} when it's ready to go live.` : "All of it today."}${o.monthly > 0 ? ` Then ${usd(o.monthly)} a month, starting the day it goes live, charged to your card until you cancel.` : " There's no monthly fee."} The build price isn't refundable once it's paid.` },
    ...(o.monthly > 0 ? [{ title: "If you want to stop", text: "The monthly is month to month. Text or email Sam 30 days ahead to cancel. Once the full build price is paid, you keep your website. The monthly work stops: updates, and any extras that run on it." }] : []),
    { title: "What's yours", text: "Your domain, logo, photos, words, menu and customer list are always yours. The website itself becomes yours once the full build price is paid. Until then it belongs to Cinder. You're letting Cinder use the photos and words you send to build your site, and you have the right to share them." },
    { title: "Signing", text: "Typing your name is your signature and has the same effect as signing on paper. You'll get a copy of this by link." },
  ];
}
export const agreementText = (business: string, o: CloseOption) => websiteAgreement(business, o).map(c => `${c.title}\n${c.text}`).join("\n\n");
