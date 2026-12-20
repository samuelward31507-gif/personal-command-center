// Turns a truck's public Google Calendar (.ics feed) into a simple list of stops.
// Each calendar event = one stop: the title is the spot, Location is the address, Description is a short note.
// Handles all-day and timed events, weekly repeats (BYDAY, INTERVAL, UNTIL, COUNT), skipped dates and cancelled events.
// No dependencies, so the template stays one folder Grokbot can copy.

function unfold(text) {
  return String(text || "").replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
}

function unescape(v) {
  return String(v || "").replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").replace(/\s+/g, " ").trim();
}

// "DTSTART;TZID=America/Denver:20261221T113000" -> { name, params, value }
function parseLine(line) {
  const i = line.indexOf(":");
  if (i < 0) return null;
  const head = line.slice(0, i), value = line.slice(i + 1);
  const [name, ...rest] = head.split(";");
  const params = {};
  for (const p of rest) { const [k, v] = p.split("="); if (k) params[k.toUpperCase()] = (v || "").replace(/^"|"$/g, ""); }
  return { name: name.toUpperCase(), params, value };
}

// Wall-clock parts of an instant in a time zone.
function partsIn(date, tz) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const o = {}; for (const p of f.formatToParts(date)) o[p.type] = p.value;
  return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour}:${o.minute}` };
}

// Wall-clock time in a zone -> the real instant (handles daylight saving).
function zonedToUtc(y, mo, d, h, mi, zone) {
  const want = Date.UTC(y, mo - 1, d, h, mi);
  let t = want;
  for (let i = 0; i < 3; i++) {
    const f = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const o = {}; for (const p of f.formatToParts(new Date(t))) o[p.type] = p.value;
    const seen = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute);
    t += want - seen;
  }
  return new Date(t);
}

// An ICS date value -> { date: "YYYY-MM-DD", time: "HH:MM" | null } as the truck's clock reads it.
function toLocal(prop, tz) {
  if (!prop) return null;
  const v = prop.value.trim();
  const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return null;
  const date = `${m[1]}-${m[2]}-${m[3]}`;
  if (!m[4]) return { date, time: null };
  if (m[7]) return partsIn(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])), tz);
  // TZID time in another zone (e.g. the owner's phone set to New York): convert to the truck's clock.
  const src = prop.params && prop.params.TZID;
  if (src && src !== tz) {
    try { return partsIn(zonedToUtc(+m[1], +m[2], +m[3], +m[4], +m[5], src), tz); } catch { /* unknown zone: fall through */ }
  }
  // Floating time, or already in the truck's zone: the wall clock is what customers need.
  return { date, time: `${m[4]}:${m[5]}` };
}

const DAY = 86400000;
const addDays = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
const weekday = iso => new Date(iso + "T00:00:00Z").getUTCDay(); // 0 = Sunday
const BYDAY = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function expand(ev, from, to) {
  const start = ev.start;
  if (!ev.rrule) return start.date >= from && start.date <= to ? [start.date] : [];
  const r = {}; for (const kv of ev.rrule.split(";")) { const [k, v] = kv.split("="); r[k] = v; }
  if (!["WEEKLY", "DAILY", "MONTHLY"].includes(r.FREQ)) return start.date >= from && start.date <= to ? [start.date] : [];
  const interval = Math.max(1, parseInt(r.INTERVAL || "1", 10) || 1);
  const until = r.UNTIL ? `${r.UNTIL.slice(0, 4)}-${r.UNTIL.slice(4, 6)}-${r.UNTIL.slice(6, 8)}` : null;
  const count = r.COUNT ? parseInt(r.COUNT, 10) : null;
  const days = r.FREQ === "DAILY" ? [0, 1, 2, 3, 4, 5, 6] : (r.BYDAY ? r.BYDAY.split(",").map(d => BYDAY[d.slice(-2)]).filter(d => d !== undefined) : [weekday(start.date)]);
  const out = []; let n = 0;
  const weekStart = addDays(start.date, -weekday(start.date));
  // Monthly: "1st Saturday" (BYDAY=1SA), "last Friday" (BYDAY=-1FR), "the 15th" (BYMONTHDAY=15), or the start's day of month.
  const monthly = d => {
    const [y, mo, dd] = d.split("-").map(Number), [sy, smo] = start.date.split("-").map(Number);
    if (((y - sy) * 12 + (mo - smo)) % interval !== 0) return false;
    const dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (r.BYMONTHDAY) return r.BYMONTHDAY.split(",").map(Number).some(x => (x > 0 ? x : dim + 1 + x) === dd);
    if (r.BYDAY) return r.BYDAY.split(",").some(spec => {
      const mm = spec.match(/^([+-]?\d+)?([A-Z]{2})$/); if (!mm || BYDAY[mm[2]] !== weekday(d)) return false;
      if (!mm[1]) return true;
      const k = +mm[1], nth = Math.ceil(dd / 7), fromEnd = Math.ceil((dim - dd + 1) / 7);
      return k > 0 ? nth === k : fromEnd === -k;
    });
    return dd === +start.date.slice(8, 10);
  };
  for (let d = start.date; d <= to; d = addDays(d, 1)) {
    if (until && d > until) break;
    if (r.FREQ === "MONTHLY") {
      if (!monthly(d)) continue;
      n++; if (count && n > count) break;
      if (d >= from && !ev.exdates.has(d)) out.push(d);
      continue;
    }
    const weeks = Math.floor((Date.parse(d) - Date.parse(weekStart)) / (7 * DAY));
    const step = r.FREQ === "DAILY" ? Math.round((Date.parse(d) - Date.parse(start.date)) / DAY) : weeks;
    if (step % interval !== 0 || !days.includes(weekday(d))) continue;
    n++;
    if (count && n > count) break;
    if (d >= from && !ev.exdates.has(d)) out.push(d);
  }
  return out;
}

/** ICS text -> stops between `from` and `to` (inclusive, "YYYY-MM-DD" in the truck's zone), sorted. */
function parseIcs(text, tz, from, to) {
  const events = []; let cur = null;
  for (const line of unfold(text)) {
    if (line === "BEGIN:VEVENT") { cur = { exdates: new Set() }; continue; }
    if (line === "END:VEVENT") { if (cur) events.push(cur); cur = null; continue; }
    if (!cur) continue;
    const p = parseLine(line); if (!p) continue;
    if (p.name === "DTSTART") cur.start = toLocal(p, tz);
    else if (p.name === "DTEND") cur.end = toLocal(p, tz);
    else if (p.name === "SUMMARY") cur.spot = unescape(p.value);
    else if (p.name === "LOCATION") cur.address = unescape(p.value);
    else if (p.name === "DESCRIPTION") cur.note = unescape(p.value).slice(0, 140);
    else if (p.name === "RRULE") cur.rrule = p.value;
    else if (p.name === "UID") cur.uid = p.value;
    else if (p.name === "STATUS") cur.status = p.value.toUpperCase();
    else if (p.name === "RECURRENCE-ID") cur.recurrenceOf = toLocal(p, tz);
    else if (p.name === "EXDATE") for (const v of p.value.split(",")) { const l = toLocal({ value: v }, tz); if (l) cur.exdates.add(l.date); }
  }
  // A moved or cancelled single day of a repeating stop replaces that day of the series.
  for (const ev of events) if (ev.recurrenceOf && ev.uid) {
    const series = events.find(e => e.uid === ev.uid && e.rrule);
    if (series) series.exdates.add(ev.recurrenceOf.date);
  }
  const stops = [];
  for (const ev of events) {
    if (!ev.start || ev.status === "CANCELLED" || !ev.spot) continue;
    for (const date of expand(ev, from, to)) stops.push({
      date, start: ev.start.time, end: ev.end && ev.end.time ? ev.end.time : null,
      spot: ev.spot.slice(0, 80), address: (ev.address || "").slice(0, 160), note: ev.note || "",
    });
  }
  return stops.sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")));
}

module.exports = { parseIcs, partsIn, addDays };
