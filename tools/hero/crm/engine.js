// The camera, the cursor and the callouts of the CRM films. Everything is a function of time; beats come from voice/manifest.json, so the picture follows the voice.
// A film's run() describes what happens: cam (where the view goes), go (cursor to an element, and a press), view (which screen is open), show/hide/say for what lands on the screen.
(function () {
  const { tw, on } = F, $ = (s, r) => (r || document).querySelector(s), PH = innerWidth < 700;
  const bez = (x1, y1, x2, y2) => x => { let a = 0, b = 1, u = x; for (let i = 0; i < 22; i++) { u = (a + b) / 2; const v = 3 * u * (1 - u) * (1 - u) * x1 + 3 * u * u * (1 - u) * x2 + u * u * u; v < x ? a = u : b = u; } return 3 * u * (1 - u) * (1 - u) * y1 + 3 * u * u * (1 - u) * y2 + u * u * u; };
  const GLIDE = bez(.45, .05, .15, 1), CAMERA = bez(.5, 0, .12, 1), cl = (v, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
  const ST = PH ? { w: 480, h: 600, l: 22, t: 70, b: 556 } : { w: 1280, h: 720, l: 64, t: 62, b: 668 };
  const win = $('.fw'), cur = $('.cu'), pill = $('.co'), WW = PH ? 496 : 1152, WH = PH ? 552 : 606, REST = PH ? .88 : 1, cams = [], path = [], press = [], views = [], pills = [];
  const box = e => { if (Array.isArray(e)) { const l = e.map(box), x = Math.min(...l.map(b => b.x)), y = Math.min(...l.map(b => b.y)); return { x, y, w: Math.max(...l.map(b => b.x + b.w)) - x, h: Math.max(...l.map(b => b.y + b.h)) - y }; } const r = (typeof e === 'string' ? $(e) : e).getBoundingClientRect(), o = win.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height }; };
  // where the window sits when the view is on `b` (a box in the window) at zoom z. The window never pulls away from its resting edges
  const place = (b, z) => { const s = z, tx = cl(ST.w / 2 - (b.x + b.w / 2) * s, ST.w - ST.l - WW * s, ST.l), low = ST.t + (b.y + b.h) * s - (ST.h - 34), ty = cl(ST.t - Math.max(0, low), ST.b - WH * s, ST.t) /* the title bar stays under the callout unless the thing to see is lower down */; return { s, tx, ty }; };
  const C = window.C = {
    PH, box,
    cam(t, e, z, d = .85, pz) { const b = e ? box(e) : { x: 0, y: 0, w: WW, h: WH }; if (!e) { cams.push({ t, d, s: REST, tx: ST.l, ty: ST.t }); return; } cams.push({ t, d, ...place(b, PH ? pz || cl(440 / (b.w + 34), .88, 1.12) : z) }); },
    go(t, e, o = {}) { const b = Array.isArray(e) ? { x: e[0], y: e[1], w: 0, h: 0 } : box(e); path.push({ t, d: o.d || .6, x: b.x + b.w * (o.ax ?? .5), y: b.y + b.h * (o.ay ?? .56) }); if (o.press) press.push({ t: t + (o.d || .6) + .06, e: typeof e === 'string' ? $(e) : e }); return t + (o.d || .6) + .06; },
    /* on a phone the detail of a row slides over the list, as it does in the app */
    open(v, t) { if (PH) { const p = $(`[data-v="${v}"] .pn`); tw(p, 'x', 442, 0, t, .42, 'inout'); } },
    /* a new row pushes the rest down instead of filling a hole */
    land(e, t) { e = $(e); const h = e.offsetHeight, l = []; let n = e; while ((n = n.nextElementSibling)) l.push(n); n = e.parentElement; if (n.classList.contains('dl')) while ((n = n.nextElementSibling)) l.push(n); l.forEach(x => tw(x, 'y', -h, 0, t, .42, 'inout')); C.show(e, t + .08, -8, .34); },
    view(t, n) { views.push({ t, n }); },
    show(e, t, y = 8, d = .38) { [].concat(typeof e === 'string' ? [...document.querySelectorAll(e)] : e).forEach((x, i) => { tw(x, 'o', 0, 1, t + i * .07, d); tw(x, 'y', y, 0, t + i * .07, d + .1); }); },
    hide(e, t, d = .2) { tw(typeof e === 'string' ? [...document.querySelectorAll(e)] : e, 'o', 1, 0, t, d); },
    pop(e, t) { e = typeof e === 'string' ? $(e) : e; tw(e, 'o', 0, 1, t, .2); tw(e, 's', .82, 1, t, .36); },
    say(e, l) { e = typeof e === 'string' ? $(e) : e; const base = e.innerHTML; on(t => { let v = base; for (const [a, x] of l) if (t >= a) v = x; if (e.__v !== v) { e.__v = v; e.innerHTML = v; } }); },
    cls(e, c, a, b = 1e9) { e = typeof e === 'string' ? $(e) : e; on(t => e.classList.toggle(c, t >= a && t < b)); },
    px(e, prop, from, to, t0, d) { e = typeof e === 'string' ? $(e) : e; on(t => { const p = GLIDE(cl((t - t0) / d, 0, 1)); e.style[prop] = from + (to - from) * p + '%'; }); },
    pills(B) { B.forEach((b, i) => pills.push({ a: b.start + .12, z: (B[i + 1] ? B[i + 1].start : 1e9) - .16, x: b.pill })); },
    run(T) {
      F.T = T; F.off = 0; win.style.willChange = 'transform'; const hot = [...document.querySelectorAll('[data-h]')].map(e => [e, box(e), e.closest('.vw')]);
      on(t => {
        // the view never stands still: between moves it keeps creeping in, about half a percent a second
        let v0 = { ...cams[0] }; const creep = (v, h) => { const k = 1 + .0065 * Math.max(0, h), cx = ST.w / 2, cy = ST.t; return { s: v.s * k, tx: cx - (cx - v.tx) * k, ty: cy - (cy - v.ty) * k }; };
        for (let i = 0; i < cams.length && t >= cams[i].t; i++) { const q = cams[i], u = Math.min(t, cams[i + 1] ? cams[i + 1].t : 1e9) - q.t, e = i ? CAMERA(cl(u / q.d, 0, 1)) : 1; v0 = creep({ s: v0.s + (q.s - v0.s) * e, tx: v0.tx + (q.tx - v0.tx) * e, ty: v0.ty + (q.ty - v0.ty) * e }, u - (i ? q.d * .55 : 0)); }
        const { s, tx, ty } = v0; win.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
        // the cursor: one smooth path, a slight bend, never a jump
        let x = path[0].x, y = path[0].y; for (let i = 1; i < path.length; i++) { const q = path[i]; if (t < q.t) break; const e = GLIDE(cl((t - q.t) / q.d, 0, 1)), dx = q.x - x, dy = q.y - y, b = Math.sin(Math.PI * e) * .07; x += dx * e - dy * b; y += dy * e + dx * b; }
        let dn = 0; press.forEach(q => { const u = t - q.t; if (u > -.07 && u < .16) dn = Math.max(dn, 1 - Math.abs(u) / (u < 0 ? .07 : .16)); if (q.e) q.e.classList.toggle('dn', u > -.04 && u < .12); });
        cur.style.transform = `translate(${tx + x * s}px,${ty + y * s}px) scale(${(PH ? 1.05 : 1) * (1 - .14 * dn)})`;
        let v = views[0].n; views.forEach(q => { if (t >= q.t) v = q.n; }); document.querySelectorAll('.vw').forEach(e => e.classList.toggle('on', e.dataset.v === v)); document.querySelectorAll('.cc-r [data-to]').forEach(e => e.classList.toggle('on', v.startsWith(e.dataset.to)));
        hot.forEach(([e, b, w]) => e.classList.toggle('hov', (!w || w.dataset.v === v) && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h));
        const q = pills.find(q => t >= q.a && t < q.z + .2); if (!q) { pill.style.opacity = 0; return; } if (pill.__x !== q.x) { pill.__x = q.x; pill.firstChild.textContent = q.x; } const i = CAMERA(cl((t - q.a) / .42, 0, 1)), o = cl((t - q.z) / .16, 0, 1); pill.style.opacity = i * (1 - o); pill.style.filter = i < 1 ? `blur(${(1 - i) * 7}px)` : 'none'; pill.style.transform = `translateX(-50%) translateY(${(1 - i) * -7}px)`;
      });
    },
  };
})();
