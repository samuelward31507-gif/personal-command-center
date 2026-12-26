/* The Updates box: one email address, saved by the same endpoint as the offer popup. Sends nothing by itself. */
(function () {
  var f = document.querySelector(".upd-f"); if (!f) return;
  var em = f.elements.email, go = f.querySelector("button"), n = f.querySelector(".upd-n"), first = n.innerHTML;
  function say(t, bad) { n.textContent = t; n.classList.toggle("bad", !!bad); if (bad) em.setAttribute("aria-invalid", "true"); }
  em.addEventListener("input", function () { if (em.hasAttribute("aria-invalid")) { em.removeAttribute("aria-invalid"); n.classList.remove("bad"); n.innerHTML = first; } });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); if (go.disabled) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) { say("Enter a valid email.", true); return em.focus(); }
    go.disabled = true; go.textContent = "Saving…";
    var c = window.AbortController && new AbortController(), t = setTimeout(function () { if (c) c.abort(); }, 20000);
    fetch("/api/offer-signup", { method: "POST", headers: { "Content-Type": "application/json" }, signal: c ? c.signal : undefined, body: JSON.stringify({ kind: "updates", email: em.value.trim(), page: location.pathname, fax: f.elements.fax.value }) })
      .then(function (r) { return r.json().then(function (j) { if (r.ok && j.ok === true) return; throw j && j.error && (j.field || r.status === 429) ? j.error : 0; }); })
      .then(function () { f.classList.add("done"); say("You\u2019re on the list."); if (window.cinderTrack) window.cinderTrack("click", { label: "Updates: signed up" }); })
      .catch(function (x) { say(typeof x === "string" ? x : "That didn\u2019t save. Try again.", true); go.disabled = false; go.textContent = "Sign up"; })
      .then(function () { clearTimeout(t); });
  });
})();
