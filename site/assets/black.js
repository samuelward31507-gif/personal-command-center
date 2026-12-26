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

  // The build groups fold. Opening one closes the last one you opened.
  $$(".gb,.gx", sd).forEach(function (b) { b.onclick = function () { var o = b.getAttribute("aria-expanded") !== "true"; if (o) $$(".gb,.gx", sd).forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); b.setAttribute("aria-expanded", o); }; });

  // Ask Cinder: the pill or the shortcut opens the palette. On a phone the menu steps out of the way first.
  var ask = $(".ask"), os = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || ""; if (/Win|Linux|CrOS/i.test(os)) $("kbd", ask).textContent = "Ctrl K"; if (matchMedia("(hover:none)").matches) $("kbd", ask).hidden = true;
  function askCinder() { if (sd.classList.contains("open")) menu(false); if (window.cinderAskToggle) window.cinderAskToggle(); }
  ask.onclick = askCinder; addEventListener("keydown", function (e) { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$("dialog[open]:not(.ask-d)")) askCinder(); } });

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
      e.animate([f, {}], { duration: 550, delay: d, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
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

  // Showcase: five views, nine seconds each. It goes round once, then rests on the first. The first sign of interest stops it for good.
  var box = $(".bh-w"); if (!box) return;
  var f = $("iframe", box), tabs = $$("[role=tab]", box), art = $$(".bh-e img", box), at = 0, bar, cap = $$(".bh-x>.cp"), auto = false, ready = false, poster = true; box.__vsReady = true;
  function tell(o) { if (f.contentWindow) f.contentWindow.postMessage(o, location.origin); }
  // Backdrops (one, or one per view) stay stacked in the panel. They load once the page is up, so the first change never flashes.
  function load(g) { if (g.dataset.src) { g.src = g.dataset.src; g.removeAttribute("data-src"); } }
  function loadAll() { art.forEach(function (g) { load(g); if (g.decode) g.decode().catch(function () {}); }); } if (document.readyState === "complete") loadAll(); else addEventListener("load", loadAll);
  function show(i, focus) {
    at = i; tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; }); if (art[1]) { load(art[i]); art.forEach(function (g, k) { g.classList.toggle("on", k === i); }); }
    cap.forEach(function (c, k) { c.classList.toggle("on", k === i); }); if (focus) tabs[i].focus({ preventScroll: true });
    if (bar) { bar.onfinish = null; bar.cancel(); bar = null; }
    tell({ cinderGo: i, auto: auto, calm: poster || CALM.matches });
    if (!auto) return;
    bar = $("i", tabs[i]).animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 9000, easing: "linear", fill: "forwards" });
    bar.onfinish = function () { if (at === 4) { auto = false; box.dispatchEvent(new CustomEvent("vs:end")); return; } show(at + 1); }; if (document.hidden) bar.pause();
  }
  // The play button on the frame runs the tour. Picking a tab takes over from it.
  box.addEventListener("vs:play", function (e) { poster = false; auto = true; show(e.detail.fresh ? 0 : at); });
  box.addEventListener("vs:pause", function () { auto = false; if (bar) { bar.onfinish = null; bar.cancel(); bar = null; } tell({ cinderStay: 1 }); });
  function stop() { poster = false; box.dispatchEvent(new CustomEvent("vs:hand")); if (!auto) return; auto = false; if (bar) { bar.onfinish = null; bar.cancel(); bar = null; } tell({ cinderStay: 1 }); }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { stop(); show(i); });
    t.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowLeft: 4 }[e.key]; if (!k) return; e.preventDefault(); stop(); show((at + k) % 5, true); });
  });
  document.addEventListener("visibilitychange", function () { if (bar) document.hidden ? bar.pause() : bar.play(); });
  addEventListener("message", function (e) {
    var d = e.data; if (e.source !== f.contentWindow || !d) return;
    if (d.cinderHero) f.style.height = d.cinderHero + "px";
    if (d.cinderReady && !ready) { ready = true; show(0); }
    if (d.cinderTap != null) { if (d.cinderTap >= 0) { stop(); show(d.cinderTap); } else box.dispatchEvent(new CustomEvent("vs:tap")); }
  });
  tell({ cinderPing: 1 });
})();
