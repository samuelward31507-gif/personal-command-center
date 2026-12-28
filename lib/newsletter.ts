// The newsletter: its lists, the starter issues, and how an issue becomes an email. Pure: no I/O, so the page previews exactly what gets sent.
import { copyProblem } from "@/lib/bots";

export type ListKey = "booking_funnel" | "weekly_ai" | "cold_nurture" | "clients";
/** `can` is whether a list can be emailed from here. Resend closes accounts that email people who never signed up, so cold_nurture can't be. */
export const LISTS: { key: ListKey; name: string; about: string; can: boolean }[] = [
  { key: "booking_funnel", name: "Booking funnel", about: "Offer signups who haven't booked.", can: true },
  { key: "weekly_ai", name: "Prospect Newsletter", about: "Every two weeks. Signups and prospects who said yes.", can: true },
  { key: "cold_nurture", name: "Prospects waiting on a yes", about: "Added automatically. One invite each, emailed once they say yes.", can: false },
  { key: "clients", name: "Client & Partner Newsletter", about: "Monthly. Paying clients and referral partners.", can: true },
];
export const isList = (k: unknown): k is ListKey => LISTS.some(l => l.key === k);
export const BOOK = "https://cal.com/audit-call/15min";
/** Only ever from Sam's own domain. A Gmail address here would put his inbox at risk. */
export const FROM_DEFAULT = "Sam at Cinder <sam@cinderrevenue.com>";
export const fromOk = (from: string) => /^[^<>\r\n]*<[^\s@<>]+@(?:[a-z0-9-]+\.)*cinderrevenue\.com>$/i.test(from.trim());
export const isEmail = (e: string) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(e) && e.length <= 200;

type Starter = { key: string; title: string; subject: string; preview: string; body: string };
export const STARTERS: Starter[] = [
  { key: "weekly-1-ai-search", title: "Issue #1: The AI search test", subject: "Does your business show up when someone asks ChatGPT?", preview: "A two-minute test you can run on your phone.",
    body: `People used to type "fence company near me" into Google. Now some of them just ask ChatGPT who to call.

Here's how to see what it says about you.

## The two-minute test

1. Open ChatGPT on your phone.
2. Ask it: "Who's a good [what you do] in [your town]?" Use your real trade and town.
3. Then ask: "What do you know about [your business name]?"

Write down who it names, and anything it gets wrong about you.

## If you're not in there

Start with the three things it can read:

- **Your Google profile.** Right hours, right phone number, every service listed.
- **Your website.** It should say what you do and where you do it, in plain words, near the top.
- **Your reviews.** Ask your last five happy customers this week.

Run the same test again in a month and see what changed.

If you want a second pair of eyes on what it said, hit reply and paste it in. I read all of these.` },
  { key: "weekly-2-missed-calls", title: "Issue #2: Missed calls", subject: "Call your own business right now", preview: "Then see how long it takes to hear back.",
    body: `Here's one to try before lunch.

Have a friend call your business while you're on a job. Don't pick up. Then watch what happens.

## What to look for

- Does the voicemail say your business name, or is it the robot one?
- Does your friend get a text back?
- If you call back, how long did it take?

Somebody with a leak or a broken gate usually doesn't leave a message. They call the next name on the list.

## The free fix

Most phones can send a text when you decline a call. Write one now and save it:

> Hey, it's Sam. I'm on a job and can't pick up. What do you need, and what's the address? I'll text you back as soon as I'm down.

On an iPhone it's in Settings, then Phone, then Respond with Text. On most Android phones it's in the phone app's settings, under Quick responses.

It takes one tap, and they know a real person got their call.` },
  { key: "weekly-3-quote-follow-up", title: "Issue #3: Quote follow-up", subject: "Three texts for the quote nobody answered", preview: "Copy them, change the name, send them today.",
    body: `You drove out, measured it, sent the price, and heard nothing.

That usually isn't a no. They got busy, or they're waiting on someone else's number. Here are three texts to send. Copy them.

## Two days later

> Hey Mike, did the quote come through okay? Happy to walk you through any of it.

## A week later

> Hey Mike, still want to get that fence done? If the number's the problem, tell me and I'll see what we can change.

## Two weeks later

> Hey Mike, I'm setting next month's schedule. Want me to hold a spot for you, or close this one out?

The last one gets answers because it's easy to say either way.

## Do this today

Open your last ten quotes. Pick the ones that never answered and send the first text. That's ten minutes, and you already did the hard part.` },
  { key: "weekly-4-job-photos", title: "Issue #4: Job photos to posts", subject: "You already have a month of posts on your phone", preview: "Four posts from one job, no filming.",
    body: `Go look at your camera roll. There's probably a finished job in there nobody has seen.

One job can be four posts:

1. **Before and after.** Two photos. Say what town it was in.
2. **The hard part.** One photo of the thing that went wrong, and how you fixed it.
3. **The detail.** A close-up of the bit you're proud of.
4. **What they said.** A screenshot of the customer's text, if they're okay with it.

## Take these on your next job

- One wide photo before you touch anything
- One in the middle, when it looks like a mess
- One wide photo at the end, from the same spot as the first

Same spot is the trick. It makes the difference obvious without you saying a word.

## What to write

Keep it to what you'd tell a neighbor. "New cedar fence in Pueblo West. The old posts had rotted, so we set new ones." That's plenty.` },
];

