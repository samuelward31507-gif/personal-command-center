# Referral program (preview, not live)

Partners earn 15% of the website price for each referred business that signs. If a referred client refers
another business, that client earns 10% and the original partner earns another 5%. Payouts go out within
7 days of the client's payment clearing.

Status: preview only. Nothing here is deployed, and migration 0116 has **not** been run.

## Pieces

| Piece | File |
| --- | --- |
| Migration (additive only) | `db/migrations/0116_referral_program.sql` |
| Commission math, codes, links (pure) | `lib/referrals.ts` |
| Commissions on a won deal (DB) | `lib/referrals-run.ts` → called from `app/api/deals`, `app/api/ask/execute` (move to won) and `app/api/sign` |
| Booking `?ref=` → contact | `app/api/webhooks/cal-ai/route.ts` reads `metadata.ref` and sets `contacts.referral_code` once |
| API | `app/api/referrals/route.ts` (list, add partner, approve, mark paid) |
| Referrals view | `/crm/referrals` (`?demo=1` shows labelled demo data, never saved) |
| Tests | `test-referrals.mjs` (level 1, level 1 + 2, rounding) |

The booking page that sends `metadata[ref]` to Cal.com is on the marketing site (`site/book.js`, branch `referral/site`).

## How a commission is created

1. A partner shares `cinderrevenue.com/book?ref=<code>`.
2. The booking page passes the code to Cal.com as `metadata[ref]`; the webhook saves it on the contact (first code wins).
3. When that contact's deal is marked won, the setup fee (the website price) is the sale amount:
   - partner with no `referred_by_contact_id`: one level 1 row at 15%;
   - partner who is a referred client (`referred_by_contact_id` = their own contact, whose `referral_code` names who referred them): level 1 at 10% for them, level 2 at 5% for the original partner.
4. Rows start `pending`. "Payment cleared" sets `approved` (the 7-day clock). "Mark paid" sets `paid`, `paid_at` and the method.

A unique index on `(deal_id, level)` means marking a deal won twice never pays twice.

## Sam still decides

`PENDING_DECISIONS` in `lib/referrals.ts`: payout method (Zelle, Venmo or PayPal), whether monthly plans earn
commission (today: setup fee only), and any cap or expiry (today: none applied).

## The `referral_partners` and the older `partners` table

`/crm/partners` (strategic business partners, `partners` + `partner_referrals`) is untouched and now sits as the
"Business partners" tab next to "Referral program".
