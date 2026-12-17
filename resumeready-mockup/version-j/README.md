# ResumeReady Online — homepage mockup (version J)

A one-page homepage mockup for ResumeReady Online (Joseph Bankston, Johnson County, Texas). Built by Cinder Revenue Company as a free mockup. **This is not live.** The page is `noindex`, all checkout, email and booking buttons are switched off, and nothing has been published.

## Run it
```
cd version-j
python3 -m http.server 8855     # then open http://localhost:8855
```
Or open `dist/resumeready-standalone.html` directly. It's a single file with everything inlined and works offline.

## Structure
```
index.html            built page (do not hand-edit; edit build/index.src.html)
styles.css            all styles, tokens at the top
main.js               all behaviour, no dependencies
config.js             every destination link and analytics switch
build/index.src.html  page template
build/samples.py      the four fictional sample résumés
build/build.py        writes index.html   →  python3 build/build.py
build/standalone.py   writes dist/resumeready-standalone.html
fonts/  img/  favicon.svg
docs/01-research.md   competitor and reference audit
docs/02-source-of-truth.md  every claim on the page and where it came from
docs/03-design-system.md    colour, type, motion, voice
docs/04-report.md     QA passes and scorecard
```

## Editing
- **Copy:** edit `build/index.src.html`, then run `python3 build/build.py`.
- **Prices and package contents:** the `PK` map in `main.js` *and* the radio cards and JSON-LD in the template. Change all three together.
- **Samples:** edit `build/samples.py`, then rebuild.
- **Try-a-line examples:** the `EX` array in `main.js`.

## Going live (`config.js`)
Every destination is `null`, so buttons show a "Preview" note instead of leaving the page. Fill in:
- `consult`: the consultation link or method Joseph chooses
- `email`: a `mailto:` link (kept out of the code until he approves)
- `checkout.essential / plus / complete / kit`: Stripe Payment Links

Analytics hooks (`rrTrack`) fire on CTA clicks, package changes, story completion, sample opens and FAQ opens. They are off until `analytics.enabled` is true and a handler is set.

## Pre-launch checklist
- [ ] Joseph approves his name, photo and the "Meet Joseph" copy
- [ ] Stripe links and the consultation method added to `config.js`
- [ ] Delivery format confirmed (PDF? Word?) and added to the FAQ if wanted
- [ ] Refund policy written (his Customer Policies page is empty), or the FAQ left as is
- [ ] Remove `noindex`, uncomment the canonical, set the real domain in OG tags
- [ ] Replace the illustrative Starter Kit previews with real thumbnails

## Fonts and images
- DM Sans (SIL OFL 1.1) and Newsreader (SIL OFL 1.1). Licence files are in `fonts/`.
- Joseph's photo is supplied by Joseph (via Sam). It needs his approval to publish.
- Sample résumés and "Jordan Ellis" are fictional. No stock photos or generated people are used.
