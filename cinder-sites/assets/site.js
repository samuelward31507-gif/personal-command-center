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
    },
    hearth: {
      cls: "serif light", url: "hearthbakery.com", name: "Hearth", kick: "Bakery · Since this morning",
      h: "Bread out of the oven at 7.", open: "Open now · until 2 PM", pri: "Order for pickup",
      acts: [["order", "Order"], ["call", "Call"], ["dir", "Directions"]],
      lt: "Today", tabs: ["Bread", "Pastry", "Cakes"],
      rows: [["Country sourdough", "Long ferment, dark crust", "Sells out"], ["Butter croissant", "Laminated by hand"], ["Cardamom bun", "Saturdays only"]],
      c1: "#f3e6cf", c2: "#fffaf1", c3: "#3b2a1e", ac: "#c9773a"
    },
    fuego: {
      cls: "heavy", url: "fuegotruck.com", name: "FUEGO", kick: "Food truck",
      h: "Find the truck today.", open: "Today · Main St and 4th · 11 to 3", pri: "This week's stops",
      acts: [["dir", "Find us"], ["order", "Order"], ["cal", "Schedule"]],
      lt: "This week", tabs: [],
      rows: [["Wed", "Main St and 4th", "Today"], ["Thu", "Riverside Park"], ["Fri", "Brewery lot, 5 to 9"]],
      c1: "#e4572e", c2: "#fff6ef", c3: "#2b1309", ac: "#ffd166"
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
      heroCta = d.querySelector(".hero .cta"), fin = d.querySelector(".final"), ticking = false;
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
})();
