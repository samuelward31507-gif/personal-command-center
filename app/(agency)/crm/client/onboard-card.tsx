"use client";

// Their six onboarding answers, or where the link is up to.
import { useCallback, useEffect, useState } from "react";
import type { Onboard } from "@/lib/onboard";
import { Sec } from "../pro";
import { toast } from "../toast";

type View = { url: string; answers: Partial<Onboard>; doneAt: string | null; sentAt: string | null; reminded: number; note: string; photos: { id: string; name: string }[] };
const day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export function OnboardCard({ lead }: { lead: string }) {
  const [d, setD] = useState<View | null>(null), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const r = await fetch(`/api/onboard/manage?lead=${lead}`, { cache: "no-store" }).catch(() => null); if (r?.ok) setD(await r.json()); }, [lead]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]); if (!d) return null; const a = d.answers;
  const send = async () => { setBusy(true); const r = await fetch("/api/onboard/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead }) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy(false); if (!r?.ok) return toast(j?.error || "That didn't send.", { bad: true }); setD(j); toast(j.did === "sent" ? "Sent to them" : j.note?.replace(/^Not sent: /, "") || "Copy the link and send it yourself"); };
  const say = d.doneAt ? `Done ${day(d.doneAt)}` : d.sentAt ? d.note.startsWith("Not sent") ? d.note : `Sent ${day(d.sentAt)}${d.reminded ? `, ${d.reminded} ${d.reminded === 1 ? "reminder" : "reminders"}` : ""}. Not filled in yet` : "Not sent yet";
  const rows: [string, string][] = d.doneAt ? [["Business", a.business ?? ""], ["Legal name", a.legal ?? ""], ["Domain", a.noDomain ? "Needs one" : [a.domain, a.registrar && `at ${a.registrar}`].filter(Boolean).join(" ")], ["Services", (a.services ?? []).join(", ")], ["Area", a.area ?? ""], ["Leads go to", [a.phone, a.email].filter(Boolean).join(", ")], ["Google profile", a.noGoogle ? "Needs one" : a.google ?? ""], ["Photos", `${d.photos.length}`]] : [];
  return <Sec title="Onboarding" say={say} act={d.doneAt ? undefined : <><button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(d.url).then(() => toast("Link copied"))}>Copy link</button>{!d.sentAt && <button type="button" className="pbt is-p" disabled={busy} onClick={() => void send()}>{busy ? "Sending" : "Send it"}</button>}</>}>
    {rows.length > 0 && <dl className="kv">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{/^https?:/.test(v) ? <a href={v} target="_blank" rel="noopener noreferrer">Open</a> : v || "Not given"}</dd></div>)}</dl>}</Sec>;
}
