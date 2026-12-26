/* The homepage ledger: which leak is on screen, the missed call running its course, the board moving a job along, and the clock. */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var seen = function (el, f, part) { new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, { threshold: part || .35 }).observe(el); };

  var links = $$(".jl a"), parts = links.map(function (a) { return $(a.hash); }), wait = 0;
  function spy() { wait = 0; var n = 0; parts.forEach(function (p, i) { if (p.getBoundingClientRect().top < innerHeight * .45) n = i; }); links.forEach(function (a, i) { a.classList.toggle("on", i === n); }); }
  addEventListener("scroll", function () { if (!wait) wait = requestAnimationFrame(spy); }, { passive: true }); spy();

  // One missed call, step by step. The words are always there; only the light moves.
  var tm = $(".tm"), st = $$(":scope>li", tm), at = -1, clock;
  function paint(i) { tm.classList.toggle("zero", i < 0); tm.style.setProperty("--p", i < 0 ? 0 : i / (innerWidth < 900 ? st.length - 1 : st.length)); st.forEach(function (l, k) { l.classList.toggle("on", k <= i); }); }
  function walk() { at = at >= st.length ? -1 : at + 1; if (at < st.length) paint(at); clock = setTimeout(walk, at < 0 ? 350 : at >= st.length - 1 ? 1700 : 950); }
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
