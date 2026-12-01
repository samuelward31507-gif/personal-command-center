# Handoff to Codex: the Cinder client app (/app CRM)

Written 29 Nov 2026 at the end of a long Claude session. Read this first, then `AGENTS.md`.

## 1. What this is

Cinder Revenue Company sells service businesses (fence, generator dealers, other trades) a CRM that runs their whole business and automates everything that can be automated. The client app lives at `/app` in this repo, in `app/(client)/app/`.

The owner is Sam. His standard:
- **Design:** Attio's level (attio.com). Linear, Raycast and Superhuman are secondary references. Light theme with Attio's colours. Clean and professional, nothing that looks AI-generated.
- **Users:** owners who may be older. Plain words, big tap targets, everything visible in the sidebar.
- **Scope:** all-in-one. Texts, email, calls, quotes, jobs, calendar, invoices and customers in one place.
- **Current focus:** visuals first; technical work comes later.

## 2. Where the work is

| | |
| --- | --- |
| Repo | `samuelward31507-gif/personal-command-center` |
| Branch | `feat/client-app-site-look` (32 commits ahead of `main`, all pushed) |
| Production | `main`. **Never deploy or push to production unless Sam says "deploy".** |
| Vercel project | `personal-command-center` (`prj_52HOXhWbroOa9wmRmtrvDqQA5ESj`, team `team_kvsfiPqIJTwUodDiS1GLjBDL`). `cinder-revenue-company` is the static marketing site, not this. |
| Stack | Next.js 16.3.8 (Turbopack), React 19.2.8, Neon Postgres, Twilio for texts and calls, Claude for replies |

