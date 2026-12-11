# Build the Sequences page to match the approved design

You are working in `samuelward31507-gif/personal-command-center` on the branch `improve/agency-workday`. That branch is what the live personal CRM runs. Don't push to main, merge, or deploy until I say "deploy". Use additive SQL only, and never delete leads.

This prompt replaces every earlier Sequences prompt or build list. If an older file disagrees with this one, this one wins. In particular, older files that say the kill switch starts off, or that call for a one-week dry run or trial, are out of date.

## Files in this package
- `design/01-BUILD-THIS-desktop-light.png`: the approved page at 1440 px. Build this.
- `design/02-narrow-screens-portrait-light.png`: the approved page on narrow screens.
- `source-html/desktop-light.html` and `source-html/portrait-light.html`: the mockup source. Open them in a browser. Copy exact colors, font sizes, spacing, border radii, text and the connector-line drawing code from them instead of guessing.
- `logos/`: the official brand logo files. Use these files, not drawn lookalikes and not text labels.
- `design/03-...` and `design/04-...`: dark versions. Do not build them. I said on Dec 9: "we're not going to do a dark theme."
- `reference/`: the 30-agents poster and a blueprint. Background only. The design images win.

## Goal
Rebuild the Sequences page so it looks like `design/01-BUILD-THIS-desktop-light.png`, item for item, and make the nine planned automations run on their own. I said on Dec 10: "I just want everything to be as automated as possible."

## 1. Page layout, top to bottom (desktop, 1280 px and wider)
1. **Sidebar:** keep the full 240 px CRM sidebar exactly as it is today. Sequences is the selected item. Don't recolor it, and don't add orange to it.
2. **Header:** "Sequences", with the subtitle "Every part of Cinder that runs on its own, on one page". On the right: the date-range control (Example data, 7 days, 30 days, 90 days) and the blue "New sequence" button.
3. **Chips row:**
   - Send window: weekdays 7 AM to 3 PM MT
   - Form leads: any hour
   - Offer: free consultation, 15 minutes
   - Branch: improve/agency-workday
   - Kill switch: all loops on, with the toggle and "Stop all"
4. **Funnel strip (keep it, I like it):** Emails sent, Replies, Interested, Booked calls, Closed, each with its count, change and note, and the percentage between steps. Every number comes from real data.
5. **Canvas:** everything below sits on one canvas with the existing dotted background (`#fafafa`, `radial-gradient(#dfe0e3 1px, transparent 1.2px)`, 18 px).
   - Heading in heavy caps on two lines: "HOW 6 BRANCHES RUN CINDER WITHOUT YOU".
   - Under it, a small mono line: "weekdays 7 AM to 3 PM MT · free consultation · improve/agency-workday · kill switch, all loops on".
6. **Top logo row:** 10 rounded white tiles with the official logos, each with its name under it: Claude, Gmail, Cal.com, Meta, Twilio, Google Maps, Adzuna, GitHub, Vercel, Neon.
   - Each tile sits on a short stub off one grey horizontal line, with small hollow dots between the stubs.
   - The line's left end turns down into the first left box (Database), and its right end turns down into the first right box (Gmail inboxes). Both ends have arrowheads.
   - Three short lines drop from it into the three cards below.
   - The line is grey, not blue.
7. **Three cards under the logo row:**
   - **System of record:** "Neon database · companies, contacts, deals, sends, replies", with a row of small logos: Neon, Gmail, Cal.com, Google Maps, Adzuna, Twilio, Meta. A black line leaves its bottom-left, goes down, turns right through a hollow dot, and ends in an arrow into the Claude node of the web.
   - **You · rules once:** "Free consultation · weekdays 7 AM to 3 PM MT · no prices or discounts · kill switch". A grey line goes straight down through a hollow dot into the hub.
   - **Knowledge · the code** (dark card): "/lib/prospect-sequences", "/lib/reply-triage", "/lib/email-outreach", "improve/agency-workday". A black line leaves its bottom-right, goes down, turns left through a hollow dot, and ends in an arrow into the GitHub node.
