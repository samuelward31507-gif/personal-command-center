/* Runs the diagrams that play (tools/macro/plays.js). Starts when half of it is on screen, plays once, rests on the last frame. Nothing moves the page: every line already has its place. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, AT = [0, 700, 2000, 3500, 4800, 5900, 7600, 8300];
  [].forEach.call(document.querySelectorAll("[data-play]"), function (f) {
    var q = function (s) { return f.querySelector(s); }, B = [].slice.call(f.querySelectorAll(".py-k button")), n = q(".py-n"), h = q(".py-h"), T = [], last = AT.length - 1;
    var set = function (s) { f.dataset.s = s; [].forEach.call(f.querySelectorAll("[data-at]"), function (e) { e.classList.toggle("in", s >= +e.dataset.at); }); };
    var pick = function (b) { B.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); h.textContent = b.dataset.t; };
    var stop = function () { T.forEach(clearTimeout); T = []; };
    B.forEach(function (b) { b.onclick = function () { stop(); n.textContent = 6; pick(b); var done = +f.dataset.s === last; set(6); T.push(setTimeout(function () { set(last); }, still ? 0 : done ? 260 : 600)); }; });
    set(last); if (still) return;
    B.forEach(function (x) { x.setAttribute("aria-pressed", false); }); n.textContent = 0; set(0);
    new IntersectionObserver(function (e, o) {
      if (!e[e.length - 1].isIntersecting) return; o.disconnect();
      AT.forEach(function (t, s) { if (s) T.push(setTimeout(function () { if (s === 6) pick(B[0]); set(s); }, t)); });
      for (var i = 1; i < 7; i++) (function (i) { T.push(setTimeout(function () { n.textContent = i; }, 700 + i * 200)); })(i);
    }, { threshold: .5 }).observe(f);
  });
})();
