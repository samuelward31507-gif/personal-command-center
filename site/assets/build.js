/* The build pages: boxes that step through a job on their own while they are on screen, and hand over at the first click. */
(function () {
  var $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); }, $ = function (q, r) { return (r || document).querySelector(q); };
  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var seen = function (el, f, t) { new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, { threshold: t || .4 }).observe(el); };
  // A box inside a video frame waits for Play. "fresh" starts it over; tick returns how long to wait, or 0 when it is finished.
  function onPlay(slot, box, tick, fresh) { var id; slot.__vsReady = true;
    var FILM = window.cinderFilm;
    // the cursor gets to a control before it is pressed
    function aim() { var key = $('[data-to="' + (+box.dataset.at + 1) + '"]', box); return FILM && key ? FILM.to(slot, key, true) : 0; }
    function next() { clearTimeout(id); id = setTimeout(function () { var w = tick(); if (w) id = setTimeout(next, w); else slot.dispatchEvent(new CustomEvent("vs:end")); }, aim()); }
    slot.addEventListener("vs:play", function (e) { clearTimeout(id); if (e.detail.fresh) fresh(); id = setTimeout(next, e.detail.fresh ? 1700 : 500); });
    slot.addEventListener("vs:pause", function () { clearTimeout(id); });
    box.addEventListener("click", function (e) { if (e.target.closest("button,input") && !e.target.closest(".vs-p,.vs-c")) { clearTimeout(id); slot.dispatchEvent(new CustomEvent("vs:hand")); } }); return function () { clearTimeout(id); }; }
  // runs on its own while visible; the first pointer, key or the offer popup stops it for good
  function auto(box, tick) { if (CALM) return function () {}; var off = false, id, vis = false;
    function next() { clearTimeout(id); if (!off && vis) id = setTimeout(function () { var w = document.hidden ? 1000 : tick(); next.w = w; next(); }, next.w || 1200); }
    function stop() { off = true; clearTimeout(id); } seen(box, function (v) { vis = v; next(); }, .3);
    box.addEventListener("pointerdown", stop, true); box.addEventListener("keydown", stop, true); addEventListener("cinder:offer", stop); return stop; }

  // data-run="states". data-on="2" shows from state 2 on, "=2" only in 2, "1-2" between. data-seq picks which states it plays through.
  $$("[data-run]").forEach(function (box) {
    var n = +box.dataset.run, ms = +box.dataset.ms || 2000, seq = (box.dataset.seq || Array.from({ length: n }, function (x, i) { return i; }).join()).split(",").map(Number), at = 0, bits = $$("[data-on]", box), keys = $$("[data-to]", box);
    var has = function (r, i) { return r[0] === "=" ? i === +r.slice(1) : r.indexOf("-") > 0 ? i >= +r.split("-")[0] && i <= +r.split("-")[1] : i >= +r; };
    function go(i) { at = i; box.dataset.at = i; bits.forEach(function (e) { e.classList.toggle("on", has(e.dataset.on, i)); }); keys.forEach(function (k) { var t = +k.dataset.to; k.classList.toggle("now", t === i); k.classList.toggle("z-past", t < i); k.setAttribute("aria-pressed", t === i); }); }
    keys.forEach(function (k) { k.addEventListener("click", function () { go(+k.dataset.to); }); });
    box.classList.add("z-live"); var slot = box.closest("[data-video-slot]");
    if (slot) { go(box.dataset.poster ? +box.dataset.poster : seq[seq.length - 1]); onPlay(slot, box, function () { var k = seq.indexOf(at) + 1; if (k >= seq.length) return 0; go(seq[k]); return k === seq.length - 1 ? ms * 1.4 : ms; }, function () { go(seq[0]); }); return; }
    go(CALM && !keys.length ? n - 1 : seq[0]);
    auto(box, function () { var k = (seq.indexOf(at) + 1) % seq.length; go(seq[k]); return k === seq.length - 1 ? ms * 2 : ms; });
  });

  // A quote on its follow-up days, until the customer answers.
  $$("[data-fu]").forEach(function (box) {
    var d = $$("[data-d]", box), m = $$("[data-m]", box), st = $("[data-st]", box), btn = $("[data-go]", box), rep = $("[data-rep]", box), at = 0, done = false;
    function show() { d.forEach(function (b, i) { var l = b.parentNode, s = $("[data-s]", b); l.classList.toggle("z-past", i < at); l.classList.toggle("now", i === at); l.classList.toggle("cut", done && i > at); b.setAttribute("aria-pressed", i === at); s.textContent = i <= at ? "Sent" : done ? "Cancelled" : ""; }); m.forEach(function (p, i) { p.classList.toggle("on", i === at); }); box.classList.toggle("stopped", done); rep.classList.toggle("on", done); st.textContent = done ? "Stopped. Jordan replied" : "Waiting"; btn.textContent = done ? "Start over" : "Reply as the customer"; }
    d.forEach(function (b, i) { b.addEventListener("click", function () { at = i; done = false; show(); }); });
    btn.addEventListener("click", function () { if (done) { at = 0; done = false; } else done = true; show(); });
    var slot = box.closest("[data-video-slot]"); if (slot) { show(); onPlay(slot, box, function () { if (done) return 0; if (at < 2) { at++; show(); return 2000; } done = true; show(); return 2600; }, function () { at = 0; done = false; show(); }); return; }
    show(); auto(box, function () { if (done) { done = false; at = 0; show(); return 1700; } if (at < 2) { at++; show(); return 2000; } done = true; show(); return 5200; });
  });

  // Two whole windows. The slider hands the space from the old site to the new one, and moves once to show that it can.
  $$("[data-sl]").forEach(function (box) {
    var r = $(".sl-c input", box.parentNode), moved = CALM, io = false, set = function (v) { box.style.setProperty("--k", v / 100); r.value = v; };
    r.addEventListener("input", function () { moved = true; box.style.setProperty("--k", r.value / 100); }); r.addEventListener("pointerdown", function () { moved = true; });
    if (!CALM && innerWidth > 860) { set(12); seen(box, function (v) { if (!v || io) return; io = true; var t0 = performance.now() + 1100; (function f(t) { if (moved) return; var k = Math.min(1, Math.max(0, (t - t0) / 1500)); set(12 + 76 * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(f); })(performance.now()); }, .5); }
  });

  // Signals run along the lines only while the drawing is on screen.
  $$(".z-gr").forEach(function (g) { seen(g, function (v) { g.classList.toggle("z-in", v); }, .2); });
})();
