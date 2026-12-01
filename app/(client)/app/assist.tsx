"use client";

// Ask Cinder: one chat for "how do I…" and "who owes me…", opened from anywhere. It answers from the help notes and the
// business's own records. What it can't answer goes to Sam in one tap, so owners aren't left stuck.
import { useEffect, useRef, useState } from "react";
import { Icon, Spinner, type Api, type Toast } from "./parts";

type Msg = { who: "me" | "cinder"; text: string; sam?: boolean };
const TRIES = ["How do I send a quote?", "Who owes me money?", "How do estimates get booked?", "What's waiting on me?"];

export function Assist({ api, project, toast, owner, open, setOpen, showTrigger }: { api: Api; project: string; toast: Toast; owner: string; open: boolean; setOpen: React.Dispatch<React.SetStateAction<boolean>>; showTrigger: boolean }) {
  const [q, setQ] = useState(""), [msgs, setMsgs] = useState<Msg[]>([]), [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null);
  // The sidebar's Ask Cinder entry opens the chat too.
  useEffect(() => { const o = () => setOpen(true); window.addEventListener("cinder-ask", o); return () => window.removeEventListener("cinder-ask", o); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") { e.preventDefault(); setOpen(o => !o); } else if (e.key === "Escape") setOpen(false); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [setOpen]);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 60); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  const ask = async (text: string) => {
    const question = text.trim(); if (!question || busy) return;
    const before = msgs; setMsgs([...before, { who: "me", text: question }]); setQ(""); setBusy(true);
    try {
      const r = await api<{ answer: string }>("/api/app/act", { p: project, action: "ask", question, history: before.map(m => ({ who: m.who, text: m.text })) });
      const sam = /\[SAM\]/.test(r.answer);
      setMsgs(m => [...m, { who: "cinder", text: r.answer.replace(/\s*\[SAM\]\s*/g, " ").trim(), sam }]);
    } catch { setMsgs(m => [...m, { who: "cinder", text: "I couldn't answer just now. Sam can help with this one.", sam: true }]); }
    finally { setBusy(false); }
  };
  const toSam = async (i: number) => {
    const question = [...msgs.slice(0, i)].reverse().find(m => m.who === "me")?.text ?? "";
    try { await api("/api/app/act", { p: project, action: "message", body: question }); setMsgs(m => m.map((x, j) => j === i ? { ...x, sam: false, text: x.text + " Sent to Sam. He usually answers the same day." } : x)); }
    catch (e) { toast(e instanceof Error ? e.message : "Didn't send.", true); }
  };
  const first = (owner || "").split(" ")[0];
  const grow = (el: HTMLTextAreaElement | null) => { if (!el) return; el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 180) + "px"; };
  useEffect(() => grow(input.current), [q]);
  const composer = <form className="k-cmp" onSubmit={e => { e.preventDefault(); void ask(q); }}>
    <textarea ref={input} rows={1} value={q} onChange={e => setQ(e.target.value)} placeholder={msgs.length ? "Reply to Cinder" : "Ask how to do something, or about your business"} aria-label="Your question"
      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void ask(q); } }} />
    <div className="k-cmp-row"><span className="k-cmp-hint">Answers from your help notes and your own records</span>
      <button type="submit" className="k-cmp-send" disabled={!q.trim() || busy} aria-label="Send"><Icon name="send" size={16} /></button></div>
  </form>;
  return <>
    {!open && showTrigger && <button type="button" className="k-ask-fab" onClick={() => setOpen(true)} aria-label="Ask Cinder" title="Ask Cinder (⌘J)"><span className="k-ask-glyph" aria-hidden="true"><Icon name="bolt" size={13} /></span><span>Ask Cinder</span></button>}
    {open && <><div className="k-ask-scrim" onClick={() => setOpen(false)} />
    <div className={"k-ask" + (msgs.length ? "" : " k-ask-empty")} role="dialog" aria-label="Ask Cinder">
      <header className="k-ask-h"><span className="k-ask-mark" aria-hidden="true"><Icon name="bolt" size={13} /></span><b>Ask Cinder</b>
        {msgs.length > 0 && <button type="button" className="k-btn ghost sm" onClick={() => setMsgs([])}><Icon name="plus" size={14} />New chat</button>}
        <button type="button" className="k-btn ghost ic sm" aria-label="Close" onClick={() => setOpen(false)}><Icon name="x" size={16} /></button></header>
      {msgs.length === 0 ? <div className="k-ask-hi">
        <span className="k-ask-big" aria-hidden="true"><Icon name="bolt" size={20} /></span>
        <h2>{first ? `Hi ${first}, what can I help with?` : "What can I help with?"}</h2>
        {composer}
        <div className="k-ask-tries">{TRIES.map(t => <button key={t} type="button" onClick={() => void ask(t)}>{t}</button>)}</div>
      </div> : <>
        <div className="k-ask-list" ref={list} aria-live="polite"><div className="k-ask-col">
          {msgs.map((m, i) => <div key={i} className={"k-msg " + m.who}>
            {m.who === "cinder" && <span className="k-ask-mark sm" aria-hidden="true"><Icon name="bolt" size={11} /></span>}
            <div className="k-msg-b"><p>{m.text}</p>
              {m.who === "cinder" && <div className="k-msg-a">
                {m.sam && <button type="button" className="k-btn sm" onClick={() => void toSam(i)}>Send this to Sam</button>}
                <button type="button" className="k-btn ghost sm ic" aria-label="Copy" title="Copy" onClick={() => { void navigator.clipboard?.writeText(m.text); toast("Copied."); }}><Icon name="copy" size={14} /></button></div>}</div>
          </div>)}
          {busy && <div className="k-msg cinder"><span className="k-ask-mark sm" aria-hidden="true"><Icon name="bolt" size={11} /></span><div className="k-dots" aria-label="Thinking"><i /><i /><i /></div></div>}
        </div></div>
        <div className="k-ask-foot">{composer}</div>
      </>}
    </div></>}
  </>;
}
