import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist_Mono, Inter, Inter_Tight, Mrs_Saint_Delafield } from "next/font/google";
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
// Geist, for the CRM and the pages a client signs on. Kept in the repo (SIL Open Font License), so it never waits on Google.
const crmSans = localFont({ src: "./fonts/geist.woff2", variable: "--font-crm", weight: "100 900", display: "swap" });
// Shortcuts and times in the CRM.
const crmMono = localFont({ src: "./fonts/geist-mono.woff2", variable: "--font-crm-mono", weight: "100 900", display: "swap" });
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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${crmMono.variable} ${crmSans.variable} ${display.variable} ${greetingSerif.variable} ${signature.variable} ${mona.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
