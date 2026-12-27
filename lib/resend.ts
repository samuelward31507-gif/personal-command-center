// Talking to Resend by hand (no SDK): calls out, and reading the events it sends back. The reading half is pure so it can be tested.
import { createHmac, timingSafeEqual } from "node:crypto";

export class ResendError extends Error { readonly status: number; constructor(message: string, status: number) { super(message); this.status = status; } }
export const resendReady = () => !!process.env.RESEND_API_KEY?.trim();

/** status 0 means nobody knows whether it went through. Anything else is Resend's own answer. */
export async function resend(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, body?: unknown, idempotencyKey?: string): Promise<Record<string, unknown>> {
  const key = process.env.RESEND_API_KEY?.trim(); if (!key) throw new ResendError("Resend isn't connected.", 503);
  let r: Response;
  try { r = await fetch(`https://api.resend.com/${path}`, { method, headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }), cache: "no-store", signal: AbortSignal.timeout(12_000) }); }
  catch { throw new ResendError("Resend didn't answer.", 0); }
  const j = await r.json().catch(() => ({})) as Record<string, unknown>;
  if (r.ok) return j;
  if (r.status === 401 || r.status === 403) throw new ResendError(/restrict|permission|only send/i.test(String(j.message)) ? "Your Resend key can only send emails. Make one with full access and put it in RESEND_API_KEY." : `Resend refused: ${String(j.message ?? "check the key and the domain").slice(0, 160)}`, r.status);
  throw new ResendError(r.status >= 500 ? "Resend had a problem on their side." : `Resend said: ${String(j.message ?? r.status).slice(0, 160)}`, r.status >= 500 ? 0 : r.status);
}

/** Svix signing: base64 HMAC-SHA256 over "id.timestamp.body", with the part of the secret after whsec_. Good for five minutes. */
export function verifyResend(raw: string, h: { id: string | null; timestamp: string | null; signature: string | null }, secret: string, nowSec = Math.floor(Date.now() / 1000)): boolean {
  const t = Number(h.timestamp); if (!h.id || !h.signature || !/^whsec_.+/.test(secret) || !Number.isInteger(t) || Math.abs(nowSec - t) > 300) return false;
  const want = createHmac("sha256", Buffer.from(secret.slice(6), "base64")).update(`${h.id}.${h.timestamp}.${raw}`).digest();
  return h.signature.split(" ").some(s => { const [v, sig] = s.split(","); if (v !== "v1" || !sig) return false; const got = Buffer.from(sig, "base64"); return got.length === want.length && timingSafeEqual(got, want); });
}

export type MailEvent = { kind: "delivered" | "opened" | "clicked" | "bounced" | "complained" | "unsubscribed"; email: string; broadcastId: string; dripStep: string; hard: boolean; detail: string; at: string };
const KIND: Record<string, MailEvent["kind"]> = { "email.delivered": "delivered", "email.opened": "opened", "email.clicked": "clicked", "email.bounced": "bounced", "email.complained": "complained", "email.suppressed": "bounced" };
/** One event worth keeping, or null. A contact marked unsubscribed on Resend's own page counts the same as our link. */
export function readMailEvent(input: unknown): MailEvent | null {
  const e = input as { type?: unknown; created_at?: unknown; data?: Record<string, unknown> } | null, d = e?.data ?? {}, type = String(e?.type ?? ""), time = Date.parse(String(e?.created_at ?? "")), at = new Date(Number.isNaN(time) ? Date.now() : time).toISOString();
  if (type === "contact.updated") return d.unsubscribed === true && typeof d.email === "string" ? { kind: "unsubscribed", email: d.email.trim().toLowerCase(), broadcastId: "", dripStep: "", hard: false, detail: "Unsubscribed in their inbox or on Resend's page", at } : null;
  const kind = KIND[type]; if (!kind) return null;
  const to = Array.isArray(d.to) ? d.to[0] : d.to, email = String(to ?? "").replace(/^.*<([^>]+)>$/, "$1").trim().toLowerCase(); if (!email) return null;
  const tags = d.tags, drip = Array.isArray(tags) ? (tags as { name?: string; value?: string }[]).find(t => t.name === "drip")?.value : (tags as Record<string, string> | undefined)?.drip, b = d.bounce as { type?: string; message?: string } | undefined, click = d.click as { link?: string } | undefined;
  return { kind, email, broadcastId: typeof d.broadcast_id === "string" ? d.broadcast_id : "", dripStep: String(drip ?? ""), hard: type === "email.suppressed" || (kind === "bounced" && !/^(transient|temporary)$/i.test(b?.type ?? "")), detail: String(kind === "clicked" ? click?.link ?? "" : b?.message ?? "").slice(0, 300), at };
}
