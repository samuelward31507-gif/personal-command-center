// Counts what people do on a client's site: pages, taps to call, directions, booking or ordering, and forms. No cookies, nothing about the visitor.
// Mark any link by hand with data-cinder="call", "directions", "book", or data-cinder="off" to leave it out.
(function () {
  var s = document.currentScript, k = s && s.getAttribute("data-k"); if (!k || window.__cinder) return; window.__cinder = 1;
  var to = new URL(s.src).origin + "/api/site-events?k=" + k + "&e=", last = {};
  function ping(e, more) { var now = Date.now(); if (e !== "page_view" && now - (last[e] || 0) < 1500) return; last[e] = now; var u = to + e + (more || ""); try { if (!(navigator.sendBeacon && navigator.sendBeacon(u))) fetch(u, { method: "POST", mode: "no-cors", keepalive: true }); } catch (x) {} }
  function view() { var v = ""; try { if (!sessionStorage.getItem("cv")) { sessionStorage.setItem("cv", "1"); v = "&v=1"; } } catch (x) {} ping("page_view", v); }
  var MAPS = /^(maps:|geo:)|^https?:\/\/(maps\.apple\.com|maps\.google\.|(www\.)?google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl)/i;
  var SHOP = /^https?:\/\/([a-z0-9-]+\.)*(calendly|cal|acuityscheduling|booksy|vagaro|squareup|square|fresha|schedulicity|setmore|opentable|resy|toasttab|doordash|ubereats|grubhub|clover|chownow|slicelife|fareharbor|peek)\.(com|site|co|me)\b/i;
  var WORDS = /^(book|order|reserve|schedule|see (the )?menu|view (the )?menu|menu\b|make a (booking|reservation)|get tickets|see dates|start (an |your )?order)/i;
  function kind(el) {
    var by = el.getAttribute("data-cinder"), href = el.getAttribute("href") || ""; if (by === "off") return "";
    if (by === "call" || /^tel:/i.test(href)) return "call_click"; if (by === "directions" || MAPS.test(href)) return "directions_click";
    return by === "book" || by === "order" || SHOP.test(href) || WORDS.test((el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim()) ? "book_or_order_click" : "";
  }
  document.addEventListener("click", function (e) { var a = e.target && e.target.closest && e.target.closest("a[href], button, [data-cinder]"); if (!a || (a.type === "submit" && a.form)) return; var x = kind(a); if (x) ping(x); }, true);
  document.addEventListener("submit", function () { ping("form_submit"); }, true);
  // A page kept in memory and shown again with the back button is a new view.
  window.addEventListener("pageshow", function (e) { if (e.persisted) view(); });
  view();
})();
