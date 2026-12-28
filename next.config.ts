import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdfkit"],
  // The names people type, and the screens that were folded into another one. The query comes along, so an old link to a deal still opens that deal.
  // Only the bare address moves: /crm/deals/<id> is a real page.
  redirects: async () => [
    // The two short addresses he types.
    { source: "/funnels", destination: "/crm/funnels", permanent: false }, { source: "/automations", destination: "/crm/automations", permanent: false },
    ...[
    ["deals", "pipeline"], ["calls", "call"], ["companies", ""], ["money", "finance"], ["mockups", "pipeline"],
    ["referrals/mockups", "pipeline"], ["pipeline/compare", "pipeline"], ["flow", ""], ["flow/:id", "client/:id"], ["outreach", ""], ["outbound", ""], ["linkedin", ""],
    ["outreach-desk", "messages?write=1"], ["outreach-desk/handoff", "messages?write=1"], ["relationships", "needs-you"], ["intelligence", "needs-you"], ["workforce", "bots"],
    ["partners", "referrals"], ["groups", "content"], ["scoreboard", "funnel"], ["settings/cal-ai", "settings"],
  ].map(([from, to]) => ({ source: `/crm/${from}`, destination: to ? `/crm/${to}` : "/crm", permanent: false })),
  ],
};

export default nextConfig;
