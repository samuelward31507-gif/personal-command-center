# Version J — QA report and scorecard

## What changed from version I
- **Hero:** the edit sequence turns "Responsible for scheduling." into "Coordinated weekly schedules for a 38-person team across three departments." It plays once, with a replay button and no loop.
- **Pricing:** a radio configurator where a résumé, cover letter and LinkedIn card stack up as you pick. The Starter Kit gets its own band.
- **How it works:** a scroll-linked story in four stages on desktop (sticky, no scroll-jacking) and a swipe stepper on phones. In stage 3 the reviewer marks are numbered in the margin on mobile, with notes connected in the margin on desktop.
- **"Small on purpose"** was removed. We had no evidence for the competitor numbers behind it. The competitor prices are kept in docs/01-research.md only.
- **New sections:** "Find a line that sounds like yours" (7 job categories), "Meet Joseph Bankston", and four typeset sample résumés with an accessible reader.
- **FAQ:** uses only facts from his Google Site. Unknowns (file format, refunds) are left out rather than guessed.

## QA passes
1. **Art direction:** fixed bullet alignment, hero paper proportions, ring placement, story spacing, note overlaps on mobile, and the strike/pigtail size.
2. **Composition and conversion:** one primary action per screen ("Choose your package"), a consultation as the secondary option everywhere, and a sticky "See packages" bar on mobile that hides over pricing and the close. The checkout button says "Continue to checkout", and its aria-label names the package and price.
3. **Creative review:** cut the desktop story paper's empty bottom, shortened stage names to fit one line on phones, and moved the mobile mark numbers into the margin so they no longer sit on the words.
4. **Engineering:**
   - No horizontal overflow at 320, 360, 375, 390, 414, 430, 480, 768, 820, 1024, 1280, 1440, 1536, 1920 or 2560px. No console errors.
   - No duplicate IDs, no images without alt text, no unnamed controls. Heading order is valid. Keyboard tab order is logical, with visible focus.
   - Menu and viewer trap focus, close on Escape and restore focus.
   - Reduced motion shows the finished states instantly.
   - JSON-LD parses (ProfessionalService, Service with offers, FAQPage matching the visible FAQ).
   - Contrast: every text pair checked is AA. The one failure, the small "Sample résumé" label, was fixed. Decorative template previews are hidden from assistive tech.
   - Performance (measured with PerformanceObserver; Lighthouse isn't available here):

     | Device | Throttling | LCP | CLS |
     |---|---|---|---|
     | Desktop | none | about 1.3s | 0 |
     | Mobile | simulated mid-range (4× CPU, slow 4G) | 2.2–3.4s | 0 |

     Total transfer is about 420KB including fonts and the photo. Newsreader was subset from 129KB to 47KB.

**Not available in this environment:** Lighthouse and axe-core (no network to install them). The checks above are custom scripts. Run Lighthouse and axe once before launch.

## Scorecard (my honest view, out of 10)
| Category | Version I | Version J |
|---|---|---|
| Distinct identity (not template/AI-looking) | 7 | 8.5 |
| Hero clarity: what he does and the price | 7 | 9 |
| Pricing clarity and ease of buying | 7 | 9 |
| Proof that a human reviews | 6 | 8.5 |
| Trust (founder, honesty, no invented claims) | 6.5 | 9 |
| Motion quality | 7 | 8.5 |
| Mobile experience | 6.5 | 8.5 |
| Accessibility | 7 | 8.5 |
| Performance | 8 | 8.5 |
| Handoff readiness | 5 | 9 |

## Known limits
- Joseph hasn't approved anything yet: his name, photo, founder copy and links are all pending.
- The Starter Kit previews are illustrative, not his real files.
- The story notes on desktop finish drawing about 1.5–2s after a stage change. That's intentional pacing, but it could be quicker if he prefers.
