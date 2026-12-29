/* Ask Cinder: one palette in the middle of the screen. Jumps to any page, or answers a question with /api/site-chat.
   Opens from the pill in the menu, Cmd or Ctrl K, and any button that calls cinderAsk(). Nothing floats on the page. */
(function () {
  if (window.cinderAsk || !("HTMLDialogElement" in window)) return;
  var CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, root = document.documentElement, d, inp, list, rows = [], at = 0, from, closing = false, log = [], busy = false, chat = false, MAX = 10;
  var track = function (l) { if (window.cinderTrack) window.cinderTrack("click", { label: l }); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function svg(p, k) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 16 16"); s.setAttribute("aria-hidden", "true"); if (k) s.setAttribute("class", k); s.innerHTML = p; return s; }
  var PAGE = '<path d="M4 2.2h5.2L12.4 5.4v8.4H4z"/><path d="M9 2.4v3.2h3.2"/>', ASK = '<path d="M2.6 4.4a1.6 1.6 0 0 1 1.6-1.6h7.6a1.6 1.6 0 0 1 1.6 1.6v5a1.6 1.6 0 0 1-1.6 1.6H7.4l-3 2.6V11h-.2a1.6 1.6 0 0 1-1.6-1.6z"/>', CAL = '<rect x="2.4" y="3.2" width="11.2" height="10.4" rx="2"/><path d="M2.4 6.6h11.2M5.4 1.8v2.6M10.6 1.8v2.6"/>', GLASS = '<circle cx="7.1" cy="7.1" r="4.7"/><path d="m10.6 10.6 3.2 3.2"/>';
  var CSS = ".ask-d{position:fixed;inset:12vh 0 auto;box-sizing:border-box;width:min(640px,calc(100vw - 32px));max-width:none;max-height:min(560px,76vh);margin:0 auto;padding:0;border:1px solid rgb(255 255 255/.1);border-radius:16px;background:#111113;color:#fafafa;font:400 15px/1.5 Inter,InterVariable,system-ui,sans-serif;letter-spacing:-.006em;box-shadow:inset 0 1px rgb(255 255 255/.06),0 32px 120px rgb(0 0 0/.53);overflow:hidden}.ask-d[open]{display:flex;flex-direction:column}.ask-d *{box-sizing:border-box}.ask-d:focus{outline:none}.ask-d::backdrop{background:rgb(0 0 0/.6);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}"
    + "@media(prefers-reduced-motion:no-preference){.ask-d[open]{animation:ask-i .2s cubic-bezier(.22,1,.36,1)}.ask-d::backdrop{animation:ask-f .2s ease-out}.ask-d.out{opacity:0;transform:scale(.98);transition:opacity .15s ease-out,transform .15s ease-out}.ask-d.out::backdrop{opacity:0;transition:opacity .15s ease-out}}@keyframes ask-i{from{opacity:0;transform:scale(.98)}}@keyframes ask-f{from{opacity:0}}"
    + ".ask-q{flex:none;display:flex;align-items:center;gap:12px;height:58px;padding:0 10px 0 18px;border-bottom:1px solid rgb(255 255 255/.08)}.ask-d svg{flex:none;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;color:#a1a1aa}.ask-q input{flex:1;min-width:0;height:100%;padding:0;border:0;background:none;color:#fafafa;font:inherit;font-size:16px;appearance:none}.ask-q input:focus{outline:none}.ask-q input::placeholder{color:#a1a1aa}.ask-q input::-webkit-search-cancel-button{display:none}.ask-q button{appearance:none;flex:none;height:28px;padding:0 9px;border:0;border-radius:8px;background:rgb(255 255 255/.07);color:#a1a1aa;font:400 12px/28px \"Geist Mono\",ui-monospace,monospace;cursor:pointer}@media(hover:hover){.ask-q button:hover{color:#fafafa;background:rgb(255 255 255/.12)}}.ask-d button:focus-visible,.ask-d a:focus-visible{outline:2px solid rgb(250 250 250/.85);outline-offset:2px}"
    + ".ask-l{flex:1;min-height:0;overflow:hidden auto;overscroll-behavior:contain;padding:8px;scrollbar-width:thin;scrollbar-color:rgb(255 255 255/.16) transparent}.ask-l p.ask-g{margin:10px 10px 6px;font:400 12px/16px \"Geist Mono\",ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:#a1a1aa}.ask-l p.ask-g:first-child{margin-top:4px}.ask-o{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:10px;color:#e4e4e7;cursor:pointer}.ask-o span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ask-o em{flex:none;font-style:normal;font-size:13px;color:#a1a1aa}.ask-o[aria-selected=true]{background:#18181b;color:#fafafa;box-shadow:inset 0 0 0 1px rgb(255 255 255/.07)}.ask-o[aria-selected=true] svg{color:#fafafa}"
    + ".ask-m{padding:10px 12px 4px}.ask-m+.ask-m{margin-top:8px;padding-top:18px;border-top:1px solid rgb(255 255 255/.08)}.ask-m b{display:block;font-size:14px;font-weight:500;line-height:20px;color:#a1a1aa}.ask-m>div{margin-top:8px;font-size:16px;line-height:1.55;color:#fafafa;white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:pretty}.ask-k{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 8px}.ask-k a{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:999px;box-shadow:inset 0 0 0 1px rgb(255 255 255/.14);color:#e4e4e7;font-size:14px;text-decoration:none}.ask-k a.go{background:#fafafa;color:#09090b;font-weight:550;box-shadow:none}@media(hover:hover){.ask-k a:not(.go):hover{color:#fafafa;box-shadow:inset 0 0 0 1px rgb(255 255 255/.3)}}.ask-w{display:flex;gap:5px;height:25px;align-items:center}.ask-w i{width:6px;height:6px;border-radius:50%;background:#71717a;animation:ask-p 1.1s infinite}.ask-w i:nth-child(2){animation-delay:.15s}.ask-w i:nth-child(3){animation-delay:.3s}@keyframes ask-p{0%,60%,100%{opacity:.3}30%{opacity:1}}"
    + ".ask-f{flex:none;display:flex;justify-content:space-between;gap:16px;padding:11px 18px;border-top:1px solid rgb(255 255 255/.08);font-size:12px;line-height:18px;color:#a1a1aa}.ask-f span+span{white-space:nowrap}@media(max-width:700px){.ask-d{inset:12px 12px auto;width:auto;max-height:min(560px,calc(100dvh - 24px))}.ask-o{min-height:46px}.ask-f span+span{display:none}}";

  /* every page, read from the menu, so the palette can never fall behind it */
  var PAGES = null;
  function pages() {
    if (PAGES) return PAGES; var seen = {}; PAGES = [];
    var add = function (h, n, g) { if (!h || seen[h]) return; seen[h] = 1; PAGES.push({ h: h, n: n, g: g || "" }); };
    [].forEach.call(document.querySelectorAll("#bks nav a[href^='/']"), function (a) { var u = a.closest("ul"), g = a.closest(".gp") && u ? u.getAttribute("aria-label") : ""; add(a.getAttribute("href"), a.textContent.trim(), g); });
    /*list*/[["/websites","Websites","Social & online presence"],["/local-search","Local search","Social & online presence"],["/job-photos","Job photos to posts","Social & online presence"],["/reviews","Reviews","Social & online presence"],["/review-replies","Review replies","Social & online presence"],["/referrals","Referrals","Social & online presence"],["/answering","Answering","Marketing & lead capture"],["/phone-agent","Phone agent","Marketing & lead capture"],["/website-chat","Website chat","Marketing & lead capture"],["/social-messages","Messages and DMs","Marketing & lead capture"],["/lead-vetting","Lead vetting","Marketing & lead capture"],["/after-hours","After hours","Marketing & lead capture"],["/campaigns","Email and text campaigns","Marketing & lead capture"],["/win-backs","Win-backs","Marketing & lead capture"],["/maintenance-reminders","Service reminders","Marketing & lead capture"],["/estimates","Estimates","Sales & follow-up"],["/proposals","Proposals","Sales & follow-up"],["/follow-up","Follow-up","Sales & follow-up"],["/booking","Booking","Sales & follow-up"],["/reminders","Reminders","Sales & follow-up"],["/invoicing","Invoices","Operations & custom"],["/bookkeeping","Bookkeeping prep","Operations & custom"],["/dispatch","Scheduling and dispatch","Operations & custom"],["/job-updates","Job updates","Operations & custom"],["/hiring","Hiring","Operations & custom"],["/team-assistant","Team assistant","Operations & custom"],["/field-notes","Field notes","Operations & custom"],["/reports","Reports","Operations & custom"],["/call-review","Call review","Operations & custom"],["/custom-agents","Custom agents","Operations & custom"],["/integrations","Tool connections","Operations & custom"],["/custom-builds","Custom builds","Operations & custom"],["/everything","Everything we build",""],["/sites/work","Our work","Custom websites"],["/sites/included","What you get","Custom websites"],["/sites/pricing","Website prices","Custom websites"],["/sites/how-it-works","How websites work","Custom websites"]]/*end*/.forEach(function (x) { add(x[0], x[1], x[2]); }); add("/book", "Book your free 15-minute consultation", ""); add("/about", "About", "Company"); add("/app", "Sign in", "");
    return PAGES;
  }
  var EXTRA = { "/sites/pricing": "website cost price how much packages launch signature full rig", "/pricing": "cost price how much quote", "/sites": "website web design", "/answering": "missed call text back", "/phone-agent": "voice receptionist", "/invoicing": "money paid billing", "/contact": "email sam talk", "/book": "call calendar schedule meeting", "/integrations": "integrations connect jobber quickbooks google", "/data": "privacy security" };
  function match(q) {
    var w = q.toLowerCase().split(/[^a-z0-9]+/).filter(function (x) { return x.length > 1 && !/^(the|and|for|you|your|how|does|what|do|is|it|of|to|can|my|me|in)$/.test(x); }); if (!w.length) return [];
    return pages().map(function (p) { var n = p.n.toLowerCase(), all = (n + " " + p.g + " " + (EXTRA[p.h] || "")).toLowerCase(), s = 0; w.forEach(function (x) { s += n.indexOf(x) === 0 ? 5 : (" " + n).indexOf(" " + x) >= 0 ? 4 : (" " + all).indexOf(" " + x) >= 0 ? 2 : x.length > 3 && all.indexOf(x) >= 0 ? 1 : 0; }); return { p: p, s: s, k: w.every(function (x) { return all.indexOf(x) >= 0; }) }; })
      .filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.k - a.k || b.s - a.s; }).map(function (x) { return x.p; });
  }
  var name = function (h) { var p = pages().filter(function (x) { return x.h === h; })[0]; return p ? p.n : ""; };

  /* The assistant is told never to quote a price. Website prices are public, so that one question is answered from /sites/pricing. */
  function known(q) {
    if (/\b(cost|price|prices|pricing|how much|charge)\b/i.test(q) && /\b(web ?sites?|sites?|web ?page)\b/i.test(q)) return { t: "Websites have set packages, paid once: Launch is $1,000, Signature is $1,750 and Full Rig is $2,500. Monthly plans start at $149. You get your exact price in writing on the free consultation, before you pay anything.", l: ["/sites/pricing", "/sites"] };
    return null;
  }
  var LOCAL = [[/call|phone|voicemail|answer/i, "Missed calls can get a text back in seconds, in your words, with a time to book. You don't pick up anything.", ["/answering", "/phone-agent"]], [/quot|estimat|follow/i, "Quotes that go quiet can be followed up on a schedule until you get a yes or a no.", ["/follow-up", "/estimates"]], [/schedul|calendar|book|show/i, "Booking, confirmations and reminders can all run on their own.", ["/booking", "/reminders"]], [/review|google/i, "Every finished job can be asked for a review, and every review answered.", ["/reviews", "/local-search"]], [/invoice|paid|money/i, "Invoices can go out the day the job ends and be followed up until they are paid.", ["/invoicing", "/bookkeeping"]], [/web|site/i, "We build websites that let people book, order or ask for an estimate.", ["/sites", "/sites/pricing"]]];
  function offline(q) { for (var i = 0; i < LOCAL.length; i++) if (LOCAL[i][0].test(q)) return { t: LOCAL[i][1], l: LOCAL[i][2] }; return { t: "I can't reach the assistant right now. Ask Sam on the free 15-minute consultation, or send him an email.", l: ["/contact"] }; }

  function row(o) {
    var r = el("div", "ask-o"); r.setAttribute("role", "option"); r.id = "ask-o" + rows.length; r.appendChild(svg(o.i || PAGE)); r.appendChild(el("span", "", o.n)); if (o.g) r.appendChild(el("em", "", o.g));
    var k = rows.length; r.addEventListener("pointermove", function () { if (at !== k) pick(k, true); }); r.addEventListener("click", o.run); rows.push({ e: r, run: o.run }); list.appendChild(r);
  }
  function head(t) { var p = el("p", "ask-g", t); p.setAttribute("role", "presentation"); list.appendChild(p); }
  function pick(k, still) {
    if (!rows.length) { inp.removeAttribute("aria-activedescendant"); return; } at = (k + rows.length) % rows.length;
    rows.forEach(function (r, i) { r.e.setAttribute("aria-selected", i === at); }); inp.setAttribute("aria-activedescendant", rows[at].e.id); if (!still) rows[at].e.scrollIntoView({ block: "nearest" });
  }
  var go = function (h) { return function () { track("Ask: open " + h); if (h === location.pathname) return hide(); location.href = h; }; };
  var pageRow = function (p) { row({ n: p.n, g: p.g, i: p.h === "/book" ? CAL : PAGE, run: go(p.h) }); };
  function draw() {
    if (chat) return; var q = inp.value.trim(); list.textContent = ""; list.scrollTop = 0; rows = []; list.setAttribute("role", "listbox");
    if (!q) {
      head("Ask"); ["What do websites cost?", "How does missed-call texting work?"].forEach(function (t) { row({ n: t, i: ASK, run: function () { ask(t); } }); }); row({ n: "Book your free 15-minute consultation", i: CAL, run: go("/book") });
      head("Go to"); ["/everything", "/sites", "/sites/work", "/sites/pricing", "/pricing", "/contact"].forEach(function (h) { var p = pages().filter(function (x) { return x.h === h; })[0]; if (p) pageRow(p); });
    } else {
      var m = match(q).slice(0, 8), question = /\?/.test(q) || q.split(/\s+/).length > 2 || !m.length, askRow = function () { head("Ask Cinder"); row({ n: q, i: ASK, g: "Get an answer", run: function () { ask(q); } }); };
      if (question) askRow(); if (m.length) { head("Pages"); m.forEach(pageRow); } if (!question) askRow();
    }
    pick(0);
  }
  function back() { chat = false; inp.placeholder = "Ask Cinder or jump to a page"; d.classList.remove("ask-c"); draw(); }
  function ask(q) {
    q = q.trim().slice(0, 500); if (!q || busy) return;
    if (!chat) { chat = true; list.textContent = ""; list.setAttribute("role", "log"); rows = []; inp.removeAttribute("aria-activedescendant"); log = []; }
    inp.value = ""; inp.placeholder = "Ask a follow-up"; busy = true; track("Ask: question");
    var box = el("div", "ask-m"), out = el("div"), w = el("span", "ask-w"); box.appendChild(el("b", "", q)); w.innerHTML = "<i></i><i></i><i></i>"; w.setAttribute("aria-label", "Thinking"); out.appendChild(w); box.appendChild(out); list.appendChild(box); box.scrollIntoView({ block: "nearest" });
    log.push({ role: "user", content: q });
    var show = function (a) {
      busy = false; if (!box.isConnected) return; log.push({ role: "assistant", content: a.t }); out.textContent = a.t;
      var k = el("div", "ask-k"), b = el("a", "go", "Book your free 15-minute consultation"), used = {}; b.href = "/book"; b.setAttribute("data-track", "Book: ask"); k.appendChild(b);
      a.l.forEach(function (h) { if (used[h] || h === "/book" || !name(h)) return; used[h] = 1; var x = el("a", "", name(h)); x.href = h; k.appendChild(x); }); box.appendChild(k); box.scrollIntoView({ block: "nearest" }); inp.focus({ preventScroll: true });
    };
    var k = known(q); if (k) return setTimeout(function () { show(k); }, CALM ? 0 : 260);
    if (log.filter(function (m) { return m.role === "user"; }).length > MAX) return show({ t: "That is about as far as I can take it here. Sam can go through the rest with you on the free 15-minute consultation.", l: [] });
    fetch("/api/site-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: log }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.reply) throw 0; var l = []; var t = j.reply.replace(/\[\[([a-z-]+)\]\]/g, function (_, s) { l.push("/" + s); return ""; }).replace(/[ \t]{2,}/g, " ").trim(); match(q).slice(0, 2).forEach(function (p) { l.push(p.h); }); return { t: t, l: l.filter(function (h, i) { return l.indexOf(h) === i; }).slice(0, 3) }; }); })
      .then(show, function () { show(offline(q)); });
  }
  function build() {
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    d = el("dialog", "ask-d"); d.setAttribute("aria-label", "Ask Cinder");
    var q = el("div", "ask-q"), x = el("button", "", matchMedia("(hover:none)").matches ? "Close" : "Esc"); inp = el("input"); inp.type = "text"; inp.maxLength = 500; inp.placeholder = "Ask Cinder or jump to a page"; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("enterkeyhint", "go");
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-label", "Ask Cinder or jump to a page"); inp.setAttribute("aria-expanded", "true"); inp.setAttribute("aria-controls", "ask-l"); inp.setAttribute("aria-autocomplete", "list"); x.type = "button"; x.setAttribute("aria-label", "Close");
    q.appendChild(svg(GLASS)); q.appendChild(inp); q.appendChild(x); list = el("div", "ask-l"); list.id = "ask-l"; list.setAttribute("aria-live", "polite");
    var f = el("div", "ask-f"); f.appendChild(el("span", "", "Please don’t share private details here.")); f.appendChild(el("span", "", "↑ ↓ to move, Enter to choose")); d.appendChild(q); d.appendChild(list); d.appendChild(f); document.body.appendChild(d);
    x.onclick = hide; inp.addEventListener("input", draw);
    inp.addEventListener("keydown", function (e) {
      if (e.isComposing) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!chat) { e.preventDefault(); pick(at + (e.key === "ArrowDown" ? 1 : -1)); } }
      else if (e.key === "Enter") { e.preventDefault(); if (chat) ask(inp.value); else if (rows[at]) rows[at].run(); }
      else if (e.key === "Backspace" && chat && !inp.value && !busy) { e.preventDefault(); back(); }
    });
    d.addEventListener("click", function (e) { if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide(); } });
    d.addEventListener("cancel", function (e) { e.preventDefault(); hide(); });
    d.addEventListener("close", function () { root.style.overflow = ""; closing = false; d.classList.remove("out"); if (from && from.isConnected && from.getClientRects().length && from !== document.body) from.focus({ preventScroll: true }); from = null; });
  }
  function hide() { if (!d || !d.open || closing) return; closing = true; if (CALM) return d.close(); d.classList.add("out"); setTimeout(function () { d.close(); }, 150); }
  function open() {
    if (document.querySelector("dialog[open]")) return; if (!d) build(); from = document.activeElement; inp.value = ""; busy = false; back(); root.style.overflow = "hidden"; d.showModal(); inp.focus(); track("Ask: opened");
  }
  window.cinderAsk = open; window.cinderAskToggle = function () { if (d && d.open) hide(); else open(); };
})();
