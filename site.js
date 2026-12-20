/* Rueda truck template: live "Today" card, this week's stops, and the catering form.
   Stops come from /api/schedule (the owner's Google Calendar) or, if that isn't set up, schedule.json. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const CFG = window.TRUCK || {};
  const TZ = CFG.timezone || "America/Denver";
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const nowParts = () => {
    const o = {}; for (const p of new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date())) o[p.type] = p.value;
    return { date: `${o.year}-${o.month}-${o.day}`, mins: +o.hour * 60 + +o.minute };
  };
  const addDays = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const wd = iso => new Date(iso + "T12:00:00Z").getUTCDay();
  const toM = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fmt = t => { if (!t) return ""; let [h, m] = t.split(":").map(Number); const s = h < 12 ? "AM" : "PM"; h = h % 12 || 12; return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + s; };
  const range = s => s.start ? fmt(s.start) + (s.end ? " – " + fmt(s.end) : "") : "All day";
  const maps = s => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.address || s.spot);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dayName = (iso, today) => iso === today ? "Today" : iso === addDays(today, 1) ? "Tomorrow" : LONG[wd(iso)];

  // live: read from the owner's calendar. degraded: the calendar is set up but couldn't be read, so these are only usual hours.
  async function loadStops() {
    let degraded = false;
    try {
      const r = await fetch("/api/schedule", { cache: "no-store" });
      if (r.status === 200) { const d = await r.json(); if (Array.isArray(d.stops)) return { stops: d.stops, live: true, degraded: false }; }
      degraded = r.status >= 500;
    } catch {}
    const d = await fetch("schedule.json", { cache: "no-store" }).then(r => r.json()).catch(() => ({ weekly: [] }));
    const today = nowParts().date, stops = [];
    for (let i = -1; i < 14; i++) {
      const date = addDays(today, i);
      for (const w of d.weekly || []) if (w.day === DAYS[wd(date)]) stops.push({ date, start: w.start, end: w.end, spot: w.spot, address: w.address || "", note: w.note || "" });
    }
    return { stops, live: false, degraded };
  }

  function renderToday(stops, degraded = window.__degraded) {
    const card = $("#today"); if (!card) return;
    const { date: today, mins } = nowParts();
    const todays = stops.filter(s => s.date === today);
    // A stop that ends at or before it starts runs past midnight (e.g. 8 PM – 2 AM).
    const endM = s => toM(s.end) <= toM(s.start) ? toM(s.end) + 1440 : toM(s.end);
    const late = stops.find(s => s.date === addDays(today, -1) && s.start && s.end && endM(s) > 1440 && mins < endM(s) - 1440);
    const current = late ? Object.assign({}, late, { _left: endM(late) - 1440 - mins })
      : todays.find(s => s.start && s.end && mins >= toM(s.start) && mins < endM(s));
    const upcoming = todays.find(s => s.start && mins < toM(s.start));
    const next = stops.find(s => s.date > today);
    let state, label, stop;
    const left = m => m < 60 ? m + "m" : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "");
    if (current) { state = "open"; label = "Open now · closes in " + left(current._left ?? endM(current) - mins); stop = current; }
    else if (upcoming) { state = "soon"; label = "Opens in " + left(toM(upcoming.start) - mins) + " · " + fmt(upcoming.start); stop = upcoming; }
    else if (next) { state = "off"; label = (CFG.fixed ? (todays.length ? "Closed for today" : "Closed today") : (todays.length ? "Done for today" : "Not out today")) + (CFG.fixed ? " · opens " : " · next ") + dayName(next.date, today).toLowerCase(); stop = next; }
    else { state = "off"; label = "Check back soon"; stop = null; }
    if (degraded && stop) { label = "Usual hours · not confirmed today"; state = "off"; }
    card.dataset.state = state;
    $(".td-lab", card).textContent = label;
    $(".td-spot", card).textContent = stop ? stop.spot : "New stops coming up";
    $(".td-when", card).textContent = stop ? (state === "off" ? dayName(stop.date, today) + " · " : "") + range(stop) + (stop.address ? " · " + stop.address : "") : "Follow us for this week's spots.";
    // Pickup is always named with its day and time, so an order never quietly moves to tomorrow.
    const pDay = stop ? dayName(stop.date, today) : "", pTime = stop ? (current ? "until " + fmt(stop.end) : "from " + fmt(stop.start)) : "";
    window.__pickupDate = stop ? stop.date : null;
    window.__pickup = stop ? (CFG.fixed ? `${pDay}, ${pTime}` : `${pDay} at ${stop.spot}, ${pTime}`) : "";
    const where = $("#tk-where"); if (where) where.textContent = window.__pickup ? "Pickup " + window.__pickup.replace(/^(Today|Tomorrow)/, m => m.toLowerCase()) : (CFG.fixed ? "Pickup at the counter" : "Pickup at the truck");
    const note = $("#tk-note"); if (note) { note.hidden = !(stop && !current); note.textContent = stop && !current ? (upcoming ? `We open at ${fmt(stop.start)}. Your order is for then.` : `We're closed right now. This order is for ${pDay.toLowerCase() === "tomorrow" ? "tomorrow" : pDay}.`) : ""; }
    applyDays();
    const dir = $(".td-dir", card); if (stop) { dir.href = maps(stop); dir.hidden = false; } else dir.hidden = true;
  }

  // Items sold only on some days (e.g. birria on Sundays) can't be added for a pickup on another day.
  function applyDays() {
    const pd = window.__pickupDate; if (!pd) return;
    const day = DAYS[wd(pd)];
    document.querySelectorAll(".dish[data-days]").forEach(d => {
      const ok = d.dataset.days.split(",").includes(day), btn = $(".q-p", d);
      if (!btn) return;
      btn.disabled = !ok; d.classList.toggle("is-na", !ok);
      const lab = $(".na", d); if (lab) lab.hidden = ok;
      if (!ok) while (+($("output", d)?.textContent || 0) > 0) $(".q-m", d).click();
    });
  }

  function renderWeek(stops, live) {
    const list = $("#week-list"); if (!list) return;
    const { date: today } = nowParts();
    let html = "";
    for (let i = 0; i < 7; i++) {
      const date = addDays(today, i), day = stops.filter(s => s.date === date);
      const d = new Date(date + "T12:00:00Z");
      html += `<li class="wk${i === 0 ? " is-today" : ""}${day.length ? "" : " is-off"}"><div class="wk-d"><span>${i === 0 ? "Today" : DAYS[wd(date)]}</span><b>${d.getUTCDate()}</b></div>` +
        (day.length ? day.map(s => `<div class="wk-s"><h3>${esc(s.spot)}</h3><p class="wk-t">${esc(range(s))}</p>${s.address ? `<p class="wk-a">${esc(s.address)}</p>` : ""}${s.note ? `<p class="wk-n">${esc(s.note)}</p>` : ""}<a class="wk-go" href="${maps(s)}" target="_blank" rel="noopener">Directions</a></div>`).join("")
          : `<div class="wk-s"><h3>Off the road</h3><p class="wk-t">Prep day</p></div>`) + `</li>`;
    }
    list.innerHTML = html;
    const src = $("#week-src"); if (src) src.textContent = live ? "Updated live from the truck's calendar." : window.__degraded ? "We couldn't load the live calendar just now. These are our usual stops, so check our socials before you head out." : "Times can change with weather. Check here before you head out.";
    window.__stops = stops;
  }

  // Catering: a quick availability hint, then the request goes to the owner as a text (or email).
  function catering() {
    const f = $("#cater"); if (!f) return;
    const hint = $("#date-hint"), date = f.elements.date;
    const minD = addDays(nowParts().date, 2); date.min = minD;
    date.addEventListener("change", () => {
      const v = date.value, stops = window.__stops, last = addDays(nowParts().date, 13);
      if (!v) { hint.textContent = ""; return; }
      // The public route can show we're busy, but it can never confirm we're free.
      if (!stops || window.__degraded || v > last) { hint.dataset.s = "ok"; hint.textContent = "Availability not confirmed. Text us your date."; return; }
      const busy = stops.filter(s => s.date === v);
      hint.dataset.s = busy.length ? "busy" : "ok";
      hint.textContent = busy.length ? `We're at ${busy[0].spot} that day (${range(busy[0])}). Send it anyway and we'll see what works.` : "No public stop that day. We'll confirm availability when we text you back.";
    });
    const body = () => {
      const e = f.elements, when = e.date.value ? new Date(e.date.value + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "";
      return [`Catering request from ${e.name.value.trim()}`, `${e.kind.value}, ${when}${e.time.value ? " at " + fmt(e.time.value) : ""}`, `${e.guests.value} guests · ${e.where.value.trim()}`,
        e.notes.value.trim() ? "Notes: " + e.notes.value.trim() : "", `Reach me at ${e.phone.value.trim()}${e.email.value.trim() ? " or " + e.email.value.trim() : ""}`].filter(Boolean).join("\n");
    };
    const send = how => {
      if (!f.reportValidity()) return;
      const text = body();
      location.href = how === "email" ? `mailto:${CFG.email}?subject=${encodeURIComponent("Catering request")}&body=${encodeURIComponent(text)}` : `sms:${CFG.phone}?&body=${encodeURIComponent(text)}`;
      $("#cater-done").hidden = false;
    };
    f.addEventListener("submit", e => { e.preventDefault(); send("text"); });
    $("#cater-email")?.addEventListener("click", () => send("email"));
  }

  // Order ahead: steppers on each dish build a paper ticket; the order goes to the truck as a text.
  function ticket() {
    const tk = $("#ticket"); if (!tk) return;
    const lines = $("#tk-lines"), total = $("#tk-total"), order = new Map();
    const money = c => "$" + (c / 100).toFixed(2);
    const draw = (changed) => {
      let sum = 0, html = "";
      for (const [name, it] of order) { sum += it.qty * it.cents; html += `<li data-n="${esc(name)}"><b>${it.qty}×</b><span>${esc(name)}</span><span>${money(it.qty * it.cents)}</span></li>`; }
      lines.innerHTML = html; total.textContent = money(sum);
      let n = 0; for (const it of order.values()) n += it.qty;
      $("#tk-sum").textContent = `${n} item${n === 1 ? "" : "s"} · ${money(sum)}`;
      const show = order.size > 0, was = !tk.hidden;
      tk.hidden = !show;
      document.dispatchEvent(new CustomEvent("ticket:change", { detail: { show, was, changed } }));
    };
    document.querySelectorAll(".dish").forEach(d => {
      const name = d.dataset.name, cents = +d.dataset.cents, q = $(".qty", d), out = $("output", d);
      const set = n => {
        n = Math.max(0, Math.min(50, n));
        if (n) order.set(name, { qty: n, cents }); else order.delete(name);
        out.textContent = n; q.classList.toggle("has", n > 0); draw(name);
      };
      $(".q-p", d).addEventListener("click", () => set((order.get(name)?.qty || 0) + 1));
      $(".q-m", d).addEventListener("click", () => set((order.get(name)?.qty || 0) - 1));
    });
    const open = on => { tk.classList.toggle("open", on); $("#tk-mini").setAttribute("aria-expanded", on); if (on) $("#tk-name").focus({ preventScroll: true }); else if (tk.contains(document.activeElement) || document.activeElement === document.body) $("#tk-mini").focus({ preventScroll: true }); };
    tk.addEventListener("keydown", e => { if (e.key === "Escape" && tk.classList.contains("open")) { e.preventDefault(); open(false); } });
    $("#tk-mini").addEventListener("click", () => open(true));
    $("#tk-x").addEventListener("click", () => open(false));
    $("#tk-clear").addEventListener("click", () => { order.clear(); document.querySelectorAll(".dish .qty").forEach(q => { q.classList.remove("has"); $("output", q).textContent = 0; }); draw(null); });
    $("#tk-send").addEventListener("click", () => {
      const nm = $("#tk-name").value.trim();
      const items = [...order].map(([n, it]) => `${it.qty} × ${n}`).join(", ");
      let sum = 0; for (const it of order.values()) sum += it.qty * it.cents;
      const body = `Pickup order${window.__pickup ? " for " + window.__pickup : ""}: ${items}. Total ${money(sum)}.${nm ? " Name: " + nm + "." : ""}`;
      location.href = `sms:${CFG.phone}?&body=${encodeURIComponent(body)}`;
    });
  }

  // Fixed-location sites: highlight today's row in the hours list.
  function renderHours() {
    const t = DAYS[wd(nowParts().date)];
    document.querySelectorAll(".hrs li").forEach(li => li.classList.toggle("is-today", li.dataset.d === t));
  }

  loadStops().then(({ stops, live, degraded }) => { window.__stops = stops; window.__degraded = degraded; renderToday(stops); renderWeek(stops, live); renderHours(); document.dispatchEvent(new CustomEvent("stops:ready")); });
  catering();
  setInterval(() => window.__stops && renderToday(window.__stops), 30000);
  ticket();
})();
