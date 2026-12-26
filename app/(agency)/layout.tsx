import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist_Mono, Inter, Inter_Tight, JetBrains_Mono, Mrs_Saint_Delafield } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
// One stylesheet for the whole command center. The older layered sheets were retired in favor of it.
import "./cinder.css";
// DESIGN-SPEC layer: the same look as the client app. Last, so it wins.
import "./spec.css";

// Same faces as cinderrevenue.com: Inter for interface text, Inter Tight for titles and figures.
// The variable names stay as they were so every older stylesheet picks the new faces up.
const geistSans = Inter({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// The CRM's own face. It can't reuse --font-geist-sans: the CRM points that name back at this one.
const crmSans = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
// Times, ids and code in the CRM.
const jet = JetBrains_Mono({ variable: "--font-jet", weight: ["400", "500"], subsets: ["latin"], display: "swap" });
const display = Inter_Tight({ variable: "--font-display", subsets: ["latin"], display: "swap" });
const greetingSerif = Inter_Tight({ variable: "--font-greeting", subsets: ["latin"], display: "swap" });
// A handwritten face for typed e-signatures on the client signing page.
const signature = Mrs_Saint_Delafield({ variable: "--font-signature", weight: "400", subsets: ["latin"], display: "swap" });

// Sam's own CRM: one family that goes from condensed headlines to normal text. The width range has to be declared or the browser ignores it.
const mona = localFont({ src: "./fonts/mona-sans.woff2", variable: "--font-mona", weight: "200 900", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 125%" }] });

export const metadata: Metadata = {
  title: "Cinder",
  description: "Cinder personal command center — one place to run the business.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${jet.variable} ${crmSans.variable} ${display.variable} ${greetingSerif.variable} ${signature.variable} ${mona.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
