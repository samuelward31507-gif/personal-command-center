# Cinder Sites landing page: build prompt

Copy everything below the line into a new session (or a scheduled task) to rebuild or improve the page.

---

Build the Cinder Sites landing page: a one-page site that sells done-for-you websites to local businesses. Repo `personal-command-center`, branch `cinder-sites`, folder `cinder-sites/`. The current version is there; improve it rather than start over unless told to.

HARD RULES
- Never deploy. No domain, no DNS, no Vercel preview or project.
- Never push to `main`, `attio-pass` or `improve/agency-workday`. Commit and push only to `cinder-sites`.
- No prices anywhere, including on the example menus. No invented testimonials, reviews, client logos or results.
- Never say "AI" or "free audit" on the page.
- Keep `noindex` on every page while it's a preview.
- Keep the 3 sourced stats with their links (77% MGH 2019 via Restaurant Dive; 86% and 75% BentoBox 2023 Diner Journey Report). Don't reword them away from what the sources measured.
- Keep the Cal.com inline booking (`#cal-inline`, `data-cal`) with its drawn calendar fallback that links to https://cinderrevenue.com/book.

LOOK: A SIBLING OF CINDERREVENUE.COM
- Read `site/` on branch `attio-pass` first (index.html, assets/light.css, light-pages.css). Load its `light.css` directly and reuse its nav, dark footer, `.w` ruled columns, `.st-i` section heads (`.lb` label + `.st-t` headline with a grey second sentence), grey bands, FAQ (`.fx-q`), buttons and type scale.
- Attio-style light theme, Inter, crisp Raycast-smooth motion (one curve `cubic-bezier(.16,1,.3,1)`, transform and opacity only), works on phone. Mixed full-width bands and split screens. Few words, lots of visuals. No glow, no gradients on our page.
- Respect reduced motion. No horizontal scroll. No console errors.

PAGE ORDER AND CONTENT
1. Hero: general, not niche: "Websites for local businesses." One "Book a call" button. The hero visual is Sam's VSL in the main site's product-frame spot: a large dark 16:9 player with a "Watch · 90 sec" chip, a centered play button, the title "Why your business needs a website", "Sam Ward, Founder, Cinder Revenue Company", and a control bar. Video file goes in `data-src`, a still in `data-poster`; until then a tap shows "Video coming soon".
2. Who it's for: 4 tiles, each a phone frame opened on the part that business needs: restaurants (menu, order, hours), food trucks (today's spot, weekly schedule), bakeries and cafés (today's bake, catering orders), barbershops (services, booking).
3. Examples: a tabbed gallery (Taquería, Food truck, Bakery, Barbershop) with a large desktop frame plus a phone, the brand's palette, headline font and what the site is built around, and an "Open the full site" link to `examples/<name>.html`.
4. Why you need a website: the 3 sourced stats, an example "tacos near me" search result, and 3 short reasons (search sends people to a site; they decide on their phone; a social page isn't enough).
5. Why go with us: 4 cards with small visuals (made for you, not a template; see it before you pay; live in about a week; changes by text), then the "You work with Sam" card.
6. How we're different: comparison table vs. building it yourself and a typical agency (who does the work, see it before you commit, time to go live, built around, changes later, who you talk to).
7. What you get: one phone with numbered callouts and leader lines: photos, hours, menu or services, tap to call, order or book, directions, Google listing.
8. How it works: dark band, 3 steps with visuals (book a call, see your free mockup, live in about 7 days).
9. FAQ, then Book (Cal.com inline). Main site's dark footer.

THE EXAMPLE WEBSITES (THE PRODUCT IS THE VISUAL)
- Four made-up businesses, each a complete, professional site with its own palette and type: Lumbre Taquería (taco restaurant; masa, chile red, agave; Anton), Chispa (Korean–Mexican food truck; yellow, hot orange, black; Archivo Black), Hearth & Crumb (bakery and café; flour, crust, sage; Fraunces italic), Line Up Barber Co. (barbershop; ink, bone, brass; DM Serif Display). Fonts self-hosted, OFL.
- Each site has: a sticky nav with a CTA, a full-bleed hero with headline, open-now status and Call/Order/Directions buttons, an info strip (hours, address, phone), the menu or services, the one feature that business needs (pickup order, today's truck spot and weekly schedule, catering request form, barber and time booking), an Our story section, a Visit block with map and hours, a photo grid, and a footer that says "Example site · made-up business".
- Show them in Mac-style browser windows (red, yellow and green buttons, back and forward arrows, address bar, share and new-tab icons, an "Example" tag) and in phone frames, with a slow auto-scroll inside the screens while they're on screen.
- Every example also exists as a real, responsive standalone page at `cinder-sites/examples/<name>.html`, with working nav and pickers and a small "Example site, made-up business · Built by Cinder Revenue" bar.
- Imagery: use real food, bread, truck and barbershop photography when available (generated through Vercel AI Gateway on team ContractorGrowthCO, or free Unsplash photos), with no real business, logo or person identifiable. If neither works, use polished painted-style SVG (shading, soft shadows, grain), never clip-art, and say so in the report.
- Label every example as made up. No prices on menus.

VERIFY
- Playwright screenshots: full page at 1440 and 390, hero crops at both widths at 2x, the main site's hero at 1440 for comparison, and each example page at 1440 and 390.
- Look at every shot and fix anything weaker than the main site before pushing.
- Check no horizontal scroll, no console errors (Cal.com may be blocked by the sandbox; note it), keyboard works on the gallery tabs, reduced motion stops the auto-scroll.

DELIVER
- Commit and push to `cinder-sites`.
- Update the Claude Doc "Cinder Sites page — v5" (or the version named in the request): screenshots hero first with the main-site hero beside it, a short list of what changed, and the "What Sam must decide" checklist.
