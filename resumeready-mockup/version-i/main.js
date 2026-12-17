(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Hero: one line of a sample résumé is struck out, rewritten and reviewed. Two rounds, then it rests. */
  var lines = [
    ["Responsible for scheduling.", "Ran scheduling for a 38-person team.", "Say how many. A number makes it real."],
    ["Helped with training new hires.", "Trained 25 new cashiers in two seasons.", "“Helped” hides it. You ran the training."],
    ["Handled customer complaints.", "Resolved 30+ customer issues a day.", "Show the volume, then how you handled it."]
  ];
  var rw = $("#rw");
  if (rw) {
    var oP = $(".rw-o", rw), oS = $("[data-o]", rw), nP = $(".rw-n", rw), nS = $("[data-n]", rw),
        bub = $(".bub", rw), cT = $("[data-c]", rw), r = $(".rw-r", rw), idx = $("[data-i]", rw), timers = [];
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    function still(k) {
      oS.textContent = lines[k][0]; nS.textContent = lines[k][1]; cT.textContent = lines[k][2];
      oP.classList.add("st"); nP.classList.add("on"); bub.classList.add("on"); r.classList.add("on");
      idx.textContent = "Line " + (k + 1) + " of 3";
    }
    function one(k, t0) {
      at(t0, function () {
        oP.style.opacity = 1; nP.style.opacity = 1;
        oP.classList.remove("st"); nP.classList.remove("on"); r.classList.remove("on"); bub.classList.remove("on");
        oS.textContent = lines[k][0]; nS.textContent = ""; cT.textContent = lines[k][2];
        idx.textContent = "Line " + (k + 1) + " of 3";
      });
      at(t0 + 500, function () { bub.classList.add("on"); });
      at(t0 + 1300, function () { oP.classList.add("st"); });
      var txt = lines[k][1], step = 30, tS = t0 + 1900;
      for (var i = 1; i <= txt.length; i++) (function (i) { at(tS + i * step, function () { nS.textContent = txt.slice(0, i); }); })(i);
      var tE = tS + txt.length * step;
      at(tE + 100, function () { nP.classList.add("on"); });
      at(tE + 600, function () { r.classList.add("on"); });
      return tE + 3000;
    }
    if (reduce) still(0);
    else {
      var t = 600;
      for (var round = 0; round < 2; round++) for (var k = 0; k < 3; k++) {
        var next = one(k, t);
        if (!(round === 1 && k === 2)) at(next - 400, function () { nP.style.opacity = 0; bub.classList.remove("on"); r.classList.remove("on"); });
        t = next;
      }
      at(t, function () { still(0); });
    }
  }

  /* Try a line. Examples written for this page. */
  var ex = [
    ["Responsible for helping customers.", "Helped 150+ shoppers a day find products and fix order problems at the service desk.", "A number and a place. Now a hiring manager can picture the job."],
    ["Worked in shipping and receiving.", "Checked in and put away 30+ inbound pallets a shift, matched against every packing slip.", "Volume and accuracy: the two things a warehouse lead hires for."],
    ["Did data entry and filing.", "Kept 2,000+ client records current and cleared a three-week filing backlog in my first month.", "It shows the result, not just the task."],
    ["Took care of patients.", "Cared for 8–10 patients a shift on a busy med-surg floor: vitals, mobility help and charting.", "Specific duties tell them you can start on day one."],
    ["Was a server.", "Served 40+ tables a night in a 120-seat restaurant and trained four new servers.", "Pace and trust. You handled volume, and they trusted you to train others."]
  ];
  var chips = $$(".chips button"), eo = $("[data-eo]"), en = $("[data-en]"), ew = $("[data-ew]");
  function show(k) {
    chips.forEach(function (b, i) { b.setAttribute("aria-selected", i === k ? "true" : "false"); b.tabIndex = i === k ? 0 : -1; });
    [eo, en, ew].forEach(function (e) { e.classList.add("fade"); });
    setTimeout(function () {
      eo.textContent = ex[k][0]; en.textContent = ex[k][1]; ew.textContent = ex[k][2];
      [eo, en, ew].forEach(function (e) { e.classList.remove("fade"); });
    }, reduce ? 0 : 200);
  }
  chips.forEach(function (b, i) {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener("click", function () { show(i); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var j = (i + d + chips.length) % chips.length; chips[j].focus(); show(j);
    });
  });


  /* Package builder: packages stack, so LinkedIn help brings the cover letter with it. */
  var bl = $(".bd-l");
  if (bl) {
    var cl = $('[data-opt="cl"]'), li = $('[data-opt="li"]'), st = { cl: false, li: false };
    var pk = $("[data-pk]"), inc = $("[data-inc]"), pr = $("[data-pr]"), buy = $("[data-buy]");
    var P = {
      0: ["Essential", "29", "Professional résumé", "#buy-essential"],
      1: ["Career Plus", "49", "Professional résumé and cover letter", "#buy-plus"],
      2: ["Career Complete", "69", "Professional résumé, cover letter and LinkedIn profile help", "#buy-complete"]
    };
    function render() {
      var lvl = st.li ? 2 : st.cl ? 1 : 0, d = P[lvl];
      [[cl, st.cl], [li, st.li]].forEach(function (x) { x[0].classList.toggle("on", x[1]); x[0].setAttribute("aria-pressed", x[1]); });
      bl.classList.toggle("cl-on", st.cl); bl.classList.toggle("li-on", st.li);
      if (pr.textContent !== d[1]) {
        pr.classList.add("flip");
        setTimeout(function () { pr.textContent = d[1]; pr.classList.remove("flip"); }, reduce ? 0 : 160);
      }
      pk.textContent = d[0]; inc.textContent = d[2];
      var lip = $("[data-lip]"); if (lip) lip.textContent = st.cl ? "+$20" : "+$40"; buy.textContent = "Choose " + d[0]; buy.setAttribute("href", d[3]);
    }
    cl.addEventListener("click", function () { st.cl = !st.cl; if (!st.cl) st.li = false; render(); });
    li.addEventListener("click", function () { st.li = !st.li; if (st.li) st.cl = true; render(); });
    render();
  }


  /* Pen marks outside the story draw once when they come into view. */
  var pens = $$(".pen").filter(function (e) { return !e.closest(".stage"); });
  if (reduce) pens.forEach(function (e) { e.classList.add("draw"); });
  else {
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; pio.unobserve(el);
        setTimeout(function () { el.classList.add("draw"); }, el.classList.contains("p-arrow") ? 1600 : 500);
      });
    }, { threshold: 0.6 });
    pens.forEach(function (e) { pio.observe(e); });
  }

  /* The story: one sample résumé, four stages, set by whichever step is in the middle of the screen. */
  var stage = $(".stage"), pg = $(".pg"), steps = $$(".ss");
  if (stage && pg && steps.length) {
    var mk1 = $(".mk1", pg), mk2 = $(".mk2", pg), mn1 = $(".mn1", pg), mn2 = $(".mn2", pg), m1 = $(".m1", pg), m2 = $(".m2", pg), sw = $(".stage-w");
    var wide = matchMedia("(min-width: 980px)");
    function fit() {
      if (wide.matches) { pg.style.removeProperty("--sc"); return; }
      var sc = Math.min(1, (sw.clientWidth - 8) / 460, (sw.clientHeight - 16) / 560);
      pg.style.setProperty("--sc", sc.toFixed(3));
    }
    function place() {
      var P = pg.getBoundingClientRect(), k = P.width / pg.offsetWidth;
      function box(el) { var r = el.getBoundingClientRect(); return { l: (r.left - P.left) / k, t: (r.top - P.top) / k, w: r.width / k, h: r.height / k }; }
      var a = box(m1), b = box(m2);
      Object.assign(mk1.style, { left: a.l - 10 + "px", top: a.t - 5 + "px", width: a.w + 20 + "px", height: a.h + 10 + "px" });
      Object.assign(mk2.style, { left: b.l - 2 + "px", top: b.t + b.h - 1 + "px", width: b.w + 4 + "px", height: "10px" });
      if (wide.matches) {
        Object.assign(mn1.style, { left: "478px", top: a.t - 4 + "px" });
        Object.assign(mn2.style, { left: "478px", top: b.t + 18 + "px" });
      } else {
        Object.assign(mn1.style, { left: "40px", top: "420px" });
        Object.assign(mn2.style, { left: "40px", top: "468px" });
      }
    }
    function set(n) {
      if (stage.dataset.s === String(n)) return;
      stage.dataset.s = n;
      var names = ["Your notes", "AI draft", "Marked up by a person", "Final, reviewed"];
      $("[data-stg]").textContent = (n + 1) + " of 4"; $("[data-stn]").textContent = names[n];
      steps.forEach(function (x, i) { x.classList.toggle("on", i === n); });
      [mk1, mk2].forEach(function (m) { m.classList.remove("draw"); });
      if (n === 2) {
        setTimeout(function () {
          place();
          mk1.classList.add("draw");
          setTimeout(function () { mk2.classList.add("draw"); }, reduce ? 0 : 450);
        }, reduce ? 0 : 350);
      }
    }
    fit(); addEventListener("resize", function () { fit(); if (stage.dataset.s === "2") place(); });
    stage.dataset.s = "x"; set(0);
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); });
    }, { rootMargin: wide.matches ? "-48% 0px -48% 0px" : "-66% 0px -30% 0px" });
    steps.forEach(function (x) { sio.observe(x); });
  }

  /* Section content arrives once as you reach it. */
  if (!reduce) {
    var rvs = $$(".smpl-h,.sg,.cmp-h,.cmp-t,.story-h,.bd-h,.bd-g,.kit,.try-g,.ow-c,.faq .h2,.qa,.cl-c");
    rvs.forEach(function (e) { e.classList.add("rv0"); });
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("rv1"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    rvs.forEach(function (e) { rio.observe(e); });
  }

  /* Mockup only: links that go to Stripe, email or the samples page say where they'd go. */
  var toast = $(".toast"), tt;
  var msg = { stripe: "In the live site, this opens secure Stripe checkout.", email: "In the live site, this opens an email to Joseph.", samples: "In the live site, this opens the sample résumés page." };
  $$("[data-demo]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); toast.textContent = msg[a.dataset.demo]; toast.classList.add("on");
      clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2600);
    });
  });

  /* Phone booking bar: after the hero, hidden at the closing section. */
  var bar = $(".sbar"), hero = $(".hero"), closeSec = $(".cl");
  if (bar && hero && closeSec) {
    var past = false, end = false;
    var upd = function () { bar.classList.toggle("on", past && !end); };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (e) { end = e[0].isIntersecting; upd(); }).observe(closeSec);
  }
  $$(".mm-p a").forEach(function (a) { a.addEventListener("click", function () { $(".mm").removeAttribute("open"); }); });
})();
