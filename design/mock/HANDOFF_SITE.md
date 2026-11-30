# cinderrevenue.com — handoff for the rest of the site

Read all of this before touching anything. It covers how the site is built, the rules the owner (Sam) has set, what is finished, what is left, and how to show work.

## 1. Where things are

- Repo: `samuelward31507-gif/personal-command-center`
- Branch: `feat/cinder-minimal-premium-home` (all site work happens here; never commit to main)
- Generator source: `design/mock/`
- Built output: `site/` (static HTML/CSS; this is what Vercel serves)
- Vercel project: `cinder-revenue-company` (`prj_t9zwQ6npXyks9T6KbVObIVTUUo1w`), team slug `contractor-growth-co`

## 2. Build and preview locally

```bash
cd design/mock
python3 mk_home.py      # only if you change the homepage or shared nav/footer CSS (it writes site/assets/light.css and index.html)
python3 mk_pages.py     # builds every inner page into site/
cd ../../site && python3 -m http.server 8830   # then open http://localhost:8830/<slug>.html
```

- `mk_pages.py` execs `pg_ak.py` (the kit), then every `pg_x_*.py` in alphabetical order (`pg_x_aa_app.py` loads first).
- All `x_*.css` files are concatenated into `site/assets/light-pages.css`.
- A page is "rebuilt on the new kit" when its `pg_x_<name>.py` file calls `AKNEW.add('<slug>')` and defines the page variable listed in the `PAGES` table at the bottom of `mk_pages.py` (for example `TEAM_ASSISTANT`, `FIELD_NOTES`). Pages in `AKNEW` are written as-is; nothing else in `mk_pages.py` touches them.
- The build prints `TRADE WORDS LEFT /<page> [...]` warnings. Treat every warning as a bug to fix, except street names such as "Cedar Ln".
- Check every page in a real browser (Playwright screenshots at 1440x900, and 390x844 for phones). `document.documentElement.scrollWidth` must equal the viewport width (no sideways scroll).

## 3. The kit (design/mock/pg_ak.py and pg_x_aa_app.py)

Section builders:
- `ak_hero_center(pill, h1, sub, below=..., cls=...)`: centred hero with pill, headline, line, CTA buttons, then a product window below.
- `ak_hero_split(pill, h1, sub, right, cls=...)`: text left, visual right.
- `ak_h(a, b, cls='c')`: heading where `b` is the grey second half. `cls='c'` centres it.
- `ak_story(a, b, beats, vis, cls)`: split-screen scroll; text beats scroll on the left, the visual pins on the right. The section gets classes `sk0..skN` cumulatively as beats pass, so style the visual with `.yourcls.sk2 .thing{...}`.
- `ak_chapters`, `ak_quote`, `ak_cards`, `ak_grid4`, `ak_faq`, `ak_dark`: older pieces; check before reusing.
- `ak_play(inner, steps, cls)`: the "video" player. It plays a scripted sequence and loops. Steps: `['wait', ms]`, `['move', selector, ms]` (cursor), `['click', selector]`, `['type', selector, text, ms_per_char]`, `['add', selector, class, ms]`, `['rm', selector, class, ms]`, `['text', selector, text, ms]`. Selectors are scoped to the player. Type plain characters, not HTML entities (an entity like `&aacute;` is typed literally).
- `ak_ic(name, colour)`: icons (`cam cash chart check doc filter flag globe heart home mail moon msg phone pin repeat search spark star tool truck up user bell cal`).
- `ak_js()` and `CL` (closing CTA and "works with the rest") end every page.
- `_MK` is the logo SVG. `_EX` is the label "Example business, sample data".

App windows (`pg_x_aa_app.py`):
- `aw(active, crumb, body, actions='', badge=None, frame='win')` draws the Cinder app: sidebar with the logo and "Cinder Revenue" at the top left, nav (Today, Inbox, Jobs, Quotes, Calendar, Money, Numbers), records (Customers, Service plans, Campaigns, Local search, Job photos, Hiring). `active` must be one of those names.
- `aw_btn(text, primary)`, `aw_chip(text, colour)` (colours `g b o p` or blank), `aw_av(name, k)` for avatar initials.
- In %-formatted strings, write the logo as `XMKX` and `.replace('XMKX', _MK)` on the final string.

In-view animation: add class `xjz-anim` to an element, and include the small IntersectionObserver script that adds `xjz-seen` (copy it from the end of `pg_x_fieldnotes.py`). Style the end state with `.xjz-seen .thing{...}`.

## 4. CSS rules that have caused real bugs

- Prefix every class with a page prefix, including state classes. Use something like `xrp-on`, never bare `on`, `s1`, `a0`, `js`, `f3`, `p`, `w`, `i`, `o`, `rep`, `cl`, `l*`, `st`, `tl`, `in`. Global rules exist for all of those and have broken layouts (a black slot from `.s3`, a black row from `.f3`).
- Prefixes already taken: `xcp xcq xch xcx` (Campaigns), `xwz xwb` (Websites), `xlz xlo` (Local search), `xjz xjp` (Job photos), `xhy xhr` (Hiring), `xrz xrf` (Referrals), `xta` (Team assistant), `xfn` (Field notes), `xls` (stories), `cxa aw` (app window). Pick a new unused prefix per page and grep `x_*.css` first.
- `<i>` and `<em>` children inherit italics; set `font-style:normal`.
- Don't put two overlapping text elements in the same spot and cross-fade them; a browser that misses the transition shows both. Use one element and change its text.
- The black window outline is drawn by `.ak-win:after` / `.cxa .cxa-w:after` in `x_aa_app.css`. Every product window must keep it.
- Add `text-wrap:balance` to big headings so a single word never sits alone on the last line.
- Every animation needs a `prefers-reduced-motion` fallback.

