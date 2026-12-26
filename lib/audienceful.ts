// Newsletter hook. Does nothing until AUDIENCEFUL_API_KEY is set on the server. Email address and a tag only: never phone numbers.
export async function forwardToAudienceful(email: string, tag: string): Promise<boolean> {
  const key = process.env.AUDIENCEFUL_API_KEY?.trim();
  if (!key) return false;
  try {
    const r = await fetch("https://app.audienceful.com/api/people/", {
      method: "POST", headers: { "X-Api-Key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, tags: tag }), signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) console.error("Audienceful refused a signup", { status: r.status });
    return r.ok;
  } catch (e) { console.error("Audienceful unreachable", { name: e instanceof Error ? e.name : typeof e }); return false; }
}
