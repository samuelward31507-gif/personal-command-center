# ResumeReady Online — design system (version J)

## Idea
The page is a desk where a résumé gets better while you watch. One material (paper) and one gesture (a reviewer's teal pen) carry the brand. Everything else stays quiet so those two do the talking.

## Colour
| Token | Hex | Role |
|---|---|---|
| `--n900` | #081F38 | Hero, examples band and close. The deepest navy |
| `--n800` | #0B2542 | Primary text on light; navy cards |
| `--n700` / `--n600` | #153758 / #22476E | Raised surfaces on navy; borders on navy |
| `--teal` | #32C4C3 | The pen. Rings, strikes, underlines, primary button fill |
| `--teal-d` | #006B68 | Teal text and links on white (AA 5.9:1) |
| `--teal-l` | #DFF5F3 | Selected tints, "added" flashes |
| `--soft` | #F5F8FA | Alternate section background |
| `--line` | #DCE5EA | Hairlines and card borders |
| `--t2` / `--t3` | #465B70 / #5D7083 | Body copy / secondary copy (both AA on white and soft) |
| `--ink` | #16202E | Text inside the paper documents |

Rules:
- Teal is the pen. Use it for marks, the primary action and selected state, never for large fills.
- On white, any teal text uses `--teal-d`. Bright `--teal` text only appears on navy.
- Primary buttons use navy text on a teal fill (contrast 8.9:1).

## Type
- **DM Sans** (variable, latin subset, WOFF) for the interface: headlines 700 with tight tracking (−0.045em at hero size), body 400/500.
- **Newsreader** (regular instanced 400–600, opsz 16; italic) only inside the documents and for the reviewer's notes. The reviewer's notes are the italic.
- Scale (fluid with clamp): hero 42→92px, h2 34→60px, h3 22→28px, lead 18→21px, body 16→17px, small 14px. Line height: 1.0 for the hero, 1.05 for h2, 1.55 for body.
- Measure: body text is capped at 60–66ch.

## Space and shape
- The section rhythm `--sec` runs from 76px to 140px.
- Content max width is 1240px with 20–48px gutters.
- Radius: buttons 10px, cards 14px, documents 3px (paper is not a card).
- Paper gets a subtle feTurbulence grain and two-layer shadows. Its slight rotations (−2.2° to 2°) are stated once in CSS, never animated continuously.

## Hand-drawn marks
- Generated in JS with a seeded RNG (mulberry32) and smoothed with Catmull-Rom, so each mark looks hand-made but is identical on every load.
- Shapes: circle (two passes, open), underline (with slight lift), strike (with a small delete pigtail), and connector (from note to target).
- Marks are drawn with `pathLength=1` and dashoffset over 480–650ms using `--ease-out`.

## Motion
| Moment | Timing |
|---|---|
| Hero intro | Text rises 0.1–0.5s; paper settles at 0.15s; $29 ring draws at 650ms |
| Hero edit | 1.1s wait, then strike → note → connector → crossfade (420ms) → underline. Plays once; "Replay the edit" restarts it |
| Package change | Documents slide in or out (480ms `--ease-out`); the price flips (260ms); added inclusions flash teal-light |
| Story | Stage crossfade at 360ms; marks draw in sequence with a 90ms stagger |
| FAQ | Height animates via `interpolate-size` (280ms) |

There are no loops, no scroll-jacking and no parallax. Under `prefers-reduced-motion` every animation resolves to its final state instantly.

## Components
Header (compacts after 16px), menu dialog, button (primary, secondary, text link), package radio card, summary card, document (résumé, cover letter, LinkedIn card), reviewer note, segmented control, example card, gallery card, viewer dialog, FAQ accordion, sticky mobile bar, toast.

## Voice
- Plain, second person, short sentences.
- Say exactly what happens: "Continue to checkout", "Book a free consultation", "Email Joseph".
- No hype, no statistics we can't prove, no "AI-powered" headlines. AI is mentioned once, honestly, next to the human review.
