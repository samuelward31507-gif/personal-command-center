"use client";

// The one table. Click a cell and type. Arrow keys move, Enter edits and saves, Tab goes across, Escape leaves it as it was.
// Click a heading to sort, drag it to move the column. Filters, columns and sort together are a view, and a view can be kept under a name.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as Key, type PointerEvent as Press, type ReactNode } from "react";
import Link from "next/link";
import { apply, cleanView, EMPTY_VIEW, OPS, same, type Cell, type Kind, type Rule, type View } from "@/lib/table";
import { I } from "./pro";
import { toast } from "./toast";
import "./table.css";

export type Col<T> = { key: string; label: string; kind: Kind; w: number; get: (r: T) => Cell; /** How it reads, when that isn't the value itself. */ show?: (r: T) => ReactNode; edit?: "text" | "tel" | "email" | "url" | "date" | "money" | "pick"; options?: [value: string, label: string][]; /** Not shown until he adds it. */ off?: boolean; /** Its icon in the heading. Left out, it goes by kind. */ icon?: string; /** Adds the column up in the last row. */ sum?: (rows: T[]) => ReactNode; end?: boolean; /** Shown under the name on a phone. */ phone?: boolean };
/** What can be done to every picked row. `run` gives back what to say and, when it can be taken back, how. An empty answer means nothing changed and it said why itself. */
export type Done = { say: string; undo?: () => Promise<string | true> } | { bad: string } | null;
export type Bulk<T> = { fields: { key: string; label: string; type: "date" | "pick" | "text"; options?: [string, string][] }[]; set: (rows: T[], key: string, value: string) => Promise<Done>; acts?: { label: string; run: (rows: T[]) => Promise<Done> | Done }[] };
const BY_LABEL: Record<string, string> = { Contact: "person", Stage: "status", Next: "go", Phone: "phone", Where: "pin", Email: "mail", Website: "globe", "Follow up": "due", Notes: "text", Niche: "store", Source: "sign", Channel: "cast", "Last touch": "clock", Price: "money", Added: "cal" }, KIND_ICON: Record<string, string> = { number: "hash", date: "cal", pick: "list", text: "text" };
type Props<T> = {
  of: string; rows: T[]; cols: Col<T>[]; name: (r: T) => ReactNode; nameLabel: string; nameOf: (r: T) => string; search: (r: T) => string; href: (r: T) => string; many: [one: string, many: string]; /** Said after the count in the last row. */ note?: (rows: T[]) => ReactNode;
  presets: { name: string; view: Partial<View> }[]; start?: string | null; /** True once it's saved, or what went wrong. An empty answer means it was handled another way, like asking for the amount. */ onSave: (id: string, col: string, value: string) => Promise<string | true>; act?: (r: T) => ReactNode; none?: ReactNode; bulk?: Bulk<T>;
};
type At = { r: number; c: number };
const WIDE = 236;
/** Whether he got into the cell by clicking. The calendar opens for a click; from the keyboard he types the date. */
const via = { click: false };

