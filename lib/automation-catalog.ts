// Everything Cinder builds for a business (the same 32 as cinderrevenue.com/everything), as switches in Settings.
// The owner turns each one on or off; `needs` names the connection it can't run without. Shared by the app and the server.

export type AutoNeed = "number" | "calendar" | "quickbooks" | "reviewLink" | "payLink" | "sam";
export type AutoItem = { key: string; name: string; does: string; needs?: AutoNeed; switch?: true };
// switch: the server checks this one before it sends anything (lib/*-run.ts), so turning it off really stops it.
export const SWITCHED = ["referrals", "winbacks", "answering", "booking", "reminders", "job_updates", "follow_up", "invoices", "reviews", "service_reminders"];
export type AutoGroup = { key: string; name: string; items: AutoItem[] };

export const AUTOMATIONS: AutoGroup[] = [
  { key: "front", name: "Front desk", items: [
    { key: "answering", name: "Answering", does: "Cinder replies to missed calls, texts and new form leads.", needs: "number" },
    { key: "phone_agent", name: "Phone agent", does: "A voice assistant picks up when you can't.", needs: "sam" },
    { key: "web_chat", name: "Website chat", does: "Visitors get an answer while they're still on the page." },
    { key: "dms", name: "Messages and DMs", does: "Facebook, Instagram and Google messages, answered.", needs: "sam" },
    { key: "vetting", name: "Lead vetting", does: "The serious ones reach you first." },
    { key: "after_hours", name: "After hours", does: "Nights and weekends, covered.", needs: "number" },
  ] },
  { key: "calendar", name: "Calendar", items: [
    { key: "booking", name: "Booking", does: "Serious leads land on your calendar and show up.", needs: "calendar" },
    { key: "reminders", name: "Reminders", does: "Fewer no-shows.", needs: "number" },
    { key: "dispatch", name: "Scheduling and dispatch", does: "The right crew on the right job." },
    { key: "job_updates", name: "Job updates", does: "Customers know when you're coming.", needs: "number" },
  ] },
  { key: "quotes", name: "Quotes", items: [
    { key: "estimates", name: "Estimates", does: "The estimate goes out the same day." },
    { key: "proposals", name: "Proposals", does: "A proposal that looks like you spent an hour on it." },
    { key: "follow_up", name: "Follow-up", does: "Cinder follows up on quiet leads, open quotes and overdue invoices.", needs: "number" },
  ] },
  { key: "money", name: "Money", items: [
    { key: "invoices", name: "Invoices", does: "Cinder applies late fees when you have them set up." },
    { key: "bookkeeping", name: "Bookkeeping prep", does: "Receipts sorted before your accountant asks.", needs: "quickbooks" },
  ] },
  { key: "after", name: "After the job", items: [
    { key: "reviews", name: "Reviews", does: "Every happy customer gets asked for a review.", needs: "reviewLink" },
    { key: "review_replies", name: "Review replies", does: "Every review gets a reply.", needs: "sam" },
    { key: "winbacks", name: "Win-backs", does: "About a year after their job, past customers who agreed to offers get a check-in text from you. Starts off. Turn it on when you want it.", needs: "number" },
    { key: "service_reminders", name: "Service reminders", does: "Cinder reminds customers about service-plan visits and repeat service.", needs: "number" },
    { key: "referrals", name: "Referrals", does: "Ten days after you record a job as done, customers who agreed to offers get one text asking who else could use you. Starts off. Turn it on when you want it.", needs: "number" },
    { key: "campaigns", name: "Email and text campaigns", does: "Your own list, put to work." },
  ] },
  { key: "found", name: "Getting found", items: [
    { key: "website", name: "Website", does: "A site that turns visitors into booked jobs.", needs: "sam" },
    { key: "local_search", name: "Local search", does: "Your Google profile, kept current.", needs: "sam" },
    { key: "photo_posts", name: "Job photos to posts", does: "Finished jobs turn into posts.", needs: "sam" },
  ] },
  { key: "team", name: "Team and office", items: [
    { key: "hiring", name: "Hiring", does: "Applicants screened before you pick up the phone.", needs: "sam" },
    { key: "team_assistant", name: "Team assistant", does: "Your crew asks, your own playbook answers.", needs: "sam" },
    { key: "field_notes", name: "Field notes", does: "Talk for a minute, get the job notes written." },
    { key: "reports", name: "Reports", does: "Your numbers, every Monday." },
    { key: "call_review", name: "Call review", does: "Every call read, the ones that matter flagged.", needs: "sam" },
  ] },
  { key: "custom", name: "Custom", items: [
    { key: "custom_agents", name: "Custom agents", does: "An agent built for one job in your business.", needs: "sam" },
    { key: "connections", name: "Tool connections", does: "Your calendar, your books and your lead sources, wired together." },
    { key: "custom_builds", name: "Custom builds", does: "If it doesn't need a person, it can be built.", needs: "sam" },
  ] },
];

export const AUTO_KEYS: string[] = AUTOMATIONS.flatMap(g => g.items.map(i => i.key));

/** The switches stored as the keys turned off, so anything new starts on. */
export function readAutoOff(v: unknown): Set<string> {
  return new Set(String(v ?? "").split(",").map(s => s.trim()).filter(k => AUTO_KEYS.includes(k)));
}
/** Whether the module an automation belongs to is part of this client's plan. */
export function inModule(setup: Record<string, unknown> | null | undefined, key: string): boolean {
  const g = AUTOMATIONS.find(g => g.items.some(i => i.key === key));
  return !g || readModules(setup).has(g.key);
}
/** Switches that start off: they text people who didn't just ask for something (past customers), so the owner turns them on. */
export const OPT_IN = ["winbacks", "referrals"];
export function readAutoOn(v: unknown): Set<string> {
  return new Set(String(v ?? "").split(",").map(s => s.trim()).filter(k => OPT_IN.includes(k)));
}
export const autoOn = (setup: Record<string, unknown> | null | undefined, key: string) =>
  !inModule(setup, key) ? false : OPT_IN.includes(key) ? readAutoOn(setup?.auto_on).has(key) : !readAutoOff(setup?.auto_off).has(key);

/**
 * Modules: what this client bought, one per group above. Empty means everything (every business made before modules).
 * A module that's off hides its places in the sidebar and its automations stop counting as running.
 */
export const MODULES = ["front", "calendar", "quotes", "money", "after", "found", "team", "custom"] as const;
export function readModules(setup: Record<string, unknown> | null | undefined): Set<string> {
  const v = String(setup?.modules ?? "").split(",").map(s => s.trim()).filter(k => (MODULES as readonly string[]).includes(k));
  if (v.length) return new Set(v);
  // A restaurant or barbershop with nothing set yet starts with its own kind's modules, not everything.
  const n = String(setup?.niche ?? "");
  return new Set(n && n !== "trades" && NICHE_MODULES[n] ? NICHE_MODULES[n] : MODULES);
}

/** Starting modules per kind of business (kept here, not imported, so this file stays dependency-free). */
const NICHE_MODULES: Record<string, string[]> = {
  restaurant: ["front", "calendar", "money", "after", "found"], barber: ["front", "calendar", "money", "after", "found"],
  salon: ["front", "calendar", "money", "after", "found"], storefront: ["front", "calendar", "money", "after", "found"],
};
