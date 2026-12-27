/* The homepage window (six views, the reader switches them), "On this page", the answers search, the calculator and the example picker. */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var bar = $(".h-tabs"), sc = $(".h-sc");
  if (bar) {
    var T = $$("[role=tab]", bar), P = $$(".hv"), C = $$(".wp-h .ti"), at = 0, small = matchMedia("(max-width:760px)").matches;
    var paint = function () { C.forEach(function (c) { c.style.setProperty("--tw", "url(/backdrops/wave-" + c.dataset.w + (small ? "-phone" : "") + ".webp)"); }); };
    if (C.length) (window.requestIdleCallback || setTimeout)(paint, { timeout: 1500 });
    var go = function (i, focus) {
      at = (i + T.length) % T.length; T.forEach(function (t, k) { t.setAttribute("aria-selected", k === at); t.tabIndex = k === at ? 0 : -1; });
      P.forEach(function (p, k) { p.classList.toggle("on", k === at); p.inert = k !== at; }); C.forEach(function (c, k) { c.classList.toggle("on", k === at); });
      var t = T[at]; sc.scrollTo({ left: t.offsetLeft - (sc.clientWidth - t.offsetWidth) / 2, behavior: "smooth" }); if (focus) t.focus({ preventScroll: true });
    };
    // the row of tabs fades out where it runs under the arrow, and on the left once it has moved
    var edge = function () { sc.classList.toggle("l", sc.scrollLeft > 4); sc.classList.toggle("r", sc.scrollLeft < sc.scrollWidth - sc.clientWidth - 4); }; sc.addEventListener("scroll", edge, { passive: true }); addEventListener("resize", edge); edge();
    T.forEach(function (t, i) { t.onclick = function () { go(i); }; }); $(".nx", bar).onclick = function () { go(at + 1); };
    bar.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !e.target.matches("[role=tab]")) return; e.preventDefault(); go(at + d, true); });
  }
  // "Watch demo" opens the short film by itself, never over the screen
  $$("[data-demo]").forEach(function (b) { b.onclick = function () {
    var d = document.createElement("dialog"), v = document.createElement("video"), x = document.createElement("button"), s = b.dataset.demo.split("?"); d.className = "dm-d"; d.setAttribute("aria-label", "Demo"); v.src = "/assets/video/" + s[0] + (b.dataset.m !== undefined && matchMedia("(max-width:700px)").matches ? "-mobile" : "") + ".mp4" + (s[1] ? "?" + s[1] : ""); v.controls = true; v.muted = true; v.playsInline = true; x.type = "button"; x.textContent = "Close"; d.append(v, x); document.body.appendChild(d);
    x.onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.onclose = function () { v.pause(); d.remove(); b.focus({ preventScroll: true }); }; d.showModal(); var p = v.play(); if (p) p.catch(function () {});
  }; });
  var L = $$(".rl-t a");
  if (L.length) {
    var S = L.map(function (a) { return document.getElementById(a.hash.slice(1)); }), tick = 0;
    var mark = function () { tick = 0; var k = 0; S.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .34) k = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) k = L.length - 1; L.forEach(function (a, i) { a.classList.toggle("now", i === k); i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); };
    addEventListener("scroll", function () { tick = tick || requestAnimationFrame(mark); }, { passive: true }); mark();
  }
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
      var s = Math.round(v.leads * v.slip / 100), y = v.leads * v.slip / 100 * v.close / 100; $("[data-sum]", sum).textContent = usd(y * v.worth); $("[data-say]", sum).textContent = s + (s === 1 ? " person" : " people") + " didn\u2019t hear back. About " + Math.round(y) + " of them would have said yes.";
    }; sum.addEventListener("input", go2); go2();
  }
})();
