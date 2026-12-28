"use client";

// Your work, first thing: the site that needs a move today, playing at full size, and every other one that's out beside it.
import Link from "next/link";
import type { Work } from "@/lib/work-wall";
import { Film } from "../pro";
import { toast } from "../toast";
import { usd } from "./chart";

const page = (w: Work) => (w.d.contactId ? `/crm/client/${w.d.contactId}` : `/crm/pipeline?lead=${w.d.leadId}`);
const Site = ({ w, play }: { w: Work; play?: boolean }) => w.d.cover ? <Film cover={w.d.cover} video={w.d.video} alt={`${w.d.name}'s homepage`} play={play} id={w.d.contactId} /> : <span className="wk-none">{w.d.name}</span>;
const seen = (w: Work) => (w.d.stage !== "sent" && w.d.stage !== "approved" ? "" : !w.d.tracked ? "Opens not tracked" : w.d.opens ? "" : "Not opened yet");

export function WorkWall({ list, total }: { list: Work[]; total: number }) {
  const lead = list[0], rest = list.slice(1, 6), more = total - rest.length - 1; if (!lead) return null;
  const copy = (t: string) => void navigator.clipboard.writeText(t).then(() => toast("Copied. Paste it to them")).catch(() => toast("Copying is blocked. Select the words and copy them.", { bad: true }));
  return <section className="wk" aria-label="Your work">
    <article className="wk-1" data-state={lead.state}>
      <Link href={page(lead)} className="wk-s" aria-label={`Open ${lead.d.name}`}><Site w={lead} play /></Link>
      <div className="wk-t">
        <p className="wk-n"><b>{lead.d.name}</b>{lead.d.price > 0 && <span>{usd(lead.d.price)}</span>}</p>
        <h2>{lead.title}</h2>
        {lead.quote ? <blockquote>{lead.quote}</blockquote> : lead.text ? <p className="wk-m">{lead.text}</p> : null}
        <div className="wk-a">{lead.state === "wrote" ? <Link className="pbt is-p" href={`${page(lead)}${lead.d.contactId ? "#write" : ""}`}>Answer</Link> : lead.text ? <button type="button" className="pbt is-p" onClick={() => copy(lead.text)}>Copy message</button> : <Link className="pbt is-p" href={page(lead)}>Open</Link>}{(lead.state === "wrote" || lead.text) && <Link className="pbt" href={page(lead)}>Open deal</Link>}<small>{[lead.state === "quiet" ? lead.line : "", seen(lead)].filter(Boolean).join(", ")}</small></div>
      </div>
    </article>
    {rest.length > 0 && <ul className="wk-r">{rest.map(w => <li key={w.d.leadId} data-state={w.state}><Link href={w.state === "no" ? `/crm/pipeline?lead=${w.d.leadId}` : page(w)}><Site w={w} /><b>{w.d.name}</b><span>{w.line}</span></Link></li>)}</ul>}
    {more > 0 && <Link className="pbt wk-more" href="/crm/pipeline">{more} more in Deals</Link>}
  </section>;
}
