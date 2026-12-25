import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../../choose/[token]/close.css";

export const metadata: Metadata = { title: "Add to your plan", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function CloseLayout({ children }: { children: ReactNode }) { return <><style href="close-black" precedence="low">{"html,body{background:#09090b}"}</style>{children}</>; }
