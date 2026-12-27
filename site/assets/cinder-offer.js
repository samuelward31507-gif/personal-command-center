/* Holiday offer: 25% off the one-time setup price of everything we build. One small dark card, the same on every screen.
   Timing comes from real visits (Dec 2026): half of desktop visitors leave within 13 seconds, so it opens at 8 seconds,
   every time the site is opened or refreshed. It asks for an email first, then offers the call. Closing it leaves a small bar in the bottom left, on every page, that
   opens it again. Closing the bar hides it for that visit, and so does clicking Book.
   It turns itself off after December 31, 2026 (Mountain time). To preview it any time before then: add ?offer=show */
(function () {
  var END = Date.UTC(2027, 0, 1, 7), KEY = "cinder.offer";
  if (Date.now() >= END || !("HTMLDialogElement" in window)) return;
  var get = function () { try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  var set = function (o) { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign(get(), o))); } catch (e) { /* private mode */ } };
  var track = function (l) { if (window.cinderTrack) window.cinderTrack("click", { label: l }); };
  // Every time the site is opened or refreshed it starts fresh. Moving between pages inside the site is one visit.
  try { var nav = performance.getEntriesByType("navigation")[0], inside = document.referrer && new URL(document.referrer).host === location.host; if ((nav && nav.type === "reload") || (!inside && !(nav && nav.type === "back_forward"))) { sessionStorage.removeItem(KEY); sessionStorage.removeItem("cinder.offer.t"); sessionStorage.removeItem("cinder.offer.hide"); } } catch (e) { /* storage blocked */ }
  var force = /[?&]offer=show\b/.test(location.search), s = get(), d, shown = false, t0 = Date.now();
  // Anyone already heading to the calendar has said yes, so leave them alone.
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href*="/book"],a[href$="#book"],a[href*="cal.com"]'); if (a) set({ booked: 1 }); });
  if (!force && s.booked) return;
  var ses = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  // Someone who signed up is not asked again: the card stays, and opens straight on the booking step.
  var SAVED = "", signed = function () { if (SAVED) return SAVED; try { return localStorage.getItem("cinder.offer.signed") || ""; } catch (e) { return ""; } };
  var styled = false, root = document.documentElement;

  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var OUT = "cubic-bezier(.23,1,.32,1)", closing = false;

  // What the 25% covers. Sam approved "everything" on Dec 25, 2026: the one-time setup price only, never the monthly.
  var SCOPE = "everything", ALL = SCOPE === "everything" || /[?&]scope=everything\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var CSS = '.cof{box-sizing:border-box;width:min(460px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:36px 36px 32px;border:1px solid rgb(255 255 255/.12);border-radius:24px;background:#0a0a0b;color:#fafafa;overflow:hidden auto;font-family:Inter,InterVariable,system-ui,sans-serif;box-shadow:inset 0 1px rgb(255 255 255/.07),0 40px 90px -20px #000}.cof *{box-sizing:border-box}.cof:focus{outline:none}.cof :focus-visible{outline:3px solid rgb(250 250 250/.85);outline-offset:3px}'
    + '.bkt{transition:opacity .22s,visibility .25s}html.cof-m .bkt{opacity:.25}'
    // the small bar: the bottom row of the logo. A smoked-glass bar, and the dot beside it that closes it.
    + '.cof-k{position:fixed;left:16px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:7px;font-family:Inter,InterVariable,system-ui,sans-serif;transition:bottom .4s cubic-bezier(.23,1,.32,1)}.cof-k button{appearance:none;box-sizing:border-box;position:relative;margin:0;border:1px solid transparent;height:44px;color:#fafafa;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;background:linear-gradient(180deg,rgb(250 250 250/.13),rgb(250 250 250/0) 46%) padding-box,linear-gradient(78deg,#0a0a0b 8%,#18181b 48%,#27272a 100%) padding-box,linear-gradient(78deg,#52525b,#a1a1aa 45%,#f4f4f5) border-box;box-shadow:0 14px 30px -12px #000}'
    + '.cof-k .cof-ko{display:flex;align-items:baseline;gap:9px;padding:0 16px;border-radius:10px;line-height:42px;white-space:nowrap;text-align:left}.cof-ko b{font-size:14.5px;font-weight:600;letter-spacing:-.015em}.cof-ko span{font-size:12.5px;letter-spacing:-.003em;color:#a1a1aa}.cof-k .cof-kx{display:grid;place-items:center;flex:none;width:44px;padding:0;border-radius:50%;color:#c4c4cb}.cof-k button:focus-visible{outline:2px solid #fafafa;outline-offset:3px}@media(hover:hover){.cof-ko:hover span,.cof-kx:hover{color:#fafafa}}.cof-k button:active{scale:.98}'
    + '@media(min-width:1180px){.cof-k{left:12px;bottom:14px;width:212px;gap:6px}.cof-k button{height:40px}.cof-k .cof-ko{flex:1;gap:7px;padding:0 0 0 12px;line-height:38px}.cof-k .cof-kx{width:40px}.cof-ko span{font-size:12px}}'
    // no side menu to sit in: a slim strip that belongs to the header and pushes the page down, so it never covers anything
    + '@media(max-width:1179px){.cof-k{position:sticky;left:auto;bottom:auto;top:60px;z-index:9000;gap:0;height:38px;background:linear-gradient(90deg,#111113,#1f1f23 60%,#27272a);box-shadow:inset 0 -1px rgb(255 255 255/.14)}.cof-k button{height:38px;border:0;background:none;box-shadow:none}.cof-k .cof-ko{flex:1;justify-content:center;padding:0 0 0 44px;border-radius:0;line-height:38px}.cof-k .cof-kx{width:44px;border-radius:0}.cof-k button:active{scale:none}}'
    + '.cof::backdrop{background:rgb(0 0 0/.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:cof-f .22s cubic-bezier(.22,1,.36,1)}.cof.out::backdrop{opacity:0;transition:opacity .18s ease-out}@keyframes cof-f{from{opacity:0}}'
    + '.cof-e{margin:0;padding-right:40px;font:400 11px/16px "Geist Mono",ui-monospace,monospace;letter-spacing:.06em;color:#a1a1aa}.cof h2{margin:18px 0 0;font:340 72px/.95 "Newsreader Cinder",Newsreader,Georgia,serif;letter-spacing:-.035em;font-optical-sizing:auto;color:#fafafa;white-space:nowrap}.cof-u{margin:12px 0 0;font-size:16.5px;line-height:1.45;letter-spacing:-.008em;color:#a1a1aa;text-wrap:balance}'
    + '.cof-s{display:grid}.cof-s>*{grid-area:1/1;min-width:0;transition:opacity .3s ease,visibility 0s .3s;opacity:0;visibility:hidden}.cof-s>.on{opacity:1;visibility:visible;transition:opacity .3s ease}.cof-2{display:flex;flex-direction:column;justify-content:center}.cof .cof-2 h2{margin:0;font-size:46px;line-height:1.02;white-space:normal;text-wrap:balance}.cof-2 .cof-t{display:grid;place-items:center;width:44px;height:44px;margin-bottom:22px;border-radius:50%;background:#fafafa;color:#0a0a0b}'
    + '.cof-f{display:block;margin-top:20px}.cof-f+.cof-f{margin-top:14px}.cof-f span{display:flex;justify-content:space-between;margin-bottom:7px;font-size:13.5px;line-height:18px;color:#d4d4d8}.cof-f em{font-style:normal;color:#71717a}.cof-f input{display:block;width:100%;height:48px;margin:0;padding:0 15px;border:1px solid rgb(255 255 255/.12);border-radius:12px;background:#111113;color:#fafafa;font:400 15.5px/20px Inter,system-ui,sans-serif;letter-spacing:-.006em;appearance:none;color-scheme:dark}.cof-f input::placeholder{color:#52525b}.cof .cof-f input:focus{outline:none;border-color:#fafafa;box-shadow:0 0 0 3px rgb(250 250 250/.14)}.cof-f input[aria-invalid=true]{border-color:#d4d4d8}.cof-h{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'
    + '.cof-n{margin:12px 0 0;font-size:12px;line-height:1.5;color:#71717a;text-wrap:pretty}.cof-c{display:grid;grid-template-columns:20px 1fr;gap:11px;margin-top:16px;font-size:12px;line-height:1.5;color:#a1a1aa;cursor:pointer;transition:opacity .15s}.cof-c:has(:disabled){opacity:.78;cursor:default}.cof-c input{appearance:none;display:grid;place-items:center;width:20px;height:20px;margin:0;border:1px solid rgb(255 255 255/.28);border-radius:6px;background:#111113;cursor:inherit}.cof-c input:checked{background:#fafafa;border-color:#fafafa}.cof-c input:checked::after{content:"";width:10px;height:5px;margin-top:-3px;border:solid #0a0a0b;border-width:0 0 2px 2px;transform:rotate(-45deg)}.cof-l{margin:6px 0 0 31px;font-size:12px;line-height:1.5;color:#71717a}.cof-l a{color:#d4d4d8;text-underline-offset:3px}'
    + '.cof .cof-b{appearance:none;box-sizing:border-box;padding:0 20px;display:flex;align-items:center;justify-content:center;width:100%;border-radius:999px;height:50px;margin:18px 0 0;border:0;font:550 15.5px/20px Inter,system-ui,sans-serif;cursor:pointer}.cof .cof-b[aria-busy=true]{pointer-events:none;opacity:.7}.cof-r{min-height:18px;margin:10px 0 0;font-size:13px;line-height:18px;color:#fafafa;text-align:center}.cof-r:empty{display:none}.cof-z{margin:12px 0 0;font-size:12px;line-height:1.5;text-align:center;color:#71717a;text-wrap:balance}.cof-w{align-self:center;margin-top:18px;padding:6px 8px;border:0;background:none;color:#a1a1aa;font:400 14.5px/20px Inter,system-ui,sans-serif;text-decoration:underline;text-decoration-color:rgb(255 255 255/.22);text-underline-offset:5px;cursor:pointer}@media(hover:hover){.cof-w:hover{color:#fafafa}}'
    + '.cof-x{position:absolute;z-index:2;top:22px;right:22px;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:rgb(255 255 255/.08);color:#fafafa;cursor:pointer;transition:none}.cof-x::before{content:"";position:absolute;inset:-6px}@media(hover:hover){.cof-x:hover{background:rgb(255 255 255/.15)}}'
    + '@media(max-width:480px){.cof{padding:26px 22px 24px}.cof h2{font-size:62px}.cof .cof-2 h2{font-size:40px}.cof-u{font-size:16px}.cof-f input{font-size:16px}.cof-x{top:16px;right:16px}}@media(max-height:760px){.cof{padding-block:24px 22px}.cof h2{margin-top:12px;font-size:54px}.cof-u{margin-top:8px}.cof-f{margin-top:14px}.cof-c{margin-top:12px}}@media(prefers-reduced-motion:reduce){.cof-s>*{transition:none!important}}';

  function style() { if (styled) return; styled = true; var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }

  // Real days left, counted on Mountain time. The last day says so.
  function ends() { var n = Math.floor((END - Date.now()) / 864e5); return n < 1 ? "Ends tonight" : n < 2 ? "Ends tomorrow" : "Ends in " + n + " days"; }
  // The bar that stays in the bottom left once the popup is closed.
  var bar;
  function dock() {
    if (bar || ses("cinder.offer.hide") || matchMedia("(min-width:1180px)").matches) return; // phones and tablets only: the desktop shell stays quiet
    style(); root.classList.add("cof-on");
    bar = document.createElement("div"); bar.className = "cof-k"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Year-end offer");
    bar.innerHTML = '<button type="button" class="cof-ko" aria-label="25% off ' + (ALL ? "everything we build" : "your new website") + ". " + ends() + '. Open the offer"><b>25% off</b><span>' + ends() + '</span></button><button type="button" class="cof-kx" aria-label="Hide the offer"><svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>';
    var strip = matchMedia("(max-width:1179px)"), head = document.querySelector(".bkt");
    // On a phone it goes in under the header. If the page is already scrolled, the scroll moves with it so nothing jumps.
    var seat = function () { var h = head && strip.matches; if (h) { var y = scrollY; root.style.overflowAnchor = "none"; head.after(bar); if (y > 0) scrollTo({ top: y + 38, behavior: "instant" }); requestAnimationFrame(function () { root.style.overflowAnchor = ""; }); } else document.body.appendChild(bar); };
    seat(); strip.addEventListener("change", function () { if (bar) seat(); });
    var room = function () { root.style.setProperty("--cofh", bar ? Math.ceil(bar.offsetHeight + parseFloat(getComputedStyle(bar).bottom || 0) + 12) + "px" : "0px"); };
    room(); if (window.ResizeObserver) new ResizeObserver(room).observe(bar); addEventListener("resize", room);
    if (!CALM && !strip.matches) bar.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: OUT });
    bar.querySelector(".cof-ko").onclick = function () { track("Holiday offer: reopened"); present(true); };
    bar.querySelector(".cof-kx").onclick = function () { ses("cinder.offer.hide", "1"); track("Holiday offer: card hidden"); root.classList.remove("cof-on"); var b = bar; bar = null; if (strip.matches) { var y = scrollY; b.remove(); if (y > 0) scrollTo({ top: Math.max(0, y - 38), behavior: "instant" }); return; } if (CALM) return b.remove(); b.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px)" }], { duration: 180, easing: "ease-out", fill: "forwards" }).onfinish = function () { b.remove(); }; };
  }

  function build() {
    if (d) d.remove(); style(); closing = false;
    d = document.createElement("dialog"); d.className = "cof"; d.tabIndex = -1; d.setAttribute("aria-label", "25% off your setup, ends December 31");
    d.innerHTML = '<button class="cof-x" type="button" aria-label="Close"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button><div class="cof-s">'
      + '<form class="cof-1" novalidate><p class="cof-e">YEAR-END OFFER &middot; ENDS DEC 31</p><h2>25% off</h2><p class="cof-u">Sign up to lock in 25% off your setup.</p>'
      + '<label class="cof-f"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@yourbusiness.com" required></label>'
      + '<label class="cof-f"><span>Mobile number <em>Optional</em></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(555) 555-0100"></label>'
      + '<label class="cof-h" aria-hidden="true">Fax<input name="fax" tabindex="-1" autocomplete="off"></label>'
      + '<p class="cof-n">We&rsquo;ll email your confirmation and occasional updates on what we&rsquo;re building. Unsubscribe anytime.</p>'
      + '<label class="cof-c"><input name="sms" type="checkbox" disabled><span>Yes, text me about my 25% offer and Cinder updates. Msg &amp; data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.</span></label><p class="cof-l"><a href="/privacy" target="_blank">Privacy</a> &middot; <a href="/terms" target="_blank">Terms</a></p>'
      + '<button class="cof-b b1 btn" type="submit">Lock in 25% off</button><p class="cof-r" role="alert"></p><p class="cof-z">The 25% comes off the one-time setup price. Monthly plans stay the same.</p></form>'
      + '<div class="cof-2" aria-live="polite"><span class="cof-t" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 10.5 3.6 3.6 7.4-8"/></svg></span><h2 tabindex="-1">Your 25% off is locked in.</h2><p class="cof-u"></p>'
      + '<a class="cof-b b1" data-track="Book: holiday offer" href="/book?offer=holiday25">Book your free 15-minute consultation</a><button class="cof-w" type="button">Keep looking around</button></div></div>';
    document.body.appendChild(d);
    var one = d.querySelector(".cof-1"), two = d.querySelector(".cof-2"), em = one.elements.email, ph = one.elements.phone, sms = one.elements.sms, go = one.querySelector(".cof-b"), err = one.querySelector(".cof-r");
    function step(done, mailed) {
      one.classList.toggle("on", !done); two.classList.toggle("on", done); one.inert = done; two.inert = !done;
      // Never says to check the inbox unless the confirmation really went out.
      two.querySelector(".cof-u").textContent = mailed ? "Check your email for the confirmation." : "Next, pick a time for your call.";
    }
    var had = signed(); step(!!had, had === "mailed");
    var digits = function () { return ph.value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); };
    ph.addEventListener("input", function () { var ok = digits().length === 10; sms.disabled = !ok; if (!ok) sms.checked = false; });
    [em, ph].forEach(function (f) { f.addEventListener("input", function () { f.removeAttribute("aria-invalid"); err.textContent = ""; }); });
    function bad(f, t) { err.textContent = t; if (f) { f.setAttribute("aria-invalid", "true"); f.focus(); } }
    one.addEventListener("submit", function (e) {
      e.preventDefault(); if (go.getAttribute("aria-busy") === "true") return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) return bad(em, "Enter a valid email.");
      if (ph.value.trim() && digits().length !== 10) return bad(ph, "Enter a 10-digit mobile number, or leave it blank.");
      err.textContent = ""; go.setAttribute("aria-busy", "true"); go.textContent = "Saving…";
      var stopIt = window.AbortController && new AbortController(), late = setTimeout(function () { if (stopIt) stopIt.abort(); }, 20000);
      fetch("/api/offer-signup", { method: "POST", headers: { "Content-Type": "application/json" }, signal: stopIt ? stopIt.signal : undefined, body: JSON.stringify({ email: em.value.trim(), phone: ph.value.trim(), smsConsent: sms.checked && !sms.disabled, page: location.pathname, fax: one.elements.fax.value }) })
        .then(function (r) { return r.json().then(function (j) { if (r.ok && j.ok === true) return j; throw j && j.error && (j.field || r.status === 429) ? j.error : 0; }); })
        .then(function (j) { try { localStorage.setItem("cinder.offer.signed", j.emailed ? "mailed" : "1"); } catch (x) { /* private mode */ } SAVED = j.emailed ? "mailed" : "1"; track("Holiday offer: signed up"); step(true, j.emailed); setTimeout(function () { if (d && d.open) two.querySelector("h2").focus({ preventScroll: true }); }, 60); })
        .catch(function (x) { bad(null, typeof x === "string" ? x : "That didn’t save. Try again."); })
        .then(function () { clearTimeout(late); go.removeAttribute("aria-busy"); go.textContent = "Lock in 25% off"; });
    });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".cof-x,.cof-w")) hide(); });
    d.addEventListener("cancel", function (e) { if (!closing) { e.preventDefault(); hide(); } });
    d.addEventListener("close", function () { root.classList.remove("cof-m"); root.style.overflow = ""; set({ closed: Date.now() }); if (bar) { bar.style.visibility = ""; bar.querySelector("button").focus({ preventScroll: true, focusVisible: false }); } else dock(); });
    [].forEach.call(d.querySelectorAll(".cof-b"), function (b) { b.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var r = b.getBoundingClientRect(); b.style.setProperty("--glow-x", e.clientX - r.left + "px"); b.style.setProperty("--glow-y", e.clientY - r.top + "px"); }); });
  }

  var SOFT = "cubic-bezier(.22,1,.36,1)";
  function play() { d.animate(CALM ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: SOFT, fill: "backwards" }); }
  function hide() {
    if (closing) return; closing = true; d.classList.add("out"); root.classList.remove("cof-m"); track("Holiday offer: closed");
    d.animate(CALM ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.98)" }], { duration: 180, easing: "ease-out", fill: "forwards" }).onfinish = function () { d.close(); };
  }

  function busy() { var a = document.activeElement; return document.hidden || document.fullscreenElement || document.querySelector("dialog[open],.bks.open") || (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName)); }
  function present(again) {
    build();
    var done = false;
    var open = function () { if (done) return; done = true; if (!again && busy()) { d.remove(); d = null; shown = false; return; } root.classList.add("cof-on"); root.style.overflow = "hidden"; root.classList.add("cof-m"); dispatchEvent(new Event("cinder:offer")); d.showModal(); d.focus({ preventScroll: true }); play(); if (bar) bar.style.visibility = "hidden"; if (!again) { stop(); track("Holiday offer: shown"); } };
    open();
  }
  function show() { if (shown || busy() || (!force && get().booked)) return; shown = true; present(); }

  if (!force && (s.closed || signed())) { if (document.body) dock(); else addEventListener("DOMContentLoaded", dock); return; } // closed once this visit, or already signed up: just the card
  root.classList.add("cof-on"); style();

  // The clock runs across pages, so clicking around does not start the wait again.
  var t1 = +ses("cinder.offer.t"); if (!t1) ses("cinder.offer.t", t1 = t0);
  var tick = setInterval(function () {
    var here = (Date.now() - t0) / 1000, all = (Date.now() - t1) / 1000;
    if (force ? here > .4 : here > 2 && all > 8) show();
  }, 400);
  var leave = function (e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 4000) show(); };
  function stop() { clearInterval(tick); document.removeEventListener("mouseout", leave); }
  if (matchMedia("(hover:hover)").matches) document.addEventListener("mouseout", leave);
})();
