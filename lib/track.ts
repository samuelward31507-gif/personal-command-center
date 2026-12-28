// Where a lead came from, what they said, and what happened to their mockup. Pure: only names and rules. Shared by the funnels, the drawers and Grok's API.
export const NICHE_TRACKS = { track_1_ironworks_gates: "Ironworks & Gates", track_2_docks_seawalls: "Docks & Seawalls" } as const;
export const SCRIPTS = { hormozi_v1_dec31: "Hormozi v1, Dec 31", hormozi_v1_jan1: "Hormozi v1, Jan 1" } as const;
export const SOURCES = { csv_batch: "CSV batch", fb_group_post: "FB group post", partner_referral: "Partner referral", inbound_web: "Inbound web", manual_call: "Manual call" } as const;
export const SOURCE_CHANNELS = { cold_email: "Email", instagram_dm: "Instagram", facebook_dm: "Facebook", facebook_group: "Facebook group", tiktok_dm: "TikTok", cold_call: "Cold call" } as const;
export type NicheTrack = keyof typeof NICHE_TRACKS; export type Script = keyof typeof SCRIPTS; export type LeadSource = keyof typeof SOURCES; export type SourceChannel = keyof typeof SOURCE_CHANNELS;
const has = <T extends object>(o: T, v: unknown): v is keyof T => typeof v === "string" && Object.hasOwn(o, v);
export const isTrack = (v: unknown): v is NicheTrack => has(NICHE_TRACKS, v), isScript = (v: unknown): v is Script => has(SCRIPTS, v), isSource = (v: unknown): v is LeadSource => has(SOURCES, v), isSourceChannel = (v: unknown): v is SourceChannel => has(SOURCE_CHANNELS, v);

export type Track = { campaign_id: string; niche_track: NicheTrack | ""; script_version: Script | ""; lead_source: LeadSource | ""; source_channel: SourceChannel | "" };
/** Only values from the lists above get through. Anything else is left empty rather than guessed. */
export function cleanTrack(input: unknown): Partial<Track> {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>, out: Partial<Track> = {};
  if (typeof o.campaign_id === "string") out.campaign_id = o.campaign_id.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 80);
  if (o.niche_track === "" || isTrack(o.niche_track)) out.niche_track = o.niche_track; if (o.script_version === "" || isScript(o.script_version)) out.script_version = o.script_version;
  if (o.lead_source === "" || isSource(o.lead_source)) out.lead_source = o.lead_source; if (o.source_channel === "" || isSourceChannel(o.source_channel)) out.source_channel = o.source_channel;
  return out;
}
/** The track a niche belongs to, from its own words. Empty when it isn't one of the two. */
export function trackOf(niche: string): NicheTrack | "" {
  if (/\b(dock|docks|seawalls?|sea walls?|bulkheads?|boat ?lifts?|marine construction|piers?)\b/i.test(niche)) return "track_2_docks_seawalls";
  return /\b(iron ?works?|wrought iron|ornamental iron|gates?|railings?|metal fabricat\w*)\b/i.test(niche) ? "track_1_ironworks_gates" : "";
}
/** Where an older contact came from, read from the source the CRM already saved on them. Empty when it doesn't say. */
export function sourceOf(saved: string): LeadSource | "" {
  const t = saved.toLowerCase().trim(); if (!t) return "";
  if (/facebook group|fb group/.test(t)) return "fb_group_post"; if (/referr|partner/.test(t)) return "partner_referral"; if (/^website|inbound|demo|cal\.com|calendly|offer page|booked/.test(t)) return "inbound_web";
  if (/csv|import|lead finder|hiring|list|batch/.test(t)) return "csv_batch"; return /\bcall/.test(t) ? "manual_call" : "";
}
export const channelOf = (c: string): SourceChannel | "" => (({ email: "cold_email", instagram: "instagram_dm", facebook: "facebook_dm", facebook_group: "facebook_group", tiktok: "tiktok_dm", call: "cold_call" }) as Record<string, SourceChannel>)[c] ?? "";
export const trackLine = (t: Partial<Track>) => [t.lead_source && SOURCES[t.lead_source], t.source_channel && SOURCE_CHANNELS[t.source_channel], t.script_version && SCRIPTS[t.script_version], t.niche_track && NICHE_TRACKS[t.niche_track]].filter(Boolean).join(", ");
