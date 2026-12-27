"use client";

// A client's own workflows on their page. One press gives them a copy, in Shadow, with what's already on file filled in.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CLIENT_SAYS } from "@/lib/blueprints";
import type { BlueprintRow, Desk } from "@/lib/blueprints-db";
import { LEVEL_NAME, type Level } from "@/lib/flows";
import { getDesk, Waiting } from "../automations/blueprints";
import { bp, deployNow, Mode } from "../automations/kit";
import { I, Sec } from "../pro";
import { toast } from "../toast";

export function ClientFlows({ client, name }: { client: string; name: string }) {
  const router = useRouter(), [d, setD] = useState<Desk | null>(null), [busy, setBusy] = useState("");
  const load = useCallback(async () => { const r = await getDesk(client); if (!("error" in r)) setD(r); }, [client]);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  if (!d?.clients.length) return null; const live = d.flows.filter(f => f.level === "approval" || f.level === "auto").length;
  const deploy = async (b: BlueprintRow) => {
    setBusy(b.id); const r = await deployNow(client, b.id); setBusy(""); if ("finish" in r) { router.push(r.finish); return; } if ("error" in r) { toast(r.error, { bad: true }); return; } toast(`${b.name} is in Shadow for ${name}`); await load();
  };
  const level = async (id: string, what: string, l: Level) => { const r = await bp({ action: "level", client, id, level: l }) as { error?: string }; if (r.error) { toast(r.error, { bad: true }); return; } toast(`${what} is ${l === "off" ? "off" : `on ${LEVEL_NAME[l]}`}`); await load(); };
  return <Sec title="Workflows" say={d.flows.length ? `${d.flows.length} deployed${live ? `, ${live} live` : ""}` : undefined}>
    {d.waiting.map(m => <Waiting key={m.id} m={m} bare onDone={load} />)}
    <ul className="bp-c">{d.blueprints.map(b => { const f = d.flows.find(x => x.blueprintId === b.id); return <li key={b.id} className={f && (f.level === "approval" || f.level === "auto") ? "is-on" : ""}><I n={CLIENT_SAYS[b.trigger].icon} /><span><b>{b.name}</b><small>{f ? f.last ? f.said : f.ready ? "Nothing has set it off yet" : "No business number yet" : b.line}</small></span>
      {f ? <Mode name={b.name} level={f.level} onPick={l => void level(f.id, b.name, l)} /> : <button type="button" className="pbt" disabled={!!busy} onClick={() => void deploy(b)}>{busy === b.id ? "Deploying" : "Deploy"}</button>}</li>; })}</ul></Sec>;
}
