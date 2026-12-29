/* The shell on every page: the drawer, the bar that follows you, the button glow. On the homepage, also the tabs that drive the product window. */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var CALM = matchMedia("(prefers-reduced-motion:reduce)");

  // offer lines leave the page when the offer ends
  $$("[data-until]").forEach(function (e) { if (Date.now() >= Date.parse(e.dataset.until)) e.remove(); });

  // Phone menu: the same links, full screen. The page behind it stops scrolling.
  var sd = $("#bks"), m = $(".bkt-m"), wide = matchMedia("(min-width:1180px)"), rest = [$("main"), $("footer.fo")];
  function menu(o) {
    if (o === sd.classList.contains("open")) return;
    sd.classList.toggle("open", o); m.setAttribute("aria-expanded", o); m.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    rest.forEach(function (e) { if (e) e.inert = o; }); document.documentElement.style.overflow = o ? "hidden" : "";
  }
  m.onclick = function () { menu(!sd.classList.contains("open")); };
  addEventListener("keydown", function (e) { if (e.key === "Escape" && sd.classList.contains("open")) { menu(false); m.focus(); } });
  wide.addEventListener("change", function () { menu(false); }); addEventListener("pageshow", function (e) { if (e.persisted) menu(false); });

  // A link that moves down this page closes the phone menu first. The small arrow opens what sits under a line.
  sd.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a && a.getAttribute("href")[0] === "#") menu(false); });
  $$(".kd-b", sd).forEach(function (b) { b.onclick = function () { var o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", o); b.nextElementSibling.hidden = !o; }; });

  // "What do you need?": pick a problem, see the fix. One is open at a time, and nothing moves by itself.
  var nd = $$(".nd-i"), pick = function (i) { nd.forEach(function (x, k) { x.classList.toggle("on", k === i); $("button", x).setAttribute("aria-expanded", k === i); }); dispatchEvent(new Event("scroll")); };
  nd.forEach(function (x, i) { $("h3 button", x).onclick = function () { var b = this, y = b.getBoundingClientRect().top; pick(i); var d = b.getBoundingClientRect().top - y; if (d) scrollBy({ top: d, behavior: "instant" }); }; }); // a row closing above must not push the one you tapped off the screen
  var jump = function (hash, soft) { var h = hash && document.getElementById(hash.slice(1)), i = nd.indexOf(h && h.closest(".nd-i")); if (i < 0) return false; pick(i); h.scrollIntoView({ behavior: soft && !CALM.matches ? "smooth" : "instant" }); return true; };
  if (nd.length) { document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && jump(a.hash, true)) { e.preventDefault(); history.pushState(null, "", a.hash); } }); addEventListener("popstate", function () { jump(location.hash); }); if (location.hash) addEventListener("load", function () { jump(location.hash); }); }

  // The line through the five steps draws itself once, when it comes into view.
  $$("[data-run]").forEach(function (el) { if (CALM.matches || !window.IntersectionObserver) return; el.classList.add("arm"); new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { el.classList.add("go"); o.disconnect(); } }, { threshold: .5 }).observe(el); });
  $$(".fx").forEach(function (fl) { if (CALM.matches || !window.IntersectionObserver) return; fl.classList.add("arm"); new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { fl.classList.add("go"); o.disconnect(); } }, { threshold: .35 }).observe(fl); });
  // A workflow runs left to right when there is room (a little smaller if it is close), and top to bottom when there is not.
  var fitW = function () { $$(".wfw").forEach(function (f) { var sw = +f.style.getPropertyValue("--sw") || 880, room = f.clientWidth - 2 * parseFloat(getComputedStyle(f).paddingLeft), z = Math.min(1, room / sw), wide = z >= .84 && room > 0; f.classList.toggle("is-w", wide); f.classList.toggle("is-n", !wide); var st = f.querySelector(".wf-xw"); if (st) st.style.setProperty("--z", wide ? z.toFixed(3) : 1); }); };
  if ($(".wfw")) { fitW(); addEventListener("resize", fitW); addEventListener("load", fitW); $$(".nd h3 button").forEach(function (x) { x.addEventListener("click", function () { setTimeout(fitW, 30); }); }); }

  // The menu lights up the part of the page you are in. The page's own line steps back while it does.
  var spy = []; $$("[data-spy]", sd).forEach(function (a) { a.dataset.spy.split(" ").forEach(function (id) { var s = id && document.getElementById(id); if (s) spy.push([s, a]); }); });
  if (spy.length) {
    var own0 = $$("nav [aria-current]", sd), nav0 = $("nav", sd), last0, wait = 0, pin = null, look = function () {
      wait = 0; var line = innerHeight * .36, at = null, best = -1e9; spy.forEach(function (p) { var tab = p[0].closest(".nd-i"); if (tab) { if (!tab.classList.contains("on")) return; p = [$("#what-you-need"), p[1]]; } var y = p[0].getBoundingClientRect(), u = p[0].tagName === "LI" && p[0].parentNode.getBoundingClientRect(), t = y.top + (u ? y.height * (y.left - u.left) / u.width : 0); if (t < line && t > best) { best = t; at = p[1]; } });
      if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) spy.forEach(function (p) { if (p[0].id === "book") at = p[1]; });
      if (pin) at = pin; // the line you clicked stays lit until you scroll yourself
      if (at === last0) return; if (last0) last0.classList.remove("now"); last0 = at; if (at) at.classList.add("now"); own0.forEach(function (a) { a.classList.toggle("dim", !!at && a !== at); });
      if (at && nav0.scrollHeight > nav0.clientHeight) { var r = at.getBoundingClientRect(), n = nav0.getBoundingClientRect(); if (r.top < n.top + 40 || r.bottom > n.bottom - 60) nav0.scrollTop += r.top - n.top - n.height / 2; }
    }; addEventListener("scroll", function () { wait = wait || requestAnimationFrame(look); }, { passive: true }); addEventListener("load", look); if (location.hash) pin = $('.bks a[href="' + location.hash.replace(/[^#\w-]/g, "") + '"]'); look();
    sd.addEventListener("click", function (e) { var a = e.target.closest("a[data-spy]"); if (a && a.getAttribute("href")[0] === "#") { pin = a; look(); } }); ["wheel", "touchmove", "keydown"].forEach(function (n) { addEventListener(n, function () { pin = null; }, { passive: true }); });
  }

  // Phones: once the page's own button has scrolled away, the same button waits at the bottom. It leaves when the booking section arrives.
  var stk = $("#stk"), first0 = $("main .b1[data-cta]"), end0 = $("#book");
  if (stk && window.IntersectionObserver && location.pathname !== "/book") {
    var gone = !first0, end = false, set0 = function () { var o = gone && !end; stk.classList.toggle("on", o); stk.inert = !o; root0.classList.toggle("stk-on", o); }, root0 = document.documentElement;
    if (first0) new IntersectionObserver(function (e) { var x = e[e.length - 1]; gone = !x.isIntersecting && x.boundingClientRect.top < 0; set0(); }).observe(first0); else set0();
    if (end0) new IntersectionObserver(function (e) { var x = e[e.length - 1]; end = x.isIntersecting || x.boundingClientRect.top < 0; set0(); }, { rootMargin: "0px 0px -20% 0px" }).observe(end0);
  }

  // The build groups fold. Opening one closes the last one you opened.
  $$(".gb,.gx", sd).forEach(function (b) { b.onclick = function () { var o = b.getAttribute("aria-expanded") !== "true"; if (o) $$(".gb,.gx", sd).forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); b.setAttribute("aria-expanded", o); }; });

  // One white button on screen at a time. The bar comes down when the page's own has scrolled away, and leaves when the next one arrives.
  var bar0 = $(".tpb"), root = document.documentElement, own = $$("main a.b1[data-cta],main .btn.b1[data-cta],main .b1[href^='/book']"), seen = new Set(), past = false;
  if (bar0) {
    $("b", bar0).textContent = (function () { var c = $(".bks nav [aria-current]"); return c && c.getAttribute("href") !== "/" ? c.textContent.trim() : "Cinder Revenue"; })();
    var turn = function () { var on = past && !seen.size; bar0.classList.toggle("on", on); bar0.inert = !on; root.classList.toggle("cta-in", seen.size > 0); };
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); turn(); }, { rootMargin: "-56px 0px 0px" }); own.forEach(function (b) { eye.observe(b); });
    var far = function () { var p = scrollY > 420; if (p !== past) { past = p; turn(); } }; addEventListener("scroll", far, { passive: true }); far();
  }

  // The opening plays on load, once. When each part lands its animation is switched off, so nothing can ever start it again.
  addEventListener("animationend", function (v) { if (v.animationName === "cr-i") v.target.classList.add("in0"); });

  // Everything below the first screen arrives once, a step apart: number, headline, words, picture.
  (function () {
    if (CALM.matches || !window.IntersectionObserver || !document.body.animate) return;
    var all = [], H = innerHeight, first = $("main>section"), io, last = 0;
    $$("main>section").forEach(function (s) {
      if (s === first) return;
      var add = function (e, deep) {
        var k = [].filter.call(e.children, function (c) { return c.tagName !== "SCRIPT" && c.getClientRects().length; });
        if (deep && k.length && k.length < 6 && (e.matches(".w,.lw") || $("h2,.ak-t", e) && !e.matches(".mst,.fs,.sp-v,.dots") && !$("[role=tablist],[data-run],form,.mst,.dots", e))) return k.forEach(function (c) { add(c, deep - 1); });
        if (e.getBoundingClientRect().top > H * .96) all.push(e);
      };
      [].forEach.call(s.children, function (c) { if (c.getClientRects().length) add(c, 2); });
    });
    function show(e, d) {
      if (!e.classList.contains("pre")) return; io.unobserve(e); e.classList.remove("pre"); if (d < 0) return;
      var r = e.getBoundingClientRect(), f = { opacity: 0, transform: "translateY(12px)" }; if (r.height < innerHeight * 1.5) f.filter = "blur(4px)";
      e.animate([f, {}], { duration: 500, delay: d, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    }
    io = new IntersectionObserver(function (es) {
      var now = performance.now();
      es.filter(function (x) { return x.isIntersecting ? x.intersectionRatio >= .12 || x.intersectionRect.height > innerHeight * .25 : x.boundingClientRect.bottom < 0; }).sort(function (a, b) { return all.indexOf(a.target) - all.indexOf(b.target); }).forEach(function (x) {
        if (!x.isIntersecting) return show(x.target, -1); var at = Math.max(now, last + 60); last = at; show(x.target, at - now); });
    }, { threshold: [0, .12, .3] });
    all.forEach(function (e) { e.classList.add("pre"); io.observe(e); });
    var open = function () { all.forEach(function (e) { show(e, -1); }); }; addEventListener("beforeprint", open);
    document.addEventListener("focusin", function (v) { all.forEach(function (e) { if (e.contains(v.target)) show(e, -1); }); });
  })();

  // Tab strips: one highlight glides to the open tab. A strip with more to see fades at that edge.
  $$(".bh-g,.mt,.cb-t,.rot-t").forEach(function (g) {
    var l = document.createElement("span"), was; l.className = "gl now0"; l.setAttribute("aria-hidden", "true"); g.insertBefore(l, g.firstChild); g.classList.add("gld");
    function put(still) {
      var b = $("button[aria-selected=true],button[aria-pressed=true]", g); if (!b) return; l.classList.toggle("now0", !!still || !was); l.style.width = g.scrollWidth + "px";
      l.style.clipPath = "inset(" + b.offsetTop + "px " + (g.scrollWidth - b.offsetLeft - b.offsetWidth) + "px " + (g.clientHeight - b.offsetTop - b.offsetHeight) + "px " + b.offsetLeft + "px round 99px)"; was = b;
    }
    function edge() { g.classList.toggle("r", g.scrollLeft + g.clientWidth < g.scrollWidth - 3); g.classList.toggle("l", g.scrollLeft > 3); }
    new MutationObserver(function () { put(); }).observe(g, { subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-pressed"] });
    if (window.ResizeObserver) new ResizeObserver(function () { l.style.width = 0; put(true); edge(); }).observe(g); if (document.fonts) document.fonts.ready.then(function () { put(true); edge(); });
    g.addEventListener("scroll", edge, { passive: true }); put(true); edge();
  });

  // The menu opens where you are.
  var here = $(".bks nav [aria-current]"), nv = $(".bks nav"); if (here && here.offsetTop > nv.clientHeight - 60) nv.scrollTop = here.offsetTop - nv.clientHeight / 2;

  // A soft edge at the foot of the menu while there is more of it below.
  function more() { nv.classList.toggle("more", nv.scrollTop + nv.clientHeight < nv.scrollHeight - 4); }
  nv.addEventListener("scroll", more, { passive: true }); if (window.ResizeObserver) { var ro = new ResizeObserver(more); ro.observe(nv); [].forEach.call(nv.children, function (e) { ro.observe(e); }); } more();
})();
