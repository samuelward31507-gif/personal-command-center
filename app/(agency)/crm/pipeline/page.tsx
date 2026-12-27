"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DealsBoard from "./deals-board";
import { WebsiteBoard } from "./website-board";

/** Deals: website mockups first, since that's what Sam sells. The automation deals keep their own board. */
function Pipeline() {
  const p = useSearchParams(), router = useRouter(), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []); // eslint-disable-line react-hooks/set-state-in-effect -- the boards read the browser's own storage
  if (!ready) return null;
  return p.get("view") === "automations" || p.get("new") === "1" || p.has("deal") ? <DealsBoard onWebsites={() => router.push("/crm/pipeline")} /> : <WebsiteBoard key={(p.get("client") ?? "") + (p.get("view") ?? "")} view={p.get("view") ?? ""} onAutomations={() => router.push("/crm/pipeline?view=automations")} />;
}
export default function PipelinePage() { return <Suspense><Pipeline /></Suspense>; }
