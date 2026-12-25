/* Holiday offer: 25% off the one-time website setup price. One card on desktop, a bottom sheet on phones.
   Shows once, after someone has actually looked around. Closing it hides it for 7 days, booking hides it for good.
   It turns itself off after December 31, 2026 (Mountain time). To preview it any time before then: add ?offer=show */
(function () {
  var END = Date.UTC(2027, 0, 1, 7), KEY = "cinder.offer", DAY = 864e5;
  if (Date.now() >= END || !("HTMLDialogElement" in window)) return;
  var get = function () { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  var set = function (o) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(get(), o))); } catch (e) { /* private mode */ } };
  var track = function (l) { if (window.cinderTrack) window.cinderTrack("click", { label: l }); };
  var force = /[?&]offer=show\b/.test(location.search), s = get(), d, shown = false, t0 = Date.now();
  // Anyone already heading to the calendar has said yes, so leave them alone.
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href*="/book"],a[href$="#book"],a[href*="cal.com"]'); if (a) set({ booked: 1 }); });
  if (!force && (s.booked || (s.closed && Date.now() - s.closed < 7 * DAY))) return;

  var CSS = '.cof{box-sizing:border-box;width:min(880px,calc(100vw - 48px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:0;border:1px solid #121417;border-radius:16px;background:#fff;color:#121417;overflow:hidden;font-family:"Inter",InterVariable,"Inter Variable",system-ui,sans-serif;box-shadow:0 24px 64px -16px rgb(18 20 23/.3)}.cof *{box-sizing:border-box}'
    + '.cof::backdrop{background:rgb(18 20 23/.42)}.cof[open]{animation:cof-in .32s cubic-bezier(.23,1,.32,1)}.cof[open]::backdrop{animation:cof-f .24s ease-out}@keyframes cof-in{from{opacity:0;transform:translateY(12px) scale(.98)}}@keyframes cof-f{from{opacity:0}}'
    + '.cof-g{display:grid;grid-template-columns:1fr 1fr}.cof-t{display:flex;flex-direction:column;align-items:flex-start;padding:40px 36px 32px}.cof h2{margin:0;font-size:17px;line-height:1.35;font-weight:500;letter-spacing:-.01em;color:#121417;text-wrap:balance}.cof h2 b{display:block;margin:0 0 14px -4px;font-size:88px;line-height:.9;font-weight:600;letter-spacing:-.065em}'
    + '.cof-p{margin:20px 0 0;padding:14px 0;width:100%;border-block:1px solid #e6e7ea;display:flex;align-items:baseline;gap:10px;font-size:15px;color:#5c5f66}.cof-p s{color:#75777d}.cof-p strong{font-size:22px;font-weight:600;letter-spacing:-.03em;color:#121417}'
    + '.cof-b{display:flex;align-items:center;justify-content:center;width:100%;height:50px;margin-top:22px;border-radius:10px;background:#121417;color:#fff!important;font-size:16px;font-weight:600;letter-spacing:-.01em;text-decoration:none;transition:background-color .15s,transform .14s cubic-bezier(.23,1,.32,1)}.cof-b:hover{background:#2a2d33}.cof-b:active{transform:scale(.98)}'
    + '.cof-n{margin:14px 0 0;font-size:13px;line-height:1.45;color:#5c5f66}.cof-x{position:absolute;z-index:2;top:12px;right:12px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #d9dbdf;border-radius:10px;background:#fff;color:#121417;cursor:pointer;transition:background-color .15s}.cof-x:hover{background:#f2f3f5}.cof:focus{outline:none}.cof :focus-visible{outline:2px solid #266df0;outline-offset:2px}'
    + '.cof-v{position:relative;overflow:hidden;background:#f2f3f5;border-left:1px solid #e6e7ea}.cof-v img{position:absolute;display:block;border:1px solid #121417;background:#fff}.cof-w{left:36px;top:76px;width:620px;height:auto;border-radius:10px}.cof-m{right:36px;bottom:-46px;width:148px;height:auto;border-radius:20px;box-shadow:0 12px 28px -8px rgb(18 20 23/.35)}'
    + '@media(max-width:760px){.cof{width:100%;margin:auto 0 0;border-width:1px 0 0;border-radius:20px 20px 0 0}.cof[open]{animation-name:cof-up}@keyframes cof-up{from{transform:translateY(100%)}}.cof-g{display:block}.cof-v{display:none}.cof-t{padding:28px 20px calc(20px + env(safe-area-inset-bottom))}.cof h2 b{font-size:72px;margin-bottom:12px}.cof h2{font-size:18px;padding-right:8px}.cof-p{margin-top:16px;padding:12px 0}.cof-b{margin-top:18px;height:54px;font-size:17px}}'
    + '@media(prefers-reduced-motion:reduce){.cof[open],.cof[open]::backdrop{animation:none}}';

  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    d = document.createElement("dialog"); d.className = "cof"; d.tabIndex = -1; d.setAttribute("aria-labelledby", "cof-h");
    d.innerHTML = '<button class="cof-x" type="button" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>'
      + '<div class="cof-g"><div class="cof-t"><h2 id="cof-h"><b>25% off</b>your new website, if you book a call by December 31.</h2>'
      + '<p class="cof-p">Sites from <s>$1,000</s> <strong>$750</strong></p>'
      + '<a class="cof-b" data-track="Book: holiday offer" href="/book?offer=holiday25">Book your free consultation</a>'
      + '<p class="cof-n">15 minutes with Sam. No obligation. The 25% comes off the one-time setup price. Monthly plans stay the same.</p></div>'
      + '<div class="cof-v" aria-hidden="true"><img class="cof-w" src="/media/sites/pg-home.webp" alt=""><img class="cof-m" src="/media/sites/rdp-hero.webp" alt=""></div></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".cof-x")) d.close(); });
    d.addEventListener("close", function () { document.documentElement.style.overflow = ""; set({ closed: Date.now() }); });
  }
  function busy() { var a = document.activeElement; return document.hidden || document.fullscreenElement || document.querySelector("dialog[open]") || (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName)); }
  function show() {
    if (shown || busy() || (!force && get().booked)) return;
    shown = true; build(); document.documentElement.style.overflow = "hidden"; d.showModal(); d.focus({ preventScroll: true }); track("Holiday offer: shown"); stop();
  }
  var tick = setInterval(function () {
    var sec = (Date.now() - t0) / 1000, far = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (force ? sec > .4 : (sec > 12 && far > .25) || sec > 35) show();
  }, 500);
  var leave = function (e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 6000) show(); };
  function stop() { clearInterval(tick); document.removeEventListener("mouseout", leave); }
  if (matchMedia("(hover:hover)").matches) document.addEventListener("mouseout", leave);
})();
