# /referral — referral program page (preview, not live)

`index.html` + `referral.css` + `referral.js`. Built on `assets/light.css` (Inter, light, hairlines). Classes use the
`rfp-` prefix because `.rp` is already taken in `light.css`.

## The "Become a partner" form is STUBBED

The form has `data-stub="true"` and `action="/api/referral-partner"`. While the stub flag is on, **nothing is sent
anywhere**: `referral.js` checks the fields and shows a sample of the partner's link
(`cinderrevenue.com/book?ref=<code>`). `/api/referral-partner` does not exist yet.

To go live:
1. Build `/api/referral-partner` in the CRM (create a `referral_partners` row with a unique code, alert Sam) and add a
   rewrite for it in `site/vercel.json`, like the other proxied `/api/*` routes.
2. Remove `data-stub="true"` from the form.

## Marked choices Sam still has to make

Shown on the page as dashed yellow "Sam to decide" chips (`.rfp-decide`): payout method (Zelle, Venmo or PayPal),
whether commission applies to monthly plans, and any cap or expiry. Replace each chip with the final wording before
going live.

## Partner links

`site/book.js` reads `?ref=<code>` on `/book`, keeps it for the visit, and passes it to Cal.com as `metadata[ref]`
(also on the fallback link). The CRM's Cal.com webhook saves it on the contact (branch `referral/crm`).
