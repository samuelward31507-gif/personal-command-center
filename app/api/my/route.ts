import { neon } from "@neondatabase/serverless";
import { after } from "next/server";
import { isTokenShape } from "@/lib/esign";
import { isUuid } from "@/lib/agent-api";
import { allowEvent } from "@/lib/rate-limit";
import { sendAlert } from "@/lib/notify";
import { publicOrigin } from "@/lib/kickoff-link";
import { createLaunchPayLink, stripeReady } from "@/lib/stripe-pay";
import { changesLeft, cleanSetup, MAX_FILE, MAX_PHOTOS, owed, payNames, realType, setupProblem, whereIs, type Setup } from "@/lib/client-site";
import { assetsArrived } from "@/lib/client-care-db";
import { tenant } from "@/lib/blueprints-db";
import { assetsOf, missingOf } from "@/lib/client-care";
import { onContact } from "@/lib/flows-db";
import { editsOf, filesOf, iso, numbersOf, rows, signedDeal, usedThisMonth } from "@/lib/client-site-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 });
const GONE = "This link isn't active. Text Sam and he'll send you a new one.";
const oops = (what: string, e: unknown) => { console.error(`Client page ${what} failed`, { name: e instanceof Error ? e.name : typeof e }); return reply({ error: "Something went wrong. Try again, or text Sam." }, 500); };

async function find(token: unknown) {
  if (!isTokenShape(token) || !process.env.DATABASE_URL) return null;
  const sql = neon(process.env.DATABASE_URL);
  const [s] = rows(await sql`SELECT s.*, l.stage, l.card_on_file_at, l.company, l.name, l.contact_id, l.mockup_link, l.mockup_cover, l.mockup_video, c.phone, c.location
    FROM public.client_sites s JOIN public.website_leads l ON l.id = s.lead_id AND l.owner_id = s.owner_id LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id WHERE s.token = ${token as string} LIMIT 1`);
  return s && s.stage !== "lost" && (s.stage === "paid" || s.stage === "live" || s.card_on_file_at) ? { sql, s, id: String(s.id), owner: String(s.owner_id), lead: String(s.lead_id), name: String(s.company || s.name || "Your business") } : null;
}
type Found = NonNullable<Awaited<ReturnType<typeof find>>>;
const where = (s: Record<string, unknown>) => whereIs({ stage: String(s.stage), reviewAsked: !!s.review_asked_at, approved: !!s.approved_at });

async function view({ sql, s, id, owner, lead, name }: Found) {
  // What Cinder really did for them this week. If it can't be read, the rest of their page still loads.
  const did = s.contact_id ? await tenant(sql as never, owner, String(s.contact_id)).then(t => t?.activity() ?? null).catch(() => null) : null;
  const [deal, files, edits, numbers, used, paid, extra] = await Promise.all([signedDeal(sql, owner, lead), filesOf(sql, id), editsOf(sql, id), numbersOf(sql, id), usedThisMonth(sql, id),
    sql`SELECT kind, (amount - discount)::float AS amount, cleared_at FROM public.website_lead_payments WHERE owner_id = ${owner} AND lead_id = ${lead}::uuid AND bounced_at IS NULL ORDER BY cleared_at DESC LIMIT 24`,
    sql`SELECT name, monthly::float AS monthly, started_at FROM public.client_services WHERE owner_id = ${owner} AND lead_id = ${lead}::uuid AND status = 'active' ORDER BY started_at`]);
  const w = where(s), had = (s.setup ?? {}) as Setup, live = w === "live", services = rows(extra).map(x => ({ name: String(x.name), monthly: Number(x.monthly), since: iso(x.started_at) })), base = deal?.option?.monthly ?? 0, monthly = Math.round((base + services.reduce((a, x) => a + x.monthly, 0)) * 100) / 100, names = payNames(rows(paid) as { kind: string }[], !!deal?.option && deal.option.now !== undefined && deal.option.now < deal.option.setup);
  return { business: name, where: w, activity: did ?? { items: [], counts: {}, checks: { looked: 0, up: 0 } }, setupDone: !!s.setup_done_at, siteUrl: String(s.site_url || (live ? "" : s.mockup_link) || ""), cover: s.mockup_cover ?? "", video: s.mockup_video ?? "",
    // What the CRM already knows is filled in, so they only fix it. Location is a town, not an address, so it isn't guessed as one.
    setup: { ...had, phone: had.phone ?? String(s.phone ?? "") }, files: files.filter(f => f.kind !== "edit"), need: live ? [] : missingOf(assetsOf(had, files)).map(a => a.label),
    edits: edits.slice(0, 12).map(e => ({ id: e.id, body: e.body, status: e.status, at: e.at })), perMonth: s.edits_per_month, left: changesLeft(s.edits_per_month === null ? null : Number(s.edits_per_month), used, live), canAsk: !live || base > 0 || !deal,
    services, base, numbers, monthly, // With a card saved, the monthly starts by itself once they're live, so there's nothing for them to press.
    owed: s.card_on_file_at ? null : owed(deal?.option ?? null, deal?.launchPaid ?? false), starts: s.card_on_file_at && deal?.option && !deal.launchPaid && !deal.asked ? deal.option.monthly : null, payments: rows(paid).map((p, i) => ({ name: names[i], kind: p.kind, amount: Number(p.amount), at: iso(p.cleared_at) })) };
}

