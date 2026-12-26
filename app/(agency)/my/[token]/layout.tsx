import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../../choose/[token]/close.css";
import "./my.css";

export const metadata: Metadata = { title: "Your website", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function MyLayout({ children }: { children: ReactNode }) { return <><style href="close-black" precedence="low">{"html,body{background:#09090b}"}</style>{children}</>; }
