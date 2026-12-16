// Cinder Sites: small, no dependencies. Transform/opacity only.
(function () {
  var d = document, root = d.documentElement;
  root.classList.add("js");

  // Phone mockups from templates
  d.querySelectorAll(".phone-slot").forEach(function (slot) {
    var t = d.getElementById("t-" + slot.getAttribute("data-phone"));
    if (t) slot.appendChild(t.content.cloneNode(true));
  });

  // Arrivals, once
  var els = d.querySelectorAll(".rise");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });

  // Nav hairline + phone dock (one read per frame)
  var top = d.querySelector(".top"), dock = d.querySelector(".dock"), heroCta = d.querySelector(".hero .cta"), final = d.querySelector(".final");
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var pastHero = heroCta.getBoundingClientRect().bottom < 0;
    var atEnd = final.getBoundingClientRect().top < vh * 0.85;
    top.classList.toggle("s", y > 4);
    var show = pastHero && !atEnd;
    dock.classList.toggle("on", show);
    dock.setAttribute("aria-hidden", show ? "false" : "true");
    dock.querySelector("a").tabIndex = show ? 0 : -1;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // VSL: swap poster for the video once Sam's file exists (set data-src on .vsl-play)
  var play = d.querySelector(".vsl-play");
  play.addEventListener("click", function () {
    var src = play.getAttribute("data-src");
    if (!src) { var s = d.querySelector(".soon"); s.hidden = false; return; }
    var v = d.createElement("video");
    v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.style.cssText = "position:absolute;inset:0;width:100%;height:100%;background:#000";
    play.appendChild(v);
  });
})();
