# Macita's concept site (multi-page)

Static, bilingual site for Macita's Restaurant & Bakery (Kendall and Cutler Bay, Miami).
English pages live at `/…`, Spanish at `/es/…`. The ES/EN button swaps text in place and moves to the matching URL.

Live concept: https://macitas-concept.vercel.app

## Build

```
python3 _build/build.py
```

Generates every page (`index.html`, `*/index.html`, `es/**`), `404.html`, `assets/site.css`, WebP images in `photos/w/`,
Open Graph cards in `og/`, `sitemap.xml`, `robots.txt`, `llms.txt` and `humans.txt`.
Facts live in `_build/data.py`, taken from the researched fact sheet `_source/macitas-facts.md` (Dec 16, 2026; source link for every item).
The fact sheet is the only source of truth: no invented prices, years, founders, stats, offers or reviews. Menu prices come from the SwipeBy online-ordering menus.
The build fails if banned claims reappear (birthday club, wholesale, coladas, "every morning", same-day callbacks, catering quotes).
Old `/wholesale` and `/catering` URLs 301-redirect (see `vercel.json`); party and holiday orders live at `/holiday-orders`.
Shared design: `_build/original.css` (unchanged styles from the original page) + `_build/additions.css`; behavior in `assets/site.js`.

## Moving to macitasrestaurants.com

This is a concept for a real business, so every page is `noindex, nofollow` (meta tag and `X-Robots-Tag` header)
and canonical/hreflang/sitemap URLs point at the vercel.app address. When the site moves to the real domain:

1. In `_build/build.py` set `BASE = "https://www.macitasrestaurants.com"` and `INDEXABLE = True`, then rebuild.
2. In `vercel.json` remove the `X-Robots-Tag` header.
3. Deploy on the real domain, then submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
