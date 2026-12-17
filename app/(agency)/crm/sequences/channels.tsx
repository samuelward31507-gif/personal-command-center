"use client";
import { useState } from "react";
import { CHANNEL_SEQUENCES } from "@/lib/channel-sequences";

/** One outreach sequence per channel. Email runs on the autopilot; the rest are drafted for Sam to send. */
export function ChannelSequences() {
  const [k, setK] = useState(CHANNEL_SEQUENCES[0].key);
  const s = CHANNEL_SEQUENCES.find(x => x.key === k)!;
  const copy = (t: string) => { try { void navigator.clipboard.writeText(t); } catch { /* no clipboard */ } };
  return <section className="chs">
    <div className="chs-hd"><h2>Outreach sequences</h2><p>One per channel. Email sends on its own. The rest are drafted for you to send by hand, so no account gets flagged.</p></div>
    <div className="chs-tabs" role="tablist">{CHANNEL_SEQUENCES.map(c =>
      <button key={c.key} role="tab" aria-selected={c.key === k} className={c.key === k ? "on" : ""} onClick={() => setK(c.key)}>{c.name}<em>{c.how === "auto" ? "Auto" : "By hand"}</em></button>)}</div>
    <div className="chs-meta"><span><b>Who</b>{s.who}</span><span><b>Pace</b>{s.cap}</span><span><b>Steps</b>{s.steps.length}</span></div>
    <ol className="chs-steps">{s.steps.map((st, i) => <li key={i}>
      <div className="chs-day">Day {st.day}</div>
      <div className="chs-body"><b>{st.action}</b>{st.text && <pre>{st.text}</pre>}</div>
      {st.text && <button type="button" className="chs-copy" onClick={() => copy(st.text!)}>Copy</button>}
    </li>)}</ol>
  </section>;
}

export const CHS_CSS = `.chs{max-width:1100px;margin:28px auto 64px;padding:0 24px;font:500 14px/20px Inter,system-ui,sans-serif;color:#1d1e20}
.chs-hd h2{margin:0;font-size:18px;font-weight:600;letter-spacing:-.3px}.chs-hd p{margin:4px 0 16px;color:#6f7279;font-size:13.5px}
.chs-tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #ececee;padding-bottom:10px}
.chs-tabs button{display:flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:8px;border:1px solid #e6e6e6;background:#fff;font:500 13.5px Inter,sans-serif;color:#3d3f43;cursor:pointer}
.chs-tabs button.on{background:#1d1e20;color:#fff;border-color:#1d1e20}.chs-tabs em{font-style:normal;font-size:11px;color:#8a8d93}.chs-tabs .on em{color:#c9cbd0}
.chs-meta{display:flex;gap:20px;flex-wrap:wrap;margin:14px 0 6px;font-size:13px;color:#5c5e63}.chs-meta b{color:#8a8d93;font-weight:500;margin-right:6px}
.chs-steps{list-style:none;margin:0;padding:0}.chs-steps li{display:grid;grid-template-columns:64px 1fr auto;gap:14px;padding:14px 0;border-top:1px solid #f0f0f2;align-items:start}
.chs-day{font-size:12px;color:#8a8d93;padding-top:2px}.chs-body b{display:block;font-weight:600}
.chs-body pre{margin:8px 0 0;white-space:pre-wrap;font:500 13px/19px Inter,sans-serif;color:#3d3f43;background:#fafafa;border:1px solid #ececee;border-radius:8px;padding:10px 12px}
.chs-copy{height:28px;padding:0 10px;border-radius:7px;border:1px solid #e6e6e6;background:#fff;font:500 12.5px Inter,sans-serif;cursor:pointer}`;
