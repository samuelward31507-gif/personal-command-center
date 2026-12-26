# Films on the marketing site

Every frame has its own film: `<slot>.mp4` and `<slot>-mobile.mp4`, each with a `.webp` still. 60 fps, H.264, no sound track, drawn at twice the size they are shown.

**Making one again** (after changing a page's screen): serve `site/` on port 8114, then

1. `python3 tools/film-record.py <slot>` records both cuts from the working screen, frame by frame. No slot names: all of them, about an hour and a half.
2. `node tools/films.mjs` lists every frame, its page and its film in `manifest.json`. It stops if a frame or a film is used twice.

Films with their own story (a cursor, a travelling dot, scrolling concept sites) are written in `tools/film-scripts.js`. The concept pages they scroll through are in `tools/film-src/`.
**Using a film made elsewhere:** put it in `site/assets/video/` under the slot's name and run step 2.

Every frame is paused until someone presses Play, and no film plays by itself. It loops; the small buttons pause it or start it again. One plays at a time.
Phones get the portrait cut. A frame much narrower than its film (some tablets) keeps the working screen, so the words stay readable.

| Slot | Page | Shows |
|---|---|---|
| hero-tour | / | A tour of the Cinder app. |
| missed-call | / | A missed call getting a text back, then a booked estimate. |
| job-board | / | A job board from new lead to paid. |
| what-we-build | / | The four parts of a business Cinder builds for. |
| after-hours | /after-hours | A summary of what happened overnight. |
| answering | /answering | A missed call becoming a booked estimate. |
| answering-flow | /answering | What the text back does, step by step. |
| booking | /booking | A client picking a time and it landing on the calendar. |
| booking-rules | /booking | Setting your own booking rules. |
| bookkeeping | /bookkeeping | A pile of receipts becoming a filed list. |
| bookkeeping-receipt | /bookkeeping | One receipt being read, line by line. |
| call-review | /call-review | Five calls, one of them flagged. |
| campaigns | /campaigns | A flower shop writing to past customers. |
| custom-agents | /custom-agents | An agent handling a wholesale order. |
| custom-builds-scope | /custom-builds | Three scopes, in plain words. |
| custom-builds-week | /custom-builds | From your explanation to a tested build. |
| dispatch | /dispatch | A caterer's day being planned, then moved. |
| estimates | /estimates | A few words becoming a priced estimate. |
| everything-hero | /everything | One customer going from a search to a paid invoice. |
| field-notes | /field-notes | A voice note becoming organized notes. |
| quote-followup | /follow-up | A quote being followed up until the customer answers. |
| quote-followup-thread | /follow-up | A follow-up thread, until they answer. |
| hiring | /hiring | Applicants being asked and sorted. |
| integrations | /integrations | One new member landing in every tool. |
| invoicing | /invoicing | A finished job being invoiced, reminded and paid. |
| invoicing-paid | /invoicing | The same invoice, by hand and with Cinder. |
| job-photos | /job-photos | One salon photo becoming three posts. |
| job-updates | /job-updates | Three taps in the shop, three texts to the customer. |
| lead-vetting | /lead-vetting | Three enquiries being sorted. |
| local-search | /local-search | A Google listing being kept current. |
| maintenance-reminders | /maintenance-reminders | A list of visits coming due and being booked. |
| phone-agent | /phone-agent | A call being answered and written down. |
| proposals | /proposals | A client choosing an option and accepting. |
| referrals | /referrals | One family sending another. |
| reminders | /reminders | Three reminders across one week. |
| reports-brief | /reports | The Monday report. |
| reports-eye | /reports | What needs a decision this week. |
| review-replies | /review-replies | One review answered, one held back. |
| reviews-ask | /reviews | A customer being asked for a review. |
| reviews-record | /reviews | One customer, from asked to reviewed. |
| sites-reel | /sites | Three recent website concepts |
| social-messages | /social-messages | Five inboxes becoming one. |
| team-assistant | /team-assistant | A front desk asking a question by text. |
| website-chat | /website-chat | A visitor asking a bakery a question at night. |
| websites-hero | /websites | One cursor through the Rueda Tacos concept: the stop, catering, an order. |
| websites-phone | /websites | A food truck concept on a phone: the menu, then an order. |
| win-backs | /win-backs | A quiet member hearing from the studio and coming back. |

## How the films are shot (26 Dec)

- `tools/film-record.py` draws each working screen at 2.6x and films it at 2x with one heavy camera: eased pushes up to 1.35x on a computer (1.08x on narrow frames, 1.14x on a phone), slow pans, the rest slightly out of focus, a dissolve back to the start. The last frame is the first frame, so the loop has no cut.
- The camera follows whatever step the screen has just turned on. A film with its own story lists its moves in `cam()` in `tools/film-scripts.js`.
- `--draft` renders a small, fast version for checking the moves. `--only desktop` or `--only mobile` renders one cut. Files stay under 3.5 MB on a computer and 1.8 MB on a phone (`--master` also keeps the uncompressed cut), and nothing downloads until someone presses play.
- After changing a page's screen, re-record its film, then run `node tools/films.mjs`.

