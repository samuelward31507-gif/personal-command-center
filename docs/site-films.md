# Films on the marketing site

1. Put the files in `site/assets/video/`.
2. Run `node tools/films.mjs`. It reads each film's real size and writes `manifest.json`, the list the site checks.
3. Commit the films and the list together. No page needs editing.

| File | What it is |
|---|---|
| `<slot>.mp4` | Required. Wide, any shape: the frame takes the film's own shape and nothing is cropped. Under about 5 MB. |
| `<slot>.webp` | The still shown before Play. Strongly recommended. |
| `<slot>.webm` | Optional, smaller, tried first. |
| `<slot>-mobile.mp4` and `-mobile.webp` | The portrait cut for phones. Without it, phones keep the working screen. |
| `<slot>-watch.mp4` | Optional longer film with sound. A quiet "Watch" button appears by the frame. |

Every frame is paused until someone presses Play. Click the film to pause; it offers a replay at the end. One plays at a time.
A slot with no film plays the working screen that is already in it, so Play always does something.
If the film has sound it plays with sound, because the visitor asked for it.

| Slot | Page | Shows |
|---|---|---|
| hero-tour | / | A tour of the Cinder app. |
| missed-call | / | A missed call getting a text back, then a booked estimate. |
| job-board | / | A job board from new lead to paid. |
| what-we-build | / | The four parts of a business Cinder builds for. |
| everything-hero | /everything | One customer going from a search to a paid invoice. |
| answering | /answering | A missed call becoming a booked estimate. |
| answering-flow | /answering | What the text back does, step by step. |
| booking | /booking | A client picking a time and it landing on the calendar. |
| booking-rules | /booking | Setting your own booking rules. |
| quote-followup | /follow-up | A quote being followed up until the customer answers. |
| quote-followup-thread | /follow-up | A follow-up thread, until they answer. |
| invoicing | /invoicing | A finished job being invoiced, reminded and paid. |
| invoicing-paid | /invoicing | The same invoice, by hand and with Cinder. |
| reviews-ask | /reviews | A customer being asked for a review. |
| reviews-record | /reviews | One customer, from asked to reviewed. |
| websites-hero | /websites | A customer finding a food truck and ordering ahead. |
| websites-phone | /websites | A website concept on a phone. |
| reports-brief | /reports | The Monday report. |
| reports-eye | /reports | What needs a decision this week. |
| custom-builds-scope | /custom-builds | Three scopes, in plain words. |
| custom-builds-week | /custom-builds | From your explanation to a tested build. |
| after-hours | /after-hours | A summary of what happened overnight. |
| bookkeeping | /bookkeeping | A receipt being read and filed. |
| call-review | /call-review | Five calls, one of them flagged. |
| campaigns | /campaigns | A flower shop writing to past customers. |
| custom-agents | /custom-agents | An agent handling a wholesale order. |
| dispatch | /dispatch | A caterer's day being planned, then moved. |
| estimates | /estimates | A few words becoming a priced estimate. |
| field-notes | /field-notes | A voice note becoming organized notes. |
| hiring | /hiring | Applicants being asked and sorted. |
| integrations | /integrations | One new member landing in every tool. |
| job-photos | /job-photos | One salon photo becoming three posts. |
| job-updates | /job-updates | Three taps in the shop, three texts to the customer. |
| lead-vetting | /lead-vetting | Three enquiries being sorted. |
| local-search | /local-search | A Google listing being kept current. |
| maintenance-reminders | /maintenance-reminders | A list of visits coming due and being booked. |
| phone-agent | /phone-agent | A call being answered and written down. |
| proposals | /proposals | A client choosing an option and accepting. |
| referrals | /referrals | One family sending another. |
| reminders | /reminders | Three reminders across one week. |
| review-replies | /review-replies | One review answered, one held back. |
| sites-reel | /sites | Three recent website concepts |
| social-messages | /social-messages | Five inboxes becoming one. |
| team-assistant | /team-assistant | A front desk asking a question by text. |
| website-chat | /website-chat | A visitor asking a bakery a question at night. |
| win-backs | /win-backs | A quiet member hearing from the studio and coming back. |
