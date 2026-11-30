"use client";

// Settings → Automations: owner controls, connection requirements, and services included in the plan.
import { useState } from "react";
import { AUTOMATIONS, MODULES, readModules, OPT_IN, SWITCHED, readAutoOff, readAutoOn, type AutoNeed } from "@/lib/automation-catalog";
import { Section, Tag } from "./kit";
import type { Api, Toast } from "./parts";
import { ActivityLog } from "./automation-activity";
import type { Data, Go } from "./types";

const NEED_LABEL: Record<AutoNeed, string> = { number: "Needs your texting number", calendar: "Needs Google Calendar", quickbooks: "Needs QuickBooks", reviewLink: "Needs your review link", payLink: "Needs your pay link", sam: "Sam sets this up" };

export function Automations({ d, api, project, toast, reload, onConnect, go }: { d: Data; go: Go; api: Api; project: string; toast: Toast; reload: () => Promise<void>; onConnect: () => void }) {
  const off = readAutoOff(d.setup?.auto_off);
  const optOn = readAutoOn(d.setup?.auto_on);
  const mods = readModules(d.setup);
  const [busy, setBusy] = useState(false);
  const save = async (setup: Record<string, string>, message: string) => {
    setBusy(true);
    try {
      await api("/api/app/act", { p: project, action: "setup", setup });
      await reload();
      toast(message);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Didn't save.", true);
    } finally {
      setBusy(false);
    }
  };
  const flipModule = (key: string, name: string) => {
    const next = new Set(mods);
    const on = !next.has(key);
    if (on) next.add(key); else next.delete(key);
    if (!next.size) { toast("Keep at least one part of the plan on.", true); return; }
    return save({ modules: MODULES.filter(m => next.has(m)).join(",") }, on ? `${name} added to your plan.` : `${name} removed from your plan.`);
  };
  const switchedOn = (key: string) => OPT_IN.includes(key) ? optOn.has(key) : !off.has(key);
  const has: Record<AutoNeed, boolean> = { number: !!d.number, calendar: !!d.calendar?.connected, quickbooks: !!d.quickbooks?.connected, reviewLink: !!d.hasReviewLink, payLink: !!d.setup?.pay_link, sam: true };
  const needsConnection = (need?: AutoNeed) => !!need && !has[need];
  const flip = (key: string, name: string) => {
    const optIn = OPT_IN.includes(key);
    const next = new Set(optIn ? optOn : off);
    if (next.has(key)) next.delete(key); else next.add(key);
    return save({ [optIn ? "auto_on" : "auto_off"]: [...next].join(",") }, `${name} ${switchedOn(key) ? "off" : "on"}.`);
  };
  const enabled = AUTOMATIONS.filter(g => mods.has(g.key)).flatMap(g => g.items)
    .filter(i => SWITCHED.includes(i.key) && switchedOn(i.key));
  const enabledCount = enabled.length + Number(mods.has("money") && d.setup?.closeout_invoice !== "no");
  const waiting = enabled.filter(i => needsConnection(i.needs)).length;
  return <div className="k-body k-narrow k-automation-settings">
    <div className="k-hello k-workspace-summary">
      <h2>{enabledCount} {enabledCount === 1 ? "automation" : "automations"} enabled</h2>
      <p>{waiting ? `${waiting} ${waiting === 1 ? "needs a connection" : "need a connection"}.` : "Choose what Cinder can do automatically for your business."}</p>
      {waiting > 0 && <button type="button" className="k-btn" onClick={onConnect}>Check connections</button>}
    </div>
    <Section title="Job closeout">
      <div className="k-list">{[
        { key: "closeout_invoice", label: "Draft final invoice", detail: "Prepare the remaining balance when a job is marked complete.", available: mods.has("money") },
        { key: "closeout_photo", label: "Check for after photos", detail: "Show missing photos on Today after completion.", available: true },
        { key: "closeout_signoff", label: "Check for customer sign-off", detail: "Show missing customer confirmation on Today.", available: true },
      ].map(option => {
        const on = option.available && d.setup?.[option.key] !== "no";
        return <div key={option.key} className="k-row k-auto">
          <div className="k-row-m"><div className="k-row-t"><b>{option.label}</b></div><p className="k-row-s">{option.available ? option.detail : "Needs Money in your plan."}</p></div>
          <button type="button" className={"k-switch" + (on ? " on" : "")} role="switch" aria-checked={on}
            aria-label={option.label} disabled={busy || !option.available}
            onClick={() => void save({ [option.key]: on ? "no" : "yes" }, `${option.label} ${on ? "off" : "on"}.`)}><i /></button>
        </div>;
      })}</div>
    </Section>
    <ActivityLog events={d.automationActivity} go={go} />
    {AUTOMATIONS.map(g => {
      const inPlan = mods.has(g.key);
      const switches = g.items.filter(i => SWITCHED.includes(i.key));
      const active = switches.filter(i => switchedOn(i.key)).length;
      return <Section key={g.key} title={g.name} sub={inPlan ? (switches.length ? `${active} of ${switches.length} enabled` : undefined) : "Not in this plan"}
        aside={<div className="k-plan"><span>In plan</span><button type="button" role="switch" aria-checked={inPlan} aria-label={`${g.name} in plan`} className={"k-switch" + (inPlan ? " on" : "")} disabled={busy} onClick={() => void flipModule(g.key, g.name)}><i /></button></div>}>
        {inPlan && <div className="k-list">{g.items.map(i => {
          const isSwitch = SWITCHED.includes(i.key);
          const on = isSwitch && switchedOn(i.key);
          const missing = needsConnection(i.needs);
          return <div key={i.key} className="k-row k-auto">
            <div className="k-row-m">
              <div className="k-row-t"><b>{i.name}</b>{isSwitch && <Tag tone={on ? (missing ? "amber" : "green") : ""}>{on ? (missing ? "Needs setup" : "Enabled") : "Off"}</Tag>}</div>
              <p className="k-row-s">{i.does}</p>
              {i.needs && missing && <button type="button" className="k-linkbtn" onClick={onConnect}>{NEED_LABEL[i.needs]}</button>}
            </div>
            <span className="k-row-r">{isSwitch
              ? <button type="button" role="switch" aria-checked={on} aria-label={i.name} className={"k-switch" + (on ? " on" : "")} disabled={busy} onClick={() => void flip(i.key, i.name)}><i /></button>
              : <span className="k-auto-included">{i.needs === "sam" ? "Set up with Sam" : "Included"}</span>}</span>
          </div>;
        })}</div>}
      </Section>;
    })}
  </div>;
}
