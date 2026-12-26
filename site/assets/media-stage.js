/* MediaStage: any frame marked data-video-slot="<slot>" shows its film when these files exist:
     /assets/video/<slot>.mp4   (required)   /assets/video/<slot>.webm   (smaller, tried first)   /assets/video/<slot>.webp   (the still)
   Until then it shows the working screen that is already in it. Dropping the files in is the whole job: no page needs editing.
   A longer film with sound goes in /assets/video/<slot>-watch.mp4. Then a quiet "Watch" button appears by that frame and opens it large.
   The film plays only while it is on screen, muted. With reduced motion only the still shows. */
(function () {
  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, DIR = "/assets/video/";
  var there = function (u, kind) { return fetch(u, { method: "HEAD" }).then(function (r) { return r.ok && (r.headers.get("content-type") || "").indexOf(kind) === 0; }, function () { return false; }); };
  function fill(box) {
    var n = box.dataset.videoSlot; if (!/^[a-z0-9-]+$/.test(n)) return;
    there(DIR + n + ".mp4", "video/").then(function (yes) {
      if (!yes) return;
      return Promise.all([there(DIR + n + ".webm", "video/"), there(DIR + n + ".webp", "image/")]).then(function (has) {
        if (CALM && !has[1]) return; // no still to show, so the screen stays
        var v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = CALM ? "none" : "metadata"; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); if (!CALM) v.setAttribute("autoplay", "");
        v.setAttribute("aria-label", box.dataset.videoLabel || "Example business, sample data"); if (has[1]) v.poster = DIR + n + ".webp";
        (has[0] ? [["webm", "video/webm"], ["mp4", "video/mp4"]] : [["mp4", "video/mp4"]]).forEach(function (t) { var s = document.createElement("source"); s.src = DIR + n + "." + t[0]; s.type = t[1]; v.appendChild(s); });
        [].forEach.call(box.children, function (c) { c.hidden = true; c.inert = true; if (c.querySelector) [].forEach.call(c.querySelectorAll("iframe"), function (f) { f.remove(); }); });
        box.classList.add("has-film"); box.removeAttribute("role"); box.appendChild(v);
        if (CALM) return;
        new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting && !document.hidden) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, { threshold: .25 }).observe(box);
        document.addEventListener("visibilitychange", function () { if (document.hidden) v.pause(); else { var r = box.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) v.play().catch(function () {}); } });
      });
    });
  }
  // The longer film: no file, no button.
  function watch(at, n) {
    there(DIR + n + "-watch.mp4", "video/").then(function (yes) {
      if (!yes) return; var b = document.createElement("button"), probe = document.createElement("video"); b.type = "button"; b.textContent = "Watch";
      probe.preload = "metadata"; probe.muted = true; probe.src = DIR + n + "-watch.mp4"; probe.onloadedmetadata = function () { var s = Math.round(probe.duration); b.textContent = "Watch \u00b7 " + Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); probe.removeAttribute("src"); };
      b.onclick = function () {
        var d = document.createElement("dialog"), v = document.createElement("video"), x = document.createElement("button"); d.className = "wt-d"; d.setAttribute("aria-label", "Film"); v.src = DIR + n + "-watch.mp4"; v.controls = true; v.playsInline = true; v.preload = "metadata"; x.type = "button"; x.textContent = "\u00d7"; x.setAttribute("aria-label", "Close");
        d.append(v, x); document.body.appendChild(d); x.onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.onclose = function () { v.pause(); d.remove(); b.focus({ preventScroll: true }); }; d.showModal(); var p = v.play(); if (p) p.catch(function () {});
      };
      at.appendChild(b);
    });
  }
  [].forEach.call(document.querySelectorAll("[data-video-slot]"), function (b) { var n = b.dataset.videoSlot, at = document.querySelector('[data-watch="' + n + '"]'); if (!at) { at = document.createElement("span"); at.className = "wt-b out"; b.after(at); } watch(at, n); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } }); }, { rootMargin: "900px 0px" });
  [].forEach.call(document.querySelectorAll("[data-video-slot]"), function (b) { io.observe(b); });
})();
