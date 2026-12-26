/* MediaStage: every frame marked data-video-slot="<slot>" waits, paused, behind one play button.
   If /assets/video/manifest.json lists the slot, Play runs its film. If not, Play runs the working screen that is already in the frame,
   so the button always does what it says. Nothing is requested for slots without a film. A frame with neither gets no button.
   The list is written by tools/films.mjs: put the files in site/assets/video/, run it, done. Names and sizes: docs/site-films.md.
   A phone gets the portrait cut (<slot>-mobile) or keeps the working screen: a wide film is never cropped into a phone frame.
   The screens' own scripts talk to the frame with events: vs:play {fresh}, vs:pause (to the screen), vs:end, vs:hand (from it, when someone takes over). */
(function () {
  var DIR = "/assets/video/", PHONE = matchMedia("(max-width:700px)").matches, CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, stages = [];
  var I = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z"/></svg>', again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="M5 12a7 7 0 1 0 2.2-5.1M7 3.4v3.8h3.8"/></svg>' };
  var say = function (box, n, d) { box.dispatchEvent(new CustomEvent(n, { detail: d || {} })); };
  function button(c, icon, label) { var b = document.createElement("button"); b.type = "button"; b.className = c; b.innerHTML = I[icon]; b.setAttribute("aria-label", label); return b; }

  // The words and pictures of a still screen, one after another.
  function reel(box) {
    var items = [].slice.call(box.querySelectorAll(box.dataset.reel)), at = 0, id; if (items.length < 2) return false;
    function next() { if (at >= items.length) return say(box, "vs:end"); items[at++].classList.remove("rl-o"); id = setTimeout(next, at === items.length ? 900 : 620); }
    box.addEventListener("vs:play", function (e) { clearTimeout(id); if (e.detail.fresh) { at = 0; items.forEach(function (x) { x.classList.add("rl-i", "rl-o"); }); id = setTimeout(next, 260); } else next(); });
    box.addEventListener("vs:pause", function () { clearTimeout(id); }); return true;
  }

  function stage(box, film) {
    var name = box.dataset.videoSlot, label = box.dataset.videoLabel || "Example business, sample data", state = "idle", v = null, cut = film && (PHONE ? film.mobile : film);
    if (cut && cut.w && cut.h) {
      var base = DIR + name + (PHONE ? "-mobile" : ""), q = film.v ? "?v=" + film.v : "";
      v = document.createElement("video"); v.playsInline = true; v.setAttribute("playsinline", ""); v.muted = !cut.sound; v.preload = "none"; v.width = cut.w; v.height = cut.h; v.setAttribute("aria-label", label); v.tabIndex = -1;
      (cut.webm ? ["webm", "mp4"] : ["mp4"]).forEach(function (t) { var e = document.createElement("source"); e.src = base + "." + t + q; e.type = "video/" + t; v.appendChild(e); });
      [].forEach.call(box.children, function (c) { c.hidden = true; c.inert = true; [].forEach.call(c.querySelectorAll("iframe"), function (f) { f.remove(); }); });
      box.style.setProperty("--film", cut.w + "/" + cut.h); box.classList.add("has-film"); box.removeAttribute("role"); box.appendChild(v);
      new IntersectionObserver(function (e, o) { if (!e[e.length - 1].isIntersecting) return; o.disconnect(); if (cut.poster) v.poster = base + ".webp" + q; else v.preload = "metadata"; }, { rootMargin: (PHONE ? 300 : 600) + "px 0px" }).observe(box);
      v.addEventListener("ended", function () { set("ended"); }); v.addEventListener("error", function () { set("idle"); }, true);
    } else if (!box.__vsReady && !(box.dataset.reel && reel(box))) return;
    var big = button("vs-p", "play", "Play: " + label), small = button("vs-c", "pause", "Pause"), dim = document.createElement("span"); dim.className = "vs-d"; dim.setAttribute("aria-hidden", "true");
    box.classList.add("vs"); if (getComputedStyle(box).position === "static") box.style.position = "relative"; box.append(dim, big, small);
    var win = v || box.querySelector(":scope>.bh-f,:scope>.fw,:scope>.wd,:scope>.y-win"); if (win) win.classList.add("vs-in");
    function set(s) { state = s; box.dataset.vs = s; small.innerHTML = s === "ended" ? I.again : I.pause; small.setAttribute("aria-label", s === "ended" ? "Play again" : "Pause"); big.tabIndex = s === "idle" || s === "paused" ? 0 : -1; }
    function play() {
      stages.forEach(function (o) { if (o !== me) o.pause(); }); var fresh = state !== "paused", had = document.activeElement === big; set("playing"); if (had) small.focus({ preventScroll: true });
      if (v) { if (fresh) v.currentTime = 0; var p = v.play(); if (p) p.catch(function () { set("paused"); }); } else say(box, "vs:play", { fresh: fresh });
    }
    function pause() { if (state !== "playing") return; set("paused"); if (v) v.pause(); else say(box, "vs:pause"); }
    var me = { pause: pause }; stages.push(me); set("idle");
    big.addEventListener("click", function (e) { e.stopPropagation(); play(); }); small.addEventListener("click", function (e) { e.stopPropagation(); if (state === "playing") pause(); else play(); });
    box.addEventListener("click", function (e) { if (e.target.closest("button,a,input,label,[role=tab]")) return; if (state === "playing") pause(); else if (state !== "hand") play(); });
    box.addEventListener("vs:end", function () { if (state === "playing") set("ended"); }); box.addEventListener("vs:hand", function () { set("hand"); }); box.addEventListener("vs:tap", function () { if (state === "playing") pause(); });
    new IntersectionObserver(function (e) { if (e[e.length - 1].intersectionRatio < .2) pause(); }, { threshold: [0, .2, .4] }).observe(box);
  }
  // The longer film with sound: a quiet button that opens it large.
  function watch(box, n, s) {
    if (!s.watch) return; var at = document.querySelector('[data-watch="' + n + '"]'), b = document.createElement("button"), t = Math.round(s.watch); if (!at) { at = document.createElement("span"); at.className = "wt-b out"; box.after(at); }
    b.type = "button"; b.textContent = t > 1 ? "Watch \u00b7 " + Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2) : "Watch";
    b.onclick = function () {
      var d = document.createElement("dialog"), v = document.createElement("video"), x = document.createElement("button"); d.className = "wt-d"; d.setAttribute("aria-label", "Film"); v.src = DIR + n + "-watch.mp4"; v.controls = true; v.playsInline = true; v.preload = "metadata"; x.type = "button"; x.textContent = "\u00d7"; x.setAttribute("aria-label", "Close");
      d.append(v, x); document.body.appendChild(d); x.onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.onclose = function () { v.pause(); d.remove(); b.focus({ preventScroll: true }); }; d.showModal(); var p = v.play(); if (p) p.catch(function () {});
    };
    at.appendChild(b);
  }
  function start() {
    var boxes = [].slice.call(document.querySelectorAll("[data-video-slot]")); if (!boxes.length) return;
    var go = function (S) { boxes.forEach(function (b) { var s = S[b.dataset.videoSlot]; stage(b, s); if (s) watch(b, b.dataset.videoSlot, s); }); };
    fetch(DIR + "manifest.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { return m && m.slots || {}; }, function () { return {}; }).then(go);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stages.forEach(function (o) { o.pause(); }); });
  }
  if (document.readyState === "complete" || document.readyState === "interactive" && window.__vsLate) start(); else addEventListener("DOMContentLoaded", start);
})();
