import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { redirect } from "next/navigation";

export async function workspace() {
  const session = (await getAllowedSession())?.data;
  if (!session?.session || !session.user?.id) redirect("/sign-in");
  return {
    owner: String(session.user.id),
    sql: neon(process.env.DATABASE_URL!),
  };
}
export const views = {
  attention: "Needs attention",
  history: "All activity",
  awaiting: "Awaiting reply",
  proposals: "Open proposals",
  renewals: "Renewals this month",
  revenue: "Source performance",
};
export type View = keyof typeof views;
