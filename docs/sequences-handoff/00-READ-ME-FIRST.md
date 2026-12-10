# Cinder Sequences page: handoff package for Claude

Sam approved the final design on Dec 10, 2026. This package has everything Claude needs to rebuild the personal CRM's Sequences page to match it.

## How to give it to Claude
1. Unzip this folder into the repo, for example as `docs/sequences-handoff/`.
2. Open Claude Code in the repo `samuelward31507-gif/personal-command-center`, on the branch `improve/agency-workday`.
3. Paste the whole of `01-PASTE-THIS-PROMPT.md` as your message, and attach `design/01-BUILD-THIS-desktop-light.png` and `design/02-narrow-screens-portrait-light.png` to that message.
4. When Claude says it's done, ask it for full-page desktop screenshots of the Sequences page at 1440 px wide and at 1080 px wide, and compare them with the two design images.

## What's in here
- `01-PASTE-THIS-PROMPT.md`: the complete instructions. It replaces every earlier Sequences prompt or build list.
- `design/01-BUILD-THIS-desktop-light.png`: the approved design at 1440 px wide, rendered at 2x so the small text and logos stay sharp.
- `design/02-narrow-screens-portrait-light.png`: the same page on narrow screens, at 1080 px.
- `design/03-...` and `design/04-...`: dark versions. Don't build these unless you ask for dark.
- `source-html/desktop-light.html` and `source-html/portrait-light.html`: the exact mockup files. Claude can open them in a browser and copy exact colors, sizes, spacing, text and connector-line code.
- `logos/`: the official brand logos used in the design (Gmail, Google Maps, Cal.com, Claude, Claude Code, Meta, Twilio, GitHub, Vercel, Neon, Adzuna).
- `reference/`: your 30-agents poster (screenshot and video frame) and the blueprint that maps the poster to Cinder. These are background only. Where they differ from the design images, the design images win.
