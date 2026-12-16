# Cinder Revenue Company — website

Static site built from the "Cinder Revenue Company Website" design. Deployed on Vercel.
`/start`, `/sign/*` and their APIs are proxied to the Cinder CRM (see `vercel.json`).

## Referral program (preview)

`/referral` is the partner page. Its "Become a partner" form is a **stub**: it posts nowhere until `/api/referral-partner` exists and `data-stub` is removed. See `site/referral/README.md`.
