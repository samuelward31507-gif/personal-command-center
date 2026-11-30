import Link from "next/link";
import { notFound } from "next/navigation";
import { workspace } from "../../relationships/data";
import { channels, type Channel } from "@/lib/outreach-desk";
import { INBOX_URL } from "@/lib/inbox-links";
import Handoff from "./review";

export default async function HandoffPage({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string; contact?: string; channel?: string }>;
}) {
  const p = await searchParams;
  if (!p.channel || !Object.hasOwn(channels, p.channel)) notFound();
  const channel = p.channel as Channel;
  const { owner, sql } = await workspace();
  const [r] =
    await sql`SELECT a.content,a.title,c.id,c.first_name,c.last_name,c.company,c.email,c.phone,c.sms_consent,
    (c.status='do_not_contact' OR EXISTS(SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id=c.owner_id AND s.contact_id=c.id)) AS stopped
    FROM public.research_artifacts a JOIN public.contacts c ON a.owner_id=c.owner_id AND c.id=a.contact_id
    WHERE a.owner_id=${owner} AND a.id::text=${p.draft || ""} AND c.id::text=${p.contact || ""} AND a.artifact_type='follow_up_draft' AND a.status<>'archived'`;
  if (!r || !r.title.startsWith(channels[channel][0] + " · ")) notFound();
  const phone = String(r.phone || "").replace(/[^0-9+]/g, "");
  const links: Partial<Record<Channel, string>> = {
    call: phone ? "tel:" + phone : undefined,
    voicemail: phone ? "tel:" + phone : undefined,
    sms: phone ? "sms:" + phone : undefined,
    whatsapp: phone ? "https://wa.me/" + phone.replace(/\D/g, "") : undefined,
    instagram: INBOX_URL.instagram,
    facebook: INBOX_URL.facebook,
    linkedin: "https://www.linkedin.com/messaging/",
  };
  return (
    <main className="od-shell">
      <Link href={"/crm/outreach-desk?contact=" + r.id}>
        ← Contact workspace
      </Link>
      <h1>{channels[channel][0]}</h1>
      <h2>
        {[r.first_name, r.last_name].filter(Boolean).join(" ") || r.company}
      </h2>
      <p>
        {[r.company, channel === "email" ? r.email : r.phone]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {r.stopped || (channel === "sms" && !r.sms_consent) ? (
        <p role="alert">Outreach is stopped for this contact or channel.</p>
      ) : (
        <Handoff
          channel={channel}
          content={r.content}
          contact={r.id}
          destination={links[channel]}
        />
      )}
    </main>
  );
}
