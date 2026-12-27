# Referral program

Terms: **Referral Partner Agreement v1.2**, coded in `lib/referrals.ts` (`TERMS`).

- Direct referral: 15% of the Website Fee actually received.
- A $1,000 website buyout pays no commission, at either level.
- Second level: when a referred client refers another business, the referring client earns 10% and the original
  partner earns 5%, but only when the second-level client signs within 12 months of the referring client signing.
  Outside that window the referring client is paid as a direct referrer (15%) and the original partner earns nothing.
- No commission on monthly plans or recurring services. Only each client's first services agreement counts.
- A referral counts if the client books through the partner's link or names the partner before signing, and signs
  within 90 days of the introduction. Existing clients and the partner's own business don't count. If two people
  claim the same client, the earliest record wins.
- Due within 7 days of the client's cleared payment. On payment plans, commission is paid on each installment as it
  clears. Discounts reduce the base.
- Paid is final: no clawback. If a client payment never clears, no commission is owed (a bounced payment voids
  its unpaid commissions only).
- Payout by ACH, Zelle, Venmo, or paying the partner's invoice (e.g. Stripe). Only the method and a handle are
  stored, never full bank account numbers (the form rejects them).

Status: live since Dec 17 2026. Migrations 0116 and 0117 are applied.

## Pieces

| Piece | File |
| --- | --- |
| Migrations (additive only) | `db/migrations/0116_referral_program.sql`, `db/migrations/0117_referral_terms_mockups.sql` |
| Terms, commission math, windows, codes, payout validation (pure) | `lib/referrals.ts` |
| Mockup stages, due times, overdue (pure) | `lib/mockups.ts` |
| Attribution and commissions from a cleared payment (DB) | `lib/referrals-run.ts` |
| Booking `?ref=` → contact, mockup lead and claim | `app/api/webhooks/cal-ai/route.ts` |
| APIs | `app/api/referrals/route.ts` (partners, commissions, mark paid), `app/api/mockups/route.ts` (pipeline, payments, claims) |
| Public "Become a partner" form | `app/api/referral-partner/route.ts` (rate-limited; creates the partner and code, alerts Sam; repeat sign-ups get their existing code) |
| Partners view | `/crm/referrals` (add partner, copy link, commissions, mark paid) |
| Partner detail | `/crm/referrals/partners/<id>` |
| Mockup pipeline | `/crm/referrals/mockups` |
| Today card | "Mockups due" on `/crm/needs-you` (`app/(agency)/crm/needs-you/mockups-due.tsx`) |
| Mockup due hours setting | Settings → Offers and goals (`mockupDueHours`, default 48) |
| Tests | `test-referrals.mjs` |

Every view takes `?demo=1` to show clearly labelled, made-up demo data (`lib/referrals-demo.ts`). Demo mode never
reads or writes the database.

## How a commission is created

1. A partner shares `cinderrevenue.com/book?ref=<code>`. Codes come from the first name (`joseph`, then `joseph-2`).
2. The booking page passes the code to Cal.com as `metadata[ref]`. The webhook saves it on the contact, opens a
   mockup lead in **Booked** (due after the mockup hours setting) and records the partner's claim. A "Who referred
   you?" answer is saved in the lead's notes for Sam to assign as a claim.
3. Sam moves the lead through Mockup in progress → Mockup sent → Approved (sets the signed date).
4. Moving to **Paid** asks for the amount that cleared, any discount and the date. That records a payment and
   creates commissions from the rules above. Later installments are added from the lead panel as they clear.
5. "Mark paid" on a commission records the date, method and reference. Paid commissions can't be changed.

Commissions are no longer created when a deal is marked won: under v1.2 they are earned on money received.

## Not changed

`/crm/partners` (strategic business partners, `partners` + `partner_referrals`) is untouched and stays as the
"Business partners" tab.
