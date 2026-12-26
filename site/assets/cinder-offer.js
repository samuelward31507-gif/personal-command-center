/* Holiday offer: 25% off the one-time setup price of everything we build. One small dark card, the same on every screen.
   Timing comes from real visits (Dec 2026): half of desktop visitors leave within 13 seconds, so it opens at 8 seconds,
   every time the site is opened or refreshed. Closing it leaves a small bar in the bottom left, on every page, that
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
  var styled = false, root = document.documentElement;

  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, PHONE = matchMedia("(max-width:760px)");
  var OUT = "cubic-bezier(.23,1,.32,1)", GLIDE = "cubic-bezier(.32,.72,0,1)", closing = false;
  var SITES = [["li", "Little Italy Pizza"], ["rd", "Rueda Tacos"], ["pg", "Petrified Giants"]];

  // What the 25% covers. Sam approved "everything" on Dec 25, 2026: the one-time setup price only, never the monthly.
  var SCOPE = "everything", ALL = SCOPE === "everything" || /[?&]scope=everything\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var CSS = '.cof{box-sizing:border-box;width:min(460px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:36px 36px 32px;border:1px solid rgb(255 255 255/.12);border-radius:24px;background:#0d0d0d;color:#f4efe8;overflow:hidden auto;font-family:Inter,InterVariable,system-ui,sans-serif;box-shadow:inset 0 1px rgb(255 255 255/.07),0 40px 90px -20px #000}.cof *{box-sizing:border-box}.cof:focus{outline:none}.cof :focus-visible{outline:3px solid rgb(244 239 232/.85);outline-offset:3px}'
    + 'html.cof-on .cc-t{display:none!important}.bkr,.bkt{transition:opacity .22s,visibility .25s}html.cof-m .bkr:not(.off),html.cof-m .bkt{opacity:.25}'
    + '.cof-k{position:fixed;left:22px;bottom:22px;z-index:9990;width:280px;border-radius:20px;background:#121417;color:#fff;font-family:"Inter",InterVariable,"Inter Variable",system-ui,sans-serif;box-shadow:0 0 0 1px rgb(255 255 255/.14),0 28px 56px -18px rgb(10 12 16/.6);transform-origin:0 100%;transition:bottom .4s cubic-bezier(.23,1,.32,1)}.cof-k *{box-sizing:border-box}.cof-k button{appearance:none;margin:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.cof-k button:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:18px}html.cc-open .cof-k{visibility:hidden}'
    + '.cof-k .cof-ko{display:block;width:100%;padding:6px;text-align:left}.cof-kh{display:grid;grid-template-rows:1fr;transition:grid-template-rows .46s cubic-bezier(.32,.72,0,1),opacity .3s}.cof-kv{position:relative;isolation:isolate;display:block;min-height:0;overflow:hidden;border-radius:14px}.cof-kv::before{content:"";display:block;width:100%;aspect-ratio:1240/741}.cof-kv img{position:absolute;left:0;top:0;width:100%;height:auto;aspect-ratio:1240/741;object-fit:cover;object-position:50% 0;will-change:transform}'
    + '.cof-kt{position:relative;display:block;height:66px;padding:12px 10px 0}.cof-kt b{display:block;font-size:27px;line-height:28px;font-weight:600;letter-spacing:-.055em}.cof-kt span{display:block;margin-top:2px;font-size:13.5px;line-height:18px;letter-spacing:-.005em;color:#b0b3ba}.cof-kt i{position:absolute;right:8px;top:15px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fff;color:#121417;transition:opacity .25s,scale .3s cubic-bezier(.23,1,.32,1)}.cof-k .cof-kx{position:absolute;z-index:3;right:7px;top:7px;display:grid;place-items:center;width:44px;height:44px;padding:0;color:#fff}.cof-kx::before{content:"";position:absolute;inset:7px;border-radius:50%;background:rgb(18 20 23/.78);transition:background-color .15s}.cof-kx:hover::before{background:#3a3e45}.cof-kx svg{position:relative}'
    + '@media(min-width:761px) and (min-height:621px){.cof-k{transition:bottom .4s cubic-bezier(.23,1,.32,1),width .46s cubic-bezier(.32,.72,0,1)}.cof-kh{width:268px}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)){width:186px;overflow:hidden}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kh{grid-template-rows:0fr;opacity:0}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kt i{opacity:0;scale:.6}.cof-k.cof-sm .cof-kx{transition:translate .46s cubic-bezier(.32,.72,0,1)}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kx{translate:0 10px}.cof-ko:hover .cof-kt i{scale:1.08}.cof-ko:active .cof-kt i{scale:.94}}'
    + '@media(max-width:760px),(max-height:620px){.cof-k{left:14px;bottom:14px;width:auto;border-radius:18px}.cof-k .cof-ko{display:flex;align-items:center;gap:12px;height:68px;padding:6px 46px 6px 6px}.cof-kh{display:block;flex:none;width:94px}.cof-kv{border-radius:12px}.cof-kt{height:auto;padding:0;white-space:nowrap}.cof-kt b{font-size:21px;line-height:24px;letter-spacing:-.05em}.cof-kt span{margin-top:1px;font-size:13px;line-height:17px}.cof-kt i{display:none}.cof-k .cof-kx{right:2px;top:12px;color:#a9acb3}.cof-kx::before{display:none}.cof-k:has(.cof-ko:active){scale:.98}}@media(max-width:360px){.cof-kh{width:0;margin-left:-4px;visibility:hidden}}@media(max-width:760px){html:has(.sticky.on) .cof-k{bottom:calc(76px + env(safe-area-inset-bottom))}}'
    + '.cof::backdrop{background:rgb(0 0 0/.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:cof-f .22s cubic-bezier(.22,1,.36,1)}.cof.out::backdrop{opacity:0;transition:opacity .18s ease-out}@keyframes cof-f{from{opacity:0}}'
    + '.cof-e{margin:0;padding-right:40px;font:400 11px/16px "Geist Mono",ui-monospace,monospace;letter-spacing:.06em;color:#a39a90}.cof h2{margin:22px 0 0;font:340 84px/.95 "Newsreader Cinder",Newsreader,Georgia,serif;letter-spacing:-.035em;font-optical-sizing:auto;color:#f4efe8;white-space:nowrap}.cof-u{margin:16px 0 0;font-size:17px;line-height:1.45;letter-spacing:-.008em;color:#a39a90;text-wrap:balance}'
    + '.cof-p{display:flex;align-items:baseline;gap:8px;margin:26px 0 0;padding:20px 0 0;border-top:1px solid rgb(255 255 255/.08);font-size:15px;line-height:30px;color:#a39a90;font-variant-numeric:tabular-nums}.cof-p s{color:#6b655e;text-decoration-thickness:1px}.cof-p strong{margin-left:auto;font-size:26px;font-weight:500;letter-spacing:-.035em;color:#f4efe8}'
    + '.cof a.cof-b{width:100%;height:50px;margin-top:22px;font-size:15.5px}.cof-n{margin:16px 0 0;font-size:12px;line-height:1.55;color:#7a746c;text-wrap:pretty}'
    + '.cof-x{position:absolute;top:22px;right:22px;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:rgb(255 255 255/.08);color:#f4efe8;cursor:pointer;transition:none}.cof-x::before{content:"";position:absolute;inset:-6px}@media(hover:hover){.cof-x:hover{background:rgb(255 255 255/.15)}}'
    + '@media(max-width:480px){.cof{padding:28px 24px 26px;border-radius:24px}.cof h2{margin-top:20px;font-size:72px}.cof-u{font-size:16px}.cof-x{top:16px;right:16px}}@media(max-height:480px){.cof{padding-block:22px}.cof h2{margin-top:12px;font-size:56px}.cof-p{margin-top:16px;padding-top:12px}.cof a.cof-b{margin-top:14px}}';

  function style() { if (styled) return; styled = true; var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }

  // Real days left, counted on Mountain time. The last day says so.
  function ends() { var n = Math.floor((END - Date.now()) / 864e5); return n < 1 ? "Ends tonight" : n < 2 ? "Ends tomorrow" : "Ends in " + n + " days"; }
  // The card that stays in the bottom left once the popup is closed. The sites pass through it once and rest; pointing at it
  // plays them again. On a computer it folds down to one line when the page scrolls, so it never sits on top of the reading.
  var bar, turn, began = 0;
  function dock(from) {
    if (bar || ses("cinder.offer.hide")) return; style(); root.classList.add("cof-on");
    bar = document.createElement("div"); bar.className = "cof-k"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Holiday offer");
    bar.innerHTML = '<button type="button" class="cof-ko" aria-label="25% off ' + (ALL ? "everything we build" : "your new website") + ". " + ends() + '. Open the offer"><span class="cof-kh"><span class="cof-kv">'
      + SITES.map(function (x) { return '<img src="/media/offer/' + x[0] + (x[0] === "li" ? (PHONE.matches ? "-t" : "-s") : "-w") + '.webp" width="1240" height="741" alt="" draggable="false">'; }).join("")
      + '</span></span><span class="cof-kt"><b>25% off</b><span>' + ends() + '</span><i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M8.8 3.8 13 8l-4.2 4.2"/></svg></i></span></button><button type="button" class="cof-kx" aria-label="Hide the offer"><svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>';
    document.body.appendChild(bar);
    var room = function () { root.style.setProperty("--cofh", bar ? Math.ceil(bar.offsetHeight + parseFloat(getComputedStyle(bar).bottom || 0) + 12) + "px" : "0px"); };
    room(); if (window.ResizeObserver) new ResizeObserver(room).observe(bar); addEventListener("resize", room);
    var pics = [].slice.call(bar.querySelectorAll("img")), at = began ? Math.max(0, Math.min(2, Math.floor((Date.now() - began - 240) / 2700))) : 0, left = 3, timer;
    pics.forEach(function (p, i) { p.style.transform = i === at ? "none" : "translateY(100%)"; });
    var next = function () {
      if (!bar || document.hidden || CALM) return; var a = pics[at], b = pics[at = (at + 1) % 3], o = { duration: 760, easing: GLIDE, fill: "forwards" };
      b.style.zIndex = 2; a.style.zIndex = 1; pics[(at + 1) % 3].style.zIndex = 0;
      a.animate([{ transform: "none" }, { transform: "translateY(-34%)" }], o); b.animate([{ transform: "translateY(100%)" }, { transform: "none" }], o);
    };
    turn = function (n) { left = Math.max(left, n); if (!timer) timer = setInterval(function () { if (!bar || left-- <= 0) { clearInterval(timer); timer = 0; left = 0; return; } next(); }, 2400); };
    turn(3); bar.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { if (!timer) next(); turn(3); } });
    var fold = function () { if (bar) bar.classList.toggle("cof-sm", scrollY > 260); else removeEventListener("scroll", fold); }; addEventListener("scroll", fold, { passive: true }); fold();
    if (!CALM) { var c = bar.getBoundingClientRect();
      bar.animate(from ? [{ transform: "translate(" + (from.left - c.left) + "px," + (from.bottom - c.bottom) + "px) scale(" + from.width / c.width + ")", opacity: 0 }, { opacity: 1, offset: .22 }, { transform: "none", opacity: 1 }] : [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: from ? 620 : 460, easing: from ? GLIDE : OUT });
    }
    bar.querySelector(".cof-ko").onclick = function () { track("Holiday offer: reopened"); present(true); };
    bar.querySelector(".cof-kx").onclick = function () { ses("cinder.offer.hide", "1"); track("Holiday offer: card hidden"); root.classList.remove("cof-on"); var b = bar; bar = null; if (CALM) return b.remove(); b.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(12px) scale(.97)" }], { duration: 180, easing: "ease-out", fill: "forwards" }).onfinish = function () { b.remove(); }; };
  }

  function build() {
    if (d) d.remove(); style(); closing = false;
    d = document.createElement("dialog"); d.className = "cof"; d.tabIndex = -1; d.setAttribute("aria-label", "25% off " + (ALL ? "everything we build" : "your new website") + " if you book a call by December 31");
    d.innerHTML = '<button class="cof-x" type="button" aria-label="Close"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>'
      + '<p class="cof-e">YEAR-END OFFER &middot; ENDS DEC 31</p><h2>25% off</h2><p class="cof-u">' + (ALL ? "everything we build" : "your new website") + ', if you book a call by December 31.</p>'
      + '<p class="cof-p"><span>' + (ALL ? "Websites" : "Sites") + ' from</span><s>$1,000</s><strong>$750</strong></p>'
      + '<a class="cof-b b1" data-track="Book: holiday offer" href="/book?offer=holiday25">Book your free consultation</a>'
      + '<p class="cof-n">15 minutes with Sam. No obligation. The 25% comes off the one-time setup price. Monthly plans stay the same.</p>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".cof-x")) hide(); });
    d.addEventListener("cancel", function (e) { if (!closing) { e.preventDefault(); hide(); } });
    d.addEventListener("close", function () { root.classList.remove("cof-m"); root.style.overflow = ""; set({ closed: Date.now() }); if (bar) { bar.style.visibility = ""; bar.querySelector("button").focus({ preventScroll: true, focusVisible: false }); } else dock(); });
    var b = d.querySelector('.cof-b'); b.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = b.getBoundingClientRect(); b.style.setProperty('--glow-x', e.clientX - r.left + 'px'); b.style.setProperty('--glow-y', e.clientY - r.top + 'px'); });
  }

  var SOFT = "cubic-bezier(.22,1,.36,1)";
  function play() { d.animate(CALM ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: SOFT, fill: "backwards" }); }
  function hide() {
    if (closing) return; closing = true; d.classList.add("out"); root.classList.remove("cof-m"); track("Holiday offer: closed");
    d.animate(CALM ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.98)" }], { duration: 180, easing: "ease-out", fill: "forwards" }).onfinish = function () { d.close(); };
  }

  function busy() { var a = document.activeElement; return document.hidden || document.fullscreenElement || document.querySelector("dialog[open],.bks.open,html.cc-open") || (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName)); }
  function present(again) {
    build();
    var done = false;
    var open = function () { if (done) return; done = true; if (!again && busy()) { d.remove(); d = null; shown = false; return; } root.classList.add("cof-on"); root.style.overflow = "hidden"; root.classList.add("cof-m"); dispatchEvent(new Event("cinder:offer")); d.showModal(); d.focus({ preventScroll: true }); began = Date.now(); play(); if (bar) bar.style.visibility = "hidden"; if (!again) { stop(); track("Holiday offer: shown"); } };
    open();
  }
  function show() { if (shown || busy() || (!force && get().booked)) return; shown = true; present(); }

  if (!force && s.closed) { if (document.body) dock(); else addEventListener("DOMContentLoaded", dock); return; } // closed once this visit: just the bar
  root.classList.add("cof-on"); style(); // one nudge at a time: the chat hint waits while the offer is up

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
