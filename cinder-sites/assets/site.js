// Cinder Sites. No dependencies. Animates transform and opacity only.
(function () {
  var d = document, root = d.documentElement;
  root.classList.add("js");

  /* ---------- example sites (made-up businesses) ---------- */
  var I = {
    call: '<path d="M6 3.5h3l1.5 4-2 1.2a8 8 0 0 0 3.8 3.8l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A13 13 0 0 1 4.5 5.1 1.5 1.5 0 0 1 6 3.5z"/>',
    order: '<path d="M4 6h12l-1.2 9.5H5.2zM7.5 6a2.5 2.5 0 0 1 5 0"/>',
    book: '<rect x="3.5" y="4.5" width="13" height="12" rx="2"/><path d="M3.5 8.5h13M7 3v3M13 3v3"/>',
    dir: '<path d="M10 17.5s5.5-5 5.5-9a5.5 5.5 0 0 0-11 0c0 4 5.5 9 5.5 9z"/><circle cx="10" cy="8.5" r="1.8"/>',
    cal: '<rect x="3.5" y="4.5" width="13" height="12" rx="2"/><path d="M3.5 8.5h13"/>'
  };
  var S = {
    macitas: {
      cls: "serif", url: "macitas.com", name: "Macita's", kick: "Kendall, Miami",
      h: "Empanadas, baked every morning.", open: "Open now · until 9 PM", pri: "Order pickup",
      acts: [["call", "Call"], ["order", "Order"], ["dir", "Directions"]],
      lt: "Menu", tabs: ["Savory", "Sweet", "Catering"],
      rows: [["Beef", "Slow-cooked, olives, egg", "Most ordered"], ["Chicken", "Peppers, onion, cumin"], ["Spinach and cheese", "Creamy, a little garlic"], ["Guava and cheese", "Sweet and flaky"]],
      c1: "#8a2d17", c2: "#f7efe2", c3: "#2a1710", ac: "#e9b44c"
    },
    lineup: {
      cls: "caps", url: "lineupbarbers.com", name: "LINE UP", kick: "Walk-ins welcome",
      h: "Clean cuts. Book in a minute.", open: "Open today · 9 AM to 7 PM", pri: "Book a cut",
      acts: [["book", "Book"], ["call", "Call"], ["dir", "Directions"]],
      lt: "Services", tabs: ["Cuts", "Beard", "Kids"],
      rows: [["Skin fade", "45 min", "Next: Thu 5:30"], ["Fade and beard", "60 min"], ["Kids cut", "30 min"], ["Line up", "15 min"]],
      c1: "#12161f", c2: "#f4f1ea", c3: "#12161f", ac: "#c8a35a"
    }
  };
  function icon(k) { return '<svg viewBox="0 0 20 20">' + I[k] + "</svg>"; }
  function site(k) {
    var s = S[k];
    var tabs = s.tabs.length ? '<span class="s-tabs">' + s.tabs.map(function (t, i) { return '<i' + (i ? "" : ' class="on"') + ">" + t + "</i>"; }).join("") + "</span>" : "";
    var rows = s.rows.map(function (r) {
      return '<span class="s-row"><span><b>' + r[0] + "</b><em>" + r[1] + "</em></span>" + (r[2] ? '<span class="s-tag">' + r[2] + "</span>" : "") + "</span>";
    }).join("");
    return '<span class="site ' + s.cls + '" style="--c1:' + s.c1 + ";--c2:" + s.c2 + ";--c3:" + s.c3 + ";--ac:" + s.ac + '">' +
      '<span class="s-url">' + s.url + "</span>" +
      '<span class="s-nav"><b>' + s.name + '</b><span class="s-bg"><i></i><i></i></span></span>' +
      '<span class="s-hero"><span class="s-kick">' + s.kick + '</span><span class="s-h">' + s.h + '</span><span class="s-open"><i></i>' + s.open + '</span><span class="s-pri">' + s.pri + "</span></span>" +
      '<span class="s-acts">' + s.acts.map(function (a, i) { return '<span class="s-a' + (i ? "" : " p") + '">' + icon(a[0]) + a[1] + "</span>"; }).join("") + "</span>" +
      '<span class="s-list"><span class="s-lh"><b>' + s.lt + "</b>" + tabs + "</span>" + rows + "</span>" +
      "</span>";
  }
  function phone(k) {
    return '<span class="phone" role="img" aria-label="Example website for ' + S[k].name.replace("'", "’") + ' on a phone"><span class="ph-scr"><span class="ph-st"><span>9:41</span><span class="ph-isl"></span><span class="ph-bat"></span></span>' + site(k) + "</span></span>";
  }
  d.querySelectorAll(".phone-slot").forEach(function (el) {
    var k = el.getAttribute("data-site");
    el.innerHTML = el.classList.contains("flat") ? site(k) : phone(k);
  });

  /* ---------- arrivals, once ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = d.querySelectorAll(".rise");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });

  /* ---------- before / after ---------- */
  var stage = d.getElementById("ba-stage"), tabs = d.querySelectorAll("[data-ba]"), touched = false;
  function setBA(v) {
    stage.setAttribute("data-state", v);
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-ba") === v;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    d.querySelector(".seg").setAttribute("data-state", v);
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () { touched = true; setBA(t.getAttribute("data-ba")); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault(); touched = true;
        var v = stage.getAttribute("data-state") === "before" ? "after" : "before";
        setBA(v); d.querySelector('[data-ba="' + v + '"]').focus();
      }
    });
  });
  setBA("before");
  // Show the switch once when the section first comes into view
  if ("IntersectionObserver" in window) {
    var bo = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { bo.disconnect(); setTimeout(function () { if (!touched) setBA("after"); }, reduce ? 600 : 1400); }
    }, { threshold: 0.5 });
    bo.observe(stage);
  }

  /* ---------- nav hairline + phone dock, one read per frame ---------- */
  var top = d.querySelector(".top"), dock = d.querySelector(".dock"), dockA = dock.querySelector("a"),
      heroCta = d.querySelector(".hero .cta"), fin = d.getElementById("book"), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var show = heroCta.getBoundingClientRect().bottom < 0 && fin.getBoundingClientRect().top > vh * 0.8;
    top.classList.toggle("s", y > 4);
    dock.classList.toggle("on", show);
    dockA.tabIndex = show ? 0 : -1;
    dock.setAttribute("aria-hidden", show ? "false" : "true");
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  /* ---------- VSL: set data-src on .vsl-play once the video exists ---------- */
  var play = d.querySelector(".vsl-play");
  function start() {
    var src = play.getAttribute("data-src");
    if (!src) { d.querySelector(".soon").hidden = false; return; }
    if (play.querySelector("video")) return;
    var v = d.createElement("video");
    v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.className = "vid";
    play.appendChild(v);
  }
  play.addEventListener("click", start);
  var poster = d.querySelector(".vsl-poster"), psrc = play.getAttribute("data-poster");
  if (poster && psrc) {
    poster.onload = function () { poster.hidden = false; play.classList.add("has-poster"); };
    poster.src = psrc;
  }
  d.querySelectorAll("[data-play]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      d.getElementById("vsl").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      play.focus({ preventScroll: true });
    });
  });
  /* ---------- booking: Cal.com inline, with a drawn calendar until it arrives ---------- */
  var box = d.getElementById("cal-inline");
  if (box) {
    // Placeholder month: every open day links to the booking page, so it works even if Cal never loads.
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), from = now.getDate();
    // Near the end of a month, show next month so there are days to pick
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
    function loadCal() {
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
      })(window, "https://app.cal.com/embed/embed.js", "init");
      window.Cal("init", "sites", { origin: "https://cal.com" });
      window.Cal.ns.sites("inline", { elementOrSelector: "#cal-inline", calLink: box.getAttribute("data-cal"), config: { layout: "month_view", theme: "light" } });
      window.Cal.ns.sites("ui", { theme: "light", hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#17181a" } } });
      if ("MutationObserver" in window) {
        var mo = new MutationObserver(function () {
          var f = box.querySelector("iframe");
          if (f) { box.classList.add("is-ready"); var ph = box.querySelector(".cal-ph"); if (ph) ph.remove(); mo.disconnect(); }
        });
        mo.observe(box, { childList: true, subtree: true });
      }
    }
    if ("IntersectionObserver" in window) {
      var co = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { loadCal(); co.disconnect(); } }, { rootMargin: "900px 0px" });
      co.observe(box);
    } else loadCal();
    d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href="#book"]'); if (a) loadCal(); });
  }
})();
