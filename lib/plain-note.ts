// Bots report in their own shorthand. This turns it into something Sam can read at a glance. Pure.
const WORDS: [RegExp, string][] = [
  [/blocked by (cinder(?: crm)? )?check_send(?: DNC)?:?\s*/gi, "Not sent: "],
  [/skipped per check_send DNC/gi, "skipped by the send check"], [/check_send[- ]blocked/gi, "blocked"], [/,? ?\ball check_send ok\b/gi, ""], [/check_send[- ]ok/gi, "cleared"], [/\b(ran )?check_send\b/gi, "$1the send check"],
  [/\bget_outbox\b/gi, "the outbox"], [/\bget_content_queue\b/gi, "the content queue"], [/\blog_events\b/gi, "the log"], [/\bcheck_send DNC\b/gi, "do not contact"], [/\bDNC\b/g, "the do-not-contact list"],
];
const JARGON = /\b(error code|definition changed|schema|payload|stack trace|HTTP \d{3}|ERR_[A-Z_]+)\b|(^|\s)\/[a-z]+\/\S+/i;
/** A bot's report in plain words. A sentence that's only about its own tools is shortened to what it means. */
export function plainNote(raw: string): string {
  let s = raw.replace(/\s+/g, " ").trim(); for (const [re, to] of WORDS) s = s.replace(re, to);
  const out = s.split(/(?<=[.!?])\s+/).map(x => {
    const m = /^(.*?) could not be read: .*(tool|error)/i.exec(x); if (m) return `Couldn't read ${m[1].toLowerCase()} this time.`;
    if (/tool error/i.test(x)) return "One of its tools failed this time.";
    return JARGON.test(x) ? "" : x;
  }).filter(Boolean).join(" ").replace(/ +([,.])/g, "$1").trim();
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : "Open Bots for the full report.";
}
/** A task name a bot made up, like dec-24-cold-emails, as words. */
export function plainTitle(raw: string): string {
  const s = raw.trim(); if (/\s/.test(s) || !/[-_]/.test(s)) return s;
  const w = s.replace(/[-_]+/g, " ").replace(/\b(icp|v\d+)\b ?/gi, "").trim(); return w.charAt(0).toUpperCase() + w.slice(1);
}
