import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdfkit"],
  // The names people type for these pages. Only the bare address moves: /crm/deals/<id> is a real page.
  redirects: async () => [["deals", "pipeline"], ["calls", "call"], ["companies", "flow"], ["money", "finance"]].map(([from, to]) => ({ source: `/crm/${from}`, destination: `/crm/${to}`, permanent: false })),
};

export default nextConfig;
