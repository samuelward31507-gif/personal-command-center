(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Hero: one résumé moving through review. Plays once, then stays. */
  var demo = $("#demo");
  if (demo) {
    var steps = $$(".steps li", demo), lines = $$(".lines li[data-l]", demo),
        notes = $$(".note", demo), n = $("[data-n]", demo), rc = $("[data-rc]", demo),
        ok = $(".ok", demo), st = $("[data-st]", demo), replay = $("[data-replay]", demo),
        timers = [];

    function stepState(done, active) {
      steps.forEach(function (li, i) {
        li.classList.toggle("d", i < done);
        li.classList.toggle("a", i === active);
      });
    }
    function reset() {
      timers.forEach(clearTimeout); timers = [];
      stepState(2, 2);
      lines.forEach(function (l) { l.className = ""; });
      notes.forEach(function (c) { c.className = "note"; });
      n.textContent = "0"; rc.textContent = "0 notes";
      ok.classList.remove("on"); st.textContent = "In review"; st.classList.remove("done");
      replay.classList.remove("show");
    }
    function finish() {
      lines.forEach(function (l) { l.className = "c x f"; });
      notes.forEach(function (c) { c.className = "note in"; });
      n.textContent = "3"; rc.textContent = "3 notes";
      ok.classList.add("on"); stepState(4, -1);
      st.textContent = "Ready"; st.classList.add("done");
      replay.classList.add("show");
    }
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function play() {
      reset();
      [0, 1, 2].forEach(function (i) {
        var t = 700 + i * 1500;
        at(t, function () {
          notes.forEach(function (c) { c.classList.remove("hot"); });
          notes[i].classList.add("in", "hot");
          lines[i].classList.add("c");
          rc.textContent = (i + 1) + (i ? " notes" : " note");
        });
        at(t + 800, function () {
          lines[i].classList.add("x");
          n.textContent = String(i + 1);
        });
        at(t + 2000, function () { lines[i].classList.add("f"); });
      });
      at(5300, function () {
        notes.forEach(function (c) { c.classList.remove("hot"); });
        ok.classList.add("on"); stepState(3, 3);
      });
      at(6100, function () {
        stepState(4, -1); st.textContent = "Ready"; st.classList.add("done");
        replay.classList.add("show");
      });
    }
    replay.addEventListener("click", function () { reduce ? finish() : play(); });
    if (reduce) finish();
    else {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); play(); }
      }, { threshold: 0.35 });
      io.observe(demo);
    }
  }

  /* One line, five kinds of work. Examples written for this page. */
  var ex = [
    ["Responsible for helping customers.", "Helped 150+ shoppers a day find products and fix order problems at the service desk.", "A number and a place. Now a hiring manager can picture the job."],
    ["Worked in shipping and receiving.", "Checked in and put away 30+ inbound pallets a shift, matched against every packing slip.", "Volume and accuracy: the two things a warehouse lead hires for."],
    ["Did data entry and filing.", "Kept 2,000+ client records current and cleared a three-week filing backlog in my first month.", "It shows the result, not just the task."],
    ["Took care of patients.", "Cared for 8–10 patients a shift on a busy med-surg floor: vitals, mobility help and charting.", "Specific duties tell them you can start on day one."],
    ["Was a server.", "Served 40+ tables a night in a 120-seat restaurant and trained four new servers.", "Pace and trust. You handled volume, and they trusted you to train others."]
  ];
  var tabs = $$(".tabs button"), o = $("[data-o]"), n2 = $("[data-n2]"), w = $("[data-w]");
  function show(k) {
    tabs.forEach(function (b, i) { b.setAttribute("aria-selected", i === k ? "true" : "false"); b.tabIndex = i === k ? 0 : -1; });
    var els = [o, n2, w];
    els.forEach(function (e) { e.classList.add("fade"); });
    setTimeout(function () {
      o.textContent = ex[k][0]; n2.textContent = ex[k][1]; w.textContent = ex[k][2];
      els.forEach(function (e) { e.classList.remove("fade"); });
    }, reduce ? 0 : 180);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { show(i); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var j = (i + d + tabs.length) % tabs.length; tabs[j].focus(); show(j);
    });
    b.tabIndex = i ? -1 : 0;
  });

  /* How it works: the side list follows the step on screen. */
  var navItems = $$(".how-n li"), secs = $$(".hs");
  if (navItems.length && secs.length) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = secs.indexOf(e.target);
        navItems.forEach(function (li, j) { li.classList.toggle("on", i === j); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { io2.observe(s); });
  }

  /* Phone: a booking bar once the hero is gone, hidden at the closing section. */
  var bar = $(".sbar"), hero = $(".hero-t"), close = $(".cl");
  if (bar && hero && close) {
    var past = false, atEnd = false;
    function upd() { bar.classList.toggle("on", past && !atEnd); }
    new IntersectionObserver(function (es) { past = !es[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (es) { atEnd = es[0].isIntersecting; upd(); }).observe(close);
  }

  /* Close the phone menu after a tap. */
  $$(".mm-p a").forEach(function (a) { a.addEventListener("click", function () { $(".mm").removeAttribute("open"); }); });
})();
