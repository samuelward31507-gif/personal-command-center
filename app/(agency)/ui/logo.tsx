"use client";

import { Face } from "./face";

/** A company's mark. Its picture is found by name, like everywhere else, so this only sets the size. */
export function Logo({ name, size = 28, biz }: { name?: string | null; website?: string | null; size?: number; biz?: boolean }) { return <Face name={name} biz={biz} size={size} />; }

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
