/* "Request a demo": name and email, then Sam's walkthrough. Saved by the same endpoint as the Updates box (kind "updates": the newsletter, never the 25% offer).
   The walkthrough's address comes from NEXT_PUBLIC_DEMO_VIDEO_URL (YouTube, Vimeo, Loom or an .mp4): site/build-env.js puts it on <html data-walkthrough>. No address, no button anywhere.
   To look at the form before then: add ?demo=test on a preview or on localhost. Never works on cinderrevenue.com. Nothing plays by itself. */
(function () {
  var root = document.documentElement, LEN = "3-minute";
  if (!root.dataset.walkthrough && /[?&]demo=test\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$|\.vercel\.app$/.test(location.hostname)) root.setAttribute("data-walkthrough", "");
  if (!root.hasAttribute("data-walkthrough")) return;
  var VSL = root.dataset.walkthrough, ROLES = [["owner", "I run a business"], ["manager", "I manage operations or marketing"], ["starting", "Starting a business"], ["partner", "Agency or partner"], ["looking", "Just looking around"]];
  var d, from, KEY = "cinder.demo", mem = "", calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var track = function (l) { if (window.cinderTrack) window.cinderTrack("click", { label: l }); };
  var seen = function () { try { return mem || localStorage.getItem(KEY) || ""; } catch (e) { return mem; } };
  function src(u) {
    var m; if ((m = u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/))) return "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0&modestbranding=1";
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return "https://player.vimeo.com/video/" + m[1] + "?dnt=1"; if ((m = u.match(/loom\.com\/(?:share|embed)\/(\w+)/))) return "https://www.loom.com/embed/" + m[1]; return u;
  }
  function player() {
    var box = d.querySelector(".dq-v"); if (!VSL) return; var file = /\.(mp4|webm)(\?|$)/.test(VSL), v = document.createElement(file ? "video" : "iframe");
    v.src = src(VSL); if (file) { v.controls = true; v.playsInline = true; v.preload = "metadata"; } else { v.allow = "fullscreen; picture-in-picture; encrypted-media"; v.allowFullscreen = true; } v.title = "Sam's " + LEN + " walkthrough"; box.textContent = ""; box.appendChild(v);
  }
  function step(two) {
    var a = d.querySelector(".dq-1"), b = d.querySelector(".dq-2"); a.hidden = two; b.hidden = !two; d.classList.toggle("wide", two); if (two) player();
    if (two && !calm) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease" });
  }
  function build() {
    d = document.createElement("dialog"); d.className = "dq"; d.setAttribute("aria-labelledby", "dq-h");
    d.innerHTML = '<button class="dq-x" type="button" aria-label="Close"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>'
      + '<form class="dq-1" novalidate><h2 id="dq-h">Request a demo</h2><p class="dq-s">' + "Watch Sam walk through a working system. " + LEN.replace("-minute", "\u00a0minutes") + ", start to finish." + '</p>'
      + '<label class="dq-f"><span>Name</span><input name="name" type="text" autocomplete="name" maxlength="80" required></label><label class="dq-f"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required></label>'
      + '<label class="dq-f"><span>What best describes you?</span><select name="role" required><option value="">Choose one</option>' + ROLES.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + "</option>"; }).join("") + '</select></label><label class="dq-f"><span>Business name <em>Optional</em></span><input name="business" type="text" autocomplete="organization" maxlength="120"></label>'
      + '<label class="dq-t" aria-hidden="true">Fax<input name="fax" tabindex="-1" autocomplete="off"></label><p class="dq-r" role="alert"></p><button class="btn b1 dq-b" type="submit">' + "Watch the walkthrough" + '</button>'
      + '<p class="dq-n">You&rsquo;ll also get the Cinder newsletter: what we&rsquo;re building and practical tips for your business. Occasional emails. Unsubscribe anytime. <a href="/privacy" target="_blank">Privacy</a></p></form>'
      + '<div class="dq-2" hidden><h2 tabindex="-1">' + (VSL ? "Here&rsquo;s how it works" : "You&rsquo;re on the list") + '</h2><p class="dq-s">' + (VSL ? "Press play when you&rsquo;re ready." : "The video isn&rsquo;t up yet. To see it now, book a free 15-minute consultation and Sam will show you himself.") + '</p>'
      + '<div class="dq-v"><p><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7z"/></svg><b>Sam&rsquo;s ' + LEN + ' walkthrough</b><span>Coming soon</span></p></div>'
      + '<p class="dq-a"><a class="btn b1" href="https://cal.com/audit-call/15min" data-cta data-track="Book: demo">Book a free 15-minute consultation</a><button type="button" class="btn b2 dq-c">Close</button></p></div>';
    document.body.appendChild(d);
    var f = d.querySelector("form"), n = f.elements.namedItem("name"), em = f.elements.namedItem("email"), ro = f.elements.namedItem("role"), bz = f.elements.namedItem("business"), go = d.querySelector(".dq-b"), r = d.querySelector(".dq-r"), label = go.textContent;
    var bad = function (el, t) { r.textContent = t; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };
    [n, em, ro].forEach(function (x) { x.addEventListener("input", function () { x.removeAttribute("aria-invalid"); r.textContent = ""; }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (go.disabled) return; if (!n.value.trim()) return bad(n, "Enter your name."); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) return bad(em, "Enter a valid email."); if (!ro.value) return bad(ro, "Pick what best describes you.");
      go.disabled = true; go.textContent = "Saving\u2026"; var c = window.AbortController && new AbortController(), t = setTimeout(function () { if (c) c.abort(); }, 20000);
      fetch("/api/offer-signup", { method: "POST", headers: { "Content-Type": "application/json" }, signal: c ? c.signal : undefined, body: JSON.stringify({ kind: "updates", demo: true, name: n.value.trim(), email: em.value.trim(), role: ro.value, businessName: bz.value.trim(), page: location.pathname, fax: f.elements.namedItem("fax").value }) })
        .then(function (x) { return x.json().then(function (j) { if (x.ok && j.ok === true) return; throw j && j.error && (j.field || x.status === 429) ? j.error : 0; }); })
        .then(function () { mem = "1"; try { localStorage.setItem(KEY, "1"); } catch (x) { /* private mode */ } track("Demo: requested"); step(true); d.querySelector(".dq-2 h2").focus({ preventScroll: true }); })
        .catch(function (x) { bad(null, typeof x === "string" ? x : "That didn\u2019t save. Try again."); }).then(function () { clearTimeout(t); go.disabled = false; go.textContent = label; });
    });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".dq-x,.dq-c")) d.close(); });
    d.addEventListener("close", function () { document.documentElement.style.overflow = ""; d.remove(); d = null; if (from) from.focus({ preventScroll: true }); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-demo-open]"); if (!b || d) return; from = b;
    var menu = document.querySelector(".bks.open"), x = menu && document.querySelector(".bkt-m"); if (x) x.click();
    build(); step(!!seen()); document.documentElement.style.overflow = "hidden"; d.showModal(); track("Demo: opened");
    if (!calm) d.animate([{ opacity: 0, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease" });
    if (!seen()) d.querySelector("input[name=name]").focus({ preventScroll: true });
  });
})();
