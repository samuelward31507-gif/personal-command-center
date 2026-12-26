// Email list hook for the website signups. Off until AUDIENCEFUL_API_KEY is set on the server (key scope: people:write).
// Email address and a tag only: never phone numbers. Same email twice merges on their side, and tags add up.
// trigger_automations is off by default at Audienceful; without it people are added and no welcome sequence starts.
export type ListResult = "added" | "off" | "failed";
export const audiencefulBody = (email: string, tag: string) => ({ email, tags: [tag], trigger_automations: true });

export async function forwardToAudienceful(email: string, tag: string): Promise<ListResult> {
  const key = process.env.AUDIENCEFUL_API_KEY?.trim();
  if (!key) return "off";
  try {
    const r = await fetch("https://api.audienceful.com/v2/people", {
      method: "POST", headers: { "X-Api-Key": key, "Content-Type": "application/json" },
      body: JSON.stringify(audiencefulBody(email, tag)), signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.error("Audienceful refused a signup", { status: r.status });
    return r.ok ? "added" : "failed";
  } catch (e) { console.error("Audienceful unreachable", { name: e instanceof Error ? e.name : typeof e }); return "failed"; }
}

/** The line about it in Sam's alert. */
export const listLine = (r: ListResult) => r === "added" ? "Added to Audienceful with automations on." : r === "failed" ? "Audienceful did NOT take them. Add them by hand." : "Not sent to Audienceful: no API key set yet.";
