# "Audit" to "consultation" rename (for Sam to approve)

Branch: `overnight2/site-consultation-rename` (built on `overnight2/site-eyebrows`).
Scope: the nav, the footer and the tagline only. Body copy, pricing, guarantees and legal text are unchanged.

## Strings changed (before → after)

| Where | Before | After | Pages |
|---|---|---|---|
| Footer column heading | `The audit` | `The free consultation` | 51 (every top-level page with the shared footer) |
| Footer tagline under the logo | `We audit service businesses, then build what fixes them.` | `A free consultation for service businesses, then we build what fixes them.` | 51 (same pages) |
| About page, hero line | `Cinder Revenue Company audits service businesses, then fixes what’s costing them jobs.` | `Cinder Revenue Company starts with a free consultation, then fixes what’s costing service businesses jobs.` | about.html |
| About page, meta description and og:description | `Cinder Revenue Company audits service businesses, then fixes what is costing them jobs. One founder, a few clients at a time.` | `Cinder Revenue Company starts with a free consultation, then fixes what is costing service businesses jobs. One founder, a few clients at a time.` | about.html (2 tags) |

The top nav and the mobile menu already said "The free consultation", so nothing changed there.

## Not changed, on purpose

- **The `/free-audit` URL and `free-audit.html` file.** Renaming it is a separate decision: it needs a permanent redirect in `site/vercel.json` (`/free-audit` → the new path), plus updating every link to it (255 `href="/free-audit"` links across the live pages) and `sitemap.xml`. The `/how-it-works` redirect already points at `/free-audit`.
- **The `/audit` page ("Check your site")** is a different tool, the website check. Its name was left alone.
- **Draft files** starting with `_` (`_mock-light.html`, `_hero-light.html`, `_mock-crm.html`, `_mock-line.html`) are not live pages and were not edited.
- **Legal, pricing and guarantee text**, including "audit summary" in the privacy policy and every pricing FAQ answer.

## Still says "audit" (next candidates, if you want to go further)

These are body copy, outside this pass. Counts are across the live pages.

- Secondary button `How the audit works` (42 pages, links to /free-audit). The most visible one left.
- FAQ items such as `What does the audit cost?`, `What happens in the audit?`, `Do I have to buy anything after the audit?`.
- Lines like `The audit finds what to fix first.`, `Found in the audit: …` (pricing sample plan), `You get what your audit calls for.`, `What an audit finds` (home).
- The Contact page line `you reach the person who does the audit.`
- The image title `Example audit in the Cinder app` on the homepage.
