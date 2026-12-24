import type { Viewport } from "next";
import type { ReactNode } from "react";
import CrmShell from "./shell";

// Full screen on an iPhone, black behind the clock and the home bar.
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function CrmLayout({ children }: { children: ReactNode }) {
  // The page is black from the first frame, before any stylesheet or script has loaded.
  return <><style href="crm-black" precedence="low">{"html,body{background:#000}"}</style><CrmShell>{children}</CrmShell></>;
}
