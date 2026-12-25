/* Homepage shell: the drawer, the right rail, and the tabs that drive the product window. */
(function () {
  var sd = document.getElementById("bks"), m = document.querySelector(".bkt-m"), s = document.querySelector(".bks-s"), wide = matchMedia("(min-width:1180px)"), rest = [document.querySelector("main"), document.querySelector("footer.fo"), document.querySelector(".bkt")];
  function set(o) {
    if (o === sd.classList.contains("open")) return;
    m.setAttribute("aria-expanded", o); rest.forEach(function (e) { if (e) e.inert = o; }); document.documentElement.style.overflow = o ? "hidden" : "";
    if (o) { s.hidden = false; s.offsetWidth; s.classList.add("open"); sd.classList.add("open"); sd.querySelector(".bks-x").focus({ preventScroll: true }); }
    else { s.classList.remove("open"); sd.classList.remove("open"); setTimeout(function () { if (!sd.classList.contains("open")) s.hidden = true; }, 340); if (!wide.matches) m.focus({ preventScroll: true }); }
  }
  m.onclick = function () { set(true); }; s.onclick = sd.querySelector(".bks-x").onclick = function () { set(false); };
  addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); }); wide.addEventListener("change", function () { set(false); });
  sd.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });

  var hero = document.querySelector(".bh"), rr = document.querySelector(".bkr");
  new IntersectionObserver(function (e) { rr.classList.toggle("off", !e[0].isIntersecting); }, { rootMargin: "-200px 0px 0px" }).observe(hero);

  var f = hero.querySelector("iframe"), b = [].slice.call(hero.querySelectorAll(".bh-g button")), run;
  b.forEach(function (x, i) { x.onclick = function () { f.contentWindow.postMessage({ cinderGo: i }, location.origin); }; });
  addEventListener("message", function (e) {
    var d = e.data; if (e.source !== f.contentWindow || !d) return;
    if (d.cinderHero) f.style.height = d.cinderHero + "px";
    if (d.cinderTab == null) return;
    b.forEach(function (x, i) { x.setAttribute("aria-pressed", i === d.cinderTab); });
    if (run) run.cancel(); var a = d.on / d.ms;
    run = b[d.cinderTab].querySelector("i").animate([{ transform: "scaleX(" + a + ")" }, { transform: "scaleX(1)" }], { duration: Math.max(1, d.ms - d.on), fill: "forwards" }); if (!d.playing) run.pause();
  });
})();