## 5. Sam's rules (non-negotiable)

Design:
- Bar: the homepage and Attio (also Linear, Raycast, Superhuman). Light theme, Attio colours, highly professional. No glow, nothing that looks AI-made.
- Every page uses all the themes: white, grey and black sections with fine lines at top and bottom; a dotted section with a serif statement (`.xcx-se`, Newsreader); soft colour-wash bands; real app screens and "videos" (`ak_play`); line drawings; real graphs; scroll animations.
- Each page must have its own layout, section order and diagrams. Before building a page, write its section outline and compare it with the last three pages; if the skeleton matches, change it. (Referrals, Team assistant and Field notes were flagged for looking the same; they now differ. Don't repeat Referrals' order: centred hero, split stat, dotted serif, split-scroll, colour band, settings window, "What changes" table, accordion questions.)
- Hero windows are full desktop app windows, never phone mockups.
- Every app window: black outline, Cinder logo and "Cinder Revenue" in the sidebar top-left, and no "Cinder Revenue" text in the title bar (dots plus "Example business, sample data" only).
- The words "Ridgeline Services" must never appear.
- No repeated photos, no AI-generated houses or photos, no image placeholders. Use line drawings instead.
- Few words, lots of visuals. Mix full-width bands and split screens. Sell outcomes (more jobs, less time on the phone, free time), never "AI" or feature lists.

Copy:
- No exclamation marks. No prices or guarantees in site copy. Never say "AI receptionist".
- No trade-specific wording (fence, gate, posts, ft runs, stain and so on). Use generic service-business language.
- Sample data is always labelled "Example business, sample data". Don't invent testimonials, results, client counts or logos.
- Every statistic needs a real, linked source; check the number against the primary source and label any limits honestly (for example "a lab memory test, not a job site").
- Don't change pricing, tier names, guarantees or legal terms. FAQ answer for packages: "No. There are no packages. We build what your audit calls for and nothing else."
- Privacy claims must match the Your data page (`/data`): nothing sold, shared only with the services that run it.

Content completeness:
- Each service page has a content sheet. Read it with:
  ```python
  import pathlib, json
  src = pathlib.Path('design/build_services.py').read_text().split('\nBY = ')[0]
  ns = {'__file__': 'design/build_services.py'}; exec(src, ns)
  print(json.dumps([p for p in ns['ALL'] if p['slug'] == 'reports'][0], indent=1))
  ```
  plus `pages2.X['<slug>']` in `design/pages2.py` (the problem line, the pains, extra lines).
- Every item on the sheet ("does", "line", "cmp", "faq", the pains) must appear on the page, in a natural place.
- Order every page as problem, proof, how it works, then details and questions.

Process and safety:
- Never deploy to production. Production only changes when Sam says "deploy".
- Sam wants to see rendered screenshots of new designs before anything is merged.
- Never put credentials, API keys, tokens or real client or prospect data in code, commits or screenshots. Ask before adding any API key.
- Don't contact anyone. Don't remove features or change data without asking.
- SQL: additive migrations only; never touch migration 0064; never delete leads.

## 6. Status

Finished at the bar (use these as references, read their `pg_x_*.py` and `x_*.css`):
- Homepage (`mk_home.py`), Campaigns, Websites, Local search, Job photos, Hiring, Referrals, Team assistant, Field notes.

Left to build at this standard, in order:
1. Reports
2. Call review
3. Custom agents
4. Integrations (Tool connections)
5. Custom builds
6. Company pages: Our story, About, Who it's for, Contact, Your data, How pricing works, Questions, What's new, The app (`software`)
7. Guides and the remaining older service pages still on the old generator (run `mk_pages.py` and check which slugs are not in `AKNEW`)

Then, in this order:
- A site-wide Attio pass: one accent colour per section, consistent section spacing and heading sizes, confirm the Newsreader serif loads on the live site.
- A copy pass (one voice), a performance and accessibility check, and clearing every TRADE WORDS warning.
- A dedicated phone pass on every page (desktop first was the agreed plan; until then, phones only need to not break or scroll sideways).

## 7. Preview deploys

Commit, push to `feat/cinder-minimal-premium-home`, then create a preview deployment (Vercel dashboard, CLI, or the Vercel API with `gitSource` pointing at the branch and commit SHA, target preview). Share the preview URL with Sam with screenshots. Commit messages end with the attribution lines your tool requires.

## 8. Before you send any page, check

- [ ] Section outline differs from the last three pages
- [ ] Every content-sheet item is on the page; flow is problem, proof, how, details
- [ ] Every theme present (white/grey/black with fine lines, dotted serif, colour wash, app video, line drawing, real graph, scroll animation)
- [ ] Statistic sourced, linked and checked
- [ ] Windows: outline, logo in sidebar, no name in title bar
- [ ] No trade words, no "!", no prices, no "Ridgeline", sample data labelled
- [ ] Screenshots at 1440 and 390; no overlaps, no sideways scroll, no console errors
- [ ] Name the weakest section and what you did about it
