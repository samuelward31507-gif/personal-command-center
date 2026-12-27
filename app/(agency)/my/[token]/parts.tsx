"use client";

import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import type { Setup, Where } from "@/lib/client-site";

export type Shot = { id: string; kind: string; name: string; mime: string; url?: string };
export type View = { business: string; where: Where; setupDone: boolean; siteUrl: string; cover: string; video: string; setup: Setup; files: Shot[]; edits: { id: string; body: string; status: "received" | "working" | "done"; at: string }[]; perMonth: number | null; left: number | null; canAsk: boolean; numbers: { counting: boolean; visits: number; calls: number; leads: number }; monthly: number; base: number; services: { name: string; monthly: number; since: string | null }[]; owed: { rest: number; monthly: number; total: number } | null; starts: number | null; payments: { name: string; kind: string; amount: number; at: string }[] };
export const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const post = async <T,>(token: string, body: Record<string, unknown>): Promise<T> => {
  const r = await fetch("/api/my", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})) as T & { error?: string } | undefined;
  if (!r?.ok || !j) throw new Error(j?.error || "That didn't go through. Check your connection and try again."); return j;
};
export const said = (e: unknown) => (e instanceof Error ? e.message : "That didn't go through. Try again.");

/** Phone photos are huge. They're made smaller here, so sending ten takes seconds, and every phone's format comes out as one the site can use. */
async function shrink(f: File): Promise<Blob> {
  if (f.type === "application/pdf" || (f.type === "image/png" && f.size < 1_500_000)) return f;
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode(); const k = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"), png = f.type === "image/png";
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise<Blob | null>(ok => c.toBlob(ok, png ? "image/png" : "image/jpeg", .86)); return b ?? f;
  } catch { return f; } finally { URL.revokeObjectURL(url); }
}
export async function send(token: string, kind: string, f: File): Promise<Shot> {
  const b = await shrink(f), r = await fetch(`/api/my?token=${token}&kind=${kind}&name=${encodeURIComponent(f.name.slice(0, 100))}`, { method: "PUT", body: b }).catch(() => null), j = await r?.json().catch(() => ({})) as { file?: Shot; error?: string } | undefined;
  if (!r?.ok || !j?.file) throw new Error(j?.error || (r?.status === 413 ? "That file is too big. Try one under 4 MB." : "That one didn't upload. Try again.")); return { ...j.file, url: b.type.startsWith("image/") ? URL.createObjectURL(b) : undefined };
}

export const Field = ({ label, id, ...p }: { label: string; id: string } & InputHTMLAttributes<HTMLInputElement>) => <label className="x-in" htmlFor={id}><span>{label}</span><input id={id} {...p} /></label>;
export function Area({ label, id, value, onChange, placeholder, max = 2000, rows = 2 }: { label: string; id: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null); useEffect(() => { const el = ref.current; if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; } }, [value]);
  return <label className="x-in y-area" htmlFor={id}><span>{label}</span><textarea ref={ref} id={id} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={e => onChange(e.target.value)} /></label>;
}

/** Pick photos, see them at once, take one off with a tap. */
export function Photos({ token, kind, shots, set, max, add, small, accept = "image/*", onError }: { token: string; kind: string; shots: Shot[]; set: (f: (s: Shot[]) => Shot[]) => void; max: number; add: ReactNode; small?: boolean; accept?: string; onError: (s: string) => void }) {
  const [wait, setWait] = useState(0), full = shots.length + wait >= max;
  const pick = useCallback(async (list: FileList | null) => {
    const fs = [...(list ?? [])].slice(0, Math.max(0, max === 1 ? 1 : max - shots.length)); if (!fs.length) return; onError(""); setWait(fs.length);
    for (const f of fs) { try { const s = await send(token, kind, f); set(x => (max === 1 ? [s] : [...x, s])); } catch (e) { onError(said(e)); } setWait(n => n - 1); }
  }, [token, kind, set, max, shots.length, onError]);
  const drop = async (s: Shot) => { set(x => x.filter(y => y.id !== s.id)); if (kind !== "edit") try { await post(token, { action: "remove", id: s.id }); } catch (e) { set(x => [...x, s]); onError(said(e)); } };
  return <div className={"y-ph" + (small ? " is-small" : "")}>
    {shots.map(s => <figure key={s.id}>{s.mime.startsWith("image/")
      // eslint-disable-next-line @next/next/no-img-element -- the client's own upload
      ? <img src={s.url ?? `/api/my/file?id=${s.id}&token=${token}`} alt={s.name} /> : <figcaption>{s.name}</figcaption>}<button type="button" aria-label={`Remove ${s.name}`} onClick={() => void drop(s)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 4.500 7 7M11.500 4.500l-7 7" /></svg></button></figure>)}
    {Array.from({ length: wait }, (_, i) => <figure key={"w" + i} className="is-wait" aria-label="Uploading" />)}
    {!full && <label className="y-add"><input type="file" accept={accept} multiple={max > 1} onChange={e => { void pick(e.target.files); e.target.value = ""; }} /><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg><span>{add}</span></label>}
  </div>;
}
