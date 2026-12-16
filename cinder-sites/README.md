# Cinder Sites (preview)

One-page static landing site selling done-for-you websites to restaurants, food trucks, bakeries and barbershops. Planned home: `sites.cinderrevenue.com`. **Not deployed. Sam approves visuals first.**

- `index.html`: the page (hero + VSL frame, before/after, what you get, how it works, FAQ, final CTA)
- `assets/site.css`: styles, matched to cinderrevenue.com's light look (attio-pass `site/assets/light.css`, Inter, Cinder mark)
- `assets/site.js`: phone mockups from templates, arrival fades, phone CTA dock, VSL hook
- `VSL-SCRIPT.md`: 60–90 second script for Sam to record

Rules this page follows: no prices, no invented stats/testimonials/logos, never "AI", never "free audit". Macita's and Line Up are made-up example businesses and are labelled as such. Every button goes to https://cinderrevenue.com/book. The page has `noindex` while it's a preview.

Run locally: `npx serve cinder-sites` (or any static server) and open the root.

To add the video: set `data-src="<video url>"` on the `.vsl-play` button. Until then a tap shows "Video coming soon".
