/* The homepage ledger: which leak is on screen, the missed call running its course, the board moving a job along, and the clock. */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var seen = function (el, f, part) { new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, { threshold: part || .35 }).observe(el); };

  // Tabs inside a stage. The panels share one cell, so nothing jumps. "once" walks through them a single time, then rests.
  function tabs(box, panels, extra, once) {
    var t = $$("[role=tab]", box), on = 0, timer, live = once && !CALM, turns = 0, vis = false;
    function show(i, focus) { on = i; t.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; }); [panels, extra].forEach(function (g) { (g || []).forEach(function (p, k) { p.classList.toggle("on", k === i); p.inert = k !== i; }); });
      var r = $(".mt", box), c = t[i]; if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2, behavior: CALM ? "auto" : "smooth" }); if (focus) c.focus({ preventScroll: true }); }
    function stop() { live = false; clearTimeout(timer); }
    function go() { clearTimeout(timer); if (live && vis) timer = setTimeout(function () { show((on + 1) % t.length); if (++turns >= t.length) stop(); else go(); }, 9000); }
    t.forEach(function (b, i) { b.addEventListener("click", function () { stop(); show(i); }); b.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowLeft: t.length - 1 }[e.key]; if (!k) return; e.preventDefault(); stop(); show((on + k) % t.length, true); }); });
    if (live) { ["pointerdown", "keydown"].forEach(function (v) { addEventListener(v, stop, { capture: true, passive: true }); }); box.addEventListener("pointerenter", stop); addEventListener("cinder:offer", stop); seen(box, function (v) { vis = v; go(); }, .5); }
    show(0);
  }
  var lk = $("[data-leaks]"), pt = $("[data-parts]");
  tabs(lk, $$(".lk-p", lk), $$(".lk-l>.tk"), true); tabs(pt, $$(".wb-p", pt), null, false);

  // One missed call, step by step. The words are always there; only the light moves.
  var tm = $(".tm"), st = $$(":scope>li", tm), at = -1, clock;
  // The step that is happening now, large.
  var nw = $(".nw"), now = 0;
  function tell(i) {
    if (i === now) return; now = i; var l = st[i], b = $("b", l).cloneNode(true), e = $("em", b); if (e) e.remove();
    $("time", nw).textContent = $("time", l).textContent; $("b", nw).textContent = b.textContent; $("p", nw).textContent = $("span", l).textContent;
    if (!CALM && nw.animate) nw.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  function paint(i) { tm.classList.toggle("zero", i < 0); tm.style.setProperty("--p", i < 0 ? 0 : i / (innerWidth < 900 ? st.length - 1 : st.length)); st.forEach(function (l, k) { l.classList.toggle("on", k <= i); }); tell(i < 0 ? 0 : i); }
  function walk() { at = at >= st.length ? -1 : at + 1; if (at < st.length) paint(at); clock = setTimeout(walk, at < 0 ? 350 : at >= st.length - 1 ? 3200 : 1700); }
  if (CALM) paint(st.length - 1); else seen(tm, function (on) { clearTimeout(clock); if (on) walk(); });

  // The board: the lit card moves one column at a time.
  var jb = $(".jb"), cols = $$(".jc", jb), pos = 0, tick;
  function move() {
    var k = $("[data-mv]", jb), a = k.getBoundingClientRect(), to = cols[pos = (pos + 1) % 5]; to.insertBefore(k, $(".jk", to));
    var others = $$(".jk", to).filter(function (x) { return x !== k; }), b = k.getBoundingClientRect(), g = "cubic-bezier(.32,.72,0,1)"; $(".ag", k).textContent = "Just now";
    cols.forEach(function (c) { $("em", c).textContent = $$(".jk", c).length; });
    k.style.position = "relative"; k.style.zIndex = 2; k.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 640, easing: g });
    others.forEach(function (x) { x.animate([{ transform: "translateY(-" + (b.height + 8) + "px)" }, { transform: "none" }], { duration: 640, easing: g }); });
    tick = setTimeout(move, 2600);
  }
  if (!CALM && jb.animate) seen(jb, function (on) { clearTimeout(tick); if (on) tick = setTimeout(move, 1400); });

  // Fifteen minutes go by once.
  var ck = $(".ck"), done = CALM;
  seen(ck, function (on) {
    if (!on || done) return; done = true; var t0 = performance.now(), w = $(".w", ck), n = $(".n", ck), c = $(".ck-c", ck);
    (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 1700)); k = 1 - Math.pow(1 - k, 3); var r = k * Math.PI / 2, s = Math.round(k * 900); n.style.transform = "rotate(" + k * 90 + "deg)"; w.setAttribute("d", "M0 0V-76A76 76 0 0 1 " + (76 * Math.sin(r)).toFixed(2) + " " + (-76 * Math.cos(r)).toFixed(2) + "Z"); c.textContent = ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + s % 60).slice(-2); if (k < 1) requestAnimationFrame(f); })(t0);
  }, .6);
})();
