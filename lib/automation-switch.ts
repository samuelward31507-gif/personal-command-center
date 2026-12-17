import type { NeonQueryFunction } from "@neondatabase/serverless";

export const LOOP_KEYS = ["loop1", "loop2", "loop3", "loop4", "loop5", "loop6", "loop7", "loop8", "loop9"] as const;
export type SwitchKey = "all" | (typeof LOOP_KEYS)[number];
export const isSwitchKey = (k: unknown): k is SwitchKey => k === "all" || (LOOP_KEYS as readonly string[]).includes(String(k));

/** Every switch for an owner. Missing rows are ON, so loops start on. */
export async function readSwitches(sql: NeonQueryFunction<false, false>, owner: string): Promise<Record<SwitchKey, boolean>> {
  const out = Object.fromEntries((["all", ...LOOP_KEYS] as SwitchKey[]).map(k => [k, true])) as Record<SwitchKey, boolean>;
  const rows = await sql`SELECT key, enabled FROM public.automation_switches WHERE owner_id = ${owner}`.catch(() => []) as { key: string; enabled: boolean }[];
  for (const r of rows) if (isSwitchKey(r.key)) out[r.key] = r.enabled;
  return out;
}

/** The guard every automatic send checks first: the global switch and the loop's own switch must both be on. */
export async function loopAllowed(sql: NeonQueryFunction<false, false>, owner: string, loop: (typeof LOOP_KEYS)[number]): Promise<boolean> {
  const s = await readSwitches(sql, owner);
  return s.all && s[loop];
}