**The preview is blocked.** Vercel's preview build fails because these env vars are scoped to other branches. Sam has to add them for `feat/client-app-site-look`:
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_COOKIE_SECRET`
- `NEXT_PUBLIC_NEON_AUTH_URL`
- `DATABASE_URL`

Pushing does not trigger a deploy on its own.

## 3. Hard rules (from Sam)

- Never put credentials, API keys, tokens or real client or customer data in code, commits, logs or screenshots. Use demo mode for screenshots.
- Never handle payments or card details directly.
- Do not send texts, emails or messages to anyone.
- **Database:** only additive SQL migrations. Never touch migration `0064`. Never delete leads. Ask Sam before any database change.
- Leave the customer pages untouched: `/q` `/i` `/p` `/c` `/b`. App styles are scoped under `.shell` so they don't leak there.
- Show Sam screenshots of visual changes before anything goes to a preview.
- Be blunt. If part of the current app is better than an Attio idea, say so and keep it.
- `AGENTS.md`: this Next.js version has breaking changes, so read `node_modules/next/dist/docs/` before using Next APIs.

## 4. How the app is built

### The kit: new styling, use this

- `app/(client)/app/kit.css` holds every `k-` class: head, views, buttons, tags, avatars, rows, tables, board, inbox, quotes, calendar, sheets, switches, the Ask chat and record highlights.
- `app/(client)/app/kit.tsx` holds the components: `ShellCtx`, `View`, `Av`, `Tag`, `Head` (title + icon + colour + views), `Section`, `Stats`, `Blank`, and `Prop` (click-to-edit field: Enter saves, Esc reverts).
- Colour variables are `--k-*`. `--k-blue` is Attio blue and is used for the one primary button per screen (`.k-btn.pri`).
- Watch for clashes with old global classes. Never name a new class `.empty`, `.dot`, `.next`, `.done` or `.pri` on its own; prefix it with `k-`.

### Old stylesheets: leave them

`app.css`, `v5.css` and `v6.css` are still loaded underneath the kit. We tried pruning them and it broke screens. Selectors inside `:is()` and `:not()`, and class names built in code, defeat static analysis. Retire them one screen at a time, only when that screen no longer uses any old class.

### Screens

- `page.tsx` is the shell. It holds the sidebar (`SECTIONS`; places are filtered by modules, see below), the phone tab bar, Cmd+K and Cmd+J, and renders each screen.
- Screens: `today.tsx`, `inbox.tsx`, `calendar.tsx`, `numbers.tsx`, `jobs.tsx` (Jobs and Customers tables and the board, with saved views), `quotes.tsx`, `money.tsx`, `plans.tsx`, `record.tsx` (full record plus the side panel inspector), `system.tsx` (Settings: Connections, Automations, Tools, Agent, Account, Sam, Move in, Help).
- `autos.tsx` is the Automations screen: switches, plus an "In plan" switch per group.
- `assist.tsx` is Ask Cinder, a Claude/ChatGPT-style chat opened with the button or Cmd+J.

### Demo mode

`/app?demo=1` runs entirely in the browser from `demo.ts`, with the sample business "Ridgeline Fence Co." Use it for every screenshot.

### Server logic

All in `lib/`:
- `client-runtime-run.ts`: answering, booking, the Ask chat (`askCinder`) and voicemail.
- `client-close-run.ts`: reviews, win-backs (`runAutoWinbacks`) and referrals (`runReferralAsks`).
- `client-billing-run.ts`, `client-service-run.ts`, `client-parity-run.ts`.
- `app/api/cron/publish/route.ts` runs the scheduled sequences.

## 5. Automations, switches and modules

- `lib/automation-catalog.ts` lists 32 items in 8 groups (`front`, `calendar`, `quotes`, `money`, `after`, `found`, `team`, `custom`).
- **Real switches.** These are the `SWITCHED` keys; the server checks `autoOn(setup, key)` before sending:
  - `answering`, `booking`, `reminders`, `job_updates`, `follow_up`, `invoices`, `reviews`, `service_reminders`
  - `winbacks` and `referrals`. These two are `OPT_IN`: they start off and are saved in `setup.auto_on`.
- Switches that are off are saved in `setup.auto_off`.
- **Labels only:** the other items show "Included" or "Set up with Sam" with no switch behind them. Don't show "Running" for anything that doesn't actually run.
- **Modules** (`setup.modules`, empty means everything). Each group has an "In plan" switch. A module that's off hides its sidebar places (`inbox`→front, `calendar`→calendar, `quotes`→quotes, `invoices`→money, `plans`→after) and makes `autoOn` return false. This is how each client gets "their own" CRM.
- `lib/crm.ts` → `cleanOwnerSetup` validates `auto_off`, `auto_on`, `modules` and `views`. It must not import other lib files, because the tests run it under node's strip-types.

## 6. What changed this session

- Every screen rebuilt on the kit in Attio's style: white sidebar with a Records group and coloured object icons, tables with header icons and a totals footer, board lanes with coloured dots, a floating bulk bar, and record tabs with icons and counts plus Highlights cards.
- Sidebar shows every place, not five plus a More menu.
- Settings → Automations: 32 items, real switches, plus modules.
- Ask Cinder chat for how-to questions (from `lib/help-articles.ts`) and business-data questions. It hands anything else to Sam.
- Today: "What Cinder did for you" for the last 30 days.
- Win-backs run on their own; referral ask 10 days after a job; voicemail for missed calls, transcribed into the conversation (`/api/twilio/voicemail`).
- Saved views on the Jobs and Customers tables (`setup.views`).
- Side panel: actions on their own row, segmented stage switcher, and the Ask button moves clear of the text box.
- Attio blue primary buttons; row actions show on hover.

**Migration `0098_client_referral_ask.sql`** adds `client_threads.referral_asked_at`. It is not yet run on production. The production build checks migrations and will stop until it's run.

## 7. What's left

### Visual: Sam's current priority

1. Walk the full record page, the Inbox conversation, Quotes, Money and Calendar against Attio screenshots, and fix what's worse. Sam sends Attio screenshots; match them closely.
2. The space above table group labels is slightly taller than Attio's.
3. New places to design, once there's something real behind them:
   - **Growth:** win-backs, referrals, campaigns, review replies.
   - **Team:** hiring, call review, crew assistant.
   - **Marketing:** Google profile, job photos to posts.
4. Intro walkthrough video, built at the very end.

### Features: later

- Team comments with @mentions on a customer.
- Email compose with templates from the record.
- **Blocked on Sam:**
  - Card payments on invoices (Stripe Connect; needs his yes).
  - Facebook and Instagram DMs in the Inbox (needs a Meta app).
  - Map measuring (needs `NEXT_PUBLIC_GOOGLE_MAPS_KEY`).
  - A real test of moving in from Jobber.
  - Review replies (needs Google Business Profile).

### Already built (don't rebuild)

- Offline use on phones, with a queue that sends changes when the signal returns.
- Material orders to suppliers.
- Crew notes.
- Timesheets and clocking in.
- Job costing.
- QuickBooks.
- Custom fields.
- Tasks.
- Import and export.

## 8. Checking your work

- **Types:** `npx tsc --noEmit`. The repo is large; filter to `app/(client)`.
- **Tests:** `npm test`. Everything passes except `test-founding-offer.mjs`, which also fails on `main`.
- **Phone:** check every screen at 390px wide. Nothing should overflow, and tap targets should be at least 44px.
- **Look:** run `next dev`, open `/app?demo=1`, and screenshot desktop at 1440px and phone at 390px. Compare against Attio before calling something done.
- The screenshot harness used this session lived outside the repo. Recreate it with Playwright if you need it.
