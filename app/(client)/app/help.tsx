"use client";

// Help: short answers to the questions owners ask in their first weeks, each pointing at the screen that does it.
// Only what this app does today. Anything not covered goes to Sam, who set the account up.
import { useMemo, useState } from "react";
import { Icon } from "./parts";
import type { Go, Tab } from "./types";

import { ARTICLES as RAW } from "@/lib/help-articles";
type Article = { id: string; group: string; q: string; a: string[]; to?: { tab: Tab; label: string } };
const ARTICLES = RAW as Article[];

export function HelpScreen({ go }: { go: Go }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState<string | null>(null);
  const shown = useMemo(() => { const t = q.trim().toLowerCase(); return t ? ARTICLES.filter(a => (a.q + " " + a.a.join(" ")).toLowerCase().includes(t)) : ARTICLES; }, [q]);
  const groups = [...new Set(shown.map(a => a.group))];
  return <>
    <header className="ph"><div className="ph-t"><h1><span>Help</span><em>Short answers, and the screen that does it.</em></h1></div></header>
    <div className="pad help">
      <label className="inwrap search help-find"><Icon name="search" size={14} /><span className="sr">Search help</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search, like deposit or crew" /></label>
      {groups.map(g => <section key={g} className="help-g"><h2>{g}</h2>
        {shown.filter(a => a.group === g).map(a => <div key={a.id} className={"help-a" + (open === a.id || q ? " on" : "")}>
          <button type="button" aria-expanded={open === a.id || !!q} onClick={() => setOpen(o => (o === a.id ? null : a.id))}><span>{a.q}</span><Icon name="down" size={14} /></button>
          {(open === a.id || q) && <div className="help-b">{a.a.map((p, i) => <p key={i}>{p}</p>)}{a.to && <button type="button" className="btn sm" onClick={() => go.tab(a.to!.tab)}>{a.to.label}</button>}</div>}
        </div>)}
      </section>)}
      {!shown.length && <p className="fine">Nothing matches that. Ask Sam below.</p>}
      <div className="help-sam"><b>Still stuck?</b><span>Sam set up your account and answers himself, usually the same day.</span><button type="button" className="btn ink" onClick={() => go.tab("sam")}>Message Sam</button></div>
    </div>
  </>;
}
