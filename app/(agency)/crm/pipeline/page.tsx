"use client";

import { useEffect, useState } from "react";
import DealsBoard from "./deals-board";
import { WebsiteBoard } from "./website-board";

/** Deals: website mockups first, since that's what Sam sells. The automation deals keep their own board. */
export default function PipelinePage() {
  const [view, setView] = useState<"websites" | "automations" | null>(null);
  useEffect(() => { const p = new URLSearchParams(window.location.search); setView(p.get("view") === "automations" || p.get("new") === "1" || p.has("deal") ? "automations" : "websites"); }, []);
  const go = (v: "websites" | "automations") => { setView(v); window.history.replaceState(null, "", v === "automations" ? "?view=automations" : window.location.pathname); };
  if (!view) return null;
  return view === "websites" ? <WebsiteBoard onAutomations={() => go("automations")} /> : <DealsBoard onWebsites={() => go("websites")} />;
}
