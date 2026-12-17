/* ResumeReady Online: every outside destination lives here.
   Leave a value as null and the site shows a short "preview" note instead of a broken link.
   Fill these in only after Joseph confirms them. Never put private keys here. */
window.RR_CONFIG = {
  destinations: {
    consult: null,                 // e.g. "mailto:hello@yourdomain.com?subject=Free%20consultation" or a booking page
    email: null,                   // e.g. "mailto:hello@yourdomain.com"
    checkout: {
      essential: null,             // Stripe Payment Link for Essential ($29)
      plus: null,                  // Stripe Payment Link for Career Plus ($49)
      complete: null,              // Stripe Payment Link for Career Complete ($69)
      kit: null                    // Stripe Payment Link for the Starter Kit ($9.99)
    }
  },
  preview: {
    consult: "Preview: in the live site this opens the free consultation request.",
    email: "Preview: in the live site this opens an email to Joseph.",
    checkout: "Preview: in the live site this opens secure Stripe checkout."
  },
  // Analytics stays off until approved. When on, events are only queued in window.rrEvents
  // and announced as a "rr:track" DOM event for a tag manager to pick up. No personal data.
  analytics: { enabled: false }
};
