// Renders one example site as a real, responsive page, and makes its controls work.
(function () {
  var root = document.getElementById("site"), k = root.getAttribute("data-site"), mq = window.matchMedia("(min-width: 1000px)");
  var go = { Menu: "menu", Services: "menu", Bakery: "menu", "Café": "menu", Order: "feat", Catering: "feat", Book: "feat", Today: "feat", Schedule: "feat", Barbers: "about", "Book the truck": "about", Visit: "visit" };
  function jump(id) { var t = root.querySelector('[data-s="' + id + '"]') || root.querySelector('[data-s="feat"]'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - root.querySelector(".ms-nav").offsetHeight - 12, behavior: "smooth" }); }
  function render() {
    root.innerHTML = window.CinderSites.html(k, mq.matches ? "d" : "m");
    root.querySelectorAll(".ms-links i").forEach(function (a) { a.setAttribute("role", "link"); a.tabIndex = 0; a.addEventListener("click", function () { jump(go[a.textContent] || "feat"); }); });
    root.querySelectorAll(".ms-cta,.ms-act[data-a=order],.ms-act[data-a=book]").forEach(function (b) { b.setAttribute("role", "button"); b.tabIndex = 0; b.addEventListener("click", function () { jump("feat"); }); });
    root.querySelectorAll(".ms-act[data-a=dir]").forEach(function (b) { b.setAttribute("role", "button"); b.tabIndex = 0; b.addEventListener("click", function () { jump(root.querySelector('[data-s="visit"]') ? "visit" : "feat"); }); });
    // pickers: one choice per group
    [".ms-tabs i", ".ms-pick i", ".ms-days span", ".ms-brb span"].forEach(function (sel) {
      root.querySelectorAll(sel).forEach(function (el) { el.addEventListener("click", function () { el.parentNode.querySelectorAll(el.tagName.toLowerCase()).forEach(function (x) { x.classList.toggle("on", x === el); }); }); });
    });
    root.querySelectorAll(".ms-slots i:not(.x)").forEach(function (el) { el.addEventListener("click", function () { root.querySelectorAll(".ms-slots i").forEach(function (x) { x.classList.toggle("on", x === el); }); var b = root.querySelector(".ms-bk .ms-btn"); if (b) b.textContent = b.textContent.replace(/\d{1,2}:\d{2}/, el.textContent); }); });
    root.querySelectorAll(".ms-fl b").forEach(function (g) { g.querySelectorAll("i").forEach(function (el) { el.addEventListener("click", function () { g.querySelectorAll("i").forEach(function (x) { x.classList.toggle("on", x === el); }); }); }); });
  }
  render();
  (mq.addEventListener ? mq.addEventListener("change", render) : mq.addListener(render));
})();
