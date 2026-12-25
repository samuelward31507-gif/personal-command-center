// Counts visits, taps to call and forms sent on a client's site. No cookies, nothing about the visitor.
(function () {
  var s = document.currentScript, k = s && s.getAttribute("data-k"); if (!k) return;
  var to = new URL(s.src).origin + "/api/site-ping?k=" + k + "&e=";
  function ping(e) { try { navigator.sendBeacon ? navigator.sendBeacon(to + e) : fetch(to + e, { method: "POST", mode: "no-cors", keepalive: true }); } catch (x) {} }
  try { if (!sessionStorage.getItem("cv")) { sessionStorage.setItem("cv", "1"); ping("visit"); } } catch (x) { ping("visit"); }
  document.addEventListener("click", function (e) { var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]'); if (a) ping("call"); }, true);
  document.addEventListener("submit", function () { ping("lead"); }, true);
})();
