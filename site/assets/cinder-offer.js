/* Holiday offer: 25% off the one-time setup price of everything we build. One card on desktop, a bottom sheet on phones.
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
  var SITES = [["li", "Little Italy Pizza", "#f3d9d3"], ["rd", "Rueda Tacos", "#dce8d0"], ["pg", "Petrified Giants", "#cfe0f3"]];

  // What the 25% covers. Sam approved "everything" on Dec 25, 2026: the one-time setup price only, never the monthly.
  var SCOPE = "everything", ALL = SCOPE === "everything" || /[?&]scope=everything\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var CSS = '.cof{box-sizing:border-box;width:min(960px,calc(100vw - 48px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:0;border:0;border-radius:18px;background:#fff;color:#121417;overflow:hidden;font-family:"Inter",InterVariable,"Inter Variable",system-ui,sans-serif;box-shadow:0 0 0 1px rgb(18 20 23/.12),0 32px 72px -20px rgb(18 20 23/.38)}.cof *{box-sizing:border-box}.cof:focus{outline:none}.cof :focus-visible{outline:2px solid #266df0;outline-offset:2px}'
    + 'html.cof-on .cc-t{display:none!important}'
    + '.cof-k{position:fixed;left:22px;bottom:22px;z-index:9990;width:280px;border-radius:20px;background:#121417;color:#fff;font-family:"Inter",InterVariable,"Inter Variable",system-ui,sans-serif;box-shadow:0 0 0 1px rgb(255 255 255/.14),0 28px 56px -18px rgb(10 12 16/.6);transform-origin:0 100%;transition:bottom .4s cubic-bezier(.23,1,.32,1)}.cof-k *{box-sizing:border-box}.cof-k button{appearance:none;margin:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.cof-k button:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:18px}html.cc-open .cof-k{visibility:hidden}'
    + '.cof-k .cof-ko{display:block;width:100%;padding:6px;text-align:left}.cof-kh{display:grid;grid-template-rows:1fr;transition:grid-template-rows .46s cubic-bezier(.32,.72,0,1),opacity .3s}.cof-kv{position:relative;isolation:isolate;display:block;min-height:0;overflow:hidden;border-radius:14px}.cof-kv::before{content:"";display:block;width:100%;aspect-ratio:1240/741}.cof-kv img{position:absolute;left:0;top:0;width:100%;height:auto;aspect-ratio:1240/741;object-fit:cover;object-position:50% 0;will-change:transform}'
    + '.cof-kt{position:relative;display:block;height:66px;padding:12px 10px 0}.cof-kt b{display:block;font-size:27px;line-height:28px;font-weight:600;letter-spacing:-.055em}.cof-kt span{display:block;margin-top:2px;font-size:13.5px;line-height:18px;letter-spacing:-.005em;color:#b0b3ba}.cof-kt i{position:absolute;right:8px;top:15px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fff;color:#121417;transition:opacity .25s,scale .3s cubic-bezier(.23,1,.32,1)}.cof-k .cof-kx{position:absolute;z-index:3;right:7px;top:7px;display:grid;place-items:center;width:44px;height:44px;padding:0;color:#fff}.cof-kx::before{content:"";position:absolute;inset:7px;border-radius:50%;background:rgb(18 20 23/.78);transition:background-color .15s}.cof-kx:hover::before{background:#3a3e45}.cof-kx svg{position:relative}'
    + '@media(min-width:761px) and (min-height:621px){.cof-k{transition:bottom .4s cubic-bezier(.23,1,.32,1),width .46s cubic-bezier(.32,.72,0,1)}.cof-kh{width:268px}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)){width:186px;overflow:hidden}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kh{grid-template-rows:0fr;opacity:0}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kt i{opacity:0;scale:.6}.cof-k.cof-sm .cof-kx{transition:translate .46s cubic-bezier(.32,.72,0,1)}.cof-k.cof-sm:not(:hover):not(:has(:focus-visible)) .cof-kx{translate:0 10px}.cof-ko:hover .cof-kt i{scale:1.08}.cof-ko:active .cof-kt i{scale:.94}}'
    + '@media(max-width:760px),(max-height:620px){.cof-k{left:14px;bottom:14px;width:auto;border-radius:18px}.cof-k .cof-ko{display:flex;align-items:center;gap:12px;height:68px;padding:6px 46px 6px 6px}.cof-kh{display:block;flex:none;width:94px}.cof-kv{border-radius:12px}.cof-kt{height:auto;padding:0;white-space:nowrap}.cof-kt b{font-size:21px;line-height:24px;letter-spacing:-.05em}.cof-kt span{margin-top:1px;font-size:13px;line-height:17px}.cof-kt i{display:none}.cof-k .cof-kx{right:2px;top:12px;color:#a9acb3}.cof-kx::before{display:none}.cof-k:has(.cof-ko:active){scale:.98}}@media(max-width:360px){.cof-kh{width:0;margin-left:-4px;visibility:hidden}}@media(max-width:760px){html:has(.sticky.on) .cof-k{bottom:calc(76px + env(safe-area-inset-bottom))}}'
    + '.cof::backdrop{background:rgb(18 20 23/.48);animation:cof-f .3s ease-out}.cof.out::backdrop{opacity:0;transition:opacity .4s ease-in-out}@keyframes cof-f{from{opacity:0}}'
    + '.cof-g{display:grid;grid-template-columns:400px 1fr;min-height:456px}.cof-t{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:40px}.cof h2{margin:0;font-size:18px;line-height:1.35;font-weight:500;letter-spacing:-.015em;color:#121417}.cof h2 b{display:block;margin:0 0 18px -5px;font-size:96px;line-height:1.1;height:1.02em;font-weight:600;letter-spacing:-.06em;white-space:nowrap}.cof h2 span{display:block}'
    + '.cof .cof-d{position:relative;display:inline-block;height:1.1em;line-height:1.1;vertical-align:top;clip-path:inset(0 -.15em)}.cof .cof-d>i{font-style:normal;visibility:hidden}.cof .cof-d>em{position:absolute;left:50%;top:0;display:block;font-style:normal;will-change:transform;transform:translate(-50%,0)}.cof .cof-d>em>u{display:block;height:1.1em;text-align:center;text-decoration:none}'
    + '.cof-p{margin:24px 0 0;padding:16px 0;width:100%;border-block:1px solid #e6e7ea;display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.1;color:#5c5f66}.cof-s{position:relative;color:#6b6e75;font-size:17px;letter-spacing:-.02em}.cof-s::after{content:"";position:absolute;left:-2px;right:-2px;top:50%;height:1.5px;background:#121417;transform-origin:0 50%;transform:scaleX(var(--k,1))}.cof-p strong{font-size:30px;font-weight:600;letter-spacing:-.045em;color:#121417;margin-left:auto;white-space:nowrap}'
    + '.cof-b{display:flex;align-items:center;justify-content:center;width:100%;height:52px;margin-top:24px;border-radius:12px;background:#121417;color:#fff!important;font-size:16px;font-weight:600;letter-spacing:-.01em;text-decoration:none;transition:background-color .15s,scale .14s cubic-bezier(.23,1,.32,1)}.cof-b:hover{background:#2a2d33}.cof-b:active{scale:.975}'
    + '.cof-n{margin:14px 0 0;font-size:13px;line-height:1.45;color:#5c5f66}.cof-x{position:absolute;z-index:5;top:12px;right:12px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:#fff;color:#121417;cursor:pointer;transition:background-color .15s,scale .14s cubic-bezier(.23,1,.32,1)}.cof-x:hover{background:#eceef0}.cof-x:active{scale:.94}'
    + '.cof-v{position:relative;overflow:hidden;background:#cfe0f3}.cof-c,.cof-i{position:absolute;inset:0;will-change:transform}.cof-c{overflow:hidden}.cof-c img{pointer-events:none;position:absolute;display:block;will-change:transform}.cof-l{position:absolute;left:28px;top:24px;margin:0;font-size:14px;line-height:20px;font-weight:600;letter-spacing:-.01em;color:#121417}.cof-l small{display:block;font-size:13px;font-weight:400;color:#43474e}'
    + '.cof-w{left:28px;top:92px;width:700px;height:auto;border-radius:12px;box-shadow:0 0 0 1px rgb(18 20 23/.14),0 24px 48px -20px rgb(18 20 23/.4)}.cof-m{right:32px;top:196px;width:156px;height:auto;border-radius:24px;box-shadow:0 0 0 5px #121417,0 24px 40px -12px rgb(18 20 23/.5)}'
    + '@media(max-width:880px) and (min-width:761px){.cof-g{grid-template-columns:360px 1fr}.cof-t{padding:32px}.cof h2 b{font-size:84px}}'
    + '@media(max-width:760px){.cof{width:calc(100% - 20px);max-width:440px;margin:auto auto calc(10px + env(safe-area-inset-bottom));border-radius:28px;box-shadow:0 24px 60px -12px rgb(18 20 23/.45)}.cof-g{display:flex;flex-direction:column-reverse;min-height:0}.cof-v{aspect-ratio:1240/704;height:auto;flex:none;touch-action:none;background:#eceef0}.cof-v::after{content:"";position:absolute;inset:auto 0 0;z-index:3;height:1px;background:rgb(18 20 23/.1)}.cof-w{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;border-radius:0;box-shadow:none}.cof-l{display:none}'
    + '.cof-x{top:calc(min(100vw - 20px,440px)*.5677 + 14px);right:14px;border-radius:50%;background:none}.cof-x:hover{background:none}.cof-x::before{content:"";position:absolute;inset:4px;border-radius:50%;background:#eff0f2}.cof-x svg{position:relative;width:14px;height:14px}'
    + '.cof-t{padding:20px 22px 20px;align-items:stretch}.cof h2{font-size:18px;line-height:1.35}.cof h2 b{font-size:min(80px,21vw);margin:0 0 8px -5px}.cof-p{margin-top:16px;padding:0;border:0;justify-content:flex-start;gap:8px;font-size:17px}.cof-s{font-size:17px}.cof-p strong{margin-left:0;font-size:24px}.cof-b{margin-top:18px;height:56px;border-radius:16px;font-size:17px}.cof-n{margin-top:14px;font-size:13px;text-align:center;text-wrap:balance}}@media(max-width:760px) and (max-height:600px){.cof-v{display:none}.cof-x{top:14px}.cof-t{padding-top:22px}}@media(min-width:761px) and (max-height:500px){.cof{overflow-y:auto}.cof-g{min-height:0}.cof-t{padding:18px 28px}.cof h2 b{font-size:60px;margin-bottom:6px}.cof h2{font-size:16px}.cof-p{margin-top:10px;padding:8px 0}.cof-b{margin-top:12px;height:46px}.cof-n{margin-top:8px}}';

  // A digit that rolls. It keeps the width of the number it lands on, so nothing shifts when it stops.
  function digit(n, from) { var c = "<u>&nbsp;</u>", v = from; for (;;) { c += "<u>" + v + "</u>"; if (v === n) break; v = (v + 1) % 10; } return '<span class="cof-d" style="display:inline-block"><i>' + n + '</i><em>' + c + "</em></span>"; }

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
    d.innerHTML = '<button class="cof-x" type="button" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>'
      + '<div class="cof-g"><div class="cof-t"><h2><b role="img" aria-label="25% off">' + digit(2, 0) + digit(5, 2) + '% off</b><span class="cof-r">' + (ALL ? "everything we build, if you" : "your new website, if you") + '<br>book a call by December 31.</span></h2>'
      + '<p class="cof-p cof-r">' + (ALL ? "Websites" : "Sites") + ' from <s class="cof-s" style="text-decoration:none">$1,000</s><strong role="img" aria-label="$750"><span class="cof-y" style="display:inline-block">$</span>' + digit(7, 7) + digit(5, 5) + digit(0, 0) + '</strong></p>'
      + '<a class="cof-b cof-r" data-track="Book: holiday offer" href="/book?offer=holiday25">Book your free consultation</a>'
      + '<p class="cof-n cof-r">' + (PHONE.matches ? "15 minutes with Sam. 25% comes off the one-time setup price. Monthly plans stay the same. Sites shown are design concepts." : "15 minutes with Sam. No obligation. The 25% comes off the one-time setup price. Monthly plans stay the same.") + '</p></div>'
      + '<div class="cof-v" aria-hidden="true">' + SITES.map(function (x) {
        return '<div class="cof-c"><div class="cof-i" style="background:' + x[2] + '"><p class="cof-l">' + x[1] + '<small>Design concept</small></p><img class="cof-w" src="/media/offer/' + x[0] + (PHONE.matches && x[0] === "li" ? "-s" : "-w") + '.webp" width="1240" height="741" alt="">' + (PHONE.matches ? "" : '<img class="cof-m" src="/media/offer/' + x[0] + '-p.webp" width="400" height="860" alt="">') + "</div></div>";
      }).join("") + "</div></div>";
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".cof-x")) hide(); });
    d.addEventListener("cancel", function (e) { if (!closing) { e.preventDefault(); hide(); } });
    d.addEventListener("close", function () { root.style.overflow = ""; set({ closed: Date.now() }); if (bar) { bar.style.visibility = ""; bar.querySelector("button").focus({ preventScroll: true, focusVisible: false }); } else dock(); });
    drag();
  }

  // Every move is on one timeline: the sheet arrives, the numbers roll, the old price is crossed out, then the sites pass through once and rest.
  function play() {
    var q = function (c) { return [].slice.call(d.querySelectorAll(c)); }, go = function (el, k, ms, at, ease) { return el.animate(k, { duration: ms, delay: at, easing: ease || OUT, fill: "both" }); };
    if (CALM) { q(".cof-d>em").forEach(function (e) { e.style.transform = "translate(-50%," + -1.1 * (e.children.length - 1) + "em)"; }); q(".cof-c").forEach(function (c, i) { if (i) c.style.display = "none"; }); return; }
    if (PHONE.matches) go(d, [{ transform: "translateY(calc(100% + 40px))" }, { transform: "none" }], 560, 0, GLIDE);
    else go(d, [{ opacity: 0, transform: "translateY(20px) scale(.97)" }, { opacity: 1, transform: "none" }], 420, 0);
    q(".cof-d>em").forEach(function (e, i) { go(e, [{ transform: "translate(-50%,0)" }, { transform: "translate(-50%," + -1.1 * (e.children.length - 1) + "em)" }], i < 2 ? 900 + i * 140 : 620, i < 2 ? 120 : 980 + (i - 2) * 70, GLIDE); });
    go(d.querySelector(".cof-y"), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], 420, 940);
    q(".cof-r").forEach(function (e, i) { go(e, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 460, 160 + i * 50); });
    var line = document.createElement("style"); line.textContent = "@keyframes cof-k{from{transform:scaleX(0)}}.cof-s::after{animation:cof-k .42s " + GLIDE + " .72s both}"; d.appendChild(line);
    var step = 2700, first = 240;
    q(".cof-c").forEach(function (c, i, all) {
      var at = i ? first + i * step : first, w = c.querySelector(".cof-w"), m = c.querySelector(".cof-m"), l = c.querySelector(".cof-l");
      if (PHONE.matches) { // one picture at a time, passing sideways
        if (!i) return void go(w, [{ transform: "scale(1.08)" }, { transform: "none" }], 1100, 80, GLIDE);
        go(c, [{ transform: "translateX(100%)" }, { transform: "none" }], 800, at, GLIDE);
        return void go(all[i - 1].firstChild, [{ transform: "none" }, { transform: "translateX(-28%)" }], 800, at, GLIDE);
      }
      if (i) {
        go(c, [{ transform: "translateY(100%)" }, { transform: "none" }], 900, at, GLIDE);
        go(all[i - 1].firstChild, [{ transform: "none" }, { transform: "translateY(-32%)" }], 900, at, GLIDE);
      } else go(l, [{ opacity: 0 }, { opacity: 1 }], 400, at);
      go(w, [{ transform: "translateY(" + (i ? 90 : 160) + "px)" }, { transform: "none" }], 1050, at, GLIDE);
      go(m, [{ transform: "translateY(" + (i ? 200 : 300) + "px)" }, { transform: "none" }], 1200, at + 70, GLIDE);
    });
  }

  function hide(y, v) {
    if (closing) return; closing = true; d.classList.add("out"); track("Holiday offer: closed");
    if (CALM) return d.close();
    // On a computer the popup shrinks into the corner card: both move together, so it reads as one thing.
    if (!PHONE.matches && !ses("cinder.offer.hide")) {
      var a1 = d.querySelector(".cof-v").getBoundingClientRect(), box = { left: a1.left, bottom: a1.bottom, width: a1.width };
      if (!bar) dock(box); else { bar.style.visibility = ""; var c1 = bar.getBoundingClientRect(); bar.animate([{ transform: "translate(" + (box.left - c1.left) + "px," + (box.bottom - c1.bottom) + "px) scale(" + box.width / c1.width + ")", opacity: 0 }, { opacity: 1, offset: .22 }, { transform: "none", opacity: 1 }], { duration: 620, easing: GLIDE }); }
    }
    var a = PHONE.matches ? d.animate([{ transform: "translateY(" + (y || 0) + "px)" }, { transform: "translateY(calc(100% + 40px))" }], { duration: v > .8 ? 180 : 280, easing: GLIDE, fill: "forwards" })
      : d.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(10px) scale(.98)" }], { duration: 200, easing: "ease-out", fill: "forwards" });
    a.onfinish = function () { d.close(); };
  }

  // Phones: pull the sheet down to close it. It follows the finger and lets go with the speed it had.
  function drag() {
    var v = d.querySelector(".cof-v"), y0 = 0, y = 0, t = 0, vel = 0, on = false;
    v.addEventListener("pointerdown", function (e) { if (!PHONE.matches || closing) return; on = true; y0 = e.clientY; y = vel = 0; t = e.timeStamp; v.setPointerCapture(e.pointerId); d.getAnimations().forEach(function (a) { a.finish(); a.cancel(); }); });
    v.addEventListener("pointermove", function (e) { if (!on) return; var n = e.clientY - y0; n = n < 0 ? 0 : n; vel = vel * .6 + .4 * (n - y) / Math.max(8, e.timeStamp - t); t = e.timeStamp; y = n; d.style.transform = "translateY(" + y + "px)"; });
    var end = function () { if (!on) return; on = false; if (y > 110 || (y > 48 && vel > .5)) return hide(y, vel); if (y) d.animate([{ transform: "translateY(" + y + "px)" }, { transform: "none" }], { duration: 320, easing: GLIDE }); d.style.transform = ""; };
    v.addEventListener("pointerup", end); v.addEventListener("pointercancel", end);
  }

  function busy() { var a = document.activeElement; return document.hidden || document.fullscreenElement || document.querySelector("dialog[open]") || (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName)); }
  function present(again) {
    build();
    // Wait for the first picture so nothing pops in late, but never longer than 1.2 seconds.
    var ready = [].slice.call(d.querySelectorAll(".cof-c:nth-of-type(1) img")).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; }), done = false;
    var open = function () { if (done) return; done = true; if (!again && busy()) { d.remove(); d = null; shown = false; return; } root.classList.add("cof-on"); root.style.overflow = "hidden"; d.showModal(); d.focus({ preventScroll: true }); began = Date.now(); play(); if (bar) bar.style.visibility = "hidden"; if (!again) { stop(); track("Holiday offer: shown"); } };
    Promise.all(ready).then(open); setTimeout(open, 1200);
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
