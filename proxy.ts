import { auth } from "@/lib/auth/server";

export default auth.middleware({ loginUrl: "/sign-in" });

export const config = {
  // "/" renders the home dashboard and fetches private business data
  // (contacts, deals, tasks, finance, calendar) client-side; it must be
  // gated the same way every /crm/* page already is, so a signed-out
  // visitor is sent to /sign-in instead of seeing a dashboard shell with
  // failed data fetches.
  // The one exception is the finished homepage pictures and films in public/crm/mockups:
  // the client sees theirs on the page where they sign, and they're never signed in.
  matcher: ["/", "/crm", "/crm/((?!mockups/[a-z0-9-]+\\.(?:jpg|mp4)$).*)"],
};
