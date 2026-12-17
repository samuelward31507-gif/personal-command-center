/* /sites — page behaviour: entrance, header line, videos that only play on screen, optional hero video (VSL), click tracking. */
(function () {
  var doc = document, root = doc.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // One entrance on load.
  requestAnimationFrame(function () { doc.body.classList.add("ready"); });

  // Header gets its hairline once the page moves.
  var hd = doc.querySelector("[data-hd]");
  if (hd) {
    var onScroll = function () { hd.classList.toggle("is-s", scrollY > 8); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // Hero video from Sam (VSL): set data-vsl on .hero-m to turn it on. Until then the work plays in the hero.
  var hm = doc.querySelector(".hero-m");
  if (hm && hm.getAttribute("data-vsl")) {
    var box = doc.createElement("div"); box.className = "vsl";
    var v = doc.createElement("video");
    v.src = hm.getAttribute("data-vsl"); v.controls = true; v.playsInline = true; v.preload = "metadata";
    if (hm.getAttribute("data-vsl-poster")) v.poster = hm.getAttribute("data-vsl-poster");
    v.setAttribute("aria-label", "A short video from Sam about websites for your business");
    v.addEventListener("play", function () { if (window.cinderTrack) window.cinderTrack("click", { label: "Sites: video played" }); }, { once: true });
    box.appendChild(v); hm.appendChild(box); hm.setAttribute("data-vsl-on", "");
  }

  // Muted walkthroughs play only while on screen (and never with reduced motion).
  var vids = [].slice.call(doc.querySelectorAll("video[data-auto]"));
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.12 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // Click tracking through the site's existing analytics, when present.
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-track]");
    if (a && window.cinderTrack) window.cinderTrack("click", { label: a.getAttribute("data-track") });
  });
  doc.querySelectorAll(".faq-l details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open && window.cinderTrack) window.cinderTrack("click", { label: "Sites FAQ: " + d.querySelector("summary").textContent }); });
  });
})();
