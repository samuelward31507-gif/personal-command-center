import type { Card } from "@/lib/crm";

export function missingCloseout(c: Pick<Card, "photos" | "signoff" | "job">, setup: Record<string, string> | undefined) {
  return [
    setup?.closeout_photo !== "no" && !c.photos?.some(p => p.kind === "after") ? "an after photo" : "",
    setup?.closeout_signoff !== "no" && !c.signoff && !c.job.walk ? "customer sign-off" : "",
  ].filter(Boolean);
}
