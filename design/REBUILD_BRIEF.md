# Cinder Revenue website: rebuild brief

Written 27 Nov 2026, after a night of eight homepage directions. Sam's decision: restart the site from scratch, light theme, using Attio's site as the template for every page, with Cinder's own content and pictures. This file is the starting point for that rebuild. Read it before touching anything.

## 1. What the site has to do

The promise, in the hero, unchanged: **More jobs from the leads you already get.**

The visitor does not know they have a problem. The page's first job is to show them the problem and what it costs, and its only goal is a booked call.

What Cinder sells, in one sentence: *we find where you're losing jobs, build what fixes it, and it runs without you.* The free audit is the front door. The system is what they pay for. The app is where it lives.

Sam's rules for the homepage:

- No app, CRM or calendar at the very top.
- Educate on the problem before anything else.
- An overview, not a product page. The deep dives live on inner pages.
- Every route leads to "Book your free audit".

## 2. Rules that still stand

- Never deploy to production unless Sam says "deploy". Preview only.
- No prices, tiers, guarantees or discounts on the site.
- No invented testimonials, results, client counts or logos.
- Never "AI receptionist". No voice AI pitched.
- No "!" in copy.
- Sample data in any picture is labelled as sample.
- Show Sam rendered screenshots before anything goes to the preview.
- Do not copy Attio's artwork, product screenshots, logos or wording. Layout, pacing, where colour is used and how sections change are the template; every picture and every sentence is Cinder's.

## 3. The template: how Attio's pages are built

From Sam's two screen recordings (about 140 frames studied).

**Homepage, top to bottom**

1. Small centered headline, one line of support, two small buttons. Large picture directly under it, on a soft tinted ground, with pieces that slide in beside it on the first scroll.
2. A row of logos.
3. A small tinted label, then a two-tone statement: first sentence dark, the rest grey. Left aligned, modest size.
4. A long area with a short list fixed at the left. Each list item has a block on the right: a two-tone statement, one large picture in a pale panel, then two smaller points side by side, each with its own small picture.
5. A centered statement over one picture, cut off by a hard edge into black.
6. The dark stretch: a very large centered title over a simple line motif, a row of five short points, a statement beside a line drawing, a row of icons, one more statement.
7. Hard edge back to white. One large quote in a serif, which fills in word by word as it scrolls.
8. A statement beside four numbers, with a single line graph that draws as you scroll.
9. Customer logos and one customer story.
10. Four dated columns.
11. A dark closing band with one line and two buttons, then the footer.

**Inner pages** share one template: small centered headline over one picture; alternating statement-and-picture blocks; a quote; a grid of related items; the same dark closing band.

**What makes it look clean**

- Text is restrained. The hero headline is one line, about 3% of the screen width tall (roughly 46 to 48 pixels on a 1440 screen); section statements are much smaller. Nothing is 80 pixels.
- One type size per role, repeated exactly.
- Wide margins and the same vertical gap between every section.
- Colour is rare and lives in three places: small tinted labels, details inside the pictures, and one soft tint behind the hero picture. Everything else is black, grey and white.
- Dark sections are used twice only: the core idea and the closing.

## 4. How audit-led agencies structure their pages

A short look at agencies that lead with a free audit for contractors or for automation work. The patterns that repeat:

- **Name the leak in the headline.** "Your website is leaking calls and estimate requests." (contractorleadcheck.pages.dev)
- **Say what the audit uncovers, with money on it.** One contractor audit page lists five areas, "each with a dollar figure on what it's costing you". (webtoro33.pages.dev/free-audit)
- **A "sound familiar?" problem block before any service.** (footbridgemedia.com/free/contractor-website-audit)
- **Three steps: audit, plan, optional build.** The audit finds the highest-impact leaks first, the deliverable is short, and implementation is offered, not assumed. (contractorleadcheck.pages.dev, ask-geoffrey-ai.pages.dev)
- **A small, concrete deliverable.** A one-page audit instead of a thirty-page report. (contractorleadcheck.pages.dev)
- **Low-pressure terms stated plainly.** "30 minutes. No pitch." and "If your site is already strong, we'll tell you." (webtoro33.pages.dev, contractorleadcheck.pages.dev)
- **A bar of proof numbers** (years, contractors served). Cinder has none yet and must not invent any. Sourced industry statistics are the honest substitute.
- **Clarity beats cleverness.** One review of AI agency sites says most fail because they are unclear, and that dark backgrounds with glowing gradients are the look they all share. (veloxthemes.com/blog/ai-automation-agency-website)

Sources:

- https://contractorleadcheck.pages.dev/
- https://webtoro33.pages.dev/free-audit
- https://www.footbridgemedia.com/free/contractor-website-audit
- https://ask-geoffrey-ai.pages.dev/
- https://veloxthemes.com/blog/ai-automation-agency-website

## 5. Proposed homepage: Attio's structure, Cinder's story

| Attio section | Cinder section |
|---|---|
| Hero with one large picture | "More jobs from the leads you already get." Picture: where jobs are lost (not the app). |
| Logo row | The tools Cinder works alongside. |
| Two-tone statement | The problem, in one statement: most lost jobs are lost after the lead comes in. |
| Fixed list with blocks | **The leaks.** One block per place jobs are lost (after-hours calls, slow replies, quotes that go quiet, late invoices, no reviews). Each block: what it is, how you would know, what it costs, with a sourced statistic where one exists. This is the education. |
| Dark stretch | **The free audit.** What it checks, what you get, fifteen minutes. The clock transition lives here. |
| Large quote | Sam's founder quote. |
| Numbers | The three sourced statistics. |
| Four columns | What happens after the call: the plan, the build, it runs, what is left for you. |
| Dark closing band | "Find out what you're missing." and the button. |

Not carried over until they are true: customer logos, a customer story.

## 6. Design decisions to make before building

1. **Typeface.** Attio's site is reported to use Inter with a serif for quotes. Cinder already ships Inter and Geist Mono. Decide on a serif for the quote.
2. **Palette.** Sam's call (27 Nov): use the reference's colours. Sampled from his recording: white ground `#ffffff`; ink about `#17181a`; blue accent about `#266df0`; soft blue tints `#eef1fe` to `#d5dcfa` behind the hero picture; amber `#f0a000` and coral red `#e5484d` for tags and chart segments; green tags for positives. Crimson is no longer the accent.
3. **Pictures.** The current line drawings were made for black and look empty on white. Each needs redrawing for light, with more inside it.
4. **Where the app appears.** Not in the hero. Decide whether it appears lower on the homepage or only on the app page.

## 7. How to build it

- Build one section at a time, starting with the hero. Put each next to the matching Attio frame and compare size and spacing before moving on.
- Write a new stylesheet for the light site. Do not pile more overrides onto `site/assets/home2.css`, which has thirty-six layers from the dark design.
- Check every section at 1440, 1200 and phone width, and ask Sam to judge motion on the preview, since motion cannot be watched from the build environment.
- Homepage first. Inner pages after Sam approves it, one at a time, on the inner-page template.

## 8. Where things are

- Repo: `personal-command-center`, static site in `site/`. Homepage is generated by `python3 design/patch_home.py`, which rewrites `site/index.html`.
- Preview branch: `feat/cinder-minimal-premium-home`. Preview deploys are created through the Vercel connector for project `cinder-revenue-company`.
- Current preview state: a quick light recolour of the dark homepage (pass 36). Sam's verdict: nowhere near the target. Treat it as a placeholder.
- Reusable pieces worth keeping: the eased scroll engine and the clock transition in `site/assets/home2.js`; the real app screens in `site/software.html`.
- `?motion=on` on any homepage URL forces the motion on when the computer asks for reduced motion.
- Running notes for every pass so far: `design/HOMEPAGE_PLAN.md`.

## 9. First piece built

- `design/mock/hero-light.html` is the hero, built from scratch for light and checked next to the reference hero frame. It is a mockup: copy it into `site/` to view it (it loads fonts from `/assets/fonts/`). Not on the preview.
- The hero picture is an audit report for an example business: a five-step drop-off chart, the monthly leak total, and a table of the three leaks with what stops each. Two small cards sit over its edges (a missed call, a quote going cold).

## 10. Second piece built (27 Nov, hero approved by Sam)

- `design/mock/home-light.html` is the hero plus the next three pieces: the tools grid, the one-line problem statement, and the first leak block (after-hours calls). Built by `design/mock/mk_home.py`, which also writes an untracked copy to `site/_home-light.html` for viewing.
- Page frame taken from the reference: `#fafafa` ground below the hero, `#e6e6e6` hairlines, guide lines down both container edges, `#f1f2f5` picture panels, white cards.
- Sizes are set to match the reference at a 1900-wide window and scale down with the window (1440 is the floor for desktop). Checked at 1896, 1440, 1200 and 390.
- The leak block is the pattern for the other four: a two-tone statement, one large picture in a pale panel, a one-line sourced statistic, then "How you'd know" and "What it costs" side by side, each with a small picture.
- Sample numbers agree with the hero's audit report: three unanswered new callers, one in three leads becomes a job, $2,400 average job, $2,400 a month.
- Still open: the hero has no phone layout yet; nav items are placeholders; nothing is wired into `site/index.html`.

## 11. The clock, rebuilt for the light site (27 Nov)

Sam asked for the clock transition back as Cinder's own touch, simpler and in the new style. It is in `design/mock/home-light.html`, after the leaks.

- Where: the point where the page turns dark for the free audit. The reference cuts to black with a hard edge; Cinder scrolls through a clock instead.
- What happens: a centred statement ("Fifteen minutes to find yours.") sits over a small black dial drawn in hairlines. As the section scrolls in, the hand sweeps to fifteen minutes. The section then holds for about one and a third screens while the dial grows until it fills the window, the statement scrolls away, and "It starts with / The free audit" comes up inside it. The dial's inner ring of ticks stays as the line motif around the title. Five short points follow (what the audit checks).
- How: one sticky stage, a `clip-path` circle on the dark layer, an SVG of ticks sized to the same radius, and one eased scroll value. No rings rotating, no frame squaring off, no light flood. The nav turns dark with the page.
- Runs on phones. With reduced motion it is a plain hard edge to a dark band with the dial drawn at fifteen minutes. `?motion=on` forces the motion, `?snap=1` turns the easing off for screenshots.

## 12. All five leaks, and the page on the preview (27 Nov)

- The page so far is on the preview at `/new` (file `site/new.html`, written by `design/mock/mk_home.py`). The old homepage at `/` is untouched.
- All five leak blocks are built on one pattern. The list on the left stays fixed and its highlight follows the block on screen; each item is a link to its block. On a phone the list is a strip under the nav that slides to the active item.
- Pictures: calls by day and hour; time to first reply per lead; quotes on a fourteen-day line with opens and follow-ups; unpaid work by how long it has waited; finished jobs as tiles with the reviews marked.
- Sourced lines: CallRail on the first block, MIT / InsideSales on the second. Quotes, invoices and reviews have none because the site has no sourced figure for them yet.
- Sample numbers agree with the hero report: 71 replies and 58 booked, 19 quotes not signed, $3,100 a month from quotes, 34 finished jobs.

## 13. "Then we build whatever fixes it" (27 Nov)

Sam's point: the page read as a speed-to-lead offer, and Cinder builds across the whole business, websites included.

- New section in the dark stretch, straight after the five audit points. Label "After the audit", statement "Then we build whatever fixes it. Not one product. ..." and a button to `/everything`.
- Beside it, a ring in the clock's tick style with the eight parts of the business around it. An example audit lights three of them (front desk, quotes, after the job, the same three as the hero report). They light when the ring scrolls into view.
- Under it, the eight parts as cells, each one line about the outcome and a link to its page: getting found, front desk, calendar, quotes, money, after the job, team and office, custom. Outcomes, not a feature list.
- Closing line: "The one thing we don't do is run ads." (already on `/everything`).
- No count of builds is stated, and the phone agent is not mentioned, because voice is not being pitched.

## 14. Re-ordered around the audit (27 Nov, Sam: "We're not selling speed to lead. We're selling audits.")

The look stays. The order and the information changed so the page says, from the top, that Cinder audits the whole business and then builds whatever fixes it.

Order on `/new` now:

