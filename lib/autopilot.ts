// Autopilot: the pure parts (personal first lines, where they go, who's eligible). Tested; no I/O.

export const PERSONAL_SYSTEM = `You write one opening line for a cold email from Sam, who sets up missed-call text-back and quote follow-up for home-service businesses.
For each business you get its name, trade, city and text from its own website. Write ONE short, specific, true sentence that shows Sam looked at them, like:
"Saw you do cedar and vinyl fencing around Spartanburg." or "Noticed you offer ceramic coating and paint correction in Mesa."
Rules: only facts stated in the website text; no compliments, no "I hope", no questions, no exclamation marks, no AI talk, under 18 words.
If the text doesn't give a clear specific fact, return "" for that business.
Answer with only a JSON array of strings, one per business, in the same order.`;

export function personalPrompt(items: { company: string; niche: string; city: string; site: string }[]): string {
  return items.map((x, i) => `#${i + 1} ${x.company} (${x.niche || "contractor"}${x.city ? ", " + x.city : ""})\nWebsite text: ${x.site || "(none)"}`).join("\n\n");
}

/** Parse the model's JSON array; anything unsafe or off-shape becomes "". */
export function parseLines(text: string, n: number): string[] {
  let arr: unknown = [];
  try { arr = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1)); } catch { arr = []; }
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const v = Array.isArray(arr) && typeof arr[i] === "string" ? (arr[i] as string).trim() : "";
    const ok = v && v.length <= 140 && !/[!?]|\bAI\b|hope|amazing|impressive|love your/i.test(v) && /[.]$/.test(v);
    out.push(ok ? v : "");
  }
  return out;
}

/** Put the personal line right after the greeting ("Hi Mark,\n\n"). No line: the template as is. */
export function insertLine(body: string, line: string): string {
  if (!line) return body;
  const m = body.match(/^(Hi[^\n]*\n\n)/);
  return m ? m[1] + line + "\n\n" + body.slice(m[1].length) : line + "\n\n" + body;
}

/** How many intros this run may send: today's goal minus what already went out, never negative. */
export function runAllowance(perDay: number, sentLast24h: number): number {
  return Math.max(0, Math.min(200, perDay) - sentLast24h);
}

/** Full send: when a call doesn't reach the owner, the intro email goes out in the same minute. */
export const MISSED_CALL_LINE = "I just tried giving you a call and missed you, so I figured I'd send this over too.";
/** Only the first missed call of a run triggers it, and only for someone never emailed. */
export function fullSendFor(outcome: string, attempts: number, alreadyEmailed: boolean): boolean {
  return ["no_answer", "voicemail", "gatekeeper"].includes(outcome) && attempts === 1 && !alreadyEmailed;
}

/** Weekdays, 7 AM to 3 PM Denver (9 to 5 Eastern, 6 to 2 Pacific). */
export function inSendWindow(at: Date): boolean {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(at);
  const day = p.find(x => x.type === "weekday")?.value ?? "", hour = Number(p.find(x => x.type === "hour")?.value);
  return !["Sat", "Sun"].includes(day) && hour >= 7 && hour < 15;
}
