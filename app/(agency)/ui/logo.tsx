"use client";

import { Face } from "./face";

/** The domain behind a website field, or "" if there isn't a usable one. */
export function domainOf(website?: string | null): string {
  const w = (website || "").trim();
  if (!w) return "";
  try {
    const u = new URL(/^https?:\/\//i.test(w) ? w : "https://" + w);
    const h = u.hostname.replace(/^www\./i, "").toLowerCase();
    return h.includes(".") && !/(facebook|instagram|linkedin|google|yelp|angi|homeadvisor|thumbtack|nextdoor)\./.test(h) ? h : "";
  } catch { return ""; }
}

/** A company's logo from its website, in the same circle as everyone else. With no website, or only a generic icon, it's their letter, or a storefront for a client. */
export function Logo({ name, website, size = 28, biz }: { name?: string | null; website?: string | null; size?: number; biz?: boolean }) {
  const domain = domainOf(website);
  return <Face name={name} biz={biz} size={size} logo={domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128` : undefined} />;
}

/** Soft, color-coded status pill, like a CRM select option. The color follows the word, so it's stable everywhere. */
const STATUS_TONE: Record<string, string> = {
  lead: "blue", new: "blue", "new prospect": "blue", prospect: "violet", qualified: "violet", contacted: "sky",
  interested: "amber", "meeting booked": "amber", "demo / call held": "orange", "meeting held": "orange", proposal: "orange", negotiation: "pink",
  customer: "green", client: "green", won: "green", active: "green", live: "green",
  lost: "grey", "not interested": "grey", "not a fit": "grey", "do not contact": "red", churned: "red", "at risk": "red", nurture: "teal", paused: "grey",
};
export function toneForStatus(status: string): string {
  return STATUS_TONE[(status || "").trim().toLowerCase()] || "grey";
}
export function Pill({ children, tone }: { children: React.ReactNode; tone: string }) {
  return <span className="lg-pill" data-tone={tone}>{children}</span>;
}
