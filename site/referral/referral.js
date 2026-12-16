// "Become a partner" form on /referral.
// STUBBED: while the form has data-stub="true" nothing is sent anywhere. It checks the fields and shows what the
// partner's personal link will look like. Going live means building /api/referral-partner in the CRM (it creates a
// referral_partners row and texts Sam), then removing data-stub. See site/referral/README.md.
(function () {
  var form = document.getElementById("rfp-form");
  if (!form) return;
  var err = form.querySelector(".rfp-err"), ok = form.querySelector(".rfp-ok"), linkEl = document.getElementById("rfp-link");
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function code(name) {
    // Same rule as the CRM (lib/referrals.ts makeCode): the first name, with a number added if it's taken.
    var full = String(name).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    var first = full.split("-")[0] || "";
    return (first.length >= 3 ? first : full.length >= 3 ? full : "partner").slice(0, 26);
  }
  function fail(msg) { err.textContent = msg; err.hidden = false; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.hidden = true;
    var d = { name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(), payout: form.payout.value, how: form.how.value.trim(), website: form.website.value };
    if (d.website) return; // honeypot
    if (!d.name) return fail("Add your name.");
    if (!EMAIL.test(d.email)) return fail("That email doesn't look right.");
    if ((d.phone.replace(/\D/g, "")).length < 10) return fail("Add a 10-digit phone number.");
    var done = function (real) {
      linkEl.textContent = "cinderrevenue.com/book?ref=" + (real || code(d.name));
      ok.hidden = false;
      Array.prototype.forEach.call(form.querySelectorAll("label,button"), function (el) { el.hidden = true; });
      if (window.cinderTrack) window.cinderTrack("click", { label: "Referral: partner form" });
    };
    if (form.getAttribute("data-stub") === "true") { done(); return; } // preview: nothing leaves the browser
    fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error(b.error || "That didn't go through."); done(b.code); }); })
      .catch(function (x) { fail(x.message || "That didn't go through. Email Sam instead."); });
  });
})();