export type DripStarter = { list: ListKey; step: number; days: number; subject: string; body: string };
export const DRIPS: DripStarter[] = [
  { list: "booking_funnel", step: 1, days: 1, subject: "What happens on the call", body: `You signed up yesterday, so here's what you'd be booking.

It's a free 15-minute consultation. You tell me how people find you and what happens when they call. I tell you what I'd fix first, and what I'd leave alone.

You don't need to prepare anything.

[Pick a time](${BOOK})` },
  { list: "booking_funnel", step: 2, days: 4, subject: "One thing to check on your website", body: `Open your website on your phone and pretend you've never seen it.

Can you tell what the business does, where it is, and how to call, without scrolling?

If not, that's the first thing I'd change. If you want, we can look at it together on a free 15-minute consultation.

[Pick a time](${BOOK})` },
  { list: "booking_funnel", step: 3, days: 9, subject: "Should I close this out?", body: `You signed up on my site and we never got to talk. No hard feelings if the timing's off.

If you still want to, [pick a time here](${BOOK}). If not, you don't have to do anything.` },
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** The email is paper: warm white around a white sheet, near-black ink. */
const INK = "#111113", MUTED = "#52525b", RULE = "#e7e4de", LINK = `color:${INK};text-decoration:underline;text-underline-offset:3px`;
/** Bold, italic and links, in that order. Only https and mailto links are ever made. */
function inline(s: string): string {
  const links: string[] = [];
  let t = s.replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, (_, label: string, url: string) => `\u0000${links.push(`<a href="${esc(url)}" style="${LINK}">${esc(label)}</a>`) - 1}\u0000`);
  t = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:600">$1</strong>').replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  return t.replace(/\u0000(\d+)\u0000/g, (_, i: string) => links[Number(i)]);
}
const P = `margin:0 0 20px;font-size:16px;line-height:27px;color:${INK}`;
/** The little bit of Markdown an email needs: headings, lists, quotes, a line, bold, italic and links. */
export function markdown(src: string): string {
  const out: string[] = [], lines = src.replace(/\r/g, "").split("\n"); let i = 0;
  const take = (re: RegExp) => { const got: string[] = []; while (i < lines.length && re.test(lines[i])) got.push(lines[i++].replace(re, "").trim()); return got; };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const h = /^(#{1,3})\s+(.*)$/.exec(l);
    if (h) { i++; out.push(`<h2 style="margin:34px 0 12px;font-size:${h[1].length === 1 ? 24 : 18}px;line-height:${h[1].length === 1 ? 31 : 25}px;font-weight:600;letter-spacing:-.01em;color:${INK}">${inline(h[2])}</h2>`); continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { i++; out.push(`<hr style="border:0;border-top:1px solid ${RULE};margin:32px 0">`); continue; }
    const ul = /^\s*[-*]\s+/, ol = /^\s*\d+[.)]\s+/, q = /^\s*>\s?/;
    if (ul.test(l) || ol.test(l)) { const tag = ul.test(l) ? "ul" : "ol", items = take(ul.test(l) ? ul : ol); out.push(`<${tag} style="margin:0 0 20px;padding:0 0 0 22px;color:${INK}">${items.map(x => `<li style="margin:0 0 10px;font-size:16px;line-height:26px">${inline(x)}</li>`).join("")}</${tag}>`); continue; }
    if (q.test(l)) { out.push(`<div style="margin:0 0 20px;padding:14px 18px;border-left:2px solid #d6c7b2;background:#fafaf9;font-size:16px;line-height:26px;color:${INK}">${take(q).map(inline).join("<br>")}</div>`); continue; }
    const para: string[] = []; while (i < lines.length && lines[i].trim() && !/^#{1,3}\s/.test(lines[i]) && !ul.test(lines[i]) && !ol.test(lines[i]) && !q.test(lines[i])) para.push(lines[i++].trim());
    out.push(`<p style="${P}">${para.map(inline).join("<br>")}</p>`);
  }
  return out.join("\n");
}

/** `home` is the address the emblem loads from. Left out in the preview, where it comes from the CRM itself. */
export type Shell = { address: string; unsubscribe: string; also?: string; home?: string };
/** The whole email: one white sheet on paper, the emblem on top, no scripts and nobody else's badge. The name beside the emblem is real text, so it still reads when an inbox blocks pictures. `also` is Resend's own link, kept beside ours so an inbox's Unsubscribe button works too. */
export function emailHtml(m: { subject: string; preview: string; body: string }, s: Shell): string {
  const why = "You're getting this because you signed up with Cinder or work with us.", small = `color:${MUTED};text-decoration:underline`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(m.subject)}</title><style>@media (max-width:520px){.out{padding:14px 10px 28px!important}.sheet{padding:24px 22px 28px!important}}</style></head>
<body style="margin:0;padding:0;background:#fafaf9;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(m.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fafaf9" style="background:#fafaf9"><tr><td class="out" align="center" style="padding:32px 20px 44px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:620px;background:#ffffff;border:1px solid ${RULE};border-radius:12px;border-collapse:separate;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;text-align:left"><tr><td class="sheet" style="padding:32px 44px 40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${RULE}"><tr><td width="32" style="width:32px;padding:0 0 22px"><img src="${esc(s.home ?? "")}/brand/cinder-emblem-mail.png" width="32" height="32" alt="" style="display:block;border:0;width:32px;height:32px"></td><td style="padding:0 0 22px 11px;font-size:16px;line-height:32px;font-weight:600;letter-spacing:-.015em;color:${INK}">Cinder Revenue</td></tr></table>
<h1 style="margin:32px 0 22px;font-size:29px;line-height:37px;font-weight:600;letter-spacing:-.025em;color:${INK}">${esc(m.subject)}</h1>
${markdown(m.body)}
<p style="margin:30px 0 0;font-size:16px;line-height:27px;color:${INK}">Sam</p>
<p style="margin:40px 0 0;padding:22px 0 0;border-top:1px solid ${RULE};font-size:13px;line-height:21px;color:${MUTED}">${why}<br>Cinder Revenue Company${s.address ? `, ${esc(s.address)}` : ""}<br><a href="${s.unsubscribe}" style="${small}">Unsubscribe</a>${s.also ? ` &nbsp; <a href="${s.also}" style="${small}">Email preferences</a>` : ""}</p>
</td></tr></table></td></tr></table></body></html>`;
}
export const emailText = (m: { body: string }, s: Shell) => `${m.body.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#{1,3}\s+/gm, "").replace(/\[([^\]\n]+)\]\(([^)]+)\)/g, "$1: $2")}\n\nSam\n\n--\nCinder Revenue Company${s.address ? `, ${s.address}` : ""}\nUnsubscribe: ${s.unsubscribe}`;

/** What's stopping an issue from going out, or "". `[your town]` is a blank for the reader in a how-to, so only the ones a sender forgets are caught. */
export function issueProblem(m: { subject: string; body: string }): string {
  if (!m.subject.trim()) return "Add a subject.";
  if (m.body.trim().length < 40) return "Write the email first.";
  return copyProblem(m.subject) || copyProblem(m.body.replace(/\[(what you do|your town|your business name)\]/gi, "$1").replace(/\[([^\]\n]+)\]\((https:\/\/|mailto:)/g, "$1 ("));
}
/** Someone who went quiet gets asked once. They aren't on the list until they say yes. */
export function inviteDraft(p: { first: string; link: string }): { subject: string; body: string } {
  return { subject: "One email a week?", body: `Hey${p.first ? ` ${p.first}` : ""}, no pressure on the website. I send one short email a week with something you can try in ten minutes, like checking what ChatGPT says about your business. Want me to add you? Just say yes, or tap here: ${p.link}` };
}
