# Cinder Revenue Company — website

Static site built from the "Cinder Revenue Company Website" design. Deployed on Vercel.
`/start`, `/sign/*` and their APIs are proxied to the Cinder CRM (see `vercel.json`).

## /sites (website offer for small businesses)
`sites.html` + `assets/sites.css` + `assets/sites.js`, media in `media/sites/`. A standalone one-page funnel
(not the speed-to-lead site): hero, "sound familiar", the ResumeReady concept, what's included, how it works,
who it's for, FAQ, and the Cal.com booking (`book.js`, with booking notes saying the visitor came from /sites).
- **Sam's video:** set `data-vsl="/media/sites/<file>.mp4"` (and `data-vsl-poster`) on `.hero-m`; it replaces the device walkthrough in the hero.
- **Joseph's quote** in the work section needs his OK before going live (marked with a comment).