export function Table<T extends { id: string }>({ of, rows, cols, name, nameLabel, nameOf, search, href, many, note, presets, start, onSave, act, none, bulk }: Props<T>) {
  const byKey = useMemo(() => new Map(cols.map(c => [c.key, c])), [cols]), base = useMemo(() => cols.filter(c => !c.off).map(c => c.key), [cols]);
  const presetView = useCallback((n: string) => { const p = presets.find(x => x.name === n); return p ? { ...EMPTY_VIEW, ...p.view } : null; }, [presets]);
  const [tab, setTab] = useState(start && presetView(start) ? start : presets[0].name), [view, setView] = useState<View>(() => presetView(start ?? "") ?? presetView(presets[0].name)!), [saved, setSaved] = useState<{ name: string; view: View }[]>([]);
  const [at, setAt] = useState<At | null>(null), [edit, setEdit] = useState<string | null>(null), [pop, setPop] = useState<"filter" | "cols" | "save" | null>(null), [drag, setDrag] = useState<{ key: string; to: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null), [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set()), anchor = useRef(0), [choosing, setChoosing] = useState(false);
  // The sidebar's rows are presets too, so picking one there changes the tab here.
  const [from, setFrom] = useState(start); if (from !== start) { setFrom(start); const v = presetView(start ?? presets[0].name); if (v) { setTab(start ?? presets[0].name); setView(v); setAt(null); setPicked(new Set()); } }
  useEffect(() => { let on = true; fetch(`/api/views?of=${of}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(d => { if (on && d) setSaved(d.views.map((v: { name: string; view: unknown }) => ({ name: v.name, view: cleanView(v.view) }))); }).catch(() => {}); return () => { on = false; }; }, [of]);

  const pickCols = view.cols, shown = useMemo(() => (pickCols ?? base).flatMap(k => byKey.get(k) ?? []), [pickCols, base, byKey]), keys = shown.map(c => c.key);
  const list = useMemo(() => apply(rows, view, (r, k) => (k === "name" ? nameOf(r) : byKey.get(k)?.get(r)), search), [rows, view, byKey, nameOf, search]);
  const original = saved.find(v => v.name === tab)?.view ?? presetView(tab) ?? EMPTY_VIEW, mine = saved.some(v => v.name === tab), changed = !same({ ...view, cols: view.cols ?? null }, { ...original, cols: original.cols ?? null });
  const chosen = useMemo(() => (picked.size ? list.filter(r => picked.has(r.id)) : []), [list, picked]), all = chosen.length > 0 && chosen.length === list.length;
  const put = (v: Partial<View>) => { setView(o => ({ ...o, ...v })); setAt(null); setEdit(null); };
  const go = (n: string, v: View) => { setTab(n); setView(v); setAt(null); setEdit(null); setPop(null); setPicked(new Set()); };

  const keepView = async (n: string) => {
    const label = n.trim(); if (!label) return; if (presets.some(p => p.name.toLowerCase() === label.toLowerCase())) { toast(`${label} is already a view here. Pick another name.`, { bad: true }); return; }
    const r = await fetch("/api/views", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ of, name: label, view }) }).catch(() => null); if (!r?.ok) { toast("That view didn't save. Try again.", { bad: true }); return; }
    setSaved(l => [...l.filter(v => v.name !== label), { name: label, view }].sort((a, b) => a.name.localeCompare(b.name))); setTab(label); setPop(null); toast(`${label} saved`);
  };
  const dropView = async () => { const was = saved.find(v => v.name === tab); if (!was) return; const r = await fetch("/api/views", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ of, name: tab, remove: true }) }).catch(() => null); if (!r?.ok) { toast("That view wasn't removed. Try again.", { bad: true }); return; } setSaved(l => l.filter(v => v.name !== was.name)); go(presets[0].name, presetView(presets[0].name)!); toast(`${was.name} removed`); };

  const save = useCallback(async (r: T, col: Col<T>, value: string) => {
    const before = String(col.get(r) ?? ""), v = value.trim(), day = col.edit === "date" ? before.slice(0, 10) : before; if (v === day) return;
    const ok = await onSave(r.id, col.key, v); if (ok !== true) { if (ok) toast(ok, { bad: true }); return; }
    toast(`${col.label} saved`, { act: "Undo", run: async () => { const back = await onSave(r.id, col.key, day); if (back !== true) toast(back, { bad: true }); } });
  }, [onSave]);

  // One cell is where he is. The grid holds the focus, so the keys keep working after every save.
  const last = useRef({ list, shown, at, edit }); useLayoutEffect(() => { last.current = { list, shown, at, edit }; });
  const focus = useCallback((p: At) => { setAt(p); requestAnimationFrame(() => { grid.current?.focus({ preventScroll: true }); grid.current?.querySelector(`[data-at="${p.r}:${p.c}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }); }, []);
  const pick = useCallback((r: number, c: number) => { const { shown: s, at: a, edit: e } = last.current; if (e !== null && a?.r === r && a.c === c) return; via.click = true; setAt({ r, c }); setEdit(c > 0 && s[c - 1]?.edit ? "" : null); if (!(c > 0 && s[c - 1]?.edit)) focus({ r, c }); }, [focus]);
  const done = useCallback((value: string | null, way: "down" | "across" | "back" | "stay") => {
    const { list: l, shown: s, at: a } = last.current; if (!a) return; setEdit(null);
    if (value !== null && l[a.r] && s[a.c - 1]) void save(l[a.r], s[a.c - 1], value);
    if (way === "stay") return; const n = way === "down" ? { r: Math.min(a.r + 1, l.length - 1), c: a.c } : way === "across" ? { r: a.r, c: Math.min(a.c + 1, s.length) } : way === "back" ? { r: a.r, c: Math.max(a.c - 1, 0) } : a; focus(n);
  }, [save, focus]);
  // Picking rows. Shift takes everything between the last one and this one.
  const tick = useCallback((i: number, through: boolean) => {
    const l = last.current.list; if (!l[i]) return; const from = Math.min(anchor.current, i), to = Math.max(anchor.current, i); if (!through) anchor.current = i;
    setPicked(o => { const n = new Set(o); if (through) for (let k = from; k <= to; k++) n.add(l[k].id); else if (!n.delete(l[i].id)) n.add(l[i].id); return n; });
  }, []);
  const keysDown = (e: Key<HTMLDivElement>) => {
    if (edit !== null || e.altKey || (e.target as HTMLElement) !== grid.current) return;
    if (bulk && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") { e.preventDefault(); setPicked(new Set(all ? [] : list.map(r => r.id))); return; }
    if (e.metaKey || e.ctrlKey) return;
    if (bulk && at && e.key === " ") { e.preventDefault(); tick(at.r, e.shiftKey); return; }
    if (bulk && at && e.shiftKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); const r = Math.max(0, Math.min(list.length - 1, at.r + (e.key === "ArrowDown" ? 1 : -1))); setPicked(o => new Set(o).add(list[at.r].id).add(list[r].id)); anchor.current = r; focus({ r, c: at.c }); return; }
    const a = at ?? { r: 0, c: 0 }, jk = a.c === 0 ? ({ j: "ArrowDown", k: "ArrowUp" } as Record<string, string>)[e.key] : undefined, move = ({ ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1], PageDown: [12, 0], PageUp: [-12, 0] } as Record<string, [number, number]>)[jk ?? e.key] ?? (e.key === "Tab" && at ? [0, e.shiftKey ? -1 : 1] : null);
    if (move) { if (e.key === "Tab" && (a.c + move[1] < 0 || a.c + move[1] > shown.length)) return; e.preventDefault(); focus(at ? { r: Math.max(0, Math.min(list.length - 1, a.r + move[0])), c: Math.max(0, Math.min(shown.length, a.c + move[1])) } : a); return; }
    if (!at) return; const col = shown[at.c - 1];
    if (e.key === "Enter") { e.preventDefault(); if (at.c === 0) grid.current?.querySelector<HTMLAnchorElement>(`[data-at="${at.r}:0"] a`)?.click(); else if (col?.edit) { via.click = false; setEdit(""); } return; }
    if (e.key === "Escape") { if (picked.size) { e.stopPropagation(); setPicked(new Set()); } else setAt(null); return; }
    if ((e.key === "Backspace" || e.key === "Delete") && col?.edit && col.edit !== "pick" && list[at.r]) { e.preventDefault(); void save(list[at.r], col, ""); return; }
    if (e.key.length === 1 && col?.edit && !["pick", "date"].includes(col.edit)) { e.preventDefault(); setEdit(e.key); }
  };

  const sortBy = (k: string) => put({ sort: view.sort?.col !== k ? { col: k, down: false } : view.sort.down ? null : { col: k, down: true } });
  const head = (e: Press<HTMLElement>, k: string) => {
    if (e.button !== 0) return; const x0 = e.clientX, i = keys.indexOf(k); let on = false, to = i;
    const move = (v: PointerEvent) => { if (!on && Math.abs(v.clientX - x0) < 6) return; on = true; const hs = [...grid.current!.querySelectorAll<HTMLElement>("[data-h]")]; to = hs.filter(h => { const r = h.getBoundingClientRect(); return h.dataset.h !== k && v.clientX > r.left + r.width / 2; }).length; setDrag({ key: k, to }); };
    const off = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", off); setDrag(null); };
    const up = () => { off(); if (!on) { sortBy(k); return; } if (to !== i) { const n = keys.filter(x => x !== k); n.splice(to, 0, k); put({ cols: n }); } };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", off);
  };
  const template = `${WIDE}px ${shown.map(c => `minmax(${c.w}px, ${c.w}fr)`).join(" ")}${act ? " 72px" : ""}`, width = WIDE + shown.reduce((n, c) => n + c.w, 0) + (act ? 72 : 0), arrow = (k: string) => view.sort?.col === k && <I n={view.sort.down ? "open" : "up"} />;
  const slot = drag ? keys.filter(k => k !== drag.key)[drag.to] ?? "end" : null;

  return <div className="tb">
    <div className="tb-bar">
      <div className="tb-tabs" role="tablist" aria-label="Views">{[...presets.map(p => ({ name: p.name, view: { ...EMPTY_VIEW, ...p.view } })), ...saved].map(v => <button key={v.name} type="button" role="tab" aria-selected={tab === v.name} onClick={() => go(v.name, v.view)}>{v.name}</button>)}</div>
      <label className="tb-q"><I n="find" /><input type="search" value={view.q} onChange={e => put({ q: e.target.value })} placeholder="Search" aria-label={`Search ${many[1]}`} /></label>{bulk && <button type="button" className="pbt tb-sel" aria-pressed={choosing} onClick={() => { setChoosing(c => !c); setPicked(new Set()); }}>{choosing ? "Done" : "Select"}</button>}
      <Pop open={pop === "filter"} onClose={() => setPop(null)} label="Filter" icon="filter" count={view.rules.length} onOpen={() => setPop("filter")}><Rules cols={cols} name={nameLabel} rows={rows} rules={view.rules} onChange={rules => put({ rules })} /></Pop>
      <Pop open={pop === "cols"} onClose={() => setPop(null)} label="Columns" icon="cols" onOpen={() => setPop("cols")}><p className="tb-ph">Drag a heading to move it</p>{cols.map(c => <label key={c.key} className="tb-ck"><input type="checkbox" checked={keys.includes(c.key)} onChange={e => put({ cols: e.target.checked ? [...keys, c.key] : keys.filter(k => k !== c.key) })} /><span>{c.label}</span></label>)}</Pop>
    </div>
    {(changed || mine || view.rules.length > 0) && <div className="tb-rules">
      {view.rules.map((r, i) => <button key={i} type="button" className="tb-chip" onClick={() => setPop("filter")}>{r.col === "name" ? nameLabel : byKey.get(r.col)?.label} <em>{Object.values(OPS).flat().find(o => o[0] === r.op)?.[1]}</em>{r.value ? ` ${r.value.split("|").map(v => byKey.get(r.col)?.options?.find(o => o[0].toLowerCase() === v.toLowerCase())?.[1] ?? v).join(", ")}` : ""}<i role="button" aria-label="Remove this filter" onClick={e => { e.stopPropagation(); put({ rules: view.rules.filter((_, x) => x !== i) }); }}><I n="x" /></i></button>)}
      <span className="tb-n">{list.length.toLocaleString("en-US")} {list.length === 1 ? many[0] : many[1]}</span>
      <div className="tb-keep">{changed && <button type="button" className="pbt" onClick={() => go(tab, original)}>Reset</button>}{changed && mine && <button type="button" className="pbt" onClick={() => void keepView(tab)}>Update {tab}</button>}{!changed && mine && <button type="button" className="pbt" onClick={() => void dropView()}>Remove view</button>}
        {changed && <Pop open={pop === "save"} onClose={() => setPop(null)} label="Save as a view" onOpen={() => setPop("save")}><form className="tb-save" onSubmit={e => { e.preventDefault(); void keepView(String(new FormData(e.currentTarget).get("n") ?? "")); }}><input name="n" autoFocus maxLength={40} placeholder="Pueblo cafes" aria-label="Name this view" /><button type="submit" className="pbt is-p">Save</button></form></Pop>}</div>
    </div>}
    <div className={"tb-g" + (drag ? " is-moving" : "") + (chosen.length || choosing ? " is-picking" : "") + (bulk ? " can-pick" : "")} ref={grid} role="grid" tabIndex={0} aria-label={many[1]} aria-rowcount={list.length} onKeyDown={keysDown} style={{ "--tb": template, "--tw": `${width}px` } as React.CSSProperties}>
      <div className="tb-r is-h" role="row"><span className="tb-c is-n" role="columnheader">{bulk && <button type="button" role="checkbox" className="tb-x" aria-checked={all ? true : chosen.length ? "mixed" : false} aria-label={`Pick every one of these ${many[1]}`} onClick={() => setPicked(new Set(all ? [] : list.map(r => r.id)))}><i /></button>}<button type="button" className="tb-nh" onClick={() => sortBy("name")}>{nameLabel}{arrow("name")}</button></span>{shown.map(c => <button key={c.key} type="button" role="columnheader" data-h={c.key} className={"tb-c" + (c.end ? " e" : "") + (drag?.key === c.key ? " is-up" : "") + (slot === c.key ? " is-slot" : "")} aria-sort={view.sort?.col === c.key ? view.sort.down ? "descending" : "ascending" : undefined} onPointerDown={e => head(e, c.key)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortBy(c.key); } }}><i className="k-i"><I n={c.icon ?? BY_LABEL[c.label] ?? KIND_ICON[c.kind] ?? "text"} /></i>{c.label}{arrow(c.key)}</button>)}{act && <span className={"tb-c" + (slot === "end" ? " is-slot" : "")} />}</div>
      {list.map((r, i) => <Line key={r.id} r={r} i={i} cols={shown} name={name} href={href} act={act} at={at?.r === i ? at.c : -1} edit={at?.r === i ? edit : null} pick={pick} done={done} tick={bulk ? tick : undefined} on={picked.has(r.id)} label={nameOf(r)} />)}
      {!list.length && <p className="tb-none">{rows.length ? <>Nothing matches. <button type="button" onClick={() => go(presets[0].name, presetView(presets[0].name)!)}>Show everything</button></> : none ?? "Nothing here yet."}</p>}
      {list.length > 0 && <div className="tb-r is-foot" role="row"><span className="tb-c is-n" role="gridcell">{list.length.toLocaleString("en-US")} {list.length === 1 ? many[0] : many[1]}{note?.(list)}</span>{shown.map(c => <span key={c.key} role="gridcell" className={"tb-c" + (c.end ? " e" : "")}>{c.sum?.(list)}</span>)}{act && <span className="tb-c" role="gridcell" />}</div>}
    </div>
    {bulk && chosen.length > 0 && <Many key={of} rows={chosen} bulk={bulk} many={many} onClear={() => { setChoosing(false); setPicked(new Set()); grid.current?.focus({ preventScroll: true }); }} />}
  </div>;
}

/** The bar that shows up once something is picked. */
function Many<T>({ rows, bulk, many, onClear }: { rows: T[]; bulk: Bulk<T>; many: [string, string]; onClear: () => void }) {
  const [open, setOpen] = useState(false), [key, setKey] = useState(bulk.fields[0].key), [v, setV] = useState(""), [busy, setBusy] = useState(false), f = bulk.fields.find(x => x.key === key)!;
  const tell = async (work: () => Promise<Done> | Done) => { setBusy(true); let r: Done; try { r = await work(); } catch { r = { bad: "That didn't save. Try again." }; } setBusy(false); if (!r) return; if ("bad" in r) { toast(r.bad, { bad: true }); return; } setOpen(false); setV(""); onClear(); const back = r.undo; toast(r.say, back ? { act: "Undo", run: async () => { const b = await back(); toast(b === true ? "Put back" : b, { bad: b !== true }); } } : {}); };
  return <div className="tb-many" role="toolbar" aria-label="Picked rows"><b>{rows.length.toLocaleString("en-US")} {rows.length === 1 ? many[0] : many[1]}</b>
    <Pop open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} label="Change"><form className="tb-mf" onSubmit={e => { e.preventDefault(); if (!busy && (f.type !== "pick" || v)) void tell(() => bulk.set(rows, key, v.trim())); }}>
      <select aria-label="What to change" value={key} onChange={e => { setKey(e.target.value); setV(""); }}>{bulk.fields.map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
      {f.type === "pick" ? <select aria-label={f.label} value={v} onChange={e => setV(e.target.value)}><option value="">Choose</option>{f.options?.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> : <input key={key} aria-label={f.label} type={f.type} value={v} onChange={e => setV(e.target.value)} placeholder="Leave empty to clear it" />}
      <button type="submit" className="pbt is-p" disabled={busy || (f.type === "pick" && !v)}>{busy ? "Saving" : `Change ${rows.length.toLocaleString("en-US")}`}</button></form></Pop>
    {bulk.acts?.map(a => <button key={a.label} type="button" className="pbt" disabled={busy} onClick={() => void tell(() => a.run(rows))}>{a.label}</button>)}
    <button type="button" className="pib" aria-label="Let go of them" onClick={onClear}><I n="x" /></button></div>;
}

type LineProps<T> = { r: T; i: number; cols: Col<T>[]; name: (r: T) => ReactNode; href: (r: T) => string; act?: (r: T) => ReactNode; at: number; edit: string | null; pick: (r: number, c: number) => void; done: (v: string | null, way: "down" | "across" | "back" | "stay") => void; tick?: (r: number, through: boolean) => void; on: boolean; label: string };
const Line = memo(function Line<T>({ r, i, cols, name, href, act, at, edit, pick, done, tick, on: held, label }: LineProps<T>) {
  return <div className={"tb-r" + (at >= 0 ? " is-on" : "") + (held ? " is-held" : "")} role="row" aria-selected={tick ? held : undefined}>
    <span className={"tb-c is-n" + (at === 0 ? " is-at" : "")} role="gridcell" data-at={`${i}:0`}>{tick && <button type="button" role="checkbox" className="tb-x" aria-checked={held} aria-label={`Pick ${label}`} tabIndex={-1} onClick={e => tick(i, e.shiftKey)}><i /></button>}<Link href={href(r)} prefetch={false} tabIndex={-1}>{name(r)}</Link><small className="tb-m">{cols.filter(c => c.phone).map(c => c.show?.(r) ?? c.get(r)).filter(Boolean).map((x, n) => <span key={n}>{x}</span>)}</small></span>
    {cols.map((c, n) => { const on = at === n + 1, v = c.get(r); return <span key={c.key} role="gridcell" data-at={`${i}:${n + 1}`} className={"tb-c" + (c.end ? " e" : "") + (c.edit ? " is-e" : "") + (on ? " is-at" : "")} onClick={() => pick(i, n + 1)}>
      {on && edit !== null ? <Editor col={c as Col<unknown>} value={edit || String(v ?? "")} typed={!!edit} done={done} /> : v === null || v === undefined || v === "" ? <i className="tb-z">{c.edit ? "Add" : ""}</i> : c.show?.(r) ?? <span className="tb-t">{v}</span>}</span>; })}
    {act && <span className="tb-c is-a">{act(r)}</span>}</div>;
}) as <T>(p: LineProps<T>) => ReactNode;

function Editor({ col, value, typed, done }: { col: Col<unknown>; value: string; typed: boolean; done: LineProps<unknown>["done"] }) {
  const [v, setV] = useState(col.edit === "date" ? value.slice(0, 10) : value), left = useRef(false), typing = useRef(false), el = useRef<HTMLInputElement & HTMLSelectElement>(null);
  useEffect(() => { const e = el.current; if (!e) return; e.focus(); if (col.edit === "pick" || (col.edit === "date" && via.click)) { try { e.showPicker(); } catch { /* needs a tap in some browsers */ } } else if (!typed) e.select(); else e.setSelectionRange?.(v.length, v.length); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const end = (x: string | null, way: "down" | "across" | "back" | "stay") => { if (left.current) return; left.current = true; done(x, way); };
  const keys = (e: Key) => { typing.current = true; e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); end(v, "down"); } else if (e.key === "Tab") { e.preventDefault(); end(v, e.shiftKey ? "back" : "across"); } else if (e.key === "Escape") { e.preventDefault(); left.current = true; done(null, "across"); } };
  if (col.edit === "pick") return <select ref={el} className="tb-i" aria-label={col.label} value={v} onChange={e => { setV(e.target.value); end(e.target.value, "stay"); }} onBlur={() => end(null, "stay")} onKeyDown={keys}>{!col.options?.some(o => o[0] === v) && <option value={v}>{v || "Choose"}</option>}{col.options?.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
  return <input ref={el} className="tb-i" aria-label={col.label} type={col.edit === "date" ? "date" : "text"} inputMode={col.edit === "money" ? "decimal" : col.edit === "tel" ? "tel" : col.edit === "email" ? "email" : undefined} value={v} onChange={e => { setV(e.target.value); if (col.edit === "date" && !typing.current && e.target.value) end(e.target.value, "stay"); }} onBlur={() => end(v, "stay")} onKeyDown={keys} />;
}

export function Pop({ open, onOpen, onClose, label, icon, count, children }: { open: boolean; onOpen: () => void; onClose: () => void; label: string; icon?: string; count?: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onClose(); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("pointerdown", out); window.addEventListener("keydown", esc, true); return () => { window.removeEventListener("pointerdown", out); window.removeEventListener("keydown", esc, true); }; }, [open, onClose]);
  return <div className="tb-p" ref={box}><button type="button" className="pbt" aria-expanded={open} onClick={() => (open ? onClose() : onOpen())}>{icon && <I n={icon} />}<span>{label}</span>{count ? <em>{count}</em> : null}</button>{open && <div className="tb-pop" role="dialog" aria-label={label}>{children}</div>}</div>;
}

function Rules<T>({ cols, name, rows, rules, onChange }: { cols: Col<T>[]; name: string; rows: T[]; rules: Rule[]; onChange: (r: Rule[]) => void }) {
  const kind = (k: string): Kind => cols.find(c => c.key === k)?.kind ?? "text", set = (i: number, r: Partial<Rule>) => onChange(rules.map((x, n) => (n === i ? { ...x, ...r } : x)));
  const choices = (k: string): [string, string][] => { const c = cols.find(x => x.key === k); if (!c) return []; if (c.options) return c.options; return [...new Set(rows.map(r => String(c.get(r) ?? "")).filter(Boolean))].sort().slice(0, 60).map(v => [v, v]); };
  return <div className="tb-f">{!rules.length && <p className="tb-ph">Show only the rows you want</p>}
    {rules.map((r, i) => { const ops = OPS[kind(r.col)], needs = ops.find(o => o[0] === r.op)?.[2]; return <div key={i} className="tb-fr">
      <select aria-label="Column" value={r.col} onChange={e => set(i, { col: e.target.value, op: OPS[kind(e.target.value)][0][0], value: "" })}><option value="name">{name}</option>{cols.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
      <select aria-label="Rule" value={r.op} onChange={e => set(i, { op: e.target.value })}>{ops.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      {needs ? kind(r.col) === "pick" ? <select aria-label="Value" value={r.value ?? ""} onChange={e => set(i, { value: e.target.value })}><option value="">Choose</option>{(r.value ?? "").includes("|") && <option value={r.value}>{r.value!.split("|").join(", ")}</option>}{choices(r.col).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> : <input aria-label="Value" autoFocus={!r.value} inputMode={kind(r.col) === "number" ? "decimal" : undefined} value={r.value ?? ""} onChange={e => set(i, { value: e.target.value })} placeholder={kind(r.col) === "number" ? "500" : "Pueblo"} /> : <span />}
      <button type="button" className="pib" aria-label="Remove this filter" onClick={() => onChange(rules.filter((_, n) => n !== i))}><I n="x" /></button></div>; })}
    <button type="button" className="pbt" onClick={() => onChange([...rules, { col: "name", op: "has", value: "" }])}><I n="plus" />Add a filter</button></div>;
}
