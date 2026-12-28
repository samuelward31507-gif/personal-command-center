import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./preview.css";

export const metadata: Metadata = { title: "Your new website", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function PreviewLayout({ children }: { children: ReactNode }) { return <><style href="preview-black" precedence="low">{"html,body{background:#000}"}</style>{children}</>; }
