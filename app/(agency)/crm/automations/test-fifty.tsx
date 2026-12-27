"use client";

// What a workflow would have done to the last 50 leads. It only reads.
import { useCallback, useEffect, useState } from "react";
import type { FlowKey, Trigger } from "@/lib/flows";
import type { TestResult, Trace } from "@/lib/flows-db";
import { I, Pill, PLACE_NAME, Th } from "../pro";
import { cents, ICON, post } from "./kit";

const plain = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** Each step in order, with what it decided. */
const Path = ({ steps }: { steps: Trace[] }) => <ol className="fl-t">{steps.map((s, i) => <li key={i}><i><I n={ICON[s.kind] ?? "ok"} /></i><div><b>{s.label}</b><span>{s.result}</span>{s.detail && <p>{s.detail}</p>}</div></li>)}</ol>;
export function Test({ flow, trigger }: { flow: FlowKey; trigger: Trigger }) {
  const [t, setT] = useState<TestResult | null>(null), [err, setErr] = useState(""), [open, setOpen] = useState<number | null>(null);
  const run = useCallback(async () => { setErr(""); setT(null); const r = await post<TestResult>({ action: "test", key: flow }); if ("error" in r) setErr(r.error); else setT(r); }, [flow]);
  useEffect(() => { void run(); }, [run]); // eslint-disable-line react-hooks/set-state-in-effect -- runs once when it opens
  const talks = !!t && t.samples.some(s => s.steps.some(x => x.kind === "send" || x.kind === "draft")), stats: [string, string][] = t ? [["Matched", `${t.matched} of ${t.looked}`], ...(talks ? [["Wait for you", String(t.wouldWait)], ["Would send", String(t.wouldSend)]] as [string, string][] : [["Would act", String(t.samples.filter(s => s.steps.some(x => x.kind === "alert" || x.kind === "freeze")).length)]] as [string, string][]), ["Blocked", String(t.blocked)]] : [];
  return <div className="fl-test" aria-busy={!t && !err}>
    {err && <p className="cs-err" role="alert">{err} <button type="button" onClick={() => void run()}>Try again</button></p>}{!t && !err && <p className="fl-n" role="status">Checking your last 50 leads</p>}
    {t && <><p className="fl-bar"><b>Dry run</b><span>0 sent</span><span>Est. {cents(t.cost)}</span>
        <button type="button" className="fl-tip" aria-label="About this test" aria-describedby="fl-tip"><I n="info" /></button><span id="fl-tip" role="tooltip">Shows what Auto would do. {t.calls ? `${plain(t.calls, "AI read")} at Claude Sonnet 5.5 list price.` : "No AI needed."}</span></p>
      <dl className="ps">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {t.samples.length === 0 && <p className="fl-n">{trigger === "went_live" || trigger === "change_request" || trigger === "payment_failed" ? "No client has done this yet." : `No matches in your last ${t.looked} leads.`}</p>}
      {t.samples.map((s, i) => <section key={i} className="fl-x"><header><Th name={s.name} /><b>{s.name}</b>{PLACE_NAME[s.channel] && <span>{PLACE_NAME[s.channel]}</span>}<Pill k={s.verdict === "Blocked" || s.verdict === "Sends" ? "hot" : s.body ? "open" : "plain"}>{s.verdict}</Pill></header>
        {s.said && <q>{s.said}</q>}{s.body && <blockquote>{s.body}</blockquote>}{s.why && s.why !== s.body && !s.why.includes(s.said || "\u0000") && <small>{s.why}</small>}
        <button type="button" className="fl-m" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? "Hide the steps" : `${plain(s.steps.length, "step")}`}</button>{open === i && <Path steps={s.steps} />}</section>)}</>}
  </div>;
}
