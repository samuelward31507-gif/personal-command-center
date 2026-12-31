/* The homepage window (six views, the reader switches them), "On this page", the answers search, the calculator and the example picker. */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var bar = $(".h-tabs"), sc = $(".h-sc");
  if (bar) {
    var T = $$("[role=tab]", bar), P = $$(".hv"), C = $$(".wp-h .ti"), at = 0, small = matchMedia("(max-width:760px)").matches;
    var paint = function () { C.forEach(function (c) { var w = c.dataset.w, own = /^(glass|silver|stone)/.test(w); c.style.setProperty("--tw", "url(/backdrops/" + (own ? "" : "petal-") + w + (small && !/^(glass|silver)/.test(w) ? "-phone" : "") + ".webp)"); }); };
    if (C.length) (window.requestIdleCallback || setTimeout)(paint, { timeout: 1500 });
    // One panel at a time: `lit` is the one on screen. It leaves (160ms), it is hidden, and only then does the panel you picked last arrive (180ms).
    var lit = 0, leaving = false, timer, films, still = matchMedia("(prefers-reduced-motion:reduce)"), put = function (k, c) { [P[k], C[k]].forEach(function (e) { if (e) { e.classList.remove("on", "out"); if (c) e.classList.add(c); } }); };
    var arrive = function () { clearTimeout(timer); leaving = false; put(lit, ""); lit = at; put(lit, "on"); if (films) films(lit); };
    var go = function (i, focus) {
      at = (i + T.length) % T.length; T.forEach(function (t, k) { t.setAttribute("aria-selected", k === at); t.tabIndex = k === at ? 0 : -1; }); P.forEach(function (p, k) { p.inert = k !== at; });
      var t = T[at]; sc.scrollTo({ left: t.offsetLeft - (sc.clientWidth - t.offsetWidth) / 2, behavior: still.matches ? "auto" : "smooth" }); if (focus) t.focus({ preventScroll: true });
      if (C.length) { paint(); bar.closest(".wp-h").style.background = "#1b1d23"; } // between two colors the card rests on graphite, never on the first tab's picture
      if (still.matches) { arrive(); return; }
      if (lit === at) { if (leaving) { clearTimeout(timer); leaving = false; put(lit, "on"); } return; } // changed their mind: the one leaving comes back
      if (!leaving) { leaving = true; put(lit, "out"); timer = setTimeout(arrive, 200); } // already leaving: the timer brings whichever tab was picked last
    };
    // the row of tabs fades out where it runs under the arrow, and on the left once it has moved
    // Only the tab that is actually cut fades. A tab you can see in full is never dimmed.
    var edge = function () { var a = sc.scrollLeft, z = a + sc.clientWidth, l = 0, r = 0; T.forEach(function (t) { var s = t.offsetLeft, e = s + t.offsetWidth; if (s < a - 2 && e > a) l = e - a; if (e > z + 2 && s < z) r = z - s; }); sc.classList.toggle("l", l > 0); sc.classList.toggle("r", r > 0); sc.style.setProperty("--fl", l + "px"); sc.style.setProperty("--fr", r + "px"); }; sc.addEventListener("scroll", edge, { passive: true }); addEventListener("resize", edge); edge();
    T.forEach(function (t, i) { t.onclick = function () { go(i); }; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { bar.closest(".wp-h").classList.add("go"); o.disconnect(); } }, { threshold: .3 }).observe(bar.closest(".wp-h")); else bar.closest(".wp-h").classList.add("go");
    films = reels(P); $(".nx", bar).onclick = function () { go(at + 1); };
    // the hero moves on by itself every 7 seconds until someone picks a tab; it waits while the pointer is on it, the page is hidden or it is off screen
    var fig = bar.closest("[data-auto]"), seen = true, hold = false, auto = 0, quit = function () { clearInterval(auto); auto = 0; if (fig) fig.classList.remove("au"); };
    if (fig && !still.matches) { fig.classList.add("au"); auto = setInterval(function () { if (!document.hidden && seen && !hold) go(at + 1); }, 8000);
      fig.addEventListener("pointerenter", function () { hold = true; }); fig.addEventListener("pointerleave", function () { hold = false; });
      bar.addEventListener("pointerdown", quit); bar.addEventListener("keydown", quit);
      if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .25 }).observe(fig); }
    bar.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !e.target.matches("[role=tab]")) return; e.preventDefault(); go(at + d, true); });
  }
  // "Watch demo" opens the short film by itself, never over the screen
  $$("[data-demo]").forEach(function (b) { b.onclick = function () {
    var d = document.createElement("dialog"), v = document.createElement("video"), x = document.createElement("button"), s = b.dataset.demo.split("?"); d.className = "dm-d"; d.setAttribute("aria-label", "Demo"); v.src = "/assets/video/" + s[0] + (b.dataset.m !== undefined && matchMedia("(max-width:700px)").matches ? "-mobile" : "") + ".mp4" + (s[1] ? "?" + s[1] : ""); v.controls = true; v.muted = true; v.playsInline = true; x.type = "button"; x.textContent = "Close"; d.append(v, x); document.body.appendChild(d);
    x.onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.onclose = function () { v.pause(); d.remove(); b.focus({ preventScroll: true }); }; d.showModal(); var p = v.play(); if (p) p.catch(function () {});
  }; });
  // The CRM films: they loop without sound. "Watch with sound" starts again from the first word; when it ends, the quiet loop comes back
  $$(".wp-f").forEach(function (f) {
    var V = $$(".fpv", f), v = function () { return V[0]; }, voice = f.dataset.voice, on = false, drag = false, still2 = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var ic = { play: '<path d="M7 4.6v14.8L19 12z" fill="currentColor" stroke="none"/>', pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>', snd: '<path d="M4 9.5v5h3.6L12 18.5v-13L7.600 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', mute: '<path d="M4 9.5v5h3.6L12 18.5v-13L7.600 9.500z" fill="currentColor"/><path d="m16 9.500 5 5m0-5-5 5"/>' }, svg = function (n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[n] + "</svg>"; };
    var c = document.createElement("div"); c.className = "cplay"; c.innerHTML = '<p class="cplay-n"></p><div class="cplay-r"><button type="button" class="cplay-p"></button><span class="cplay-t" aria-hidden="true"></span><button type="button" class="cplay-s"></button></div><div class="cplay-b"><i></i>' + (f.dataset.marks || "").split(",").filter(Boolean).map(function (x) { return '<em style="left:' + x + '%"></em>'; }).join("") + '<input type="range" min="0" max="1000" value="0" aria-label="Move through the video"></div>'; f.appendChild(c);
    var P = $(".cplay-p", c), S = $(".cplay-s", c), T = $(".cplay-t", c), R = $("input", c), N = $(".cplay-n", c), says = (f.dataset.says || "").split("|"), at = [0].concat((f.dataset.marks || "").split(",").filter(Boolean).map(Number)), bar = $(".cplay-b i", c), mm = function (s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    var hold = false, go = function (x) { if (!x.currentSrc && !x.src) { var s = $("source", x); if (!s) return; x.src = s.src; } var p = x.play(); if (p) p.catch(function () { f.classList.add("fask"); draw(); }); };
    N.setAttribute("role", "group"); N.setAttribute("aria-label", "Chapters"); N.innerHTML = says.map(function (t, i) { return '<button type="button" data-i="' + i + '">' + t + "</button>"; }).join(""); N.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var x = v(), i = +b.dataset.i, jump = function () { x.currentTime = at[i] / 100 * x.duration + .02; draw(); }; hold = false; f.classList.remove("fask"); if (x.duration) { jump(); go(x); } else { x.addEventListener("loadedmetadata", jump, { once: true }); go(x); } };
    var draw = function () { var x = v(), d = x.duration || 0, k = d ? x.currentTime / d : 0; if (!drag) R.value = k * 1000; R.setAttribute("aria-valuetext", mm(x.currentTime) + " of " + mm(d)); bar.style.transform = "scaleX(" + k + ")"; var n = 0; at.forEach(function (a, i) { if (k * 100 >= a) n = i; }); if (N.dataset.n !== String(n)) { N.dataset.n = n; [].forEach.call(N.children, function (b, i) { b.classList.toggle("on", i === n); }); } T.textContent = d ? mm(x.currentTime) + " / " + mm(d) : ""; };
    var face = function () { var x = v(); P.innerHTML = svg(x.paused ? "play" : "pause"); P.setAttribute("aria-label", x.paused ? "Play" : "Pause"); f.classList.toggle("on", on); f.classList.toggle("held", x.paused); if (!voice) { S.hidden = true; return; } S.innerHTML = on ? svg(x.muted ? "mute" : "snd") : svg("snd") + "<span>Watch with sound</span>"; on ? S.setAttribute("aria-label", x.muted ? "Turn sound on" : "Turn sound off") : S.removeAttribute("aria-label"); };
    var tk, tick = function () { clearTimeout(tk); draw(); if (!v().paused) tk = setTimeout(tick, 250); }; // the bar glides between by itself
    V.forEach(function (x) { x.addEventListener("play", function () { face(); tick(); }); x.addEventListener("pause", face); x.addEventListener("loadedmetadata", draw); x.addEventListener("ended", function () { on = false; x.muted = true; x.loop = true; x.currentTime = 0; go(x); face(); }); });
    P.onclick = function () { var x = v(); if (x.paused) { hold = false; f.classList.remove("fask"); go(x); } else { hold = true; f.classList.add("fask"); x.pause(); } };
    // the film plays by itself, without sound, while it is on screen. A click on the picture holds it, and then a round button in the middle starts it again
    var B = document.createElement("button"); B.type = "button"; B.className = "fbig"; B.setAttribute("aria-label", "Play video"); B.innerHTML = svg("play"); f.appendChild(B); B.onclick = function () { hold = false; f.classList.remove("fask"); go(v()); };
    V.forEach(function (x) { x.addEventListener("click", function () { P.onclick(); }); });
    S.onclick = function () { var x = v(); if (on) { x.muted = !x.muted; face(); return; } on = true; x.muted = false; x.loop = false; x.currentTime = 0; go(x); face(); };
    R.addEventListener("input", function () { drag = true; var x = v(); if (x.duration) x.currentTime = R.value / 1000 * x.duration; draw(); }); R.addEventListener("change", function () { drag = false; });
    new IntersectionObserver(function (e) { var see = e[e.length - 1].isIntersecting, x = v(); if (!see) { if (!x.paused) x.pause(); } else if (!hold && !still2 && x.paused) go(x); }, { threshold: .35 }).observe(f); // it runs while you can see it, and stops when you scroll past
    if (still2) f.classList.add("fask");
    if (still2) V.forEach(function (x) { x.autoplay = false; }); face(); draw();
  });
  // the moving pictures play by themselves. A word in the corner (shown on hover or by keyboard) holds them; with motion off they stay still
  var calm = matchMedia("(prefers-reduced-motion:reduce)");
  $$(".pgm .wp").forEach(function (f) {
    var v = $$(".mvf", f); if (!v.length) return; if (calm.matches) { v.forEach(function (x) { x.autoplay = false; x.pause(); }); return; }
    var b = document.createElement("button"); b.type = "button"; b.className = "mvf-x"; b.textContent = "Pause"; f.appendChild(b);
    b.onclick = function () { var off = b.classList.toggle("off"); b.textContent = off ? "Play" : "Pause"; v.forEach(function (x) { if (off) x.pause(); else if (x.getClientRects().length) { var p = x.play(); if (p) p.catch(function () {}); } }); };
    matchMedia("(max-width:760px)").addEventListener("change", function () { v.forEach(function (x) { x.load(); }); }); // the browser picks the right file again
  });
  // /sites: each tab is a video of that website, scrolled top to bottom. Nothing plays or downloads until you press play. After that, picking another tab plays that one.
  function reels(P) {
    var B = P.map(function (p) { return $("[data-reel]", p); }); if (!B[0]) return null;
    var phone = matchMedia("(max-width:760px)"), V = [], now = 0, rolling = false, svg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg>';
    var K = B.map(function (b, i) { var k = document.createElement("button"), r = document.createElement("div"); k.type = "button"; k.className = "rl-b"; k.innerHTML = "<span>" + svg + "</span>"; k.setAttribute("aria-label", "Play the " + b.dataset.name + " website video"); r.className = "rl-p"; r.innerHTML = '<i></i><input type="range" min="0" max="1000" value="0" aria-label="Move through the video">'; b.append(k, r);
      k.onclick = function () { var v = V[i]; if (v && !v.paused) { rolling = false; v.pause(); } else { rolling = true; start(i); } };
      var x = $("input", r); x.oninput = function () { var v = V[i]; if (v && v.duration) { v.currentTime = x.value / 1000 * v.duration; draw(i); } }; return k; });
    var draw = function (i) { var v = V[i], k = v.duration ? v.currentTime / v.duration : 0; $(".rl-p i", B[i]).style.transform = "scaleX(" + k + ")"; $(".rl-p input", B[i]).value = k * 1000; }; // four times a second: the line glides between by itself, so the browser has nothing to redraw but the video

        var make = function (i) { if (V[i]) return V[i]; var v = document.createElement("video"), b = B[i]; v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.tabIndex = -1; v.setAttribute("aria-hidden", "true"); v.src = "/media/sites/reel/" + b.dataset.reel + (phone.matches ? "-phone" : "-desktop") + ".mp4?v=2";
      v.onplaying = function () { b.classList.add("on", "run"); b.classList.remove("wait"); K[i].setAttribute("aria-label", "Pause the video"); }; v.ontimeupdate = function () { draw(i); };
      v.onwaiting = function () { b.classList.add("wait"); }; v.onpause = function () { b.classList.remove("run", "wait"); K[i].setAttribute("aria-label", "Play the " + b.dataset.name + " website video"); };
      v.onended = function () { rolling = false; b.classList.remove("on", "run"); }; v.onerror = function () { rolling = false; b.classList.remove("on", "run", "wait"); };
      b.insertBefore(v, K[i]); return V[i] = v; };
    var start = function (i) { var v = make(i); if (v.ended) v.currentTime = 0; B[i].classList.add("wait"); var p = v.play(); if (p) p.catch(function () { B[i].classList.remove("wait"); }); };
    var stop = function (i) { var v = V[i]; if (!v) return; v.pause(); v.currentTime = 0; B[i].classList.remove("on", "run", "wait"); };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { var see = e[e.length - 1].isIntersecting, v = V[now]; if (!v || !rolling) return; if (see) start(now); else v.pause(); }, { threshold: .15 }).observe($(".wp-h"));
    phone.addEventListener("change", function () { V.forEach(function (v, i) { if (v) { stop(i); v.remove(); } }); V = []; rolling = false; });
    return function (i) { var go = rolling; B.forEach(function (b, k) { if (k !== i) stop(k); }); now = i; if (go) start(i); };
  }
  var L = $$(".rl-t a");
  if (L.length) {
    var S = L.map(function (a) { return document.getElementById(a.hash.slice(1)); }), tick = 0;
    var mark = function () { tick = 0; var k = 0; S.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .34) k = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) k = L.length - 1; L.forEach(function (a, i) { a.classList.toggle("now", i === k); i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); };
    addEventListener("scroll", function () { tick = tick || requestAnimationFrame(mark); }, { passive: true }); mark();
  }
  // what's in each build: folded on phones, open on anything wider
  var folds = $$(".sx"), slim = matchMedia("(max-width:760px)"), fold = function () { folds.forEach(function (d) { d.open = !slim.matches; }); }; if (folds.length) { fold(); slim.addEventListener("change", fold); }
  // the founder video: site/config.js has the address. None there: the section stays hidden. ?vsl=test shows the empty card on a preview or on localhost, never on cinderrevenue.com
  $$("[data-vsl]").forEach(function (s) {
    var C = window.CINDER || {}, u = String(C[s.dataset.vsl] || "").trim(), still = String(C[s.dataset.poster] || "").trim(), b = $(".fdv-p", s), box = $(".fdv-b", s), ok = /^(https:\/\/|\/(?!\/))/.test(u), test = /[?&]vsl=test\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$|\.vercel\.app$/.test(location.hostname);
    if (!ok && !test) return; s.hidden = false; if (/^(https:\/\/|\/(?!\/))/.test(still)) { var i = new Image(); i.alt = ""; i.src = still; box.insertBefore(i, b); b.classList.add("has"); }
    b.onclick = function () {
      if (!ok) return; var file = /\.(mp4|webm|mov)(\?|$)/i.test(u), m, v = document.createElement(file ? "video" : "iframe");
      if (file) { v.controls = v.playsInline = v.autoplay = true; v.src = u; } else { v.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media"; v.allowFullscreen = true; v.title = b.firstChild.nextSibling.textContent;
        v.src = (m = u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)) ? "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&rel=0&playsinline=1" : (m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)) ? "https://player.vimeo.com/video/" + m[1] + "?autoplay=1&dnt=1" + (m[2] ? "&h=" + m[2] : "") : (m = u.match(/loom\.com\/(?:share|embed)\/(\w+)/)) ? "https://www.loom.com/embed/" + m[1] + "?autoplay=1" : u; }
      box.textContent = ""; box.appendChild(v); if (file) { var p = v.play(); if (p) p.catch(function () {}); } if (window.cinderTrack) window.cinderTrack("click", { label: "Founder video: play" });
    };
  });
  $$("[data-ask]").forEach(function (b) { b.onclick = function () { if (window.cinderAskToggle) window.cinderAskToggle(); }; });
  var find = $(".m-find input");
  if (find) find.addEventListener("input", function () {
    var q = find.value.trim().toLowerCase().split(/\s+/), n = 0; $$(".m-f").forEach(function (g) { var k = 0; $$("details", g).forEach(function (d) { var t = d.textContent.toLowerCase(), y = q.every(function (w) { return t.indexOf(w) >= 0; }); d.hidden = !y; if (y) k++; }); g.hidden = !k; n += k; }); $(".m-none").hidden = n > 0;
  });
  var biz = $(".v-biz");
  if (biz) { var keys = $$("[data-to]", biz), show = function (n) { keys.forEach(function (k) { var y = k.dataset.to === n; k.classList.toggle("now", y); k.setAttribute("aria-pressed", y); }); $$("[data-on]", biz).forEach(function (d) { var y = d.dataset.on === "=" + n; d.classList.toggle("on", y); d.inert = !y; }); }; keys.forEach(function (k) { k.onclick = function () { show(k.dataset.to); }; }); show("0"); }
  // what one leak costs, from the reader's own numbers. Nothing is sent.
  var sum = $(".v-sum");
  if (sum) {
    var v = {}, usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); }, go2 = function () {
      $$("input", sum).forEach(function (i) { var k = i.dataset.k; v[k] = +i.value; $("[data-o=" + k + "]", sum).textContent = k === "worth" ? usd(v[k]) : v[k] + (k === "leads" ? "" : "%"); i.style.setProperty("--p", (i.value - i.min) / (i.max - i.min) * 100 + "%"); });
      var s = Math.round(v.leads * v.slip / 100), y = v.leads * v.slip / 100 * v.close / 100; $("[data-sum]", sum).textContent = usd(y * v.worth); sum.style.setProperty("--slip", v.slip / 100); sum.style.setProperty("--yes", v.close / 100); $("[data-say]", sum).textContent = s + (s === 1 ? " person" : " people") + " didn\u2019t hear back. About " + Math.round(y) + " of them would have said yes.";
    }; sum.addEventListener("input", go2); go2();
  }
})();
