// What a table is showing: words searched, rules, sort and columns. Plain functions, so the same rules run in the tests.
export type Kind = "text" | "pick" | "date" | "number";
export type Rule = { col: string; op: string; value?: string };
export type View = { q: string; rules: Rule[]; sort: { col: string; down: boolean } | null; cols: string[] | null };
export type Cell = string | number | null | undefined;
export const EMPTY_VIEW: View = { q: "", rules: [], sort: null, cols: null };

export const OPS: Record<Kind, [op: string, label: string, needs: boolean][]> = {
  text: [["has", "contains", true], ["not", "doesn't contain", true], ["empty", "is empty", false], ["full", "is filled in", false]],
  pick: [["is", "is", true], ["isnt", "is not", true], ["empty", "is empty", false]],
  date: [["due", "is today or past", false], ["next", "is in the next 7 days", false], ["past", "is over 7 days ago", false], ["empty", "is empty", false], ["full", "is filled in", false]],
  number: [["min", "is at least", true], ["max", "is at most", true], ["empty", "is empty", false]],
};
const blank = (v: Cell) => v === null || v === undefined || v === "";
const day = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** A date cell is either a plain day or a moment. Either way, compare the day he'd see. */
const dayOf = (v: Cell) => { const s = String(v ?? ""); return s.length === 10 ? s : s && Number.isFinite(Date.parse(s)) ? day(Date.parse(s)) : ""; };

export function passes(v: Cell, r: Rule, now = Date.now()): boolean {
  if (r.op === "empty") return blank(v); if (r.op === "full") return !blank(v);
  const s = String(v ?? "").toLowerCase(), want = (r.value ?? "").trim().toLowerCase();
  switch (r.op) {
    case "has": return !want || s.includes(want);
    case "not": return !want || !s.includes(want);
    case "is": return !want || want.split("|").includes(s);
    case "isnt": return !want || !want.split("|").includes(s);
    case "min": return want === "" || (!blank(v) && Number(v) >= Number(want));
    case "max": return want === "" || (!blank(v) && Number(v) <= Number(want));
    case "due": { const d = dayOf(v); return !!d && d <= day(now); }
    case "next": { const d = dayOf(v); return !!d && d >= day(now) && d <= day(now + 7 * 86_400_000); }
    case "past": { const d = dayOf(v); return !!d && d < day(now - 7 * 86_400_000); }
  }
  return true;
}
/** Empty cells always go last, whichever way it's sorted. */
export function compare(a: Cell, b: Cell, down: boolean): number {
  const x = blank(a), y = blank(b); if (x || y) return x && y ? 0 : x ? 1 : -1;
  const n = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { sensitivity: "base", numeric: true });
  return down ? -n : n;
}
export function apply<T>(rows: T[], view: View, get: (row: T, col: string) => Cell, search: (row: T) => string, now = Date.now()): T[] {
  const words = view.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const kept = rows.filter(r => { if (words.length) { const s = search(r).toLowerCase(); if (!words.every(w => s.includes(w))) return false; } return view.rules.every(x => passes(get(r, x.col), x, now)); });
  const { sort } = view; if (!sort) return kept;
  return kept.map((r, i) => [r, i] as const).sort((a, b) => compare(get(a[0], sort.col), get(b[0], sort.col), sort.down) || a[1] - b[1]).map(x => x[0]);
}
/** A saved view as it comes back from the database or the browser: anything odd is dropped, never trusted. */
export function cleanView(v: unknown): View {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>, ops = new Set(Object.values(OPS).flat().map(x => x[0])), id = (x: unknown) => typeof x === "string" && /^[a-zA-Z_]{1,30}$/.test(x);
  const rules = (Array.isArray(o.rules) ? o.rules : []).filter((r): r is Rule => !!r && id((r as Rule).col) && ops.has((r as Rule).op)).slice(0, 12).map(r => ({ col: r.col, op: r.op, ...(typeof r.value === "string" ? { value: r.value.slice(0, 200) } : {}) }));
  const s = o.sort as View["sort"], cols = Array.isArray(o.cols) ? [...new Set(o.cols.filter(id))].slice(0, 40) as string[] : null;
  return { q: typeof o.q === "string" ? o.q.slice(0, 200) : "", rules, sort: s && id(s.col) ? { col: s.col, down: !!s.down } : null, cols: cols?.length ? cols : null };
}
export const viewKey = (of: string, name: string) => { const n = name.replace(/\s+/g, " ").trim().slice(0, 40); return /^[a-z]{1,20}$/.test(of) && n ? `${of}:${n}` : null; };
export const same = (a: View, b: View) => JSON.stringify(a) === JSON.stringify(b);
