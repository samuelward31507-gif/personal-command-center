import { daysLeftLine, monthLine, OWN_AFTER, type Ownership } from "@/lib/ownership";
import { Pill } from "./pro";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" });
/** Where a $0 upfront client is on the way to owning their website. */
export function Owning({ o }: { o: Ownership }) {
  const say = o.owned ? `They own the website${o.ownedAt ? ` since ${day(o.ownedAt)}` : ""}` : `Ownership transfers at ${OWN_AFTER}`;
  return <div className="own" role="group" aria-label="Ownership">
    <p><b>{monthLine(o)}</b><span>·</span>{say}{o.grace && <Pill k="hot">{daysLeftLine(o.grace.daysLeft)}</Pill>}</p>
    <div aria-hidden="true">{Array.from({ length: OWN_AFTER }, (_, i) => <i key={i} className={i < o.months ? "is-on" : ""} />)}</div>
    {o.grace ? <small>Their last payment failed. If it clears by {day(o.grace.until)}, the count carries on.</small> : o.restartedAt && o.months < 2 ? <small>The count started over because the {day(o.restartedAt)} payment was missed or late.</small> : null}
  </div>;
}
