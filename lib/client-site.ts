// The page a website client gets after paying. Pure rules; no I/O.
import type { CloseOption } from "./client-links";

export type Setup = { mockupPhotos?: boolean; phone?: string; address?: string; hours?: string; booking?: string; menu?: string; domain?: "have" | "get" | "later"; domainName?: string; domainAt?: string; step?: number };
const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : undefined);
/** Only what the form asks for, trimmed. A password never belongs here, so there's no field for one. */
export function cleanSetup(input: unknown): Setup {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>, out: Setup = {};
  if (typeof o.mockupPhotos === "boolean") out.mockupPhotos = o.mockupPhotos;
  for (const [k, max] of [["phone", 40], ["address", 300], ["hours", 600], ["booking", 500], ["menu", 6000], ["domainName", 120], ["domainAt", 80]] as const) { const v = line(o[k], max); if (v !== undefined) out[k] = v; }
  if (out.domainName) out.domainName = out.domainName.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").replace(/\s+/g, "");
  if (o.domain === "have" || o.domain === "get" || o.domain === "later") out.domain = o.domain;
  const step = Number(o.step); if (Number.isInteger(step) && step >= 0 && step <= 2) out.step = step;
  return out;
}
export const setupProblem = (s: Setup): string => (s.domain === "have" || s.domain === "get") && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s.domainName ?? "") ? "Type the web address, like yourshop.com." : "";

export type Where = "building" | "review" | "approved" | "live";
export const whereIs = (s: { stage: string; reviewAsked: boolean; approved: boolean }): Where => (s.stage === "live" ? "live" : s.approved ? "approved" : s.reviewAsked ? "review" : "building");
export const STEPS = ["Paid", "Building", "Ready to review", "Live"] as const;
/** Which of the four steps they're on, counting from 0. Approving keeps them on the third until it's really live. */
export const stepOf = (w: Where) => (w === "building" ? 1 : w === "live" ? 3 : 2);

/** What's left to pay before it goes live. Nothing once launch is paid, and never a number that isn't in what they signed. */
export function owed(o: CloseOption | null, launchPaid: boolean): { rest: number; monthly: number; total: number } | null {
  if (!o || launchPaid) return null;
  const rest = Math.round((o.setup - (o.now ?? o.setup)) * 100) / 100, total = Math.round((rest + o.monthly) * 100) / 100;
  return total > 0 ? { rest, monthly: o.monthly, total } : null;
}
/** Two halves of one website price need two names, or it looks like they paid twice. Newest first in, newest first out. */
export function payNames(list: { kind: string }[], split: boolean): string[] {
  let n = list.filter(p => p.kind !== "monthly").length;
  return list.map(p => { if (p.kind === "monthly") return "Monthly"; n -= 1; return !split ? "Website" : n === 0 ? "Deposit" : n === 1 ? "Launch balance" : "Website"; });
}
/** Changes left this month. Null means there's no limit to show: the site isn't live yet, or Sam hasn't set one. */
export const changesLeft = (perMonth: number | null, used: number, live: boolean) => (live && perMonth !== null ? Math.max(0, perMonth - used) : null);

/** The file's real type, read from its first bytes. A name or a header can say anything. */
export function realType(b: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | "application/pdf" | null {
  const s = (i: number, t: string) => [...t].every((c, n) => b[i + n] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && s(1, "PNG")) return "image/png";
  if (s(0, "RIFF") && s(8, "WEBP")) return "image/webp";
  return s(0, "%PDF-") ? "application/pdf" : null;
}
export const MAX_FILE = 4_000_000, MAX_PHOTOS = 10;
