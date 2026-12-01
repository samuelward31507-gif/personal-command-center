import type { Metadata } from "next";
import { RequestForm } from "./request-form";
import "./request.css";

export const metadata: Metadata = { title: "Request a quote", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function RequestPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  return <RequestForm websiteKey={key} />;
}
