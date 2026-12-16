# Cinder Sites (preview)

One-page static landing site selling done-for-you websites to restaurants, food trucks, bakeries and barbershops. Planned home: `sites.cinderrevenue.com`. **Not deployed. Sam approves visuals first.**

- `index.html`: the page (hero = Sam's video, why a website (sourced stats), before/after, what you get, why Cinder (comparison), how it works, FAQ, final CTA)
- `assets/site.css`: styles, matched to cinderrevenue.com's light look (attio-pass `site/assets/light.css`, Inter, Cinder mark)
- `assets/site.js`: phone mockups from templates, arrival fades, phone CTA dock, VSL hook
- `VSL-SCRIPT.md`: 60–90 second script for Sam to record
- `CAL-SETUP.md`: the Cal.com "Website call" event and booking questions the page should point at

Rules this page follows: no prices, no invented stats/testimonials/logos, never "AI", never "free audit". Macita's and Line Up are made-up example businesses and are labelled as such. Every button goes to the Book section, which embeds Cal.com inline (with a fallback link to https://cinderrevenue.com/book). The page has `noindex` while it's a preview.

Run locally: `npx serve cinder-sites` (or any static server) and open the root.

To add the video: on the `.vsl-play` button set `data-src` to the video file and `data-poster` to a still of Sam. Until then the frame shows a title card and a tap shows "Video coming soon".

Stats on the page are sourced and linked: MGH 2019 survey (via Restaurant Dive) and BentoBox 2023 Diner Journey Report.
