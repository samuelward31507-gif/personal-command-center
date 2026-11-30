"use client";

// Settings → Automations: everything Cinder runs for the business, one switch each, grouped the way the website groups it.
// Off is stored as a list (auto_off), so anything added later starts on. A missing connection shows next to the switch.
import { useState } from "react";
import { AUTOMATIONS, MODULES, readModules, OPT_IN, SWITCHED, readAutoOff, readAutoOn, type AutoNeed } from "@/lib/automation-catalog";
import { Section, Tag } from "./kit";
import type { Api, Toast } from "./parts";
import type { Data } from "./types";

const NEED_LABEL: Record<AutoNeed, string> = { number: "Needs your texting number", calendar: "Needs Google Calendar", quickbooks: "Needs QuickBooks", reviewLink: "Needs your review link", payLink: "Needs your pay link", sam: "Sam sets this up" };

export function Automations({ d, api, project, toast, reload, onConnect }: { d: Data; api: Api; project: string; toast: Toast; reload: () => Promise<void>; onConnect: () => void }) {
  const [off, setOff] = useState(() => readAutoOff(d.setup?.auto_off));
  const [optOn, setOptOn] = useState(() => readAutoOn(d.setup?.auto_on));
  const [mods, setMods] = useState(() => readModules(d.setup));
  const flipModule = async (key: string, name: string) => {
    const next = new Set(mods); const on = !next.has(key); if (on) next.add(key); else next.delete(key);
    if (!next.size) { toast("Keep at least one part of the plan on.", true); return; }
    setMods(next); setBusy("m:" + key);
    try { await api("/api/app/act", { p: project, action: "setup", setup: { modules: MODULES.filter(m => next.has(m)).join(",") } }); toast(on ? `${name} added. Its places and automations are back.` : `${name} hidden. Its places and automations are off.`); await reload(); }
    catch (e) { setMods(mods); toast(e instanceof Error ? e.message : "Didn't save.", true); }
    finally { setBusy(""); }
  };
  const isOnKey = (k: string) => mods.has(AUTOMATIONS.find(g => g.items.some(i => i.key === k))?.key ?? "") && !SWITCHED.includes(k) || (OPT_IN.includes(k) ? optOn.has(k) : !off.has(k));
  const [busy, setBusy] = useState("");
  const has: Record<AutoNeed, boolean> = { number: !!d.number, calendar: !!d.calendar?.connected, quickbooks: !!d.quickbooks?.connected, reviewLink: !!d.hasReviewLink, payLink: !!d.setup?.pay_link, sam: true };
  const flip = async (key: string, name: string) => {
    if (OPT_IN.includes(key)) {
      const next = new Set(optOn); const turningOn = !next.has(key); if (turningOn) next.add(key); else next.delete(key);
      setOptOn(next); setBusy(key);
      try { await api("/api/app/act", { p: project, action: "setup", setup: { auto_on: [...next].join(",") } }); toast(`${name} ${turningOn ? "on" : "off"}.`); await reload(); }
      catch (e) { setOptOn(optOn); toast(e instanceof Error ? e.message : "Didn't save.", true); }
      finally { setBusy(""); }
      return;
    }
    const next = new Set(off); const turningOn = next.has(key); if (turningOn) next.delete(key); else next.add(key);
    setOff(next); setBusy(key);
    try { await api("/api/app/act", { p: project, action: "setup", setup: { auto_off: [...next].join(",") } }); toast(`${name} ${turningOn ? "on" : "off"}.`); await reload(); }
    catch (e) { setOff(off); toast(e instanceof Error ? e.message : "Didn't save.", true); }
    finally { setBusy(""); }
  };
  return <div className="k-body k-narrow">
    <div className="k-hello"><h2>{SWITCHED.filter(isOnKey).length} of {SWITCHED.filter(k => mods.has(AUTOMATIONS.find(g => g.items.some(i => i.key === k))?.key ?? "")).length} automations on</h2><p>Each one runs on its own once it's on. Turn any of them off here and it stops. Connect what's missing under Connections and it starts.</p></div>
    {AUTOMATIONS.map(g => <Section key={g.key} title={g.name} sub={mods.has(g.key) ? `${g.items.filter(i => isOnKey(i.key)).length} of ${g.items.length} on` : "Not in this plan"}
      aside={<label className="k-plan"><span>In plan</span><button type="button" role="switch" aria-checked={mods.has(g.key)} aria-label={`${g.name} in plan`} className={"k-switch" + (mods.has(g.key) ? " on" : "")} disabled={!!busy} onClick={() => void flipModule(g.key, g.name)}><i /></button></label>}>
      {mods.has(g.key) && <div className="k-list">{g.items.map(i => { const isOn = isOnKey(i.key), missing = i.needs && i.needs !== "sam" && !has[i.needs];
        return <div key={i.key} className="k-row k-auto">
          <span className="k-row-m"><span className="k-row-t"><b>{i.name}</b>{isOn && !missing && i.needs !== "sam" && SWITCHED.includes(i.key) && <Tag tone="green">Running</Tag>}{!isOn && <Tag>Off</Tag>}{isOn && missing && <Tag tone="amber">Waiting</Tag>}</span>
            <span className="k-row-s">{i.does}{i.needs && (missing || i.needs === "sam") ? <> <button type="button" className="k-linkbtn" onClick={i.needs === "sam" ? undefined : onConnect} disabled={i.needs === "sam"}>{NEED_LABEL[i.needs]}</button></> : null}</span></span>
          <span className="k-row-r">{!SWITCHED.includes(i.key) ? <span className="k-faint" style={{ font: "400 12.5px/1 var(--k-f)" }}>{i.needs === "sam" ? "Set up with Sam" : "Included"}</span> : <button type="button" role="switch" aria-checked={isOn} aria-label={`${i.name}: ${isOn ? "on" : "off"}`} className={"k-switch" + (isOn ? " on" : "")} disabled={busy === i.key} onClick={() => void flip(i.key, i.name)}><i /></button>}</span>
        </div>; })}</div>}
    </Section>)}
  </div>;
}
