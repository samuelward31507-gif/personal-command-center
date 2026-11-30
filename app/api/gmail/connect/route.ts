import { randomBytes } from "node:crypto";
import { getAllowedSession } from "@/lib/auth/server";
import { authUrl, gmailConfigured, gmailOrigin } from "@/lib/gmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: send the signed-in owner to Google to allow sending from their inbox (gmail.send only). */
export async function GET(req: Request) {
  const origin = gmailOrigin(new URL(req.url).origin);
  // Start on the callback host so the browser returns the same session and state cookies.
  const host = req.headers.get("host")?.toLowerCase() || new URL(req.url).host;
  if (process.env.VERCEL_ENV === "production" && host !== new URL(origin).host) {
    return Response.redirect(new URL("/api/gmail/connect", origin), 302);
  }
  const r = await getAllowedSession();
  if (!r?.data?.session || !r?.data?.user?.id) return Response.redirect(new URL("/crm/email?gmail=signin", origin), 302);
  if (!gmailConfigured()) return Response.redirect(new URL("/crm/email?gmail=not-configured", origin), 302);
  const state = randomBytes(24).toString("base64url");
  return new Response(null, { status: 302, headers: {
    Location: authUrl(origin, state),
    "Set-Cookie": `cinder_gmail_state=${state}; Path=/api/gmail; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
}
