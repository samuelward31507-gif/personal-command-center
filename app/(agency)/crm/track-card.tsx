"use client";

// Where one person came from: source, channel and script, on every deal and contact. Anything read from older notes says so until he saves it.
import { useCallback, useEffect, useState } from "react";
import { NICHE_TRACKS, SCRIPTS, SOURCE_CHANNELS, SOURCES, type Track } from "@/lib/track";
import { K } from "./pro";
import { toast } from "./toast";
import "./track-card.css";

type Got = { track: Track; guess: string[]; nurture: string; resurfaceAt: string | null; upsell: string; season: string; opens: number; openedAt: string | null };
const ROWS = [["lead_source", "Source", SOURCES], ["source_channel", "Channel", SOURCE_CHANNELS], ["script_version", "Script", SCRIPTS], ["niche_track", "Niche", NICHE_TRACKS]] as const, day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const ICON = { lead_source: "sign", source_channel: "cast", script_version: "doc", niche_track: "store" };
export function TrackCard({ lead, contact, bare = false }: { lead?: string; contact?: string; bare?: boolean }) {
  const [d, setD] = useState<Got | null>(null), who = lead ? `lead=${lead}` : contact ? `contact=${contact}` : "";
  const load = useCallback(async () => { if (!who) return; const r = await fetch(`/api/track?${who}`, { cache: "no-store" }).catch(() => null); if (r?.ok) setD(await r.json()); }, [who]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  if (!who || !d) return null;
  const save = async (k: keyof Track, v: string) => { const was = d; setD({ ...d, track: { ...d.track, [k]: v }, guess: d.guess.filter(g => g !== k) }); const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, contact, track: { [k]: v } }) }).catch(() => null); if (!r?.ok) { setD(was); toast("That didn't save. Try again.", { bad: true }); } };
  const body = <dl className="trk">{ROWS.map(([k, l, o]) => <div key={k}><dt><K n={ICON[k]} />{l}</dt><dd><select aria-label={l} value={d.track[k]} onChange={e => void save(k, e.target.value)}><option value="">Not recorded</option>{Object.entries(o).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>{d.guess.includes(k) && <small title="Worked out from their older notes. Pick one to save it">From older notes</small>}</dd></div>)}
    {d.opens > 0 && <div><dt><K n="eye" />Preview</dt><dd>{d.opens} {d.opens === 1 ? "open" : "opens"}{d.openedAt ? `, first ${day(d.openedAt)}` : ""}</dd></div>}
    {d.nurture && <div><dt><K n="retry" />Nurture</dt><dd>{d.nurture === "newsletter" ? "On the newsletter" : `Comes back ${d.resurfaceAt ? day(d.resurfaceAt) : "later"}`}{d.season === "pre_spring" ? ", before their busy season" : ""}</dd></div>}
    {d.upsell && <div><dt><K n="tag" />Tag</dt><dd>{d.upsell}</dd></div>}</dl>;
  return bare ? body : <section className="mk-group" aria-label="Where they came from"><h3>Where they came from</h3>{body}</section>;
}
