// The website agreement a client signs on the close link, written from the option they pick. Plain English, one screen.
// Sam has to approve this wording before a close link can use it: set APPROVED to true only on his word.
import type { CloseOption } from "./client-links";

export const APPROVED = true; // Sam, Dec 24 2026: "deploy, agreement's good"
export const AGREEMENT_VERSION = "website-2026-12-24";
/** The $0 upfront version says who owns the site when no build price was ever paid. Sam hasn't read that part yet, so it's off until he does. */
export const ZERO_APPROVED = false;
export const ZERO_VERSION = "website-zero-2026-12-26";
/** Same rule as zeroUpfront in client-links. Kept here so this file needs nothing to run. */
const zeroUpfront = (o: CloseOption) => o.setup === 0 && o.monthly > 0;
export const versionOf = (o: CloseOption) => (zeroUpfront(o) ? ZERO_VERSION : AGREEMENT_VERSION);
/** Whether the built-in agreement can be used for every option on a link. */
export const canUse = (options: CloseOption[]) => APPROVED && (ZERO_APPROVED || !options.some(zeroUpfront));
export type Clause = { title: string; text: string };
const who = (business: string) => business || "you";
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function websiteAgreement(business: string, o: CloseOption): Clause[] {
  if (zeroUpfront(o)) return zeroAgreement(who(business), o);
  const now = o.now ?? o.setup, rest = Math.round((o.setup - now) * 100) / 100;
  return [
    { title: "Who this is between", text: `Samuel Ward, doing business as Cinder Revenue Company ("Cinder"), and ${who(business)} ("you").` },
    { title: "What you're getting", text: `${o.name}${o.includes.length ? `: ${o.includes.join("; ")}` : ""}. You see the site and can ask for changes before it goes live.` },
    { title: "What you pay", text: `${usd(o.setup)} to build it. ${rest > 0 ? `${usd(now)} today, and ${usd(rest)} when it's ready to go live.` : "All of it today."}${o.monthly > 0 ? ` Then ${usd(o.monthly)} a month, starting the day it goes live, charged to your card until you cancel.` : " There's no monthly fee."} The build price isn't refundable once it's paid.` },
    ...(o.monthly > 0 ? [{ title: "If you want to stop", text: "The monthly is month to month. Text or email Sam 30 days ahead to cancel. Once the full build price is paid, you keep your website. The monthly work stops: updates, and any extras that run on it." }] : []),
    { title: "What's yours", text: "Your domain, logo, photos, words, menu and customer list are always yours. The website itself becomes yours once the full build price is paid. Until then it belongs to Cinder. You're letting Cinder use the photos and words you send to build your site, and you have the right to share them." },
    { title: "Signing", text: "Typing your name is your signature and has the same effect as signing on paper. You'll get a copy of this by link." },
  ];
}
/** $0 to build. Every number comes from the option they picked. */
function zeroAgreement(name: string, o: CloseOption): Clause[] {
  const m = usd(o.monthly);
  return [
    { title: "Who this is between", text: `Samuel Ward, doing business as Cinder Revenue Company ("Cinder"), and ${name} ("you").` },
    { title: "What you're getting", text: `${o.name}${o.includes.length ? `: ${o.includes.join("; ")}` : ""}. You see the site and can ask for changes before it goes live.` },
    { title: "What you pay", text: `$0 upfront. ${m}/mo starts only once your site is live and approved. You save a card today and nothing is charged today. Once it starts, ${m} is charged to that card every month until you cancel.` },
    { title: "If you want to stop", text: `Before your site is live and approved, you can stop and you owe nothing. After that it's month to month. Text or email Sam 30 days ahead to cancel.` },
    { title: "What's yours", text: "Your domain, logo, photos, words, menu and customer list are always yours. Because there's no build price, the website itself belongs to Cinder and is yours to use while the monthly is running. If you cancel, the website comes down unless you and Sam agree on a price for you to keep it. You're letting Cinder use the photos and words you send to build your site, and you have the right to share them." },
    { title: "Signing", text: "Typing your name is your signature and has the same effect as signing on paper. You'll get a copy of this by link." },
  ];
}
export const agreementText = (business: string, o: CloseOption) => websiteAgreement(business, o).map(c => `${c.title}\n${c.text}`).join("\n\n");