1. Hero. Headline unchanged (Sam's call, still open). New line under it: "We audit your business for free, find what's costing you jobs and hours, and build the systems that fix it." The audit report now has a fourth finding in hours, not dollars.
2. Tools row.
3. "What we do": "We take your business apart and fix what's costing you. Not one product. ... If a task repeats, AI should be doing it."
4. The clock: "Fifteen minutes, one call." into the dark stretch.
5. Dark: "It starts with / The free audit", then five things the audit covers across the business (calls and messages, quotes and booking, getting paid, work done by hand, getting found).
6. Dark: "How it works". Four steps (the call, the findings, the build, it runs) beside an example findings report with five findings in dollars a month, money waiting and hours a week.
7. Dark: "Then we build whatever fixes it", the ring (five of eight parts lit, matching the findings) and the eight parts.
8. Light: "What an audit finds". The leaks are now examples, and there are six: the five lead leaks plus "Work done by hand".
9. Dark closing band: "Find out what you're missing."

Still to build: founder quote, sourced numbers, footer.

## 15. Custom, a new hero, and the old tools strip (27 Nov)

- **Hero picture.** No longer a report screen. It is the business laid out as the path a job takes (getting found, front desk, calendar, quotes, the work, money, after the job) with the example audit's five findings pinned to the parts they belong to, each with its cost and its fix, and two parts marked "Fine as it is". Totals underneath. On a phone it becomes a list.
- **Headline.** Changed to "Find out what your business is losing." Sam had not answered the question; he said the hero still read as speed to lead. The old line was "More jobs from the leads you already get." Swap it back in `HERO` in `mk_home.py` if he says so.
- **Custom.** Said in four places: under the headline ("systems made for it. Nothing off the shelf."), in "What we do" ("Not one product, and not a template"), in step three of how it works, and in the build statement ("Made for your business, not pulled from a template. No two audits turn up the same list, so no two builds are the same."). The ring now switches between three example audits (fence company, plumber, roofer) that light different parts.
- **Tools.** The grid looked too much like the reference's logo grid. It is the moving strip from the old homepage again, with the logos in their own colours.

## 16. Tools grid back, hero made louder (27 Nov)

- Sam asked for the tools grid back in place of the moving strip. Restored.
- Hero picture, same idea, more in it: the parts of the path are tinted by what the audit found (red for money lost, amber for hours or money waiting, green for fine); each finding card has a large figure and its fix in a green tag; a blue dot travels the path on a loop and each part pulses as it passes; the totals are a dark card that overlaps the bottom-left corner; the ground behind is a deeper blue wash with a faint dot grid.
- Prompts were written for two other chats to carry this look into the personal CRM (`app/(agency)`) and the client app (`app/(client)/app`).

## 17. Split-screen hero, fewer colours (27 Nov)

Sam: the hero had too many colours and he wanted to try a split screen.

- Left half: label, headline on two lines, the line under it, two buttons, and "Free. Fifteen minutes. You keep what we find."
- Right half, on a soft blue wash: one card, the example audit as a list of the seven parts of the business top to bottom, each with what was found, what it costs and the fix. A dashed line joins them and a blue dot travels down it. The totals are a black bar at the bottom of the card.
- Colours in the hero are now ink, grey and one blue. The red, amber and green tints, the floating dark card and the dot grid are gone.
- The previous hero (the horizontal map) is still in `mk_home.py` as `steps` / `TOTAL` but is not placed.

## 18. The homepage, finished pass (27 Nov)

Sam approved the split hero and asked for the fixes from the message check, then to perfect the page before the look goes to the rest of the site.

Order on `/new` now, about a quarter shorter than before:

1. Split hero.
2. Tools grid.
3. "What we do".
4. The clock into the dark stretch: "It starts with / The free audit".
5. "How it works": four steps beside **what ran today** (five things the systems did for the example business, one that needs the owner). The findings report that used to sit here repeated the hero and is gone.
6. "Then we build whatever fixes it": the ring with three example audits, the eight parts, the ads line.
7. "What an audit finds": **three** examples, one about leads (calls nobody answered), one about money (work that isn't paid), one about hours (work done by hand). The other three blocks are still built in `mk_home.py` and are for the inner pages.
8. A booking row straight after the findings: "Yours will be different. That's what the fifteen minutes are for."
9. Founder quote, in a serif, filling in word by word as it scrolls. The words are the ones already on the old homepage.
10. Dark closing band, then the footer.

Cut on purpose: the row of five things the audit covers (a third list of the same parts), and the sourced-numbers section (all three sourced figures are about leads, which is the tilt Sam wanted gone; one of them stays inside the first finding).

Left to do before this replaces the real homepage: prune the unused styles in the generator, move the styles and script into files under `site/assets/`, and write the result to `site/index.html`. Then the inner pages.

## 19. The founder quote moved up (27 Nov)

Sam liked the quote most and asked for it as high as it can go. It now sits straight after the hero and the tools grid, before "What we do". The booking row that stood between the findings and the quote is gone, because the findings now run straight into the closing band and two asks in a row repeated each other.

## 20. The new page is the homepage on the preview (27 Nov)

Sam: build everything on the preview, deploy it all together once the whole site is done. The voice agent page stays on the site; it is only kept off the homepage.

- `design/mock/mk_home.py` now writes `site/index.html` (the homepage), `site/new.html` (the same page, kept so the old link works, marked noindex), `site/assets/light.css` and `site/assets/light.js`. Its `page()` function is the shared shell for every light page: head tags, nav, footer, stylesheet, script, chat.
- Carried over from the old homepage so nothing was lost: description, canonical and social tags, icons and manifest, the skip link, the chat assistant, and `data-cta` on every booking link. Added a phone menu, since the old nav's menus are not in the new nav.
- Not carried over: the bar that slid up from the bottom on phones asking for the booking (the new nav keeps the booking button on screen at all times), and the mega menu listing every build (the nav links to "What we build" instead).
- The old dark homepage is saved at `design/archive/home-dark-pass36.html`. Do not run `design/patch_home.py` again; it would overwrite the new homepage.
- `light.css` still carries styles from earlier heroes that are no longer on the page. Prune before production.

Next: the free audit page, then the rest of the inner pages, all through `page()`.

## 21. First inner page: the free audit (27 Nov)

`site/free-audit.html` is rebuilt on the light look from the same generator. The inner-page pieces now exist as functions in `mk_home.py` and are meant to be reused for every other page: `inner_hero`, `statement`, `cells` (a hairline grid of short points), `split` (statement beside a picture), `faq`, `ask`, plus the dark split and the closing band from the homepage.

Order: centred headline over the audit laid out as a map (the earlier horizontal hero, in ink, grey and one blue) / how it works in three steps / dark "What you leave with" beside the example findings report / "What we look at" in eight cells / "What to bring" beside a card of four rough numbers / questions / "Start with your website" / the booking calendar (the same embedded Cal.com calendar the old page had, now in its light theme) / closing band / footer.

The copy is the old page's, widened from leads to the whole business and with "custom" said once. The old page is in git history.

## 22. Every page gets its own spin (27 Nov)

Sam's rule: the theme is shared, but pages must not be the same few templates repeated. Each page needs its own picture, its own layout and one thing no other page has. The plan to put all the build pages on one template is dropped.

How that is kept honest:

- Shared and never varied: nav, footer, colours, type sizes, hairlines, the closing band.
- Varied on every page: the shape of the top (centred over a picture, split, split reversed), the picture itself (drawn for that page's subject), the order of sections, and one signature block.
- Inner pages are built by `design/mock/mk_pages.py`, which imports the shared pieces from `mk_home.py`, reads the builds' names and copy from `design/build_services.py` without running it, and writes its own stylesheet `site/assets/light-pages.css`.

First three, built to set the level:

| Page | Top | Its own picture | Its one thing |
|---|---|---|---|
| `/everything` | Centred over a board | All 32 builds on one board in eight columns, each a link, ending in a dashed "Yours" | An index that follows you down the page, part by part |
| `/websites` | Split, picture on the left | A phone showing a site with a quote form and open times, three callouts | A table that crosses out what most contractor sites do |
| `/answering` | Centred over a thread | One missed call timed to the second: 9 seconds to reply, 2 minutes to booked | Where calls get missed across one day, then the 78% figure filling a dark band |

Copy on all three is the existing copy from the old pages. Do not run `design/build_services.py`; it would overwrite these with the old dark pages.

### 22b. Second pass after Sam's review (27 Nov)

Sam: go further, every page has to hold the homepage's standard; he likes the founder quote and its setting; the plain list of rows on `/everything` is out, use diagrams.

- Founder quote block (`fq()` in `mk_pages.py`) now appears on inner pages, using only words Sam has actually said. `/everything`: "If it can be automated, it should be automated. If it's a repetitive task, it should be automated." `/websites`: "Everything is custom. It's custom to you. It's custom to your problem. It's not a template." Other pages need a line from Sam before they get one. Never write a quote for him.
- `/everything`: the 32-row index is gone. In its place: one audit picking 4 of 32 (drawn), then the eight parts as a grid of panels, each with its own small picture and its builds as quiet links.
- `/websites`: two phones side by side (most sites, greyed and crossed out, against yours); one visit drawn in four numbered steps on dark; a field that links to the site check. Sign cells, built-in cells and the related row removed.
- `/answering`: the day is now one chart, hour by hour, with a blue "With it" row; Monday report card beside the included list; questions set as a text thread; the related row became a four-step chain. Before/after table removed.
- No two of the three pages now share a section below the top, apart from the closing band and footer.

### 22c. Front desk finished (27 Nov)

Sam approved the level of the second pass. The remaining five front-desk pages are built the same way. Copy is the existing copy in `design/build_services.py` and `design/pages2.py`; nothing new was claimed.

| Page | Top | Its own picture | Its diagram |
|---|---|---|---|
| `/phone-agent` | Split, live call on a dark panel | Call with a transcript and waveform | The call as a fork: books it, or hands off to you; then the call summary |
| `/website-chat` | Centred over a browser window | Site with the chat open at 10 PM | What you give it against what it says, each answer tagged with its source |
| `/social-messages` | Split | Three apps dropping into one inbox | One message, three companies, who replied when |
| `/lead-vetting` | Left-set over a table | This week's leads, sorted | Two lead cards, one booked, one turned away |
| `/after-hours` | Dark, full width | One night on a ruler | Two calls at 2 AM going two ways; the rota; the morning summary |

Questions are shown three ways across the group (cards, fold-out, list, plus the text thread on `/answering`). The nav now turns dark over dark sections on inner pages too. Done so far: home, free audit, everything, websites, and all six front-desk pages. Left: 25 build pages (calendar 4, quotes 3, money 2, after the job 6, getting found 2, team 5, custom 3), then software, trades, story, about, questions, whats-new, audit, privacy, terms, 404.

### 22d. The whole site is on the light look (27 Nov)

Sam, away from his desk: finish every page, same design, each with its own feel; he will review at his computer. All 46 pages in `site/` are now built by `mk_home.py` (home, new, free audit) and `mk_pages.py` (everything else). No old dark page is left. Preview only.

- Build pages, 32 of them: each has its own top, one drawn picture and one diagram no other page uses. Shared across pages: the problem statement, the crossed-out/kept list, three ways of showing questions, the closing band.
- Other pages: the app (drawn app window; what you see beside what the customer sees), trades (tape measure to quote), story (three chapters), about (the founder quote as the picture), questions (all 60, grouped, with the group list following the scroll), what's new (dated list), the site check, privacy, terms, 404.
- Text for privacy, terms, questions and the site check is read from `design/mock/legacy/` (the old pages, saved before replacement) so nothing was retyped. The site-check form and result keep the ids and field names `site/audit.js` uses.
- Founder quote appears only with words Sam has said: `/everything`, `/websites`, `/custom-builds`, `/story`, `/about`.

Open before production:
1. Analytics. Production's homepage loads `/t.js` (anonymous page views and booking clicks). The light pages do not load it. Going live as is would stop the site's analytics. Sam to decide; it is one line in `page()`.
2. Terms page still names the old plans ("Book & Close", "Never Miss a Lead") and a $497 add-on, carried over word for word because it is legal text. It contradicts "no packages" elsewhere. Sam to decide the wording.
3. About page carries "No contract. Month to month, cancel by text with 30 days' notice." from the old page.
4. Not carried over from the old dark pages: the phone booking bar, the mega menu, the 3D/animated scenes.
5. `light.css` still has unused styles from earlier homepage attempts; old dark scripts and styles are still in `site/assets/` but nothing links to them.
6. Nothing was checked in a live browser: stills only. The site check posts to `/api/site-audit` and needs a real run on the preview.

### 22e. Rhythm pass (27 Nov)

Sam on the finished site: "seems like they all follow the same pattern", wants each page custom with different styles for how sections switch; keeping the top relatively the same is fine.

- `RHYTHM` in `mk_pages.py`: one row per build page (30 rows, no two alike, asserted). It sets the running order of the sections below the top, which ones sit on dark, tint or blue, the shape of the statement, line and cells, and how a section hands over to the next: `t-sheet` (rounded sheet sliding over), `t-arc` (curved edge), `t-angle` (slanted edge), `t-rule` (heavy rule), `t-exp` (grows from an inset card to full width as it scrolls in; script in `light.js`, off under reduced motion).
- `restyle()` applies the row after the page is assembled, so page content is untouched. Tops are not changed.
- Not yet done: the same treatment for home-level pages (app, trades, story, about), and any page-to-page transition. If Sam meant the switch between pages rather than between sections, that is still open.

### 22f. Clean pass (27 Nov)

Sam, after the rhythm pass: "Not like different designs, but something like on the first page ... just clean with a small amount of info." Read as the founder quote block on the homepage (he has praised it twice). The rhythm rows are no longer applied.

Every build page except answering, websites, everything and integrations is now five things: its top; the problem set like the homepage quote (serif line, one small sentence under it); its one diagram; its one line set the same way; three questions folded shut; then the closing band. `clean()` in `mk_pages.py` does this after assembly, so the fuller sections (crossed-out lists, numbered points, second pictures, included lists) are still in the file and can be put back per page.

### 22g. Full pass (27 Nov)

Sam, after the clean pass: pages need to be longer, with more information, unique designs, and stronger transitions on some. `full()` in `mk_pages.py` replaces `clean()`:

- Every section a page had before the clean pass is back, and the `RHYTHM` row for the page is applied again (order, surfaces, hand-overs).
- Added from copy that already existed but was never shown on the light pages: the three signs ("How you know you have it", three looks), "What we need from you / What we take care of" (three looks; from `pages2.YW`, shared within a part of the business), the four points or the before/after where a page lacked them, the page's line in the homepage quote setting where it had none, and "Works with the rest" linking to three neighbouring builds.
- Two more scroll-driven hand-overs: `t-wipe` (circle opening from the top, like the homepage clock) and `t-door` (opens from the middle). They sit on the what-we-need section on two pages in three.
- A page no longer repeats its problem headline as its closing line.
- Pages now run roughly 5,000 to 5,800 px tall on desktop, up from about 3,500.

### 22h. Pinned scenes on the most used pages (27 Nov)

Sam: the most useful pages should be much longer and more intricate, with other pages appearing inside them as graphics that build, move and change on scroll; he pointed at the launch page behind the banner at the top of Attio's site (not fetchable from here, so built from his description).

- `stage()` in `mk_pages.py` + a script in `light.js`: a dark stage pins to the screen for five screens of scrolling. Captions sit on the left with a progress line; on the right, one picture at a time, each taken from another page, its rows arriving one by one as you scroll. Clicking a caption jumps to its scene. Under reduced motion or below 981px wide the scenes are stacked, each with its caption.
- `/answering`: "Follow one lead through the business": the missed-call thread, the week calendar (booking), the quote and its check-ins (follow-up), the invoice (invoices), the review ask (reviews). Replaces the old dark "How it works" split.
- `/software`: "What it did while you were on the job": inbox, calendar, open quotes, money owed, Monday report, each linking to its page.
- Candidates for the same treatment next: free audit, everything, websites, home.

### 22i. /day: a page that is only pictures and scroll (27 Nov)

Sam: wants page themes that change colour as you scroll from one "page" to the next, with a visible page change, and fuller pages that are just designs and scroll animations "with clouds in the background or something".

- New page `site/day.html` (noindex, not linked from anywhere yet): "One day, start to finish." A fixed sky behind the page runs dawn, morning, noon, late afternoon, dusk, night as you scroll; a sun crosses and sets, a moon and stars come out, clouds drift at different speeds and change colour with the sky. Six chapters, each pinned: time, one line, one small sentence, a link, and a picture from another page whose rows build as you scroll. Between chapters the screen clears to sky while the colours change. The nav turns dark at dusk and night.
- Lines are existing copy from the build pages; the hero heading and "Scroll through a day at an example business" are new.
- Reduced motion or under 861px: chapters are stacked, the sky still changes colour.
- Code: `chap()`, `SKY`, `DAYP`, `CSS_DAY` in `mk_pages.py`; the `.dayp` script in `light.js`.

### 22j. /day made clean (27 Nov)

Sam on the sky version: he still wants the clean designs from earlier; clouds maybe later, sketched, left out for now; the page should be long and be a design that stays with the screen and animates as you scroll.

`/day` is now white, in the site's clean look. One split screen stays in place for the whole page: on the left, a row of the six times with the current one marked, one line in the homepage quote setting, one small sentence and a link; on the right, a tinted panel that never moves, with the picture inside it changing and building row by row. Six chapters, about 14,000 px of scroll on desktop. The sky, sun, moon, stars and clouds are removed (the sky version is in git at 6e1357e if he wants it back).

### 22k. /day: each chapter made its own (27 Nov)

Sam: looks pretty good; make it as long as needed, with things popping up and changing as you scroll, and make each one custom: a different colourway and a different kind of animation.

- Six chapters, six colourways (peach, blue, amber, mint, lilac, navy), each with its accent on the time marker and the tags.
- Six entrances for the picture: rise, slide in from the right, tilt up from a corner, pop from small, wipe open from the left, drop from above. Rows inside build differently too.
- A large faint time numeral sits behind each picture and drifts as you scroll. Two or three small tags pop in around each picture; each restates something the picture already shows.
- The app page's stage has its own colour (deep indigo), scenes that slide sideways and rows that pop. The app page's second button now goes to `/day`.

### 22l. One side moves, the other stays; more clock-style transitions (27 Nov)

Sam on the coloured version of /day: only one side should move at a time; sometimes the words scroll and the picture stays, sometimes the words stay and the other side is an abstract design (not a product picture) that builds; more transitions like the homepage clock, a few, spread across the site; the coloured panels and the big numerals did not look good. High quality, custom.

- `/day` rebuilt in `mk_pages.py` from three pieces. `words()`: the words scroll past on one side while one picture stays pinned on the other (CSS sticky, no script). `design()`: the words stay while an abstract drawing builds with the scroll: a dial whose rings draw and hand turns, a stack of slabs dropping onto each other, a field of dots filling in (dark). `portal()`: a pinned screen where the next dark section opens out of the light one.
- Colourways, big numerals and pop-in tags removed. Ink, grey and blue on white only.
- Portals placed: `/day` (clock-hand sweep), `/answering` (blinds, into the lead stage), `/software` (rounded square opening, into the app stage), `/everything` (diamond, before the eight parts), `/story` (sweep, chapter two). With the homepage clock that is six across the site.
- All driven by one script in `light.js` that sets `--p` on `[data-sp]` sections; off under reduced motion and below 861px, where everything is stacked and fully drawn.

### 22m. Refinement (27 Nov)

Sam: refine it; the clock-hand sweep transition is too basic, replace it with a real visual; the scroll designs look good, improve them; not every pinned section should be a split screen, some should be the whole screen, for example something coming down the middle.

- Sweep removed. `/day` now uses `pt-line`: a line draws down the centre of the screen with a blue dot at its tip, then opens left and right into the dark screen. `/story` uses `pt-bands`: six bands close in from alternating sides.
- New whole-screen section on `/day`, `spine()`: a line runs down the middle and the six moments of the day branch off it left and right as it passes.
- The dots design is now whole-screen: the field fills the dark screen behind centred words. The stack design is flipped so the drawing is on the left.

### 22n. Line graphs (27 Nov)

Sam sent a screen recording of Attio's architecture page ("i really like this") and asked where line graphs like theirs could go on our site. That page is the reference he could not name earlier ("the pop up link at the top of the page").

What he is responding to there: hairline technical drawings (a curve with dotted drops to the axis, hatching, small square nodes, bracketed mono tags), a serif line beside each, a chapter bar along the bottom, big moments that take the whole screen. Ours are drawn from scratch in that register; nothing is traced or reworded from theirs.

- Kit in `mk_pages.py` (`_lg`, `linefig`, `_g_*`): the plot box is 0..100 both ways, lines are an SVG stretched to the box with non-scaling strokes, and every label, node and hatch is HTML placed by percentage, so text keeps its size on a phone. The solid line is wiped in left to right by `--d`; nodes, drops and tags arrive as it passes. Driven by `[data-in]` on the chart (same enter-progress script as `.t-exp`), so it also draws on phones. Fully drawn without motion.
- Every chart is sample data and is captioned "Sample data, example business". No result is claimed.
- Six charts, each on one page, inserted after `full()` by `figs()`:
  - `/follow-up`: quotes still waiting on an answer, followed up on days 2, 5 and 10 against left alone.
  - `/reviews`: a year of reviews as a stair, every job asked against asked when you remember.
  - `/invoicing` (dark): what one job is owed, reminders, paid, and the wait when nobody asks (hatched).
  - `/reports`: eight weeks of leads in, jobs booked, quotes open.
  - `/answering`: when leads come in across a day, hatched for the hours on a job and the hours closed.
  - `/everything`: one business from lead to paid as a stepped line, the two biggest drops hatched and tagged "Fix this first" / "Then this", with the book button.
- `/day`: the top now sits on graph paper with the day's arc along the bottom and a marker that moves along it as the page starts to scroll. New whole-screen section `dayline()`: the day as one stepped line that climbs each time something is handled, wiped in by the scroll, ending on the 2:07 AM call that rang a person. A chapter bar (`.chb`, The day / Morning / Afternoon / Evening / Night) is fixed along the bottom from the spine onward, shows where you are, and jumps on click; hidden below 1000px.
- Not done: the homepage and `/free-audit` were left alone (approved). The audit chart is the obvious candidate for both; needs Sam's OK.

### 22o. Transitions like the clock, colour-wash bands, monotone (27 Nov)

Sam: the transitions are still weak; he wants the clock's recipe (an image you go through that opens on the next screen) with other images, Attio's colour-wash chapter bands that then go back to normal, and drawings that are black, white and grey.

- `portal(kind, label, line, title)` rebuilt. Each is an object that does its job, then its dark body becomes the next screen: `sheet` (an invoice writes itself and totals, unfolds sideways, opens; /day), `bubble` (a reply is typed, 0:00 to 0:09; /answering), `grid` (32 tiles fill and close up; /everything), `app` (the app icon is pressed and opens; /software). Line, bands, blinds, diamond and iris removed.
- Script: portals are smoothed (lerp, like the clock) and get `--a` (act one), `--g` (grow, exponential), `--f` (fade), `--t` (title) and an optional counter (`.pt-n`). Portals now also run on phones; other pinned sections still do not.
- `wash(kind, tag, title)`: three colour-wash bands (a, b, c) with grain. On /day the first band rises over the pinned spine (`data-cv`). /story chapters are now bands.
- Monotone: dial, stack, dots, spine, day-line and hero marker are ink and grey only; no blue or red in drawings. Charts slimmed (thinner line, smaller nodes and tags, 540px max).

### 22p. Sam's notes on 22o (27 Nov)

- Bands looked exactly like Attio's. Now our own: a straight colour wash under fluted vertical ribs (`--rib`), three palettes.
- Stack of slabs replaced by a thin-line drawing: follow-ups as arcs hopping along a baseline (Sent, Day 2, Day 5, Day 10, Monthly).
- Dial redrawn in hairlines: tick ring, dotted inner rings, one drawn arc, a hand with a square tip.
- Day-line is a smooth line graph, no steps; labels sit under the line to the right of each point.
- (Later, same day) Sam: the ribs still read as Attio's and he does not want lines. Bands are now a clean "ash and ember" wash: warm paper and grey with one ember glow from an edge (a from below, b deeper from below, c from the right). No ribs, no rainbow.
- (Later still) Sam: the ember wash "still feels the same". The feel was the blurred gradient with centred type, not the colours. Bands are now flat colour panels (cream, clay, ash) with a hairline sun on a ruled horizon (rising, setting, overhead) and left-aligned type. No gradients, no grain.
- (Final for now) Sam: keep the bands plain, no drawings; only the colour scheme must differ from Attio's. The sun panels were dropped. Bands are plain soft washes again, centred type, in a cool silver and slate scheme (a silver and ice, b slate and violet-grey, c pale silver). `_sun()` is unused.

### 22q. Homepage top rebuilt; motion no longer gated (27 Nov)

- Sam: the homepage top is weak and does not read as the homepage; he likes Attio's layout but not a CRM screen. New top (`.hm` in `mk_home.py`): centred pill, one very large headline, sub, two buttons, then a full-width "Free audit" window in the hairline style: seven parts of the business down the left, "Where the jobs went" as one line (100, 71, 58, 39, 34) with the two biggest drops hatched and tagged, three "fix first" findings on the right, the three totals along the bottom. Same sample numbers as before. It draws once on load.
- Sam could not see any scroll motion: his system has reduce-motion on, and every scroll effect was switched off for it. Scroll-driven effects now run regardless; `?motion=off` turns them off. The one auto-rotating block still respects the setting.

### 22r. Homepage, top to bottom, first pass (27 Nov)

Sam approved the new top. Changes he asked for: Mac window buttons (red, yellow, green); the dark sections' pictures redone simple and colourless; the eight parts were cluttered, extend the page and let them open; more motion. He asked whether to keep the black totals bar under the window: removed (the same figures are already in the window).
- "What ran today" is now a hairline timeline (`.tml`) that draws as it scrolls in.
- The ring, the example tabs and the eight-cell grid are gone. `.pb` is one pinned screen: words stay left, the eight parts ink in on the right and each opens its one line in turn; each row links to its page.
- (Later) Sam: the dark sections still felt crammed. Opened up, one idea per screen. `.hv`: statement, then the four steps along one drawn line; the "what ran today" timeline is gone from the homepage. `.pv`: statement on its own, then a pinned screen showing one of the eight parts at a time in very large serif with its line and eight ticks; plain list on phones.
- (Later) Sam: no slideshow of words. `.pv` is now a split pinned screen: eight thin rings build outward in layers on the left (one per part, each drawn differently), and the eight names scroll through on the right like a wheel with the current one lit and its line shown. Rows link to their pages again.
- (Later) Sam circled the fine vertical lines behind Attio's dark "Connectivity" section: "I like these lines… want to add things like this in". Added our own pinstripe (1px every 7px, about 7% white, fading out from the middle) behind `.hv`, the top of `.pv`, and the pinned parts screen.
- (Later) Sam: add the overall line work from the same Attio screenshot. Dark homepage sections now have side rules on the container, a ruled strip of cells (`.rsp`) between blocks with small nodes at its corners, and a dashed centre line with a node on the pinned parts screen.
- (Later) Sam: pinstripes only at the top and bottom of a section, like Attio's; the rings-and-wheel version of the eight parts looked tacky. Pinstripes now fade out 230px from each end and stay inside the frame. Eight parts: a quiet list on the left with a marker that steps down it, and on the right eight thin plates set down one on another, the current one bright, with its one line under the drawing. The centre dashed line is gone.
- (Later) Sam: the page needs a reason for each thing being where it is; unsure whether to go back to copying Attio's layout. Homepage reordered into one argument: top (promise and the audit), tools row (fits what you use), the problem (statement and three leaks, moved up from the end), what we do, the clock into the free audit, how it works, what gets built, the founder quote (moved down), the ask. Recommendation given: keep Attio's look and section types, not its order, because Attio sells to people who already know they need a CRM and we have to show the problem first.
- (Later) Sam pointed back at the Attio recording: the dark "This is what we've always been building" run (a statement alone, then big words and short paragraphs scrolling with a lot of space past a drawing that builds in layers) and the light row of tiles above it. Ours: `.hq` "How it works" is light again, four tiles of 25 small squares that go from scattered to in order, one per step, now placed before the clock. `.pv` opens on "Then we build whatever fixes it." alone, then the eight parts scroll past as large serif names with their lines well below, while the plates stack on the right (sticky). Order: top, tools, problem, what we do, how it works, clock, what gets built, quote, ask.
- (Later) Sam wants the layered drawing closer to the one in the Attio recording, "different but similar". Plates are now drawn as flat squares, each with its own pattern (dot grid, rings, ruled lines, joined nodes), and laid over with a CSS matrix: the first starts face-on as a dotted panel and tips into place, the rest set down above it, each tagged with its part's name while current.

### 22s. Hero satellites and page-to-page fade (27 Nov)

Sam sent two Attio homepage screenshots: past the top, their window steps back and three small Mac windows come out at the sides with live content. Ours: `.hm-x[data-sp]` pins the audit window for about a screen; it scales to 0.8 and three small windows (`.hm-q`) come out from behind it and fill in line by line: a missed call and the text back, a dark "what ran today" log, an invoice from finished to paid. Same sample data as elsewhere. Off below 861px. Also added a cross-page fade with the View Transitions rule (`@view-transition{navigation:auto}`), which browsers without it ignore.
- (Later) Sam: it looks good but can't look identical to Attio's. The three small windows are no longer Mac windows: they are square-cornered call-outs with a mono tag and the finding's name ([Fix 01] Quotes, [Fix 02] Front desk, [Fix 03] Calendar), each joined to the audit window by a leader line ending in a square node, and each showing that finding fixed.
- (Later) Sam: transitions need to be quicker. Scroll distances cut: hero call-outs 210vh to 155vh and they start sooner; object transitions on /day, /answering, /everything, /software 300vh to 215vh; the homepage clock 235vh to 200vh. Page-to-page fade 0.64s to 0.40s in total.
- (Correction) Sam meant only the new hero call-outs. The object transitions (300vh), the clock (235vh) and the page fade are back to their earlier timings; the hero call-outs keep the quicker 155vh.

### 22t. "Fix them all" (27 Nov)

- Analytics: every light page now loads `/t.js` (the existing anonymous, cookie-free script), as the live homepage does.
- Homepage bottom half: the three leak sections are black, white and grey (scoped under `.lk`: right is light grey, wrong is ink, waiting is mid grey or hatched). Measured: no coloured pixels left in that block.
- Homepage second transition: `portal('bars', …)` between the leaks and "What we do": three bars fill as a total counts to $6,400 a month, then close up into "That is what an audit finds." The homepage is now written by `mk_pages.py` as well so it can use the pages stylesheet.
- Still Sam's to decide, not changed: terms page plan names and the $497 add-on, the about page "no contract" line, the quotes under his name.
- Sam's answers (27 Nov): hide the terms page for now (footer link removed, page set to noindex; the file is kept for when he sends new terms); keep "No contract. Month to month, cancel by text with 30 days' notice." on About; all three quotes under his name approved.

### 22u. Menu of every build, and the whole site in black, white and grey (27 Nov)

- Sam: "I want all the tabs… at the top of the page." The nav's "What we build" now opens a full-width panel listing all 32 builds in their eight groups, plus links to Everything, One day, Check your site and Questions. On phones the menu has a folding "All 32 builds" list. `MEGA` in `mk_home.py` reads the same data as the pages.
- Sam: bring every page up to the homepage. `mono()` in `mk_home.py` turns every coloured value in both stylesheets and in page markup into the grey of the same lightness at build time (strong accents go near-ink). Kept: the Mac window buttons and the cool wash of the chapter bands. Measured on twelve pages: no coloured pixels above the threshold.


## 22v. Every page brought up to the homepage (Nov 27)

Sam: "Do the things you can and bring that custom / advanced feel to all pages."

- Every build page now has a clock-style transition (`trans()` in mk_pages.py) after its problem section: an object fills, grows to the whole screen, and opens on a dark screen with the page's own line. Object by part of the business (`GKIND`): desk = bubble, sales = sheet, calendar and team = grid, money = bars, after the job = five columns (new `cols` kind), getting found and custom = app. Titles reuse copy already on file (`BY[slug]['short']` or `X[slug][3]`); no new claims, and no counter where a number would be invented.
- Fine vertical lines at the top and bottom of dark sections site-wide (`.cl` in light.css; `.yw0,.sg2,.sx.dk,.lf.dk` in light-pages.css), as background layers.
- Homepage: a "Built for trades that quote" row under the tools row, seven trades linking to /trades (names from the Trades page plus Fence).
- `/new` removed (unlinked duplicate of the homepage).
- Still needs Sam: photo and background, real proof, build timeline, terms wording.

## 22w. One drawing made for each page (Nov 27)

Sam: "Fix them all. Custom to the page. No repeated images. Every page needs to be on par with the homepage."

- `design/mock/drawings.py`: 36 hairline drawings on a 560 x 320 canvas, one per page, each used once (31 build pages, plus Free audit, Trades, About, What's new, Questions, Integrations). Each is a list of steps and one plain rectangle, the focal.
- `dportal()` / `trans()` in mk_pages.py: section `.pt.pt-dw`. The drawing draws itself step by step as you scroll (`--a`), the focal fills, then grows to the whole screen (`--g`) and opens on the page's own line. This replaces the six shared objects from 22v on build pages. Answering, A day, Everything, The app and the homepage keep their own one-off transitions.
- Free audit page is now written from mk_pages.py (with the pages stylesheet) so it can carry its transition.
- Trades page: a small drawing for each of the six trades in the grid (`TRSVG`).
- Check run: no drawing over 400 characters appears on more than one page; no overflow on any page at 1440 or 390 wide.
- Not done: the build pages still share section layouts (problem, signs, how it works, what changes, questions). The words and the product windows differ per page; the block shapes do not.

## 22x. Page-by-page passes begin; homepage notes (Nov 27)

Sam: every page needs the homepage treatment, many passes each, not one picture per page. Homepage "is really solid" apart from two notes.

- Homepage: trades row removed (Sam crossed it out). Leaks section back in colour ("I liked the colors here"): `.lk{--blue:#266df1;--red:#e5484e;--amber:#f0a001}`, kept through `mono()` via `_KEEP`.
- Free audit, pass one (`FAUDIT` in mk_pages.py): a pinned three-step stage (`.fa3`: a week with one slot filling, a call as alternating bubbles, the report drawing in), the report rows arriving one by one (`.far`), and the eight places as one line that walks across and back (`.faw`). Old three-cell row and icon grid removed; all copy unchanged.
- Order agreed for the rest: one page at a time, shown to Sam after each pass.

## 22y. The hero window plays on its own (Nov 27)

Sam sent a recording of Attio's homepage hero: "i like this... it's just a video, has nothing to do with the scroll."

- The audit window now steps through five views on a timer (4.8 s each, paused off screen or in a background tab): the overview, then Front desk, Calendar, Quotes and Money. The sidebar selection and the matching "Fix first" card move with it, the heading and the fix line type in, rows and bars arrive in turn. `_hm_view()` / `_HM_VIEWS` in mk_home.py; script at the end of `JS`. `?view=N` holds one view for screenshots.
- Every figure in the views is sample data already on the homepage (`LOGROWS`, `TASKS`, the unpaid buckets, the findings). Nothing new.
- The scroll call-outs are unchanged.

## 22z. Hero becomes a walkthrough, not a slideshow (Nov 27)

Sam: "not just pictures put into a slideshow... an actual walkthrough... the things coming out on the side have other things running on it that hook up with the screen that it's showing." And the three pop-outs with black leader lines "look pretty cheap", covering words.

- Pop-outs and leader lines removed. On scroll the window shrinks and three windows slide out beside it, not over it: the customer's phone (left), the owner's phone (right, top) and a dark log (right, bottom). `_HM_SAT` in mk_home.py.
- One clock (1.05 s a step) drives the screen and all three windows. Each scene shows the leak the audit found, then the fix handling it step by step: a missed call texted back and booked; the five hand tasks switching to "Runs itself"; quote #1042 checked in on day 2 and 5 and signed; an invoice sent the day the job ended, reminded, paid. Elements carry `data-sc` (scene) and `data-at` / `data-to` (steps). `?view=N&step=K` holds a moment for screenshots.
- Sample dialogue in the phone is new wording, shown under "Example business, sample data".

## 23a. The homepage standard carried to the other pages, pass one (Nov 27)

Sam: homepage "is complete... bring this level of designing to every other page GO".

- One live engine for the whole site (end of `JS` in mk_home.py): any `.hm-x` or `[data-live]` root; `data-sc` scenes, `data-at`/`data-to` steps that appear and leave, `data-hd` steps that hold their place and fade in, `data-ty` typing. `data-live="N"` is the number of steps before it loops. `?view=0&step=9` holds the end state.
- Booking rebuilt by hand: the week and the customer's phone play one booking together (three open times offered, Thursday picked, the slot fills, reminder, confirmed), plus a new "What lands on your calendar" card. `BKLIVE`, `BKCARD`.
- The other 29 build pages (`SIDE`, `liven()` in mk_pages.py): each page's own first-screen window now fills in row by row, and a second window runs in step with a script written for that page. Centred heroes get a phone, an owner's-phone card or a dark log beside the window; split heroes get a ruled strip under the hero that fills cell by cell.
- All dialogue and log lines are new sample wording, under each window's "Example, sample data" label.
- Still to do by hand, page by page: the sections below each first screen.

## 23b. Attio's product-page anatomy, from Sam's recording (Nov 27)

Sam: "everything needs to be following attio's designing" and sent a four-minute recording of attio.com: homepage, Universal Context, Data model, Enrichment, Call intelligence, Reporting, Ask Attio, Workflows, help centre.

What their product pages are made of, in order: a short label and a centred headline with a picture made for that page; a bold sentence that runs on in grey; three bordered cells, each a small product picture over a bold line and a grey line; a split with a statement and a list on the left whose active item changes the window on a tinted panel on the right; a row of four or five short text columns, sometimes on black; a serif quote; a centred heading over a numbered grid linking the other product pages; a black closing block.

- Follow-up rebuilt to that anatomy as the pattern page: centred live hero (quote and phone, `FU_LIVE`), three cells with pictures made for the page (`FU3`, `.v3`), the dark schedule kept, a self-stepping list that drives the open-quotes window (`FUACD`, `.acd`, runs on the live engine), then included, questions.
- Every build page: the "Works with the rest" cards are now one numbered grid of the eight parts (`plug()`, `.pl8`).
- Waiting on Sam's OK on Follow-up before the same anatomy goes onto the other build pages, each with its own pictures.

## 23c. The standard, and Estimates (Nov 27)

Sam's standard: every page as good as the homepage, the homepage as good as Attio. Per page: a playing first screen; a zoom-through transition drawn for it; a second scroll moment of a different kind (a pinned split where one side animates); three cells with pictures made for it; a list that steps and drives a window; a real graph where there are numbers; a little colour where it means something; header and section order unlike its neighbours.

- Estimates rebuilt to all eight: `ES3` (three cells: photos and a voice note, the price book, the approve button), `ESWEEK` (`.ewk`, pinned: one week after the site visit, the slow way crawling along in black while "Another quote" markers arrive in red, the draft sent the same day in blue, with the three before-and-after lines scrolling beside it), `ESACD` (list on the right this time, stepping through one estimate while the draft window follows).
- `HAND` in mk_pages.py lists pages rebuilt by hand; `full()` adds nothing automatic to them.

## 23d. Nothing tailored to one trade (Nov 27)

Sam: "there should be no reference of a specific trade... It's all generalized because we serve everybody." He approved Estimates and asked for graphs throughout, each page different, including a full-width growth curve like Attio's "Run at any scale" screen.

- `detrade()` in mk_home.py runs on every page as it is written (`_DT`, longest phrase first): the example business is Ridgeline Services, and every sample job, text, line item and review is general (Full install, Repair, Add-ons, Materials). It prints any trade word it finds left over; the build is clean.
- `site/audit.js`: the website example in the error text is now yourbusiness.com.
- Not changed: the Trades page, which is about trades by nature. Waiting on Sam for what to do with it.
- Sam chose to rewrite the Trades page general: it is now `/who-its-for` ("Built for businesses that quote jobs."), with no trade named; `/trades` and `/generators` redirect to it (site/vercel.json); menu, footer and sitemap updated; the six trade drawings and the fence drawing are gone, replaced by one drawing of three different buildings and a quote sheet. The fence-only line "Seven fence types" is no longer on the site.
- Next: Reviews, with a full-width curve as its own graph (Sam asked for the Attio "Run at any scale" kind somewhere), then Invoicing, Answering, Lead vetting, Websites. Each page's graph and scroll moment must differ from the last.

## 23e. Audit of Attio's site, from Sam's four-minute recording (Nov 27)

Sam: "audit all of their pages first and look at all the possible different designs, then begin." All 130 distinct screens read. Pages seen: home, Universal Context, Data model, Enrichment, Call intelligence, Reporting, Ask Attio, Workflows, Custom agents, Web agent, Sequences, Apps, MCP, Developer platform, Customers, Pricing, Help.

**First screens (ten kinds)**
- H1 centred headline over a product window on a lavender wash (home, Sequences)
- H2 headline in the middle with small cards floating around it on faint guide lines (Reporting, Custom agents)
- H3 headline left, a flow diagram of connected nodes right (Workflows)
- H4 headline left, one card floating right (Call intelligence)
- H5 headline over a board of columns (Enrichment)
- H6 headline over a map of linked objects (Data model)
- H7 headline over a huge arc (Universal Context)
- H8 an all-black page with a wireframe figure and a mono label (Developer platform)
- H9 headline between rows of app icons on a dotted grid (Apps, MCP)
- H10 plain centred with a control under it (Pricing toggle, Help search)

**Sections (twenty kinds)**
S1 bold sentence running on in grey. S2 three bordered cells, picture over title over line. S3 split: statement and stepping list left, window on a tinted panel right. S4 tabs over one chart. S5 statement left, one huge number right. S6 a curve across the full width with lines dropping to the baseline and a small stat grid. S7 serif quote on a dotted ground. S8 logo strip. S9 a row of four or five short text columns, light or black. S10 black band with an arc and five columns. S11 centred heading over a numbered grid of the other pages. S12 dated cards in a row. S13 three numbered steps on hairlines. S14 a heatmap of small squares. S15 two rows of small cards sliding sideways. S16 case-study cards with a photo. S17 pricing table. S18 one-line sign-up strip. S19 a gallery of different charts in cells (map, ring, bars, area). S20 centred heading over a row of icons.

**Grounds and colour**
White inside a hairline frame; a lavender-to-white wash under heroes; soft grey tinted panels behind windows; dotted grids; black with fine vertical lines at top and bottom; black with a dotted grid; a faint grey glow in one corner. Ink, greys and one cornflower blue carry almost everything. Purple, orange, green and pink appear only inside charts and status chips.

**What we cannot honestly use:** S8 logos, S7 customer quotes, S5 and S6 with real usage numbers, S16 case studies, S17 pricing (no prices on the site). S5 and S6 can be used with sample data clearly labelled.

**Assignment, so no two neighbouring pages share a first screen or a signature section**
- Estimates: H1 + pinned week graph (done). Reviews: H2 + S6 full-width line (done). Follow-up: H1 + S3 (done; add S13).
- Invoicing: H4 + S19 small chart gallery of the unpaid buckets. Bookkeeping: H5 board + S14 heatmap of receipts by job.
- Answering: keep; add S5 with the 78% survey figure it already cites. Phone agent: H3 flow of one call. Website chat: H4. Social messages: H6 three apps into one inbox. Lead vetting: H5 board (fit / not a fit). After hours: H8 all black.
- Booking: H1 (done) + S13. Reminders: H4 lock screen. Dispatch: H5 three crews + pinned day. Job updates: H3 route.
- Proposals: H2 three options floating. Win-backs: H7 year arc. Maintenance reminders: H7 variant, ring. Referrals: S6 as a true doubling curve. Campaigns: H6 list to one send. Review replies: H2 two reviews.
- Websites: H1 browser. Local search: H9 pins on a dotted map. Job photos: H2 one photo, three posts.
- Hiring: H5 board. Team assistant: H4. Field notes: H3 voice to notes. Reports: H2 + S19. Call review: H8 black + waveform.
- Custom agents: H3. Custom builds: H6. Integrations: H9.
- About, Questions, What's new (S12), The app (S4 tabs), Everything (S11), Who it's for, Free audit: one each, after the build pages.

## 23f. Seven kinds of hand-over; Reviews curve bends and floods (Nov 27)

Sam on Reviews: drew an exponential curve with drop lines over my straight line; marked the dark cells "weak"; and "we're still doing the same design, the same zoom in on the rectangle... everything needs to be custom."

- `TKINDS` in mk_pages.py: every page's drawing now hands over one of seven ways, assigned in menu order so neighbours differ: rect (the old zoom), iris (a circle opens from the focal), doors (the white screen parts down the middle), blinds (eight horizontal slats close), thru (the drawing flies at you and you pass through it), rise (a dark sheet with round shoulders comes up), slash (a diagonal sweeps across). Every fifth lands on blue instead of black (`t-blue`). 5 pages each.
- Reviews: the curve is exponential with 36 drop lines, pinned, and its own filled area swells from the bottom-right corner, turns blue then black, and becomes the next section. No rectangle transition on this page. Labelled "Illustration"; the "20 a month / 3 a month" tags are gone because they described straight lines.
- Reviews: the three dark cells are replaced by one lit timeline (`RVPIPE`, `.rvp`): job marked done, ask queued, text sent, review left, on your profile, lighting in turn on the live engine.
- Still true: seven kinds across 35 pages means each kind repeats five times. More kinds are needed, and graph pages should hand over through their own graph the way Reviews now does.
- Sam: "I want the expo graph to look like Attio's." Reviews curve rebuilt to that form: inside the page frame under a dotted band, a gentle bend from the bottom-left to the top-right corner, 150 fine drop lines that strengthen to the right, and on the left a blue tag, a bold-then-grey sentence and four figures with blue bars (34 jobs finished, 5 asked, 3 received, about 17 missed: the example month already on the homepage). It still draws on scroll and then floods from the bottom-right into the dark timeline. `#e4ebfe` and `#1f4fbe` kept through `mono()` for the tag.
- Sam: "I kind of want the graph to be the transition... zooms in on the graph and then it transitions from there." Done on Reviews: after the curve draws, the whole graph scales up about a point under the curve (86% 74%), the area under it fills blue until blue is the screen, then darkens into the timeline. The circle flood is gone.

## 23g. Invoicing (Nov 27)

Sam approved the Reviews graph-as-transition ("Perfect"). Invoicing rebuilt by hand, different from Estimates, Reviews and Follow-up:
- Split hero kept (headline left, the invoice card right, strip under it).
- `IVNUM` (`.ivn`): the page's own line beside one large figure, $14,600 waiting, labelled sample data.
- `IVBARS` (`.ivb`), pinned: what is owed by age as three stacked bars in three blues (This week $4,300, 8 to 30 days $6,200, Over 30 days $4,100; the buckets already on the page). They rise in turn, then the view goes into the oldest bar, which fills the screen and darkens into the next section. This is the page's transition; no drawing portal here.
- `IVLAD` (`.ivl`): the three reminders on black, stepping to the right and getting firmer (plain, amber outline, red outline), then a blue Paid, arriving in turn.
- `IV3`: three cells (the job day and invoice on the same day, the pay button in the message, a list by customer).
- Blues `#cfdcfd` and `#7fa8f7` kept through `mono()`.
Done to the standard: homepage, Estimates, Reviews, Invoicing. Close: Follow-up.

## 23h. Lead vetting (Nov 27)

Sam: "Full upgrade". Lead vetting rebuilt by hand:
- Left-set hero over the sorting table with the phone beside it (kept, plays).
- `LVGATE` (`.lvg`), pinned: a gate chart. Four leads run left to right through five dashed question gates (job type, size, address, timing, budget range). Two stop at the gate they fail with a red dot and the reason (90 miles out; below your minimum); two run the whole way in blue and end on a Booked chip. Then those two blue lines thicken until they are the whole screen, which darkens: that is the page's transition.
- `LVACD`: the five questions step on their own and both lead cards light the matching answer.
- `LVCMP` (`.lvc`): the three before-and-after pairs as three columns on black, the old way struck through over the new in serif.
- "One loose board" is now "A very small job" in `_DT`.
At the standard: homepage, Estimates, Reviews, Invoicing, Lead vetting. Close: Follow-up.
- Sam on Invoicing: "I like the idea of the first one. I just thought it needed upgrades... better designing, a little bit better transitions. I didn't mean completely redo the page." ("Full upgrade" had meant Invoicing, not "move on".) Upgraded in place, layout unchanged: dashed $2k/$4k/$6k guides, rounder bar tops and a "$14,600 in all" chip on the bars; the hand-over is now three beats (everything but the oldest bar steps back, the view eases into that bar, and "Sent the day the job ends, followed up until it is paid." arrives on the dark before the reminders); the $14,600 figure counts up when it comes into view (`[data-count]`, in light.js). Lesson: when Sam reacts to a page just shown, the note is about that page.
- Sam on Invoicing again: likes the colour scheme and the idea; "it needs more designing... crisp line designs... and the transition needs to be better." Added, layout unchanged: a ruled strip of 60 day ticks under the $14,600 figure, bracketed into the three ages with their amounts (`.ivn-r`, draws on enter); the hand-over now lands on a blue screen where 22 fine white day lines sweep in from the left with Sent / Day 3 / Day 10 / Day 21 markers before the words arrive, then settles to black (`.ivb-g`); and the reminders section opens with a drawn schedule: a white line with four nodes and dashed drops to a dashed "Paid at any point: the reminders stop" rail (`.ivl-d`). `#1b4fc0` kept through `mono()`.

### 23i. Invoicing: fuller screens (Nov 27)
Sam: "I like these designs... there just needs to be more on the screen." Kept layout, colours and transition; every picture now draws from one list of seven sample invoices (`_IVX`, sums to $14,600).
- Hero: three layers on one clock (outstanding list behind, invoice with line items in front, customer's phone beside it).
- $14,600 screen: each invoice stands on the 60-day ruler at its age, height by amount, with $1k/$2k/$3k guides.
- Bars screen: customer/job/age/owed table under the statement; bar segments sized by amount and labelled with it.
- Blue hand-over: a schedule line through the four markers, each named (Invoice, Friendly reminder, Firmer reminder, Third reminder).
- Dark screen: per-customer reminder switches under the text (one "Stopped by you").
New sample wording: Labor, Materials, Third reminder, Reminders / Per customer / On / Stopped by you.

### 23j. Invoicing signs + Reviews upgrade (Nov 27)
- Invoicing "How you know you have it": Sam crossed the plain list out. Now three ruled columns, each a small line drawing (`signs_pic`, `SIGN_PIC`). Other pages still use the plain list.
- Reviews graph: appears whole (no draw-in). Hand-over made cheaper: frame scales to 8x at most and flat blue then dark layers fade over it (opacity only), instead of a 44x scale with per-frame colour mixing. Added a dashed comparison line, two end labels and a header strip.
- Reviews dark section: the month as 34 squares twice (5 asked / 3 reviews against 34 asked / about 20), beside the statement; timeline kept under it.
- Sam: Invoicing is the standard for every other page.

### 23k. Reviews, second pass (Nov 27)
Sam: still laggy, page not at the Invoicing standard. Hero now has the profile window rising from the bottom edge (count + rows arriving). Hand-over no longer changes anything inside the scaled graph (that repainted 150 SVG lines every frame): only transform and opacity on separate layers. Blue landing with words and the month as 34 squares, then dark. Search panel: three names with review-count bars.

### 23l. Reviews, third pass (Nov 27)
Sam: "Keep improving it". Problem signs now three line drawings (SIGN_PIC reviews); plain question cards replaced by three picture cells (RV3, same questions and answers); timeline titles sans instead of serif.

### 23m. Reviews graph hand-over, crisp (Nov 27)
Sam: smooth now but the graph blurs as the zoom starts (bitmap being scaled). The graph no longer scales at all: a flat blue shape cut to the curve grows from under it (sharp at any size), then the worded blue. Added year totals to the two labels (about 240 / 36, from 20 and 3 a month) and month marks. Curve is still a shape: a steady rate is a straight line; Sam asked for the exponential look.

### 23n. Reviews hand-over to white dots (Nov 27)
Sam: "i dont really like all the blue, id rather the transition go to the white page with the dots in the background like attio". The hand-over is now a white dotted sheet with a curve-shaped top edge sliding up over the graph (translate only), carrying the words in ink and the 34 squares in blue. The section after it (rvp) is white with dots too, no longer black. No full-blue or black screen left in this run.

### 23o. Reviews landing matched to the Attio dotted screen (Nov 27)
Sam sent the Attio screen: off-white ground, fine dots about 10px apart, one large centred serif statement with a grey-blue tail and a small two-line credit. Landing now: same ground, statement in serif (ink then #a3abbd), two small lines under it; squares removed from the landing. Own wording, no Attio text or quote.

### 23p. Reviews graph in black and grey (Nov 27)
Sam: "But the graph is still blue". Curve, drop lines, fill, label and stat rules now ink and grey. Blue remains on Reviews only in the squares, the ask bubble and buttons.

### 23q. Reviews graph back to the Attio blue (Nov 27)
Sam: "I want the exact blue design from attio" (after the ink version). Graph now as in his recording: thin blue curve, fine pale-blue lines under it, a faint tint toward the right, dotted band on top, blue rules on the stats. My additions (dashed line, year totals, month marks, header text) are hidden. Own numbers and wording. Landing stays white with dots.

### 23r. Reviews graph redone as our own (Nov 27)
Sam: "I want you to redo it, and do your own thing". Dropped the Attio-style curve. New: a year as two staircases drawn from the page numbers (20 a month to about 240 when every job is asked, 3 a month to 36 when someone remembers), month marks, running totals on each step, one large figure. Hand-over: the white dotted page rises with a stepped top edge. Landing statement back in the site sans. Honest shape: steady rate, straight steps, no exponential claim.

### 23s. Reviews, whole-page pass (Nov 27)
Sam: make the whole page look amazing, not crowded, keep all the information, make it longer if it is choppy. The crowded dotted section is split in two: the month comparison alone on dots (two large cards, each with its result figure), then the timeline on white with its heading and the three statements under it. Problem statement larger with more room. More space between sections. No copy removed.

### 23t. Dots are for the transition only (Nov 27)
Sam: the dotted white is meant to be one transition screen, then black or the normal white, not the ground for whole sections. Reviews now: dotted landing, then the month comparison on black, then the timeline on plain white. Rule for other pages: dotted ground only on a hand-over landing.

### 23u. Reviews, one planned pass (Nov 27)
Sam: I am the designer; the first pass must be my best, not a mediocre draft he critiques five times. Reviews rebuilt around one spine (a month of 34 finished jobs, the same three objects throughout: your jobs list, the customer phone, your Google profile).
- First screen: one scene, three windows on one clock (job marked done, ask sent, text on the phone, review, profile updates). Floating cards removed.
- Chart screen: statement and the staircase only; the four monthly numbers moved to the comparison.
- Comparison (black): four numbers, then the two 34-square cards.
- Timeline: now a pinned split (rvt). Five steps on the left light in turn with the scroll; app card, phone and profile card on the right fill in step by step.
- Three statements in their own row after it. Search results no longer washed out.
Standing rule: plan the whole page once, build the best version first, show once.

### 23v. No stops (Nov 27) — standing rule
Sam: the page must scroll continuously the whole time, like the homepage feels and like Attio. No section may hold the screen while an animation scrubs. Animations either play on their own once in view, or follow the scroll while the page keeps moving. Only exception: the homepage first screen. He also wants more variety per page (type, text treatments, kinds of design), mixed and matched, never one template.
Done:
- Reviews: chart is a normal section; the dotted statement is its own section (serif); the step-through plays on a timer in a normal split (rvt, data-live); squares fill as they scroll in.
- Invoicing: bars rise as they scroll in (data-in); the blue calendar is its own band (ivc) between the bars and the reminders.
- Lead vetting: gate chart no longer pinned (data-in).
- All build pages + Free audit: the pinned zoom-through transition is now a plain statement band that scrolls past (data-sp stripped from .pt). The per-page drawings inside those transitions no longer show.
Still pinning: A day (six sections), homepage (left alone on purpose). Estimates (ewk) and Free audit (fa3) keep a sticky picture beside scrolling text, which does not stop the page.

### 23w. Mimic the homepage on every page (Nov 27) — standing rule
Sam: everything custom per page (fonts, texts, headers, diagrams); every page must have the homepage's mix. What the homepage actually mixes (walked top to bottom):
- Type: sans headline; serif (Georgia) for quiet centred statements and for big section titles; mono labels in square brackets above statements; small sans body.
- Headers: centred with a pill; centred serif with a bracket label; left label + statement paragraph; one large white line on a black band; serif titles with a mono index tag.
- Diagrams: product window with a line chart; dot plot; coloured bars (blue, amber, red); small tables under "How you'd know / What it costs"; three stacking black bars; square clusters going from scattered to ordered; isometric stacked-layer line drawings on black; the clock disc.
- Grounds: white, pale tint, black bands, one long black section.
Applied to Reviews: problem statement centred in serif under a bracket label; sign titles in serif; bracket labels on the chart, comparison and steps; comparison headed by one large white line on black; the missed-reviews figure in red.
To do with this list: Invoicing, Estimates, Lead vetting, Booking, Follow-up, Free audit, Who it's for, then the remaining pages.

### 23x. Homepage mix on Invoicing, Estimates, Lead vetting (Nov 27)
- Estimates and Lead vetting: the plain numbered signs list replaced by three line drawings each (SIGN_PIC), titles in serif. Sign titles are serif on every page that has drawings.
- Lead vetting: bracket label on the gate chart.
- Invoicing: the three ages now in the homepage money chart colours (blue, amber, red) on the bars, the day chart and the list dots. Earlier I argued for all blue because the zoom flooded the screen with the last bar; the zoom is gone, so that reason is gone.
Still plain numbered signs lists: every other build page.

### 23y. Distinct pages register (Nov 27) — check before designing any page
Sam: when everything is complete, no two pages may look or feel the same; each needs distinct designs and layouts. One signature chart and one layout idea per page, never reused:
- Homepage: line chart in a product window, dot plot, coloured bars, stacking bars, clock, layered line drawings.
- Invoicing: split first screen with three stacked windows; invoices standing on a 60-day ruler; age bars with a table; blue calendar band; reminder schedule on black.
- Estimates: centred first screen with three cards in a row; the week strip beside scrolling text; sign drawings.
- Lead vetting: left first screen with table and phone; the gate chart (leads against questions).
- Reviews: centred first screen with three windows; year staircase; 34-square month comparison on black; timed step-through.
- Booking: centred first screen with week and phone; dark serif signs; NEW the week grid as the lead sees it (jobs hatched, three offered, one booked); rail from form to driveway.
Used up, do not repeat: lollipop ruler, age bars, staircase, square comparison, gate chart, week hour-grid, week strip.

### 23z. Small diagrams beside information (Nov 27) — standing rule
Sam: every page needs transitions and small diagrams. He does not want these to be pictures or videos of the product; he wants simple line drawings paired with information, often as a split screen, with a little animation. They are what brings the site alive.
Booking, his own pick: the black section after "Serious leads land on your calendar and show up." is now a split (signs_split, SIGN_SPLIT, class sg3): the three signs stacked on the left in serif, lighting in turn on a timer; on the right one white line drawing per sign that draws itself (two phones passing missed calls, a calendar with one unconfirmed cell, a house with an empty driveway and a clock). Page keeps scrolling.
Gotcha: do not use vector-effect:non-scaling-stroke on paths that draw in with pathLength; the lines stop short.
To do: the same idea, with different drawings and different arrangements, on every other page.

### 24a. Booking: split signs reverted; rail reworked (Nov 27)
Sam on the three-signs-beside-a-changing-drawing split: "Revert this looks bad". Reverted to the dark three-column serif row. SIGN_SPLIT is empty; do not bring that layout back. His note was on my drawings (two phones, a calendar, a house): keep line drawings far simpler and smaller than that.
Next section down, the rail "One lead, from the form to the driveway": the line now fills as it scrolls in, nodes fill in turn, the last one blue; numbered mono times, serif step titles, and a measured bracket over the first three steps ("12 minutes from the form to a booked time", from the sample times 7:40 and 7:52).

### 24b. Booking card section (Nov 27)
Restrained pass on "The time, the address and the job": card larger, its four rows arrive in turn as it scrolls in, the reminder value in blue, and a reminder slip slides out from under the card last (existing line "A reminder text the night before."). Bracket label. No new drawings.

### 24c. Booking questions (Nov 27)
Sam: the plain Questions list at the bottom of Booking "looks really bad"; suggested the dotted ground with the serif. Now a full-width dotted section: bracket label, each question large in serif with a mono number, answer in grey sans beneath, hairlines between. Scoped to Booking. Other pages still have the plain list; give each its own treatment, do not copy this one everywhere. He also said Booking feels a little crammed between sections but is not worried about it.

### 24d. Booking questions as a split (Nov 27)
Sam on the centred dotted version: "looks bad maybe do a spliscreen". Now half and half: left a dotted panel with a bracket label and one very large serif "Questions."; right, on white, the three questions numbered in sans with answers under them. Lesson: big centred serif questions stacked down a dotted page did not work; dots work as a panel, not as a whole long section.

### 24e. Booking, what is included (Nov 27)
Sam approved the split questions ("good onto the next"). The ticked checklist is now a large sans headline over a ruled three-by-two grid of numbered cells, the last cell (Works with Google Calendar) in black. Scoped to Booking. With this every section on Booking has had a pass except the shared need/take band and the build grid.

### 24f. Follow-up, first pass (Nov 28)
- Site-wide: the blue highlighter box behind some statement bands (t-blue, every fifth build page) removed; it was the old zoom landing colour and read as a crude highlighter once the zoom was gone.
- Follow-up statement band: "until it is settled" gets a blue underline that draws in as it scrolls into view.
- Follow-up included list: "One text from you. The rest runs." with one point fanning out in five fine lines to the five items (draws left to right on scroll). Different from the Booking grid on purpose.
- Follow-up campaign strip: was a thin one-liner; now a large centred headline with the sentence and button under it.
Gotcha: .as-i keeps justify-content:space-between from the home stylesheet; when making it a grid, set justify-content:center or the single track sits at the start.

### 24g. Follow-up made its own (Nov 28)
Sam asked whether Follow-up is unique in layout, font, theme. Honest answer: about 40% own. Fonts and theme stay shared site-wide (one sans, one serif, mono labels; white with black bands), as Attio does; uniqueness is in layouts, diagrams, type treatment and order. Sam: every section follows the Attio-inspired design, colourway and template, with our own custom spin.
Now only on Follow-up:
- First screen (fuh): left-aligned split, huge headline left; right a pale-blue panel with one quote thread (Sent, Day 2, Day 5, They replied, Accepted) playing on a loop.
- Signs (fus): light split; three signs in serif left; right one thread that goes quiet (quote sent, dashed gap "14 days. Nothing sent." in red, "went with someone else", "Quote closed. Not won.").
- Open quotes (fub): an Attio-style board, columns Checking in / Needs you / Answered with cards and status chips; cards drop in as it scrolls.
- Plus the underline band, the one-to-five fan and the campaign band from 24f.
Shared still: problem statement, chart frame, three picture cells, need/take band, chat-bubble questions (keep chat on Follow-up; give Answering and Review replies something else).
Gotcha: .fc is taken; use .fqc for board cards. Hero h1 inherits nowrap; set white-space:normal.

### 24h. Answering made its own (Nov 28)
Sam approved Follow-up ("good, next").
- First screen (anh): headline left and words plus buttons right on one row; under it the whole exchange as a flow across the page: Missed call card, arrow "9 seconds", Text back card, arrow "2 minutes", Booked card in blue with "Wed, 2:00 PM". Plays step by step.
- What is included (anx): serif heading with the Monday report on the left; right a two-column table, Covers / What happens.
- Questions (aq): large sans "Questions." then the five as a ruled row of columns, serif questions with mono numbers. Chat bubbles stay on Follow-up only.
Kept: day chart, 78 percent band, statement band, the one-lead walk-through on black, the chain row.

### 24i. Answering fixes (Nov 28)
Sam marked "Dont like that your stuck scrolling here" on the one-lead walk-through.
- Walk-through (scr, built from .sc by _scrows): no pin. Five rows down the page, each a numbered serif step with its words and link on the left (blue rule draws in) and its picture on the right (rises in). Page keeps scrolling.
- Day chart (dy-c): each row its own colour, amber, red, purple, teal, tinted row and coloured dot; With it stays blue. #8b5cf6 and #0ea5a0 added to _KEEP.
- Line fringes: fine vertical lines fading from white into black above the 78 percent band, and from black back to white below the walk-through (where the page returns to white).
- What is included (anx): on the fine dot ground; table rows on white.

### 24j. Answering, homepage-style walk-through (Nov 28)
Sam wanted the walk-through to work like the homepage dark "Then we build whatever fixes it" section: words scroll up on the left, the picture on the right stays put and changes with them. Built (scr): centred serif opener "Follow one lead through the business.", then tall left items (serif step, sentence, link) with a sticky right panel; each picture fades in while its step is in view (data-sp on .scr-g, --d per item). Nothing pins. Phone: each step with its picture inline.
- Removed the redundant "One lead, start to finish." statement band and the second header.
- Line fringes now white-on-black inside the column like the homepage .pv (top of the 78 percent band, bottom of the walk-through).
- Dots only inside the column on What is included.
- More motion: 78 percent counts up (data-suf added to the count script), day chart bars draw and dots pop in, table rows and question columns arrive in turn.

### 24k. Websites, full pass (Nov 28)
Sam approved Answering ("Beautiful"). Websites was short and plain (5.5k px). Now 8k px desktop:
- Hero phone opens like a fast page (parts arrive in turn on load, then the three notes).
- NEW signature: "The first three seconds" filmstrip. Two rows of 13 phone frames, half a second apart (most sites: blank, spinner, half-drawn; yours: drawn by 1s). A blue playhead runs across as you scroll, a red dashed line at 3 seconds, and a red band over the slow row after it ("Half of them have left"). Stat beside it, counting up: 53% of phone visits dropped past three seconds (Google, 2016, checked). Example data labelled.
- What most sites get wrong: serif title; the crossed list strikes through in turn, the ticks arrive in turn.
- NEW "Four things on the first screen. Nothing else.": the first screen drawn in lines on a dotted panel, four leader lines draw out to serif callouts, each its own colour (blue, amber, purple, teal). Phone: drawing then a list.
- One visit on black: line fringes on the black, serif, times 10:02 to 10:04, a blue line fills across the four steps as they light in turn.
- Questions: ruled index (blue mono number, large question, answer right).
Register additions, do not reuse: filmstrip with playhead, line-drawn screen with leader callouts.

### 24l. Websites, redone from scratch (Nov 28)
Sam on 24k: "really bad", too many phone screenshots, the filmstrip looked garbage, the line-drawn first screen looked bad. Rejected, do not bring back: filmstrip of phone frames, wireframe phone with leader callouts, phone pictures on this page.
New page, no phones:
- Hero split: headline left; right a dotted panel with the example site in a desktop browser window (nav, headline, booking card with open times), a "New estimate booked" note slides in.
- Before and after: one browser window; as you scroll, a wipe line moves across and turns a template site (slideshow, eight-link menu, contact form, cookie bar) into the booking site. Three notes under it fill in colour as the wipe passes them (53 percent stat kept, Google 2016).
- Site map on black with line fringes: Home to five page types to their pages, every line running into one blue "Book a time" node; draws in on scroll.
- Free check split: serif headline and URL field; dotted panel with an example result card, three rows arriving in turn.
- Questions as a ruled index.
Engine: data-in can now take an offset (data-in=".34" measures from that fraction down the element) so a scroll animation can track the middle of a tall element.
Gotcha: .sm, .sb and .bw are taken by the homepage; the site mock uses wsm, wsb, wbx.

### 24m. Websites transition: the tap (Nov 28)
Sam: page approved ("the whole page is really good"), wanted one high-quality homepage-style transition. Built .wbt between the before-and-after and the site map: the booking card sits centred on white, a blue tap ring lands on "Book Wed, 2:00 PM", the button flips to "Booked", then its black grows (clip-path from the button's exact spot) until it is the whole screen; "Booked." in large serif with one line, then the black site map follows with no seam. Scroll-linked, 235vh, sticky stage, never stops the page. Works on phones too: data-sp="all" now runs below 861px. The shared statement band was removed from Websites. Register: do not reuse the button-grows-into-the-screen move on another page.

### 24n. Phone agent, rebuilt (Nov 28)
Full new page at the homepage standard, distinct from every page in the register:
- Hero on black, centred: big sans headline, then a live call: red live dot, a full-width waveform (blue bars where the assistant speaks, grey where the caller does) that moves gently, transcript lines arriving one by one. Line fringes on the black.
- Problem split kept (Recents card).
- Transition, "Picked up on the second ring.": white sticky stage, rings drawn out from a phone as you scroll; ring 2 turns blue ("Answered, 0:06"), rings 3 to 5 dashed up to "voicemail"; then the black of the connected call grows as a circle from the phone until it is the screen, and the greeting appears in serif: "Thanks for calling Ridgeline Services." Runs on phones (data-sp="all"). Shared statement band removed from this page.
- After the call, on black: transcript card and summary card joined by coloured lines (purple who, blue job, amber where, teal next); the words underline in the same colour as their row fills. Sized with container units so the lines meet the rows exactly; stacks on phones.
- The fork on a dotted panel: call answered splits blue to Estimate booked, amber to Rings through to you; a dot travels each branch with the scroll.
- Setup as a two-sided spine (From you / From us).
- Questions as a thread (You / Us).
Register additions, do not reuse: live waveform hero, rings transition with circle growth, transcript-to-summary colour lines, two-sided spine, You/Us question thread.

### 24o. Phone agent, second pass (Nov 28)
Sam asked if it was at homepage level; my honest answer: hero, rings and after-the-call yes; the old problem split, the small fork and the static end were not. Fixed: problem section is now its own split (serif headline, How you would know list; a Recents card that fills with seven red missed calls as you scroll, then "7 missed calls" counts up). Fork is full width on a rounded dotted panel: Call answered splits to Takes the details then Estimate booked (blue) or Puts them through then Rings through to you (amber), both joining Summary in your app (black); dots run the whole route; a vertical version on phones. Setup: the spine fills blue, rows slide in from both sides, dots fill blue.

### 24p. Website chat, rebuilt (Nov 28)
- Hero centred: headline, then "One evening on your site": a 6 PM to 12 AM line drawn on load with six visitor questions popping in at their times, each tagged Answered (blue), Booked Thu 9 AM (teal) or Handed to you (amber). Vertical on phones.
- Problem statement kept.
- Transition: the clock. A huge time runs from 5:00 PM to 10:04 PM with the scroll (data-clock, set by the scroll script), while night falls from the top of the screen; the time inverts exactly where the dark passes (mix-blend difference; the sticky stage needs its own white background for that). Ends on "Someone is on your site with one question." then the black section follows.
- On black: the 10:04 PM conversation, bubbles arriving with scroll, coloured margin notes (from your service area, from how you price, open times from your calendar, on your calendar).
- Sources: five cards (Services, Service area, Hours, How you price, Not in your information in black), each with the questions it answers as chat bubbles.
- Questions inside a chat card on a dotted panel.
Register additions, do not reuse: evening timeline with question pins, day-to-night clock transition, margin-noted chat, source cards with Q&A.

### 24q. Website chat, problem section redrawn (Nov 28)
Sam (driving) asked me to make sure the page is at homepage level and improve anything that is not. The one template section left was the problem statement; it is now a centred serif headline over an overnight chart: five contact forms sent in the evening, each a blue dot (where the chat would have answered) and an amber bar to when it was seen the next day, with the hours written at the end ("12 h 28 m, Seen Tue 7:40 AM"). Bars grow with the scroll. The three signs sit under it in three numbered columns. Register addition: overnight wait bars.

### 24r. Sam notes on Phone agent and Website chat (Nov 28)
- Phone agent rings: were choppy (ring, stop, ring). Now always moving: ring ramps overlap evenly, the answer lands between ring 2 and 3, and the whole drawing grows slowly the entire time until the black takes over. No rotation (it tilted the labels).
- Website chat clock: faster. 5:00 to 10:04 PM now finishes by half way through the section (data-clock takes a third value, the fraction where it ends); the section is 200vh; after 10:04 the clock drifts up while the line appears, so nothing holds still.
- Website chat 10 PM conversation: the centred bubbles with small margin notes "not great". Now a split on black: left a sticky serif heading with Started 10:04 PM / Booked 10:06 PM / Your part: Nothing; right a timed log with a blue spine filling with the scroll, mono seconds stamps, bubbles, a coloured source chip under each answer, ending in a white calendar card (Thursday, 9:00 AM; chat attached, reminder the night before).

### 24s. Website chat 10 PM section, third try (Nov 28)
Sam: the timed log "still garbage", too many colours. Now black and white with one blue accent: a sticky stage on black, serif heading and Started / Booked / Your part on the left, on the right the chat window itself (white card, dark replies, grey visitor bubbles) filling message by message with the scroll, a typing dot row before each reply, ending in a blue-outlined "Booked: Thursday, 9:00 AM" card. The three figures brighten once it books. Lesson: on black, keep colour to one accent; source chips in four colours read as clutter.

### 24t. Messages and DMs, rebuilt (Nov 28)
- Hero split: headline left; right a grey panel with message notifications (Facebook / Instagram / Google as letter tiles, no logos) rolling upward continuously, each with a blue "Replied in 7 sec" line.
- Problem: centred serif statement, then "One message, three companies" on one vertical time line: the lead at 7:12 PM, you at +8 seconds (blue), Company two that evening ("call the office"), Company one two days later ("still looking?"), then "Booked with you, two days ago." Blue line fills with the scroll. Three signs below.
- Transition: three app inboxes side by side slide together into one stack and become one Inbox card sorted by time, then a blue "Replied" lands on each row in turn. Sticky 270vh, keeps moving throughout.
- What it does on black: 2 by 2, each with a small white line drawing that draws in (tray, speech bubble, checklist, loop arrow), serif titles.
- Questions as real open/close rows (details), first one open.
Colour kept to one accent (blue) after the Website chat lesson. Register additions: rolling notifications hero, vertical reply race, inbox merge transition, line-icon 2 by 2 on black, opening questions.

### 24u. Messages and DMs, second pass (Nov 28)
Sam: not at homepage level, no real transition, wants all the themes on every page in different places (dots, black, white, grey) and top-notch diagrams. Changes:
- Hero notification panel now on the dotted ground.
- The reply race sits on a grey band.
- Transition extended (330vh): inboxes merge, replies land, then the inbox card folds to a line and a black band opens from that line up and down to fill the screen, "Nine messages. Nine replies. None of them typed by you." then black continues.
- Black section gets a real diagram: "Every reply asks what you would ask." A Facebook message runs along a line through three gates (Job type: Repair, Address: Monument 80132, Timing: This week), each turning blue with a tick as the dot passes, into a white "Booked, Thu 11 AM" card; a top-to-bottom version on phones. The four points sit under it as a compact row with line drawings.
Rule from Sam (standing): every page uses all the themes somewhere: white, black, grey band, dotted panel; plus one big transition and top diagrams.

### 24v. After hours, rebuilt (Nov 28)
Built to the all-themes rule from the first pass:
- Hero split; on the dotted panel the 7 AM morning summary prints out of a black slot like a receipt (mono, dashed rules, scalloped edge): four overnight items, totals, "Waiting on you 0".
- Problem on a grey band: a Voicemail card with two identical unknown-number messages at 2:07 and 2:12 AM; as you scroll each opens to what it was ("Needed someone tonight" red, "Needed a time next week" blue). "To voicemail they sound the same."
- Transition: "Sorted while you sleep." Six overnight calls appear in the middle one at a time and fly into two lanes (Can wait / Urgent, red rule), each landing with its outcome; then the whole white sheet lifts away upward to black: "Only the real emergencies wake anyone." (sheet lift, new move).
- On black: the on-call rota as a week line (Wed tonight lit), then "What counts as urgent" as a rules table with Rings on-call (white chip) or Booked / Answered (outline chip).
- Questions printed as a slip on a grey panel.
Gotcha (again): never use .w or bare one-letter state classes like w; .w is the page container. Use prefixed state classes (xu, xw).
No trade wording: the old page had plumbing examples (burst pipe, water heater); replaced with generic ones.

### 24w. After hours, second pass (Nov 28)
Sam: "I want better". Added "A month of nights": a heat map of 30 nights by 12 hours (6 PM to 5 AM), light blue one call, blue two or more, red urgent (woke on-call), squares arriving night by night with the scroll; beside it three big counted numbers (came in after close, answered or booked by morning, woke someone in red). Lane counters on the sort (Can wait 0 to 4, Urgent 0 to 2, counting as cards land). Receipt in the hero larger. Register addition: month heat map.
Note: #bcd0fb is greyed by the mono pass; use #cfdcfd for light blue.

### 24x. After hours, third version (Nov 28)
Sam: the hero receipt and the voicemail section were not liked; the sort was "weak"; the sheet-lift transition "laggy" (a big blurred shadow on a full-screen moving layer). Kept the month-of-nights heat map. The page now says: everything after hours, every channel, covered.
- Hero split: a black night board on the dotted panel, rows arriving one by one (time, channel with line icon, from, status flipping from Incoming to Booked / Answered / Urgent on-call rang): call, website quote, Facebook lead, text, email, voicemail, Google message.
- Grey band: seven channels around one black circle ("6 PM to 7 AM, all of it covered"); lines draw out and each channel card turns from its old fate (struck: "Read Monday", "Seen in a day or two") to what happens now (blue).
- Transition: the night shift. A long strip 6 PM to 7 AM travels sideways with the scroll on black, a big clock in the corner runs with it, ten items from every channel along the line (one red, rang on-call); at 7 AM morning rises from the bottom as a white sheet: "7:00 AM. Nothing is waiting on you." No shadows on moving layers.
- Then the heat map, then on-call rota and rules on black (reveals now finish early), then the printed questions slip.
Lesson: big blurred shadows on full-screen moving layers read as lag; keep moving layers flat.

### 24y. Nobody gets woken up (Nov 28)
Sam: "The owner shouldn't be getting woken up from a phone call after hours. The call should just be handled." Removed every on-call / rota / "wakes" claim site-wide (after-hours, day, questions, build_services copy, legacy questions source). Urgent now means: handled, booked into the first slot next morning, top of the list (red). The black section is now "Nobody gets woken up." with the next morning laid out (7 AM urgent first) instead of a rota. Never pitch waking anyone again.

### 24z. After hours, fourth pass (Nov 28)
Sam: "still not up to par with the homepage, weak." Rebuilt to the homepage pattern: centered hero over a full product window (the Cinder app, overnight inbox: channel sidebar, threads arriving, Kim A. thread playing out to Booked Wed 2 PM); grey band "Seven ways in. One place it all lands." with seven channel lanes curving into one inbox, blue dots flowing continuously; the night shift now has a playhead at screen centre in step with the clock, each item flips Incoming -> result as it crosses, a "n of 10 handled" counter, white line fringe; heat map kept; black "Nobody gets woken up." with a white 7 AM overnight summary (Woke you 0) and the urgent rules; slip FAQ. 60fps, 0 dropped, desktop and phone x4.
Gotcha: a rule like `.x svg{position:absolute}` also hits icon svgs inside; scope with `>`.

### 24z2. No pinned sideways scrolls (Nov 28)
Sam on After hours v4: "Pristine... the only thing I don't like is when it starts scrolling to the right." Rule: every scroll animation keeps the page moving down the whole time: split page (sticky side + scrolling side) or plain scrolling. No sections that pin the page while things pop in or slide sideways. The night shift is now split: clock, count and a "now" line pinned on the left, the night (6 PM to 7 AM, cards flipping to handled as they pass the line) scrolling on the right. Clock maps exactly: grid = timeline + one viewport of padding, so progress = time at screen centre.

### 24z3. After hours: diagram instead of the night scroll (Nov 28)
Sam: "no real diagrams... I don't really like the scroll thing." Replaced the night-shift section with a decision diagram on black: Comes in (seven channel icons) -> Reply goes out in seconds -> Sorted (white node, your rules) -> four branches (new job/quote booked 41%, question answered 34%, can't wait first slot 7%, not a fit polite no 18%), with share bars and coloured dots travelling each branch. Draws in as the page scrolls; nothing pins.

### 24z4. After hours: details grid (Nov 28)
Added an Attio-style grid of five small product cards between the heat map and the morning section: replies that sound like your business (chat), your rules (toggles, "Wake me up: Never"), one thread per person, works on your number, every reply on the record (log). Gotcha: .pp, .st, .ch, .hd are taken globally; prefix grid classes (ahg-*).

### 24z5. After hours: Attio patterns (Nov 28)
Sam: the two diagrams looked the same, no transitions, wants a mix (split screens etc.) and Attio's patterns. attio.com research (homepage, /platform/workflows, /solutions/startup-crm): numbered step list beside a sticky product panel; live workflow diagrams with Running/Completed node states; looping card marquees; bento grids; alternating split rows; stats rows; floating card clusters. Applied: the seven-ways diagram became two drifting marquee rows of real messages (opposite directions); the decision diagram became a split screen on black: four steps scroll on the left, a sticky white workflow panel on the right ticks each node from Waiting to Completed and fills a blue rail as you go; the black opens from an inset rounded card to full width as you reach it (clip-path, page never pins). Gotcha: .rv is taken globally.

### 24z6. /patterns review page (Nov 28)
Sam asked to see every Attio pattern mocked up in our style so he can pick. Built /patterns (noindex, not in the menu): 22 numbered patterns (P01 announcement bar ... P22 horizon ending), each labelled with where it could go, sample data only, all four looks. Patterns already on the site are listed at the top. Waiting on his picks and his Attio screen recording.

### 24z7. Figure captions and the horizon close (Nov 28)
Finished pages (home, Answering, Websites, Phone agent, Website chat, Messages, After hours) get numbered captions under their diagrams (`FIGC` + `figcap()` in mk_pages; `fig. 01 [Tag] text`, dkc on dark). Pinned sections are skipped. The closing section (CL in mk_home) now has the horizon floor with markers coming toward you, site-wide.
- (Same day) Diagram upgrades D01-D04 on /patterns: our reply race, heat map, workflow and day chart redrawn in the technical register (square nodes, fine CSS hatching for lost time, measured spans with end ticks, bracketed callouts, right-angle connectors). Gotcha: SVG pattern hatching stretches under preserveAspectRatio none; use CSS repeating-linear-gradient hatching.
- (Same day) Sam: "if you think they are better, keep them; as close to Attio as possible." Applied to real pages: Messages race (square nodes, measured spans 8 s / 2 days), After hours heat map (square cells, ringed urgent cells, two bracketed callouts, hatched quiet hours 12 AM to 6 AM), Answering day chart (lane-coloured hatched spans with outlines, square calls, hour ticks, a measured 8 h). D03 schematic kept for Lead vetting; After hours keeps its product workflow panel.
- (Same day) Sam: the Answering day chart looked better as originally drawn; restyle removed. Heat map and Messages race upgrades approved. Lesson: the technical style suits charts with few marks; dense, colour-coded lanes read better in their original rounded colour form.

### 24z8. Reminders rebuilt (Nov 28)
Hero split: the week as a calendar on dots; appointments arrive, flip from Reminder sent to Confirmed, one moves to Thu by text, a cancellation is refilled (Jordan P., hatched). Statement line between rules. Grey band: booked to the door as a measured technical timeline (square nodes, spans 4 s / 28 h / 17 h / 7 h, dashed branch for a reply of 2). Black opens as a circle from the top (clip-path on scroll, no pin): five counting stats and the before/after rows. White: freed-slot schematic (cancel, offered to three waiting, first yes, filled). Grey: four detail cards (wording, quiet hours, text first, stops when confirmed). Numbered question accordion. Captions fig. 01-03. Gotcha: stroke-dasharray drawing with pathLength + non-scaling-stroke renders broken dashes in Chrome; fade those lines in instead.

### 24z9. Every finished page carries everything we know (Nov 28)
Sam: pages should hold all the information we have, length is fine. `fullpic()` in mk_pages audits each finished page against build_services (does, cmp), pages2 (signs, setup need/we), the legacy questions page (service and general Q&A) and adds only what is missing: "Everything it does" (numbered spec), signs and before/after (grey), "Getting set up" (need / take care of, three-step path, dots), and "Everything else you would ask" (general questions: audit cost, what happens, packages, pricing, ads, who builds it, where you see it, tools) after the page's own questions. Homepage gets the general questions. Never adds AI wording, prices or claims that are not already in the copy sources.
