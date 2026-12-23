import type { Sql } from "@/lib/bots-db";
import { getHealth, getModes } from "@/lib/bots-db";
import { JOBS } from "@/lib/bots";
import { compareVersions, funnel, groupBy, readyForAuto } from "@/lib/numbers";
import { loadNumbers } from "@/lib/numbers-db";

/** One answer for both the page and Grok, so they can never disagree. */
export async function numbersView(sql: Sql, owner: string, days: number) {
  const [d, modes, health] = await Promise.all([loadNumbers(sql, owner, days), getModes(sql, owner), getHealth(sql, owner)]);
  const { people, ...rest } = d, versions = groupBy(people, "variant");
  return { days, ...rest, funnel: funnel(people), channels: groupBy(people, "channel"), niches: groupBy(people, "niche").slice(0, 12), versions: versions.slice(0, 10), verdict: compareVersions(versions),
    readyForAuto: d.decisions.filter(x => readyForAuto(x, modes[x.job] ?? "ask", !!JOBS.find(j => j.key === x.job)?.locked)).map(x => x.job), health };
}
export type NumbersView = Awaited<ReturnType<typeof numbersView>>;
