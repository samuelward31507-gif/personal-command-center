"use client";
import { useState } from "react";
import { CHANNEL_SEQUENCES } from "@/lib/channel-sequences";

/** One outreach sequence per channel. Email runs on the autopilot; the rest are drafted for Sam to send. */
export function ChannelSequences() {
  const [k, setK] = useState(CHANNEL_SEQUENCES[0].key);
  const s = CHANNEL_SEQUENCES.find(x => x.key === k)!;
  const [copied, setCopied] = useState("");
  const copy = (t: string) => { navigator.clipboard?.writeText(t).then(() => { setCopied(t); setTimeout(() => setCopied(""), 1600); }, () => {}); };
  return <section className="chs">
    <div className="chs-hd"><h2 className="dx">What each one says</h2><p>Email sends on its own. The rest are written for you to send by hand, so no account gets flagged.</p></div>
    <div className="chs-tabs" role="tablist">{CHANNEL_SEQUENCES.map(c =>
      <button key={c.key} role="tab" aria-selected={c.key === k} className={c.key === k ? "on" : ""} onClick={() => setK(c.key)}>{c.name}<em>{c.how === "auto" ? "Auto" : "By hand"}</em></button>)}</div>
    <div className="chs-meta"><span><b>Who</b>{s.who}</span><span><b>Pace</b>{s.cap}</span><span><b>Steps</b>{s.steps.length}</span></div>
    <ol className="chs-steps">{s.steps.map((st, i) => <li key={i}>
      <div className="chs-day">Day {st.day}</div>
      <div className="chs-body"><b>{st.action}</b>{st.text && <pre>{st.text}</pre>}</div>
      {st.text && <button type="button" className="chs-copy" onClick={() => copy(st.text!)}>{copied === st.text ? "Copied" : "Copy"}</button>}
    </li>)}</ol>
  </section>;
}
