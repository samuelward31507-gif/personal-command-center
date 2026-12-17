(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Hero: a weak line is struck out and rewritten. Sample lines. Two rounds, then it rests. */
  var lines = [
    ["Responsible for scheduling.", "Ran scheduling for a 40-person team."],
    ["Helped with training new hires.", "Trained 25 new cashiers in two seasons."],
    ["Handled customer complaints.", "Resolved 30+ customer issues a day."]
  ];
  var rw = $("#rw");
  if (rw) {
    var oP = $(".rw-o", rw), oS = $("[data-o]", rw), nP = $(".rw-n", rw), nS = $("[data-n]", rw),
        r = $(".rw-r", rw), idx = $("[data-i]", rw), timers = [];
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    function still(k) {
      oS.textContent = lines[k][0]; nS.textContent = lines[k][1];
      oP.classList.add("st"); nP.classList.add("on"); r.classList.add("on");
      idx.textContent = (k + 1) + " / 3 sample lines";
    }
    function one(k, t0) {
      at(t0, function () {
        oP.style.opacity = 1; nP.style.opacity = 1;
        oP.classList.remove("st"); nP.classList.remove("on"); r.classList.remove("on");
        oS.textContent = lines[k][0]; nS.textContent = "";
        idx.textContent = (k + 1) + " / 3 sample lines";
      });
      at(t0 + 600, function () { oP.classList.add("st"); });
      var txt = lines[k][1], step = 26, tStart = t0 + 1200;
      for (var i = 1; i <= txt.length; i++) (function (i) {
        at(tStart + i * step, function () { nS.textContent = txt.slice(0, i); });
      })(i);
      var tEnd = tStart + txt.length * step;
      at(tEnd + 100, function () { nP.classList.add("on"); });
      at(tEnd + 700, function () { r.classList.add("on"); });
      return tEnd + 3200;
    }
    if (reduce) still(0);
    else {
      var t = 300;
      for (var round = 0; round < 2; round++) for (var k = 0; k < 3; k++) {
        var next = one(k, t);
        if (!(round === 1 && k === 2)) at(next - 400, function () { oP.style.opacity = 0; nP.style.opacity = 0; r.classList.remove("on"); });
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

  /* Phone booking bar: after the hero, hidden at the closing section. */
  var bar = $(".sbar"), hero = $(".hero"), cl = $(".cl");
  if (bar && hero && cl) {
    var past = false, end = false;
    var upd = function () { bar.classList.toggle("on", past && !end); };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (e) { end = e[0].isIntersecting; upd(); }).observe(cl);
  }
  $$(".mm-p a").forEach(function (a) { a.addEventListener("click", function () { $(".mm").removeAttribute("open"); }); });
})();
