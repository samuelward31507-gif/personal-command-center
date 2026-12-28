import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./onboard.css";

export const metadata: Metadata = { title: "Get your website started", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function OnboardLayout({ children }: { children: ReactNode }) { return <><style href="onboard-black" precedence="low">{"html,body{background:#000}"}</style>{children}</>; }
