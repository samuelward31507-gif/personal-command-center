import { e164 } from "@/lib/missed-call";
import { readTwilioRequest, twilioConfigured } from "@/lib/twilio";
import { neon } from "@neondatabase/serverless";
import { clientByNumber, clientVoicemail } from "@/lib/client-runtime-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/twilio/voicemail — Twilio's transcription of a client's voicemail. Signed like every Twilio webhook. */
export async function POST(request: Request) {
  if (!twilioConfigured()) return new Response("Not configured", { status: 503 });
  const p = await readTwilioRequest(request);
  if (!p) return new Response("Forbidden", { status: 403 });
  if (p.TranscriptionStatus !== "completed" || !process.env.DATABASE_URL) return new Response(null, { status: 204 });
  const sql = neon(process.env.DATABASE_URL);
  const client = await clientByNumber(sql, p.To ?? "").catch(() => null);
  const caller = e164(p.From ?? "");
  if (client && caller) await clientVoicemail(sql, client, caller, p.TranscriptionText ?? "").catch(e => console.error("Voicemail failed", e));
  return new Response(null, { status: 204 });
}
