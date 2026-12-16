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

## Terms

The page summarises the Referral Partner Agreement v1.2 (15% of the Website Fee; 10% + 5% second level inside 12
months; 90-day window; website builds only, first agreement only; paid within 7 days of each cleared payment,
installments as they clear, discounts reduce the base; paid is final; ACH, Zelle, Venmo or partner invoice). The same
rules are coded in the CRM's `lib/referrals.ts` (branch `referral/crm`). Change both together.

## Partner links

`site/book.js` reads `?ref=<code>` on `/book`, keeps it for the visit, and passes it to Cal.com as `metadata[ref]`
(also on the fallback link). The CRM's Cal.com webhook saves it on the contact (branch `referral/crm`).
