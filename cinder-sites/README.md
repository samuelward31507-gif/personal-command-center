# Cinder Sites (preview, v5)

One-page static landing site selling done-for-you websites to restaurants, food trucks, bakeries and barbershops. Planned home: `sites.cinderrevenue.com`. **Not deployed. Sam approves visuals first.**

v5 is built as a sibling page of cinderrevenue.com: it loads the main site's own stylesheet and uses its nav, footer, section scaffolding, FAQ and type scale. The product is the visual: four example websites for made-up businesses, drawn in HTML/CSS/SVG and shown in laptop and phone frames.

## Files
- `index.html`: the page. Order: hero → who it's for → examples (tabs) → why you need a site (sourced stats) → why go with us (video, comparison) → what you get (annotated phone) → how it works → FAQ → book (Cal.com inline).
- `assets/light.css`: copied from attio-pass `site/assets/light.css` (font paths made relative). Don't edit here; re-copy if the main site changes.
- `assets/page.css`: this page's sections, on top of light.css. Classes are prefixed `cs-`.
- `assets/sites.css`, `assets/sites.js`: the four example websites (`ms-` classes) and the device frames. Each site is drawn once at design size (1280 desktop, 390 phone) and scaled into its frame. Frames with `data-scroll` slowly scroll while on screen; reduced motion turns that off. `data-at="feat|menu"` starts a frame at that section.
- `assets/site.js`: arrivals, gallery tabs, annotation lines, nav over dark bands, phone dock, video hook, Cal.com embed with a drawn fallback.
- `assets/fonts/`: Inter, Geist Mono, Newsreader (as on the main site) plus the example brands' fonts (OFL, Latin subset).
- `examples/lumbre.html`, `chispa.html`, `hearth.html`, `lineup.html`: each example as a real, responsive standalone page (`assets/example.css`, `assets/example.js` render it from the same markup as the frames).
- `PROMPT.md`: the full build prompt for this page, to reuse in a new session or a scheduled task.
- `VSL-SCRIPT.md`, `CAL-SETUP.md`: unchanged from v4.

## The example businesses (all made up)
| Site | Kind | Palette | Headline font |
|---|---|---|---|
| Lumbre Taquería | Taco restaurant | masa, chile red, agave | Anton |
| Chispa | Food truck | yellow, hot orange, black | Archivo Black |
| Hearth & Crumb | Bakery and café | flour, crust, sage | Fraunces italic |
| Line Up Barber Co. | Barbershop | ink, bone, brass | DM Serif Display |

Every frame is labelled "Example", captions say the businesses are made up, and the menus carry no prices.

## Rules this page follows
No prices, no invented stats, testimonials, logos or results, never "AI", never "free audit". `noindex` while it's a preview. Every button goes to the Book section, which embeds Cal.com inline (fallback links to https://cinderrevenue.com/book).

To add the video: on the `.vsl-play` button set `data-src` to the video file and `data-poster` to a still of Sam. Until then a tap shows "Video coming soon".

Stats are sourced and linked: MGH 2019 survey (via Restaurant Dive) and BentoBox 2023 Diner Journey Report.

Run locally: `npx serve cinder-sites` (or any static server) and open the root.