8. **The web around the hub:**
   - The center is the orange Claude Code mark (`logos/claudecode.svg`, #D97757) on a white circle with a soft shadow, labelled "Claude Code" under it. If I send my own bot picture, use that instead.
   - Behind it is a faint dashed ellipse, about 1.9 times wider than tall.
   - Four round white satellite nodes sit on the ellipse: Claude (top-left), GitHub (top-right), Neon (bottom-left), Gmail (bottom-right).
   - Six solid black dots sit on the ellipse, labelled 1 Content, 2 Emails, 3 Leads, 4 Replies, 5 Consult, 6 Clients.
   - Thin grey straight lines, about 1.5 px, with no arrowheads: a spoke from the hub to each of the ten outer points, a ring joining neighbouring points except between the two top dots and between the two bottom dots, and two diagonals (Claude node to dot 5, GitHub node to dot 4).
9. **Black edge boxes:** black rounded boxes with white mono text, stacked in labelled groups.
   - Left, top to bottom:
     - DATA SERVER: Database (Neon Postgres), Sent log (sent automatically)
     - LEAD SERVER: Maps finder (nightly, 2:17 AM), Hiring finder (Adzuna, nightly), Email finder (their own website)
     - AI SERVER: Reply sorter (Claude, every reply), Research brief (Claude, on booking)
     - CONTROL: Kill switch (global + per loop), Morning brief (6:03 AM, Gmail)
   - Right, top to bottom:
     - SEND SERVER: Gmail inboxes (40 per inbox a day), Hourly job :27 (GitHub Action)
     - TEXT SERVER: Twilio texts (8 AM–8 PM, their zone), Missed-call text (your own line)
     - POST SERVER: Meta (Facebook + Instagram), Publish cron (9 runs a day)
     - BOOKING SERVER: Cal.com (booking webhook), Reminders (day before)
   - The left boxes are fed by an orange dashed line from the Neon node, which runs out and down a spine beside the boxes. The right boxes are fed by an orange solid line from the Gmail node, which runs out and down a spine beside the boxes. Each box gets a hollow dot on the spine and a short arrow into the box.
   - Status dots: green only where real data shows the piece is running. Today that is Database, Gmail inboxes and Hourly job :27. Every other box gets a hollow dot meaning "connected, status not checked". Don't show green for anything that isn't verified.
10. **Hub to branches:** a grey spoke runs down from the hub through a hollow dot to the black pill "CINDER OPERATIONS · 6 BRANCHES · 9 LOOPS". From the pill, a black line drops to a black horizontal rail with hollow dots, and arrows drop from the rail into the six branch cards.
11. **Six branch cards in one row on desktop.** Each has a small header ("BRANCH N · 4 ITEMS", or "BRANCH 1 · BUILT"), a title, a one-line description, four numbered items with a sub-line each, and a footer. The nine loops each show a black "Loop N" tag and "Sends on its own".
    - **Branch 1 · Content engine** (built). "Writes and posts to Facebook and Instagram".
      1. Week writer: every Sunday morning
      2. Post queue: you pick, it schedules
      3. Publisher: 9 runs, 7:50 AM to 7:50 PM (Meta logo)
      4. Topic ranker: more of what got leads
      Footer: Built · needs Meta connected
    - **Branch 2 · Emails.** "Cold email in the window; a reply or bounce stops it".
      1. Cold email, 3 steps: day 0, +3, +4 · hourly at :27 (Gmail logo)
      2. Send window: weekdays 7 AM to 3 PM MT. Loop 7 · Sends on its own · built, waiting for deploy
      3. Re-engage after 60 to 90 days: people who never replied. Loop 2 · Sends on its own
      4. Pause an inbox on a bounce spike: that inbox only, others keep going. Loop 8 · Sends on its own
      Footer: 40 per inbox per 24 hours
    - **Branch 3 · Leads & research.** "Finds fence and generator shops, writes a line on each".
      1. Maps + hiring finders: nightly, 2:17 AM (Maps and Adzuna logos)
      2. Email + personal first line: from their own website
      3. Leads from review complaints: bad reviews about slow replies. Loop 6 · Sends on its own
      4. Flag "how much?" DMs: the CRM can't send DMs. Loop 5 · Sends on its own · flags for Sam
      Footer: Chains and closed shops skipped
    - **Branch 4 · Replies & booking.** "Sorts every reply and gets ready people booked".
      1. Reply sorter: every reply, by kind (Claude logo)
      2. Clear yes gets the booking link: plus confirmation and reminder
      3. Interested loop: answers, then nudges to book. Loop 1 · Sends on its own
      4. Instant reply to form leads: goes out at any hour. Loop 4 · Sends on its own
      Footer: Offer: free consultation
    - **Branch 5 · Consultation.** "Prep before the call, follow-up until they decide".
      1. Research brief: ready when they book (Claude logo)
      2. You run the call: 15-minute free consultation (You tag)
      3. Recap + proposal: you add the price
      4. Follow-ups after the consultation: until they decide. Loop 3 · Sends on its own
      Footer: No prices or discounts sent
    - **Branch 6 · Clients & money.** "Launches, checks on and reports for every client".
      1. Launch playbook: 28 days from signing
      2. Client health check: every morning
      3. Monthly report: on the 1st
      4. Referral ask at day 30: one ask, one reminder. Loop 9 · Sends on its own
      Footer: Money page: who owes what
12. **Below the branches:**
    - A dark terminal, "$ cinder status --today", under branches 1 to 3, in two columns: emails sent, loops on, kill switch, morning-page; replies, send window, sent automatically (see log).
    - Three flow cards under branches 4 to 6, joined to them by dashed grey lines:
      - FLOW A · Reply → Booked: Reply sorter → Interested loop → booking link → confirmation
      - FLOW B · Booked → Proposal: Research brief → you run the call → recap + proposal → follow-ups
      - FLOW C · Signed → Referral: Launch playbook → health check → monthly report → referral ask
    - A legend: green dot "running", hollow dot "connected, status not checked", orange line "hub to boxes", orange dashed line "data side".
13. **"What reaches you · only these":** one row of six: Calls (you dial and talk), Running the consultation (the 15 minutes are yours), Price and proposal (you add the price), DMs ("how much?" gets flagged), Replies that ask questions (they can ask about price), Bounce spike (that inbox pauses, you look).
14. **Bottom kill switch line:** "Kill switch · one for everything, one per loop. Loops start on."

Don't copy the mockup's small grey "Example data" footnote at the very bottom. It's a note to me, not part of the page.

## 2. Screen sizes
- **1280 px and wider:** as above. The poster is centered with a max width of about 1240 px, and the black boxes sit in the side margins beside the web. Six branches in one row.
- **900 to 1280 px:** collapse the sidebar to the 56 px icon rail and keep the same layout.
- **Under 900 px:** match `design/02-narrow-screens-portrait-light.png`. Use the 56 px icon rail, run the black boxes down both sides, and put the branches in two rows of three. A black trunk runs down the gap between branches 1 and 2 to a second rail that feeds row 2. The flow cards go in one row under the branches.
- Draw all connector lines as one SVG overlay positioned from the measured boxes, and redraw them on resize and after fonts load. Copy the approach from the mockup HTML.

## 3. Colors and style
- Light theme only. Page #fff, canvas #fafafa, ink #1d1e20, black boxes and cards #141516, accent blue #266df0.
- Orange (#D97757) only for the center Claude Code mark and the lines from the hub out to the black edge boxes. The Claude logo keeps its own brand orange wherever it appears.
- Blue only on the main button, links and the selected date range.
- No glow, haze, streaks or frosted glass.
- Use the official logo files in `logos/` as they are, multicolor where they exist (Gmail, Google Maps). GitHub and Vercel sit on small white tiles so they stay visible on dark.

## 4. Data
- Every count, status and dot comes from real data in the database. The mockup's 767 sent and 6 replies are real. Its other counts, percentages and status lines are examples, so don't hard-code them.
- Each loop shows its real state: running, waiting for the send window, or off.

## 5. The nine automations
All nine send on their own and **start switched on**. There's one global kill switch and one per loop, and **no dry run or trial mode**.
1. Interested loop: an interested email reply starts follow-ups until they book.
2. Re-engage after 60 to 90 days: people who never replied.
3. Follow-ups after the consultation, until they decide. These start only once I mark the recap as sent.
4. Instant reply to website form leads, at any hour.
5. Flag Instagram and Facebook DMs asking "how much?". The CRM can't send DMs, so this only flags them for me.
6. Leads from Google review complaints about missed calls.
7. Send window. Already built on `fix/reply-sync-and-pacing` (commit `920d0f04`), together with the reply-sync fix. It's waiting for my "deploy".
8. Pause an inbox on a bounce spike. Only that inbox pauses.
9. Referral ask about 30 days after signing.

## 6. Rules for every automatic send
- **Send window:** weekdays, 7 AM to 3 PM Denver time. The instant reply to form leads goes out at any hour.
- **Stop rules:** check them again right before each send. Stop on any reply, a bounce, a stop request, a suppression, do-not-contact, a booked meeting, or a customer.
- **No double sends:** one unique key per send, so a rerun of the hourly job never repeats a step.
- **Log:** every automatic send goes to a "Sent automatically" log, with a "Stop this loop" button on each contact.
- **Wording:** every message says "free consultation", never "free audit". It carries the real booking link, https://cal.com/audit-call/15min. It has no price, no discount, and no lead-in with "AI".
- **Pricing:** never offer a discount.

## 7. Wording sweep first
Before any loop is turned on, change every prospect-facing "audit" offer to "free consultation":
- `lib/prospect-sequences.ts` (11 strings, in the booking and Interested messages that already send automatically)
- `lib/offers.ts`, `lib/sms-templates.ts`, `lib/site-check.ts`, `lib/site-chat.ts`, `lib/auto-audit.ts`, `lib/audit-card.ts`, `lib/call-playbook.ts`
- singles in `lib/lead-finder.ts`, `lib/audit-engine.ts`, `lib/ask.ts`, and `app/api/site-chat/route.ts`
- the prompts in `lib/reply-triage.ts` and `lib/audit-followup.ts`

Search the whole repo for any others. Keep the live `/free-audit` URL working with a redirect.

## 8. Build order
1. Deploy the send-hours and reply-sync fix, once I say "deploy".
2. Do the wording sweep.
3. Build the shared guard: kill switch, window, stop rules, unique key, and the Sent automatically log.
4. Build the instant reply to form leads.
5. Build the follow-ups after the consultation.
6. Build the bounce-spike pause.
7. Build the Interested loop.
8. Build re-engaging old prospects, in January.
9. Build the referral ask, once a client signs.
10. Hold the review-complaint leads and the "how much?" DM flags for now.
11. Build the Sequences page above, light only.

## 9. Stays with me
Calls, running the consultation, the price and the proposal, DMs, and replies that ask questions.

## 10. Standing rules
- Never enter a password, card or code.
- Never buy, subscribe or start a trial.
- Never delete anything.
- Never touch my clients' businesses.
- Never invent a fact or a number.
- Never deploy unless I say "deploy".
- Never put API keys, tokens or real prospect or client data in code.
- Never change pricing, tier names, guarantees or legal text without my OK.

## 11. Done means
- Take full-page screenshots of the Sequences page at 1440 px wide and at 1080 px wide, on desktop, not mobile.
- Put each one next to the matching design image and list every difference: missing or extra elements, wrong text, wrong colors, misplaced lines, overlaps, cut-off text.
- Fix the differences and repeat until there are none.
- Check the page for the words "free audit", "trial" and "dry run". None should appear.
- Send me the final screenshots and a short list of what was built, what is still waiting, and anything you couldn't match. Don't deploy.
