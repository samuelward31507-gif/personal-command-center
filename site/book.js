// Booking: inline Cal.com calendar in #book (loaded when it nears the screen) and a sticky phone CTA.
(function () {
  var CAL = "audit-call/15min";
  var box = document.getElementById("cal-inline");
  var loaded = false;
  var theme = (box && box.getAttribute("data-theme")) || "dark";
  // Referral partners share cinderrevenue.com/book?ref=<code>. The code rides into the Cal.com booking as
  // metadata (metadata[ref]) so the CRM's booking webhook can save it on the contact. Kept for the visit too.
  var ref = "";
  try {
    var q = (new URLSearchParams(location.search).get("ref") || "").trim().toLowerCase();
    if (/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/.test(q)) { ref = q; sessionStorage.setItem("cinder_ref", q); }
    else ref = sessionStorage.getItem("cinder_ref") || "";
  } catch (e) { /* storage blocked: the URL value above still applies */ }
  if (ref && box) { var fb = box.querySelector(".cal-fallback a"); if (fb) fb.href += (fb.href.indexOf("?") < 0 ? "?" : "&") + "metadata%5Bref%5D=" + encodeURIComponent(ref); }
  // Arrived from the holiday offer: say it is saved, and put it on the booking so Sam sees it on the calendar.
  try {
    if (/[?&]offer=holiday25\b/.test(location.search)) sessionStorage.setItem("cinder_offer", "holiday25");
    if (sessionStorage.getItem("cinder_offer") === "holiday25" && Date.now() < Date.UTC(2027, 0, 1, 7)) {
      window.cinderBookNotes = "HOLIDAY OFFER: 25% off the one-time setup price, everything Cinder builds (from the website offer, book by Dec 31, 2026). " + (window.cinderBookNotes || "");
      var h1 = document.querySelector("h1");
      if (h1 && /^\/book(\.html)?$/.test(location.pathname)) { var op = document.createElement("p"); op.textContent = "Your 25% off is saved. Pick a time."; op.style.cssText = "display:inline-block;margin:0 0 18px;padding:8px 12px;border:1px solid rgb(255 255 255/.16);border-radius:999px;background:#161311;color:#f4efe8;font-size:14px;font-weight:500;line-height:1.3"; h1.parentNode.insertBefore(op, h1); }
    }
  } catch (e) { /* storage blocked: the calendar still works */ }
  function loadCal() {
    if (loaded || !box) return;
    loaded = true;
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal, ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var ns = ar[1]; api.q = api.q || [];
          if (typeof ns === "string") { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ["initNamespace", ns]); } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, "https://app.cal.com/embed/embed.js", "init");
    window.Cal("init", "book", { origin: "https://cal.com" });
    window.Cal.ns.book("inline", { elementOrSelector: "#cal-inline", calLink: CAL, config: Object.assign({ layout: "month_view", theme: theme }, window.cinderBookNotes ? { notes: String(window.cinderBookNotes).slice(0, 900) } : {}, ref ? { "metadata[ref]": ref } : {}) });
    window.Cal.ns.book("on", { action: "bookingSuccessful", callback: function () { if (window.cinderTrack) window.cinderTrack("click", { label: "Book: booked on site" }); } });
    window.Cal.ns.book("ui", { theme: theme, hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { dark: { "cal-brand": "#ededed" }, light: { "cal-brand": "#121417" } } });
    // The moment the calendar's frame arrives, the placeholder goes away.
    if ("MutationObserver" in window) { var mo = new MutationObserver(function () { if (box.querySelector("iframe")) { box.classList.add("is-ready"); var l = box.querySelector(".cal-loading"), f = box.querySelector(".cal-fallback"); if (l) l.remove(); if (f) f.remove(); mo.disconnect(); } }); mo.observe(box, { childList: true, subtree: true }); }
    // If the calendar hasn't drawn after 8s (blocked script, slow network), show the plain link prominently.
    setTimeout(function () { if (!box.querySelector("iframe")) box.classList.add("is-fallback"); }, 8000);
  }
  window.cinderLoadCal = loadCal; // the audit page loads the calendar once results (and booking notes) are ready
  if (box) {
    if (box.hasAttribute("data-wait")) { /* loaded by the page, or by a book click below */ }
    else if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { loadCal(); io.disconnect(); } }, { rootMargin: "900px 0px" });
      io.observe(box);
    } else loadCal();
    // Clicking any "book" button starts loading right away so the calendar is ready on arrival.
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href$="#book"]'); if (a) loadCal(); });
  }

  // Sticky CTA on phones: shows after the hero, hides while the booking section is on screen.
  var bar = document.getElementById("stickybook");
  var hero = document.querySelector(".hero");
  var book = document.getElementById("book");
  if (bar && "IntersectionObserver" in window) {
    var pastHero = false, atBook = false;
    var sync = function () { bar.classList.toggle("on", pastHero && !atBook); };
    if (hero) new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; sync(); }).observe(hero);
    if (book) new IntersectionObserver(function (es) { atBook = es[0].isIntersecting; sync(); }).observe(book);
  }
})();
