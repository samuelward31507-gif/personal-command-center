/* ResumeReady Online — interactions. No dependencies. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, body = doc.body;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = window.RR_CONFIG || { destinations: {}, preview: {}, analytics: {} };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); };

  /* ── analytics hooks (off until approved; never sends personal data) ── */
  function track(name, data) {
    if (!CFG.analytics || !CFG.analytics.enabled) return;
    (window.rrEvents = window.rrEvents || []).push({ name: name, data: data || {}, t: Date.now() });
    doc.dispatchEvent(new CustomEvent("rr:track", { detail: { name: name, data: data || {} } }));
  }
  window.rrTrack = track;
  $$("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () { track(el.dataset.track, { where: el.dataset.where || null, pkg: el.dataset.pkg || null }); });
  });

  /* ── toast ── */
  var toast = $("[data-toast]"), toastT;
  function say(msg) {
    toast.textContent = msg; toast.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove("on"); }, 3200);
  }

  /* ── outside destinations: real link if configured, otherwise a clear preview note ── */
  $$("[data-dest]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      var kind = el.dataset.dest, d = CFG.destinations || {}, url = null;
      if (kind === "checkout") url = d.checkout && d.checkout[el.dataset.pkg];
      else url = d[kind];
      if (url) { el.setAttribute("href", url); return; }
      e.preventDefault();
      say((CFG.preview && CFG.preview[kind]) || "Preview: this link isn’t connected yet.");
    });
  });

  /* ── header: compacts after scrolling, shows the section you’re in ── */
  var hd = $("[data-hd]");
  function onScroll() { hd.classList.toggle("is-scrolled", scrollY > 16); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var navLinks = $$(".nav a");
  var navIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      navLinks.forEach(function (a) { a.setAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id ? "true" : "false"); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["pricing", "how", "examples", "joseph", "faq"].forEach(function (id) { var s = doc.getElementById(id); if (s) navIO.observe(s); });

  /* ── focus trap shared by the menu and the sample reader ── */
  function trap(container, e) {
    if (e.key !== "Tab") return;
    var f = $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', container).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ── mobile menu ── */
  var menu = $("#menu"), openB = $("[data-menu-open]"), lastFocus = null;
  function openMenu() {
    lastFocus = doc.activeElement; menu.hidden = false; menu.classList.add("is-open");
    openB.setAttribute("aria-expanded", "true"); body.classList.add("lock"); updateBar();
    $("[data-menu-close]").focus();
  }
  function closeMenu(restore) {
    menu.hidden = true; menu.classList.remove("is-open");
    openB.setAttribute("aria-expanded", "false"); body.classList.remove("lock"); updateBar();
    if (restore !== false && lastFocus) lastFocus.focus();
  }
  openB.addEventListener("click", openMenu);
  $("[data-menu-close]").addEventListener("click", function () { closeMenu(); });
  $$("[data-menu-link]", menu).forEach(function (a) { a.addEventListener("click", function () { closeMenu(false); }); });
  menu.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); trap(menu, e); });
  matchMedia("(min-width:1080px)").addEventListener("change", function (m) { if (m.matches && !menu.hidden) closeMenu(false); });

  /* ── hand-drawn marks: seeded, slightly irregular, never the same perfect shape ── */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function smooth(pts) {
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }
  var SHAPES = {
    circle: function (r, R) {
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 6 + r.h * .15, ry = r.h / 2 + 5, pts = [], a0 = 3.6;
      for (var i = 0; i <= 14; i++) { var a = a0 + i * (Math.PI * 2 * 1.1) / 14, j = 1 + (R() - .5) * .07; pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
      return [smooth(pts)];
    },
    underline: function (r, R) {
      var y = r.y + r.h + 2, pts = [];
      for (var i = 0; i <= 5; i++) pts.push([r.x - 3 + (r.w + 8) * i / 5, y + (R() - .5) * 2.4 - i * .5]);
      return [smooth(pts)];
    },
    strike: function (r, R) {
      var y = r.y + r.h * .54, pts = [];
      for (var i = 0; i <= 5; i++) pts.push([r.x - 1 + (r.w + 0) * i / 5, y + (R() - .5) * 1.6 + (i - 2.5) * -.25]);
      return [smooth(pts)];
    },
    link: function (a, b) {
      var mx = (a[0] + b[0]) / 2;
      return ["M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " C" + mx.toFixed(1) + " " + a[1].toFixed(1) + " " + mx.toFixed(1) + " " + b[1].toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1)];
    }
  };
  var NS = "http://www.w3.org/2000/svg";
  function addPath(svg, d, w, cls) {
    var p = doc.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("pathLength", "1");
    p.setAttribute("stroke-width", w); if (cls) p.setAttribute("class", cls); svg.appendChild(p); return p;
  }
  // Measure an element inside a paper in the paper's own (unrotated) coordinates.
  function boxIn(paper, el) {
    var keep = paper.style.transform; paper.style.transform = "none";
    var P = paper.getBoundingClientRect(), rg = doc.createRange(); rg.selectNodeContents(el);
    // Measure the glyphs, not the element box: a block-level span would otherwise report the full column width.
    var rs = [].filter.call(rg.getClientRects(), function (q) { return q.width > 1; });
    if (!rs.length) rs = el.getClientRects();
    rs = mergeLines(rs);
    var r = rs[0], last = rs[rs.length - 1];
    var out = { x: r.left - P.left, y: r.top - P.top, w: r.width, h: r.height, ex: last.right - P.left, ey: last.top - P.top, eh: last.height, all: [] };
    for (var i = 0; i < rs.length; i++) out.all.push({ x: rs[i].left - P.left, y: rs[i].top - P.top, w: rs[i].width, h: rs[i].height });
    paper.style.transform = keep; return out;
  }
  // Range rects come per text node; merge them into one rect per visual line.
  function mergeLines(list) {
    var lines = [];
    [].forEach.call(list, function (q) {
      var L = lines.find(function (l) { return Math.abs(l.top - q.top) < q.height / 2; });
      if (L) { L.left = Math.min(L.left, q.left); L.right = Math.max(L.right, q.right); L.top = Math.min(L.top, q.top); L.bottom = Math.max(L.bottom, q.bottom); }
      else lines.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom });
    });
    return lines.map(function (l) { return { left: l.left, right: l.right, top: l.top, width: l.right - l.left, height: l.bottom - l.top }; });
  }
  function drawIn(paths, stagger) {
    return new Promise(function (res) {
      paths.forEach(function (p, i) { setTimeout(function () { p.classList.add("on"); }, reduce ? 0 : i * (stagger || 0)); });
      setTimeout(res, reduce ? 0 : 480 + paths.length * (stagger || 0));
    });
  }
  // Force the browser to register the undrawn state before animating.
  function primed(paths) { paths.forEach(function (p) { p.getBoundingClientRect(); }); }

  /* ── hero: one line, edited by a person ── */
  var startHero = function () {};
  var hp = $('[data-doc="hero"]');
  if (hp) {
    var hSvg = $(".marks", hp), hOld = $(".ed-old", hp), hNew = $('.ed-new [data-mark="underline"]', hp), hNote = $('[data-note="hero"]', hp), run = 0;
    function placeHeroNote() {
      var b = boxIn(hp, hOld);
      hNote.style.right = "auto"; hNote.style.left = (b.x - 2) + "px"; hNote.style.top = (b.y - hNote.offsetHeight - 7) + "px";
      return b;
    }
    async function heroEdit() {
      var my = ++run; hSvg.innerHTML = ""; hp.classList.remove("is-edited"); hNote.classList.remove("on", "done");
      await wait(1100); if (my !== run) return;
      var b = placeHeroNote(), R = rng(7);
      var strike = SHAPES.strike({ x: b.x, y: b.y, w: b.w, h: b.h }, R).map(function (d, i) { return addPath(hSvg, d, i ? 1.8 : 2.2); });
      primed(strike); await drawIn(strike, 380); if (my !== run) return;
      hNote.classList.add("on");
      await wait(500); if (my !== run) return;
      hp.classList.add("is-edited");
      strike.forEach(function (p) { p.style.opacity = "0"; });
      await wait(650); if (my !== run) return;
      var u = boxIn(hp, hNew), ups = [];
      u.all.forEach(function (r, i) { ups.push(addPath(hSvg, SHAPES.underline(r, rng(11 + i))[0], 2.2)); });
      primed(ups); await drawIn(ups, 250); if (my !== run) return;
      hNote.classList.add("done");
    }
    function heroFinal() {
      run++; hSvg.innerHTML = ""; hp.classList.add("is-edited"); placeHeroNote(); hNote.classList.add("on", "done");
      var u = boxIn(hp, hNew);
      u.all.forEach(function (r, i) { addPath(hSvg, SHAPES.underline(r, rng(11 + i))[0], 2.2, "on"); });
    }
    var heroStarted = false;
    startHero = function () { if (heroStarted) return; heroStarted = true; reduce ? heroFinal() : heroEdit(); };
    $("[data-replay]").addEventListener("click", function () { reduce ? heroFinal() : heroEdit(); });
    addEventListener("resize", function () { if (hp.classList.contains("is-edited")) heroFinal(); });
  }

  /* ── intro: one orchestrated entrance, then the price circle, then the edit ── */
  function intro() {
    body.classList.add("ready");
    var ring = $(".ring");
    setTimeout(function () { ring.classList.add("draw"); }, reduce ? 0 : 650);
    if (hp) (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(startHero);
  }
  requestAnimationFrame(intro);

  /* ── pricing configurator ── */
  var PK = {
    essential: { name: "Essential", price: "29", level: 0, inc: ["Professional résumé"] },
    plus: { name: "Career Plus", price: "49", level: 1, inc: ["Professional résumé", "Cover letter"] },
    complete: { name: "Career Complete", price: "69", level: 2, inc: ["Professional résumé", "Cover letter", "LinkedIn profile assistance"] }
  };
  var cfg = $("[data-cfg]");
  if (cfg) {
    var stage = $(".cfg-stage", cfg), sName = $("[data-sum-name]"), sInc = $("[data-sum-inc]"), sPrice = $("[data-sum-price]"), sCta = $("[data-sum-cta]");
    var tick = '<svg aria-hidden="true"><use href="#tick"/></svg>', prevCount = 1;
    function setPkg(key, user) {
      var p = PK[key];
      stage.dataset.level = p.level; sName.textContent = p.name;
      sInc.innerHTML = p.inc.map(function (t, i) { return "<li" + (user && i >= prevCount ? ' class="add"' : "") + ">" + tick + t + "</li>"; }).join("");
      prevCount = p.inc.length;
      if (sPrice.textContent !== p.price) {
        sPrice.classList.add("flip");
        setTimeout(function () { sPrice.textContent = p.price; sPrice.classList.remove("flip"); }, reduce ? 0 : 150);
      }
      sCta.textContent = "Continue to checkout"; sCta.setAttribute("aria-label", "Continue to checkout with " + p.name + ", $" + p.price); sCta.dataset.pkg = key;
      if (user) track("package_selected", { pkg: key });
    }
    $$('input[name="pkg"]', cfg).forEach(function (r) { r.addEventListener("change", function () { if (r.checked) setPkg(r.value, true); }); });
    var checked = $('input[name="pkg"]:checked', cfg); setPkg(checked ? checked.value : "essential", false);
  }

  /* ── the story: four stages of one résumé ── */
  var story = $("[data-story]");
  if (story) {
    var sp = $(".story-paper", story), sSvg = $(".marks", sp), stepEls = $$(".ss", story), dots = $$(".sd-dot", story);
    var sN = $("[data-sd-n]", story), sNm = $("[data-sd-name]", story), sCap = $("[data-sd-cap]", story);
    var prevB = $("[data-prev]", story), nextB = $("[data-next]", story), wide = matchMedia("(min-width:1040px)");
    var NAMES = ["Your notes", "AI draft", "Personal review", "Finished résumé"];
    var CAPS = [
      "You send your work history. Rough notes are fine.",
      "AI turns your notes into a structured draft.",
      "A person questions vague wording and checks the facts with you.",
      "Corrections resolved. Usually ready in two business days."
    ];
    var cur = -1, storyRun = 0, done = false;
    // Right edge of the rendered text on the visual line at height y (paper coords).
    function route(from, to) {
      var gx = sp.offsetWidth + 2, ty = to[1], ny = from[1];
      return "M" + to[0].toFixed(1) + " " + ty.toFixed(1) + " L" + (gx - 6).toFixed(1) + " " + ty.toFixed(1) +
        " C" + (gx + 4).toFixed(1) + " " + ty.toFixed(1) + " " + (gx + 2).toFixed(1) + " " + ny.toFixed(1) + " " + (from[0] - 2).toFixed(1) + " " + ny.toFixed(1);
    }
    function textEnd(el, y) {
      var keep = sp.style.transform; sp.style.transform = "none";
      var P = sp.getBoundingClientRect(), rg = doc.createRange(); rg.selectNodeContents(el);
      var best = 0; [].forEach.call(rg.getClientRects(), function (q) { var top = q.top - P.top; if (y >= top - 2 && y <= top + q.height + 2) best = Math.max(best, q.right - P.left); });
      sp.style.transform = keep; return best;
    }
    function layoutNotes() {
      var notes = $$(".sn", sp), prevBottom = -Infinity, out = [];
      notes.forEach(function (n, i) {
        var t = $('[data-k="' + n.dataset.for + '"]', sp), b = boxIn(sp, t);
        if (wide.matches) {
          n.style.left = (sp.offsetWidth + 22) + "px"; n.style.right = "auto"; n.style.bottom = "auto";
          var top = Math.max(b.y - 6, prevBottom + 12); n.style.top = top + "px";
          prevBottom = top + n.offsetHeight;
          var lineEnd = textEnd(t.closest(".v-d") || t, b.ey + b.eh / 2);
          if (t.dataset.markS === "circle") lineEnd = Math.max(lineEnd, b.ex + 7);
          out.push({ n: n, b: b, from: [sp.offsetWidth + 16, top + 12], to: [lineEnd + 8, b.ey + b.eh / 2] });
        } else {
          n.style.left = n.style.right = n.style.top = n.style.bottom = "";
          out.push({ n: n, b: b, num: i + 1 });
        }
      });
      return out;
    }
    async function drawReview(my) {
      sSvg.innerHTML = "";
      var items = layoutNotes(), R = rng(21);
      for (var i = 0; i < items.length; i++) {
        var it = items[i], kind = $('[data-k="' + it.n.dataset.for + '"]', sp).dataset.markS, paths = [];
        SHAPES[kind](it.b, R).forEach(function (d, j) { paths.push(addPath(sSvg, d, j ? 1.6 : 2)); });
        if (it.from) paths.push(addPath(sSvg, route(it.from, it.to), 1.2));
        if (it.num) {
          var tx = doc.createElementNS(NS, "text"); tx.setAttribute("x", sp.offsetWidth - 16); tx.setAttribute("y", it.b.y + Math.min(it.b.h, 18) / 2 + 4); tx.setAttribute("class", "mnum");
          tx.textContent = it.num; sSvg.appendChild(tx);
          it.n.dataset.num = it.num;
        }
        primed(paths); await drawIn(paths, 90); if (my !== storyRun) return;
        it.n.classList.add("on");
        await wait(120); if (my !== storyRun) return;
      }
    }
    function setStage(n, user) {
      n = Math.max(0, Math.min(3, n));
      if (n === cur) return; cur = n; var my = ++storyRun;
      sp.dataset.s = n;
      sN.textContent = n + 1; sNm.textContent = NAMES[n]; sCap.textContent = CAPS[n];
      dots.forEach(function (d, i) { if (i === n) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
      stepEls.forEach(function (s, i) { s.classList.toggle("on", i === n); });
      prevB.disabled = n === 0; nextB.disabled = n === 3;
      $$(".sn", sp).forEach(function (x) { x.classList.remove("on"); });
      sSvg.innerHTML = "";
      if (n === 2) setTimeout(function () { if (my === storyRun) drawReview(my); }, reduce ? 0 : 380);
      if (n === 3 && !done) { done = true; track("signature_interaction_completed", { via: user ? "control" : "scroll" }); }
    }
    function go(n) {
      if (wide.matches) { var s = stepEls[n]; s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
      setStage(n, true);
    }
    $$("[data-go]", story).forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.go); }); });
    prevB.addEventListener("click", function () { setStage(cur - 1, true); });
    nextB.addEventListener("click", function () { setStage(cur + 1, true); });
    // swipe on the document (phones)
    var x0 = null;
    sp.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sp.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 44) setStage(cur + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    var sio = new IntersectionObserver(function (es) {
      if (!wide.matches) return;
      es.forEach(function (e) { if (e.isIntersecting) setStage(stepEls.indexOf(e.target), false); });
    }, { rootMargin: "-46% 0px -46% 0px" });
    stepEls.forEach(function (s) { sio.observe(s); });
    setStage(0, false);
    addEventListener("resize", function () { if (cur === 2) { storyRun++; $$(".sn", sp).forEach(function (x) { x.classList.add("on"); }); var my = storyRun; sSvg.innerHTML = ""; var items = layoutNotes(), R = rng(21); items.forEach(function (it) { var kind = $('[data-k="' + it.n.dataset.for + '"]', sp).dataset.markS; SHAPES[kind](it.b, R).forEach(function (d, j) { addPath(sSvg, d, j ? 1.6 : 2, "on"); }); if (it.from) addPath(sSvg, route(it.from, it.to), 1.2, "on"); }); } });
  }

  /* ── try one line ── */
  var EX = [
    ["Responsible for helping customers.", "Helping how? Name the tasks.", "Helped customers find products, resolve order issues and complete returns at the service desk.", "Specific tasks show an employer what you actually did."],
    ["Did front desk stuff at a clinic.", "Which front-desk duties?", "Checked in patients, verified insurance details and scheduled follow-up appointments at a family clinic.", "Clinic duties in the clinic’s own words tell a manager you already know the workflow."],
    ["Helped with office work.", "What did the office rely on you for?", "Managed the shared calendar, ordered office supplies and kept client files up to date.", "Words like “managed” and “kept” show you were trusted with the job."],
    ["Worked as a server.", "Say what the job involved.", "Served guests in a busy dining room, handled payments and trained new servers on the menu.", "It turns a job title into skills another employer can use."],
    ["Did HVAC work.", "Which systems, and what did you do?", "Installed and serviced residential heating and air-conditioning systems, including diagnostics and repairs.", "Naming the systems and the tasks speaks the same language as trade job postings."],
    ["No real work experience.", "School and volunteer work count.", "Organized a school food drive, kept donation records and coordinated volunteer shifts.", "Responsibility counts, even when it wasn’t a paid job."],
    ["Retail manager looking for an office job.", "Lead with what carries over.", "Managed staff schedules, budgets and vendor orders: skills that carry straight into office operations.", "Transferable skills come first, so the reader sees the fit right away."]
  ];
  var tryF = $("[data-try]");
  if (tryF) {
    var exEls = { o: $('[data-ex="o"]'), q: $('[data-ex="q"]'), n: $('[data-ex="n"]'), w: $('[data-ex="w"]') };
    $$("input", tryF).forEach(function (r) {
      r.addEventListener("change", function () {
        var e = EX[+r.value], els = [exEls.o, exEls.q, exEls.n, exEls.w];
        els.forEach(function (x) { x.classList.add("swap"); });
        setTimeout(function () {
          exEls.o.textContent = e[0]; exEls.q.textContent = e[1]; exEls.n.textContent = e[2]; exEls.w.textContent = e[3];
          els.forEach(function (x) { x.classList.remove("swap"); });
        }, reduce ? 0 : 170);
      });
    });
  }

  /* ── sample résumés: scaled previews, phone carousel, full reader ── */
  var gal = $("[data-gal]");
  if (gal) {
    var track$ = $("[data-gal-track]", gal), cards = $$(".gx", gal), pos = $("[data-gal-pos]", gal);
    function scalePreviews() { $$(".gx-p").forEach(function (p) { p.style.setProperty("--gs", (p.clientWidth / 612).toFixed(4)); }); }
    if ("ResizeObserver" in window) new ResizeObserver(scalePreviews).observe(track$); else addEventListener("resize", scalePreviews);
    scalePreviews();
    function nearest() {
      var mid = track$.scrollLeft + track$.clientWidth / 2, best = 0, bd = Infinity;
      cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    track$.addEventListener("scroll", function () { pos.textContent = nearest() + 1; }, { passive: true });
    function slide(n) { var c = cards[Math.max(0, Math.min(cards.length - 1, n))]; track$.scrollTo({ left: c.offsetLeft - (track$.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" }); }
    $("[data-gal-prev]", gal).addEventListener("click", function () { slide(nearest() - 1); });
    $("[data-gal-next]", gal).addEventListener("click", function () { slide(nearest() + 1); });

    var vw = $("[data-vw]"), vDocs = $$(".vw-doc", vw), vTitle = $("[data-vw-title]", vw), vPos = $("[data-vw-pos]", vw), vBody = $("[data-vw-body]", vw), vi = 0, vFrom = null;
    var titles = cards.map(function (c) { return $(".gx-c b", c).textContent; });
    function show(i) {
      vi = (i + vDocs.length) % vDocs.length;
      vDocs.forEach(function (d, j) { d.hidden = j !== vi; });
      vTitle.textContent = titles[vi]; vPos.textContent = (vi + 1) + " / " + vDocs.length; vBody.scrollTop = 0;
    }
    function openV(i) { vFrom = doc.activeElement; vw.hidden = false; vw.classList.add("is-open"); body.classList.add("lock"); updateBar(); show(i); vBody.focus(); track("resume_example_opened", { sample: i }); }
    function closeV() { vw.hidden = true; vw.classList.remove("is-open"); body.classList.remove("lock"); updateBar(); if (vFrom) vFrom.focus(); }
    $$("[data-open]").forEach(function (b) { b.addEventListener("click", function () { openV(+b.dataset.open); }); });
    $("[data-vw-close]", vw).addEventListener("click", closeV);
    $("[data-vw-prev]", vw).addEventListener("click", function () { show(vi - 1); });
    $("[data-vw-next]", vw).addEventListener("click", function () { show(vi + 1); });
    vw.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeV();
      else if (e.key === "ArrowRight") show(vi + 1);
      else if (e.key === "ArrowLeft") show(vi - 1);
      trap(vw, e);
    });
  }

  /* ── FAQ ── */
  $$("[data-faq] details").forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) track("faq_opened", { q: $("summary", d).textContent }); }); });

  /* ── pricing seen (once) ── */
  var pv = $("[data-track-view]");
  if (pv) { var pio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { track(pv.dataset.trackView); pio.disconnect(); } }, { threshold: .3 }); pio.observe(pv); }

  /* ── phone action bar: after the hero, out of the way of pricing, the end and overlays ── */
  var bar = $("[data-sbar]"), zone = { hero: true, pricing: false, end: false, ft: false };
  function updateBar() { if (bar) bar.classList.toggle("on", !zone.hero && !zone.pricing && !zone.end && !zone.ft && !body.classList.contains("lock")); }
  [["hero", ".hero"], ["pricing", "#pricing"], ["end", ".end"], ["ft", ".ft"]].forEach(function (z) {
    var el = $(z[1]); if (!el) return;
    new IntersectionObserver(function (es) { zone[z[0]] = es[0].isIntersecting; updateBar(); }, { threshold: 0 }).observe(el);
  });

  /* ── reveals: a few blocks arrive once; content is never hidden without script ── */
  if (!reduce && "IntersectionObserver" in window) {
    var rvs = $$(".why-l,.ledger li,.kit,.ex,.joe-t,.joe-p,.faq-a");
    rvs.forEach(function (el, i) { el.classList.add("rv"); if (el.matches(".ledger li")) el.style.transitionDelay = (i % 3) * 80 + "ms"; });
    var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("rv-in"); rio.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    rvs.forEach(function (el) { rio.observe(el); });
  }
  // closing marks draw when seen
  var endPens = $$(".end .pen");
  var eio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setTimeout(function () { e.target.classList.add("draw"); }, reduce ? 0 : 250); eio.unobserve(e.target); } }); }, { threshold: .6 });
  endPens.forEach(function (p) { eio.observe(p); });
})();
