"use client";

// Website mockups inside the Pipeline's Interested column: a cover, the walkthrough video and the live demo link.
// They live in website_leads (the mockup pipeline). This is a second view of the same rows, so moving one here moves it there.
import { I } from "../../ui/icon-set";
import { keepLeads, keptLeads } from "../kept";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cleanLink, stageLabel } from "@/lib/mockups";
import { STAGE_DAYS, type StageDays } from "@/lib/workspace";
import "./mockup-cards.css";

export type Mockup = { id: string; said_no?: boolean; wrote_back?: boolean; name: string; company: string; stage: string; notes: string; mockup_link: string; mockup_video?: string; mockup_cover?: string; website_price: number | string | null; stage_changed_at?: string; stuck_at?: string | null; nurture_status?: string; resurface_at?: string | null; contact_id?: string | null; source?: string; origin?: string | null; partner_name?: string | null; received?: number | string; card_on_file_at?: string | null; paid_at?: string | null; last_view_at?: string | null; view_opens?: number; mockup_due_at?: string | null; lost_reason?: string; signed_at?: string | null };
/** Still being won: these sit in Interested. Paid, live and lost ones stay on the Mockups page. */
export const isInterested = (m: { stage: string }) => ["booked", "in_progress", "sent", "approved"].includes(m.stage);
const STEPS = ["in_progress", "sent", "approved"] as const;
const usd = (n: number | string | null) => n == null || n === "" ? "" : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const host = (u: string) => { try { return new URL(u).hostname; } catch { return ""; } };
const days = (iso?: string) => iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0;

export function useMockups(keep: (m: { stage: string }) => boolean = isInterested) {
  const [mockups, setMockups] = useState<Mockup[]>(() => keptLeads().filter(keep));
  const [ready, setReady] = useState(mockups.length > 0);
  const [error, setError] = useState(""), [limits, setLimits] = useState<StageDays>(STAGE_DAYS);
  const load = useCallback(async () => {
    try { const r = await fetch("/api/mockups", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); keepLeads(d.leads ?? []); if (d.stageDays) setLimits(d.stageDays); setMockups((d.leads ?? []).filter(keep)); setError(d.ready === false ? d.error : ""); }
    catch { setError("Couldn't load your website mockups. Refresh to try again."); }
    finally { setReady(true); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { void load(); }, [load]);
  const post = async (body: Record<string, unknown>) => {
    setError("");
    try {
      const r = await fetch("/api/mockups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || "Couldn't save."); return false; }
      await load(); return true;
    } catch { setError("Couldn't save. Check your connection and try again."); return false; }
  };
  return { mockups, setMockups, ready, limits, error, setError, post, load };
}
