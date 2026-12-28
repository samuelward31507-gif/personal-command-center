"use client";

// Put a real picture on someone: tap their mark, choose a file, or copy a picture and paste it. It's cropped square and shrunk here, so only a small image is ever sent.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePicture, loadPictures } from "../../ui/pictures";
import { I, Th } from "../pro";
import { toast } from "../toast";

const SIDE = 256;
async function small(file: Blob): Promise<string> {
  const img = await createImageBitmap(file), side = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = Math.min(SIDE, side); const x = c.getContext("2d")!; x.imageSmoothingQuality = "high";
  // A tall photo is usually a person, so keep more of the top. White goes behind a see-through logo, or a dark one would vanish.
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, (img.width - side) / 2, (img.height - side) * .3, side, side, 0, 0, c.width, c.height); img.close();
  return c.toDataURL("image/jpeg", .88).split(",")[1];
}
/** With a picture it sits beside their name. Without one it's a plain line in their details, never an empty circle. */
export function FacePicker({ id, name, row }: { id: string; name: string; row?: boolean }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), file = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), mine = usePicture(name)?.includes("contact=");
  const send = useCallback(async (body: Record<string, unknown>, say: string) => { setBusy(true); const r = await fetch("/api/pictures", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contact: id, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined; setBusy(false); if (!r?.ok) { toast(j?.error || "That picture didn't save. Try again.", { bad: true }); return; } setOpen(false); await loadPictures(true); toast(say); }, [id]);
  const put = useCallback(async (f?: Blob | null) => { if (!f) return; let data = ""; try { data = await small(f); } catch { toast("That doesn't look like a picture. Use a PNG, JPEG or WebP.", { bad: true }); return; } await send({ data }, "Picture saved"); }, [send]);
  useEffect(() => {
    if (!open) return;
    const paste = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].find(x => x.type.startsWith("image/")); if (f) { e.preventDefault(); void put(f); } }, out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    window.addEventListener("paste", paste); window.addEventListener("pointerdown", out); window.addEventListener("keydown", esc, true); return () => { window.removeEventListener("paste", paste); window.removeEventListener("pointerdown", out); window.removeEventListener("keydown", esc, true); };
  }, [open, put]);
  if (!!mine === !!row) return null;
  return <div className={"fcp" + (row ? " is-row" : "")} ref={box} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void put(e.dataTransfer.files[0]); }}>
    <button type="button" className="fcp-b" aria-label={mine ? `Change ${name}'s picture` : `Add a picture of ${name}`} aria-expanded={open} onClick={() => setOpen(o => !o)}>{row ? "Add a picture" : <Th name={name} solo />}</button>
    {open && <div className="tb-pop fcp-p" role="dialog" aria-label="Their picture"><button type="button" disabled={busy} onClick={() => file.current?.click()}><I n="plus" />{busy ? "Saving" : "Choose a picture"}</button>{mine && <button type="button" disabled={busy} onClick={() => void send({ remove: true }, "Picture removed")}><I n="x" />Take it off</button>}<p>Or copy one and paste it here.</p></div>}
    <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { void put(e.target.files?.[0]); e.target.value = ""; }} /></div>;
}
