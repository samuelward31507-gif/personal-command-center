// The 60-second form a new client fills in after paying. Six fields, one page. Pure rules.
export type Onboard = { business: string; legal: string; domain: string; registrar: string; noDomain: boolean; services: string[]; area: string; phone: string; email: string; google: string; noGoogle: boolean };
const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
export function cleanOnboard(input: unknown): Onboard {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>, google = line(o.google, 500);
  return { business: line(o.business, 160), legal: line(o.legal, 160), domain: line(o.domain, 120).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").replace(/\s+/g, ""), registrar: line(o.registrar, 80), noDomain: o.noDomain === true,
    services: (Array.isArray(o.services) ? o.services : []).map(x => line(x, 80)).filter(Boolean).slice(0, 3), area: line(o.area, 200), phone: line(o.phone, 40), email: line(o.email, 200).toLowerCase(), google: google && !/^https?:\/\//i.test(google) ? `https://${google}` : google, noGoogle: o.noGoogle === true };
}
/** The first thing that still needs an answer, and which field it's in. Null when all six are done. */
export function onboardProblem(o: Onboard, photos: number): { field: "name" | "domain" | "services" | "photos" | "leads" | "google"; say: string } | null {
  if (!o.business || !o.legal) return { field: "name", say: "Add your business name and its legal name." };
  if (!o.noDomain && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(o.domain)) return { field: "domain", say: "Type your web address, like yourshop.com, or say you don't have one." };
  if (!o.services.length || !o.area) return { field: "services", say: "Add at least one service and where you work." };
  if (!photos) return { field: "photos", say: "Add at least one photo of your work." };
  if (o.phone.replace(/\D/g, "").length < 10 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email)) return { field: "leads", say: "Add the phone or email new customers should reach." };
  if (o.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email)) return { field: "leads", say: "That email doesn't look right." };
  return o.noGoogle || /^https?:\/\/([\w-]+\.)*(google\.[a-z.]+|goo\.gl|g\.page|g\.co|share\.google)(\/|$|\?)/i.test(o.google) ? null : { field: "google", say: "Paste your Google Business Profile link, or say you don't have one." };
}
/** What the rest of the CRM already asks for, so a client is never asked twice. */
export const asSetup = (o: Onboard) => ({ ...(o.phone ? { phone: o.phone } : {}), ...(o.noDomain ? { domain: "get" as const } : { domain: "have" as const, domainName: o.domain, ...(o.registrar ? { domainAt: o.registrar } : {}) }) });
