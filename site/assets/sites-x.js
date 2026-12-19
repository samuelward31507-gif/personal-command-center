/* /sites v3 behaviour: things play once when they scroll into view, the customer-path list follows the panels,
   work tabs, the site anatomy, the timeline line, the jump bar. Reads layout once per frame, then writes. */
(function () {
  var doc = document;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IO = "IntersectionObserver" in window;

  // 1. Play once in view: [data-io] (widgets) and [data-rv] (arrivals).
  var els = doc.querySelectorAll("[data-io],[data-rv]");
  if (!IO || reduce) els.forEach(function (e) { e.classList.add("on"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  }

  // 2. Customer path: the sticky list follows whichever panel is in the middle of the screen.
  var sy = doc.querySelector("[data-sy]");
  if (sy) {
    var items = sy.querySelectorAll(".sy-ls li"), panels = sy.querySelectorAll(".sy-p");
    var set = function (i) { items.forEach(function (li, k) { li.classList.toggle("on", k === i); }); };
    set(0);
    if (IO) {
      var pio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) set([].indexOf.call(panels, e.target)); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      panels.forEach(function (p) { pio.observe(p); });
    }
    items.forEach(function (li, k) {
      li.addEventListener("click", function () { panels[k].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); });
    });
  }

  // 3. Work tabs.
  doc.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = box.querySelectorAll("[role=tab]");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        tabs.forEach(function (o) {
          var on = o === t, p = doc.getElementById(o.getAttribute("aria-controls"));
          o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1;
          p.hidden = !on; p.classList.toggle("in-a", on);
          var v = p.querySelector("video");
          if (v) { if (on && !reduce) { v.play().catch(function () {}); } else v.pause(); }
        });
      });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }
      });
    });
  });

  // 4. Site anatomy: hover or tap a part to outline it; walks through on its own once in view.
  var an = doc.querySelector("[data-an]");
  if (an) {
    var li = an.querySelectorAll(".an-l li"), parts = an.querySelectorAll(".wf-p[data-k]");
    var pick = function (k) {
      li.forEach(function (l) { l.classList.toggle("on", l.dataset.k === k); });
      parts.forEach(function (p) { p.classList.toggle("on", p.dataset.k === k); });
    };
    var timer, user = false, step = 0;
    li.forEach(function (l) {
      var go = function () { user = true; clearInterval(timer); pick(l.dataset.k); };
      l.addEventListener("mouseenter", go); l.addEventListener("click", go);
    });
    pick(li[0].dataset.k);
    if (IO && !reduce) {
      var aio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !user && !timer) timer = setInterval(function () {
          if (user) return clearInterval(timer);
          step = (step + 1) % li.length; pick(li[step].dataset.k);
        }, 2200);
      }, { threshold: 0.4 });
      aio.observe(an);
    }
  }

  // 5. Timeline: the line fills as you scroll; each step lights when the line reaches it.
  var vt = doc.querySelector("[data-vt]");
  if (vt) {
    var bar = vt.querySelector(".vt-bar i"), steps = vt.querySelectorAll(".vt-s"), ticking = false;
    var upd = function () {
      ticking = false;
      var r = vt.getBoundingClientRect(), mid = innerHeight * 0.55;
      var h = Math.max(0, Math.min(r.height, mid - r.top));
      var tops = [].map.call(steps, function (s) { return s.getBoundingClientRect().top - r.top; });
      bar.style.height = h + "px";
      steps.forEach(function (s, k) { s.classList.toggle("on", tops[k] + 16 <= h); });
    };
    if (reduce) { bar.style.height = "100%"; steps.forEach(function (s) { s.classList.add("on"); }); }
    else { addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); upd(); }
  }

  // 6. Jump bar follows the section on screen.
  var jb = doc.querySelectorAll(".jb a");
  if (jb.length && IO) {
    var map = {};
    jb.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var jio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) jb.forEach(function (a) { a.classList.toggle("on", a === map[e.target.id]); }); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) { var s = doc.getElementById(id); if (s) jio.observe(s); });
  }

})();
