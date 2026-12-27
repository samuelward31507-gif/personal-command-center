import { I } from "./icon-set";

/** Small column-header icons, so a table reads at a glance. */
const KNOWN: Record<string, string> = { company: "company", person: "person", phone: "phone", pin: "pin", status: "status", clock: "clock", calendar: "cal", money: "money", mail: "mail" };
export function ThIcon({ name }: { name: string }) { return KNOWN[name] ? <span className="th-ic"><I n={KNOWN[name]} /></span> : null; }