/** GET ?token=: the client's own page. Their business only; no notes, no contact records, nobody else. */
export async function GET(request: Request) {
  try {
    const f = await find(new URL(request.url).searchParams.get("token")); if (!f) return reply({ error: GONE }, 404);
    if (!f.s.opened_at) await f.sql`UPDATE public.client_sites SET opened_at = now() WHERE id = ${f.id}::uuid AND opened_at IS NULL`;
    return reply(await view(f));
  } catch (e) { return oops("load", e); }
}

/** POST {token, action}: save a step, finish setup, remove a file, ask for a change, approve the launch, or pay what's left. */
export async function POST(request: Request) {
  const b = await request.json().catch(() => null) as Record<string, unknown> | null;
  try {
    const f = await find(b?.token); if (!f) return reply({ error: GONE }, 404);
    const { sql, s, id, owner, lead, name } = f, link = { label: "Open their page", path: s.lead_id ? `/crm/referrals/mockups?lead=${lead}` : "/crm/pipeline" };
    if (b!.action === "save" || b!.action === "finish") {
      const next = cleanSetup(b!.setup), done = b!.action === "finish", all = { ...(s.setup as Setup), ...next };
      if (done) { const bad = setupProblem(all); if (bad) return reply({ error: bad }, 400); }
      await sql`UPDATE public.client_sites SET setup = setup || ${JSON.stringify(next)}::jsonb, setup_done_at = CASE WHEN ${done} THEN coalesce(setup_done_at, now()) ELSE setup_done_at END, updated_at = now() WHERE id = ${id}::uuid`;
      after(() => assetsArrived(sql as never, owner, id, !(done && !s.setup_done_at)));
      if (done && !s.setup_done_at) { const n = (await filesOf(sql, id)).length; after(() => sendAlert({ subject: `${name} sent their photos and details`, lines: [`${n} file${n === 1 ? "" : "s"}${all.mockupPhotos ? ", and they're happy with the photos in the mockup" : ""}. Domain: ${all.domain === "have" ? `they own ${all.domainName}` : all.domain === "get" ? `they'd like ${all.domainName}` : "not decided"}.`, "Everything is on their page in the CRM."], link })); }
      return reply(await view((await find(b!.token))!));
    }
    if (b!.action === "remove" && isUuid(b!.id)) { await sql`UPDATE public.client_site_files SET removed_at = now() WHERE id = ${b!.id as string}::uuid AND site_id = ${id}::uuid AND kind <> 'edit' AND removed_at IS NULL`; return reply({ ok: true }); }
    if (b!.action === "edit") {
      const text = typeof b!.text === "string" ? b!.text.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, 2000) : "", ids = (Array.isArray(b!.files) ? b!.files : []).filter(isUuid).slice(0, 5) as string[];
      if (text.length < 3) return reply({ error: "Say what you'd like changed." }, 400);
      if (!await allowEvent("my-edit", id, 20, 24 * 60)) return reply({ error: "That's a lot of changes for one day. Text Sam and he'll sort them with you." }, 429);
      const [same] = rows(await sql`SELECT id FROM public.client_edits WHERE site_id = ${id}::uuid AND body = ${text} AND created_at > now() - interval '2 minutes'`); // a double tap
      if (!same) {
        const [e] = rows(await sql`INSERT INTO public.client_edits (owner_id, site_id, body, counts) VALUES (${owner}, ${id}::uuid, ${text}, ${where(s) === "live"}) RETURNING id`);
        if (ids.length) await sql`UPDATE public.client_site_files SET edit_id = ${String(e.id)}::uuid WHERE site_id = ${id}::uuid AND kind = 'edit' AND edit_id IS NULL AND id = ANY (${ids}::uuid[])`;
        after(() => onContact(sql as never, owner, "change_request", s.contact_id ? String(s.contact_id) : null, String(e.id), text));
        after(() => sendAlert({ subject: `${name} asked for a change`, lines: [text, ...(ids.length ? [`${ids.length} photo${ids.length === 1 ? "" : "s"} attached.`] : [])], link }));
      }
      return reply(await view(f));
    }
    if (b!.action === "approve") {
      const who = typeof b!.name === "string" ? b!.name.trim().slice(0, 120) : ""; if (who.length < 2) return reply({ error: "Type your name to approve it." }, 400);
      const won = rows(await sql`UPDATE public.client_sites SET approved_at = now(), approved_by = ${who}, updated_at = now() WHERE id = ${id}::uuid AND review_asked_at IS NOT NULL AND approved_at IS NULL RETURNING id`);
      if (!won.length && !s.approved_at) return reply({ error: "It isn't ready to approve yet." }, 409);
      const v = await view((await find(b!.token))!);
      if (won.length) after(() => sendAlert({ subject: `${name} approved their site`, lines: [`${who} said it's good to go live.`, v.owed ? `They still owe ${usd(v.owed.total)}. The page is asking them for it now.` : v.starts ? `Put it live, then start their ${usd(v.starts)} a month on their page.` : "Nothing left to pay. Put it live."], link }));
      return reply(v);
    }
    if (b!.action === "pay") {
      const deal = await signedDeal(sql, owner, lead), o = owed(deal?.option ?? null, deal?.launchPaid ?? false);
      if (!deal || !o || !s.approved_at || s.card_on_file_at) return reply({ error: "There's nothing to pay right now." }, 409);
      if (!stripeReady()) return reply({ error: "Payment isn't ready yet. Text Sam and he'll sort it out." }, 503);
      if (!deal.asked) await sql`UPDATE public.website_lead_links SET payload = payload || ${JSON.stringify({ launch: new Date().toISOString() })}::jsonb, updated_at = now() WHERE id = ${deal.linkId}::uuid AND NOT (payload ? 'launch')`;
      const made = await createLaunchPayLink({ restCents: Math.round(o.rest * 100), monthlyCents: Math.round(o.monthly * 100), label: `${name}: ${deal.option!.name}`, leadId: lead, linkId: deal.linkId, back: `${publicOrigin(request.url)}/my/${b!.token}?paid=1` }).catch(() => null);
      return made ? reply({ ok: true, payUrl: made.url }) : reply({ error: "Payment didn't open. Try again, or text Sam." }, 502);
    }
    return reply({ error: "Nothing to do." }, 400);
  } catch (e) { return oops("save", e); }
}

/** PUT ?token=&kind=logo|photo|menu|edit with the raw file. The type is read from the file itself. */
export async function PUT(request: Request) {
  const q = new URL(request.url).searchParams, kind = q.get("kind") ?? "";
  try {
    const f = await find(q.get("token")); if (!f) return reply({ error: GONE }, 404);
    if (!["logo", "photo", "menu", "edit"].includes(kind)) return reply({ error: "Pick a photo or a PDF." }, 400);
    if (Number(request.headers.get("content-length")) > MAX_FILE) return reply({ error: "That file is too big. Try one under 4 MB." }, 413);
    const bytes = new Uint8Array(await request.arrayBuffer()), type = realType(bytes);
    if (bytes.length > MAX_FILE) return reply({ error: "That file is too big. Try one under 4 MB." }, 413);
    if (!type || (type === "application/pdf" && kind !== "menu")) return reply({ error: kind === "menu" ? "Send a photo or a PDF." : "Send a photo: JPG, PNG or WebP." }, 415);
    if (!await allowEvent("my-file", f.id, 80, 24 * 60)) return reply({ error: "That's a lot of files for one day. Text Sam the rest." }, 429);
    if (kind === "photo") { const [n] = rows(await f.sql`SELECT count(*)::int AS n FROM public.client_site_files WHERE site_id = ${f.id}::uuid AND kind = 'photo' AND removed_at IS NULL`); if (Number(n.n) >= MAX_PHOTOS) return reply({ error: `${MAX_PHOTOS} photos is plenty. Remove one to add another.` }, 409); }
    if (kind === "logo") await f.sql`UPDATE public.client_site_files SET removed_at = now() WHERE site_id = ${f.id}::uuid AND kind = 'logo' AND removed_at IS NULL`;
    let name = "file"; try { name = decodeURIComponent(q.get("name") ?? "file").replace(/[^\w .()-]+/g, "_").slice(0, 120) || "file"; } catch { /* keep the default */ }
    const [r] = rows(await f.sql`INSERT INTO public.client_site_files (owner_id, site_id, kind, filename, mime, size, data) VALUES (${f.owner}, ${f.id}::uuid, ${kind}, ${name}, ${type}, ${bytes.length}, decode(${Buffer.from(bytes).toString("base64")}, 'base64')) RETURNING id`);
    if (kind !== "edit") after(() => assetsArrived(f.sql as never, f.owner, f.id));
    return reply({ file: { id: String(r.id), kind, name, mime: type } }, 201);
  } catch (e) { return oops("upload", e); }
}
