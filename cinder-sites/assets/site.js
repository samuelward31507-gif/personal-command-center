// Cinder Sites page. No dependencies. Animates transform and opacity only.
(function () {
  var d = document, root = d.documentElement, w = window;
  root.classList.add("js");
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- arrivals, once ---------- */
  var arr = d.querySelectorAll(".cs-in,.cs-st");
  if ("IntersectionObserver" in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    arr.forEach(function (el) { io.observe(el); });
  } else arr.forEach(function (el) { el.classList.add("in"); });

  /* ---------- example gallery tabs ---------- */
  var seg = d.querySelector(".cs-seg"), th = seg && seg.querySelector(".cs-seg-th"), gtabs = seg ? seg.querySelectorAll("[data-g]") : [];
  function thumb() {
    var on = seg.querySelector('[aria-selected="true"]');
    if (!on) return;
    th.style.width = on.offsetWidth + "px";
    th.style.transform = "translate3d(" + on.offsetLeft + "px,0,0)";
  }
  function pick(k, focus) {
    gtabs.forEach(function (t) {
      var on = t.getAttribute("data-g") === k;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      d.getElementById("gp-" + t.getAttribute("data-g")).hidden = !on;
      if (on && focus) t.focus();
    });
    thumb();
  }
  gtabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t.getAttribute("data-g")); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!n) return;
      e.preventDefault();
      var j = (i + n + gtabs.length) % gtabs.length;
      pick(gtabs[j].getAttribute("data-g"), true);
    });
  });
  if (seg) { thumb(); w.addEventListener("resize", thumb); if (d.fonts) d.fonts.ready.then(thumb); }

  /* ---------- what you get: leader lines from each callout to the phone ---------- */
  var ann = d.querySelector(".cs-ann-in");
  function drawAnn() {
    if (!ann) return;
    var svg = ann.querySelector(".cs-lines"), box = ann.getBoundingClientRect();
    var ms = ann.querySelector(".ms"), scr = ann.querySelector(".cs-scr").getBoundingClientRect();
    ann.querySelectorAll(".cs-pin").forEach(function (p) { p.remove(); });
    var paths = "", seen = {};
    ann.querySelectorAll(".cs-cl li").forEach(function (li) {
      var k = li.getAttribute("data-to"), n = li.getAttribute("data-n");
      var t = k === "gbp" ? ann.querySelector(".cs-gbp") : k === "menu" ? ms.querySelector(".ms-mh h3") : ms.querySelector('[data-s="' + k + '"],[data-a="' + k + '"]');
      if (!t) return;
      var r = t.getBoundingClientRect();
      // pin sits on the element's edge so it never covers the words
      var x, y;
      if (k === "open" || k === "menu") { x = r.right + 14; y = r.top + r.height / 2; }
      else if (k === "art") { x = r.left + 4; y = r.top + 4; }
      else { x = r.right - 3; y = r.top + 3; }
      if (k !== "gbp") { y = Math.max(scr.top + 14, Math.min(scr.bottom - 14, y)); }
      x -= box.left; y -= box.top;
      if (!seen[n]) {
        seen[n] = 1;
        var p = d.createElement("span"); p.className = "cs-pin"; p.textContent = n; p.setAttribute("aria-hidden", "true");
        p.style.left = x + "px"; p.style.top = y + "px"; ann.appendChild(p);
      }
      var c = li.getBoundingClientRect(), left = li.parentNode.classList.contains("cs-cl-l");
      var sx = (left ? c.right : c.left) - box.left, sy = c.top + c.height / 2 - box.top;
      var mx = (sx + x) / 2;
      paths += '<path d="M' + sx + " " + sy + " C" + mx + " " + sy + " " + mx + " " + y + " " + x + " " + y + '"/>';
    });
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    svg.innerHTML = paths;
  }
  if (ann) {
    var rq = 0;
    var later = function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(drawAnn); };
    w.addEventListener("resize", later);
    if ("ResizeObserver" in w) new ResizeObserver(later).observe(ann);
    if (d.fonts) d.fonts.ready.then(later);
    w.addEventListener("load", later);
    later();
  }

  /* ---------- nav goes dark over dark bands; phone dock ---------- */
  var top = d.querySelector(".top"), darks = d.querySelectorAll(".cs-dk,.fo"), dock = d.querySelector(".cs-dock"), dockA = dock.querySelector("a"),
      heroCta = d.querySelector(".cs-hero .cta"), fin = d.getElementById("book"), ticking = false;
  function frame() {
    ticking = false;
    var vh = w.innerHeight, nb = top.offsetHeight / 2, dk = false;
    darks.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= nb && r.bottom >= nb) dk = true; });
    var show = heroCta.getBoundingClientRect().bottom < 0 && fin.getBoundingClientRect().top > vh * 0.8;
    top.classList.toggle("dk", dk);
    dock.classList.toggle("on", show);
    dockA.tabIndex = show ? 0 : -1;
    dock.setAttribute("aria-hidden", show ? "false" : "true");
  }
  w.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
  // close the phone menu after picking a link
  d.querySelectorAll(".mm-p a").forEach(function (a) { a.addEventListener("click", function () { var m = d.querySelector(".mm"); if (m) m.open = false; }); });

  /* ---------- VSL: set data-src on .vsl-play once the video exists ---------- */
  var play = d.querySelector(".vsl-play");
  if (play) {
    play.addEventListener("click", function () {
      var src = play.getAttribute("data-src");
      if (!src) { d.querySelector(".soon").hidden = false; return; }
      if (play.querySelector("video")) return;
      var v = d.createElement("video");
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true; v.className = "vid";
      play.appendChild(v);
    });
    var poster = d.querySelector(".vsl-poster"), psrc = play.getAttribute("data-poster");
    if (poster && psrc) { poster.onload = function () { poster.hidden = false; play.classList.add("has-poster"); }; poster.src = psrc; }
  }

  /* ---------- booking: Cal.com inline, with a drawn calendar until it arrives ---------- */
  var box = d.getElementById("cal-inline");
  if (box) {
    // Placeholder month: every open day links to the booking page, so it works even if Cal never loads.
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), from = now.getDate();
    if (new Date(y, m + 1, 0).getDate() - from < 7) { m += 1; if (m > 11) { m = 0; y += 1; } from = 0; }
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    box.querySelector(".cal-m").textContent = months[m] + " " + y;
    var g = box.querySelector(".cal-g"), html = ["S","M","T","W","T","F","S"].map(function (x) { return '<span class="cal-w" aria-hidden="true">' + x + "</span>"; }).join("");
    var first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < first; i++) html += "<span></span>";
    for (var dd = 1; dd <= days; dd++) {
      var wd = new Date(y, m, dd).getDay(), open = dd > from && wd > 0 && wd < 6;
      html += open ? '<a role="listitem" class="cal-d" href="https://cinderrevenue.com/book" aria-label="' + months[m] + " " + dd + '">' + dd + "</a>" : '<span class="cal-x" aria-hidden="true">' + dd + "</span>";
    }
    g.innerHTML = html;

    var loaded = false;
    var loadCal = function () {
      if (loaded) return; loaded = true;
      (function (C, A, L) {
        var p = function (a, ar) { a.q.push(ar); }, doc = C.document;
        C.Cal = C.Cal || function () {
          var cal = C.Cal, ar = arguments;
          if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; doc.head.appendChild(doc.createElement("script")).src = A; cal.loaded = true; }
          if (ar[0] === L) {
            var api = function () { p(api, arguments); }, ns = ar[1]; api.q = api.q || [];
            if (typeof ns === "string") { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ["initNamespace", ns]); } else p(cal, ar);
            return;
          }
          p(cal, ar);
        };
      })(w, "https://app.cal.com/embed/embed.js", "init");
      w.Cal("init", "sites", { origin: "https://cal.com" });
      w.Cal.ns.sites("inline", { elementOrSelector: "#cal-inline", calLink: box.getAttribute("data-cal"), config: { layout: "month_view", theme: "light" } });
      w.Cal.ns.sites("ui", { theme: "light", hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#17181a" } } });
      if ("MutationObserver" in w) {
        var mo = new MutationObserver(function () {
          var f = box.querySelector("iframe");
          if (f) { box.classList.add("is-ready"); var ph = box.querySelector(".cal-ph"); if (ph) ph.remove(); mo.disconnect(); }
        });
        mo.observe(box, { childList: true, subtree: true });
      }
    };
    if ("IntersectionObserver" in w) {
      var co = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { loadCal(); co.disconnect(); } }, { rootMargin: "900px 0px" });
      co.observe(box);
    } else loadCal();
    d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href="#book"]'); if (a) loadCal(); });
  }
})();
