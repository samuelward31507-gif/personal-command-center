/* Videos play on their own: every <video> on the page starts, muted, when it scrolls into view and pauses when it leaves.
   Skip a video with data-noauto (e.g. Sam's talking video, which should only play with sound when someone presses play).
   With reduced motion turned on, videos stay on their poster and can be played by hand. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.35) start(v);
      else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.35, 0.6] }) : null;

  function start(v) {
    if (v.preload === "none") v.preload = "auto";
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  function bind(v) {
    if (v.hasAttribute("data-noauto") || v.__autoplay) return;
    v.__autoplay = true;
    // iPhone Safari and Android Chrome only autoplay when muted and inline.
    v.muted = true; v.defaultMuted = true; v.setAttribute("muted", "");
    v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.loop = true;
    if (!v.getAttribute("preload") || v.getAttribute("preload") === "none") v.preload = "metadata";
    v.removeAttribute("autoplay");
    if (reduce) { v.pause(); return; }
    if (io) io.observe(v); else start(v);
  }

  function scan() { [].forEach.call(document.querySelectorAll("video"), bind); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan); else scan();
  // Videos added later (e.g. by other scripts) get the same treatment.
  if ("MutationObserver" in window) new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  // Resume after the tab comes back.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden || reduce) return;
    [].forEach.call(document.querySelectorAll("video"), function (v) {
      if (!v.__autoplay) return;
      var r = v.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (r.height && vis / r.height >= 0.35) start(v);
    });
  });
})();
