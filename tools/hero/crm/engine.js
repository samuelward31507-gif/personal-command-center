// The camera, the cursor and the callouts of the CRM films. Everything is a function of time; beats come from voice/manifest.json, so the picture follows the voice.
// A film's run() describes what happens: cam (where the view goes), go (cursor to an element, and a press), view (which screen is open), show/hide/say for what lands on the screen.
(function () {
  const { on } = F, tw = (...a) => F.tw(...a), $ = (s, r) => (r || document).querySelector(s), PH = innerWidth < 700;
  const bez = (x1, y1, x2, y2) => x => { let a = 0, b = 1, u = x; for (let i = 0; i < 22; i++) { u = (a + b) / 2; const v = 3 * u * (1 - u) * (1 - u) * x1 + 3 * u * u * (1 - u) * x2 + u * u * u; v < x ? a = u : b = u; } return 3 * u * (1 - u) * (1 - u) * y1 + 3 * u * u * (1 - u) * y2 + u * u * u; };
  const GLIDE = bez(.46, 0, .2, 1), CAMERA = bez(.56, 0, .2, 1), cl = (v, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
  const ST = PH ? { w: 480, h: 600, l: 22, t: 70, b: 556 } : { w: 1280, h: 720, l: 64, t: 66, b: 672 };
  const win = $('.fw'), cur = $('.cu'), pill = $('.co'), WW = PH ? 496 : 1152, WH = PH ? 552 : 606, REST = PH ? .88 : 1, bar = ['.fl', '.ft0', '.fr'].map(x => $(x)), cams = [], path = [], press = [], views = [], pills = [], hotX = [];
  const box = e => { if (Array.isArray(e)) { const l = e.map(box), x = Math.min(...l.map(b => b.x)), y = Math.min(...l.map(b => b.y)); return { x, y, w: Math.max(...l.map(b => b.x + b.w)) - x, h: Math.max(...l.map(b => b.y + b.h)) - y }; } const r = (typeof e === 'string' ? $(e) : e).getBoundingClientRect(), o = win.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height }; };
  // where the window sits when the view is on `b` (a box in the window) at zoom z. The window never pulls away from its resting edges
  // Two framings, never one in between: the whole window, or the page beside the sidebars filling the frame edge to edge, so no word is ever cut at the side
  const SB = 212, FULL = (ST.w - ST.l) / (WW - SB), LOW = ST.h - ST.t - 30; const near = b => ({ s: FULL, tx: -SB * FULL, ty: ST.t, near: 1 }), home = () => ({ s: REST, tx: ST.l, ty: ST.t });
  const place = (b, z) => { if (!PH) { if (z < 1.15) return home(); return near(b); } /* the title bar never moves up under the callout: if the thing to see is low in the window, the zoom gives way instead */ const s = Math.max(REST, Math.min(z, (ST.h - 26 - ST.t) / (b.y + b.h))), tx = cl(ST.w / 2 - (b.x + b.w / 2) * s, ST.w - ST.l - WW * s, ST.l), ty = ST.t; return { s, tx, ty }; };
  const foot = document.createElement('div'); foot.className = 'ftr'; win.append(foot);
  const busy = [], tw0 = F.tw; // every movement is noted down, so quiet() can prove nothing on screen stands still for long
  F.tw = (el, p, a, b, t0, d, e) => { if (el && a !== b && d > .05) busy.push([t0, t0 + d * .8]); tw0(el, p, a, b, t0, d, e); };
  /* the camera goes in once, stays while the story plays, and comes out once */
  let wide = 0; const once = () => { if (PH) return; if (wide) { cams.splice(1); return; } const a = cams.findIndex(c => c.near); if (a < 0) return; cams[a].t = Math.max(cams[a].t, 1); let z = cams.length; while (z > a + 1 && !cams[z - 1].near) z--; for (let i = cams.length - 1; i > a; i--) if (i !== z) cams.splice(i, 1); for (let i = a - 1; i > 0; i--) cams.splice(i, 1); };
  const C = window.C = {
    PH, box, cams, path, press, wide() { wide = 1; },
    cam(t, e, z, d = .85, pz) { const b = e ? box(e) : { x: 0, y: 0, w: WW, h: WH }, f = e && $([].concat(e)[0]), both = f && f.closest('.two') && !f.closest('.pn'); if (both) { z = Math.min(z, 1.24); b.w = WW - 24 - b.x; } d = Math.max(d, PH ? 0 : 1.25); if (!e) { cams.push({ t, d, s: REST, tx: ST.l, ty: ST.t }); return; } cams.push({ t, d, ...place(b, PH ? pz || cl(440 / (b.w + 34), .88, 1.12) : z) }); },
    go(t, e, o = {}) { const el = Array.isArray(e) ? null : typeof e === 'string' ? $(e) : e, b = el ? box(el) : { x: e[0], y: e[1], w: 0, h: 0 }, d = o.d || .6; let ax = o.ax ?? .5; if (el && el.matches('.dl p') && ax > .4 && ax < .8) ax = .34;
      const x = b.x + b.w * ax, y = b.y + b.h * (o.ay ?? .56), l = path[path.length - 1], D = l && t >= 0 ? Math.max(d, Math.min(1.25, .55 + Math.hypot(x - l.x, y - l.y) / 950)) : d, lp = press[press.length - 1], t0 = l && t >= 0 ? Math.max(l.t + .2, t + d - D, lp ? lp.t + .16 : 0, 0) : t, A = l && t >= 0 ? Math.max(t + d, t0 + D * .8) : t + d; path.push({ t: t0, d: A - t0, x, y }); if (o.press) press.push({ t: A + .06, e: el }); return A + .06; },
    /* on a phone the detail of a row slides over the list, as it does in the app */
    open(v, t) { if (PH) { const p = $(`[data-v="${v}"] .pn`); tw(p, 'x', 442, 0, t, .42, 'inout'); } },
    /* a new row pushes the rest down instead of filling a hole */
    land(e, t) { e = $(e); const h = e.offsetHeight, l = []; let n = e; while ((n = n.nextElementSibling)) l.push(n); n = e.parentElement; if (n.classList.contains('dl')) while ((n = n.nextElementSibling)) l.push(n); l.forEach(x => tw(x, 'y', -h, 0, t, .42, 'inout')); C.show(e, t + .36, -3, .24); },
    view(t, n) { views.push({ t, n }); },
    show(e, t, y = 8, d = .38) { [].concat(typeof e === 'string' ? [...document.querySelectorAll(e)] : e).forEach((x, i) => { tw(x, 'o', 0, 1, t + i * .07, d); tw(x, 'y', y, 0, t + i * .07, d + .1); }); },
    hide(e, t, d = .2) { tw(typeof e === 'string' ? [...document.querySelectorAll(e)] : e, 'o', 1, 0, t, d); },
    pop(e, t) { e = typeof e === 'string' ? $(e) : e; tw(e, 'o', 0, 1, t, .2); tw(e, 's', .82, 1, t, .36); },
    say(e, l) { e = typeof e === 'string' ? $(e) : e; const base = e.innerHTML; on(t => { let v = base; for (const [a, x] of l) if (t >= a) v = x; if (e.__v !== v) { e.__v = v; e.innerHTML = v; } }); },
    /* a box is only ever lit while the cursor is inside it: 'sel' no longer holds a highlight after the cursor has left, it just makes the box one the cursor can light */
    cls(e, c, a, b = 1e9) { e = typeof e === 'string' ? $(e) : e; if (c === 'sel') { e.classList.add('hx'); hotX.push(e); return; } on(t => e.classList.toggle(c, t >= a && t < b)); },
    px(e, prop, from, to, t0, d) { e = typeof e === 'string' ? $(e) : e; on(t => { const p = GLIDE(cl((t - t0) / d, 0, 1)); e.style[prop] = from + (to - from) * p + '%'; }); },
    /* one label turns into the next: the old one fades as the new one grows in, on the same spot */
    swap(e, l) { e = $(e); const w = document.createElement('div'); w.className = 'lbx'; e.replaceWith(w); w.append(e); let a = e; l.forEach(([t, h, c]) => { const n = document.createElement('span'); n.className = (/\bbk\b/.test(c) ? '' : 'pl ') + (c || ''); n.innerHTML = h; w.append(n); tw(a, 'o', 1, 0, t, .1, 'lin'); tw(n, 'o', 0, 1, t + .09, .18); a = n; }); },
    /* someone is typing: three dots where the message will land, until it lands */
    dots(e, a, z) { e = $(e); if (z - a < .24) return; const d = document.createElement('p'), me = e.classList.contains('me'); d.className = (me ? 'me' : 'th') + ' dt'; d.innerHTML = '<i></i><i></i><i></i>'; e.parentElement.append(d); d.style.top = e.offsetTop + 'px'; d.style[me ? 'right' : 'left'] = 0; busy.push([a, z]); tw(d, 'o', 0, 1, a, .16); tw(d, 'o', 1, 0, z - .06, .1); const k = [...d.children]; on(t => { if (t > a - .1 && t < z + .1) k.forEach((x, i) => { const w = Math.max(0, Math.sin((t - a) * 9 - i * .95)); x.style.transform = `translateY(${-3.5 * w}px)`; x.style.opacity = .45 + .55 * w; }); }); },
    /* the dots become the message, whole: never an empty bubble */
    write(e, t) { e = $(e); e.style.transformOrigin = e.classList.contains('me') ? '100% 0' : '0 0'; tw(e, 'o', 0, 1, t, .16); tw(e, 's', .94, 1, t, .32); },
    /* a row lights up once and settles */
    glow() { /* a row is lit by the cursor and by nothing else */ },
    /* what every film starts with */
    kit(B, T) { C.pills(B); C.run(T); const b = B.map(x => x.start), e = B.map(x => x.end); C.cam(0, null, 1); return { b, e, at: (i, p) => b[i] + (e[i] - b[i]) * p, ok: document.querySelector('.okx .pi').outerHTML, rest: [1040, 520], $m: n => '$' + Math.round(n).toLocaleString('en-US'), n: (s, a, z, t0, d, f) => { busy.push([t0, t0 + d * .85]); F.num($(s), a, z, t0, d, f); }, nav: (t, to, v) => { const c = C.go(t, `[data-to=${to}]`, { d: .7, press: 1 }); C.view(c, v || to); return c; }, sec: (s, a, z) => { tw($(s), 'o', 0, 1, a, .24); if (z) tw($(s), 'o', 1, 0, z, .2); } }; },
    /* an outline around a real thing on the page the cursor is asking about */
    ring() { /* no outline on a box the cursor is not in */ },
    glows() { /* no chasing lights: one thing is lit at a time */ },
    /* waits where nothing happens are cut to a quarter second: cuts are [from, to] in the film's own time, and seek() then runs on the shown time */
    trim(l) { once(); l = l.filter(c => c[1] < F.T - 1.5); const K = .25, s0 = window.seek; F.L = F.T - l.reduce((n, [a, b]) => n + b - a - K, 0); const f0 = s => { let t = s; for (const [a, b] of l) { if (t <= a) break; t = t < a + K ? a + (t - a) / K * (b - a) : t + b - a - K; if (t <= b) break; } s0(t); };
      // the loop: the camera is already home and the cursor back where it starts. What's open closes, the first screen opens in its place and rests, and only then the film starts over
      const V = [...document.querySelectorAll(document.querySelector('.hw') ? '.pn,.ft0' : '.vws,.ft0,.cc-2')] /* a white page never blinks */, S = [...document.querySelectorAll('.sky')].slice(1), A = .32, Z = .42, H = .3, E = F.L, ez = x => x * x * (3 - 2 * x); F.L = E + A + Z + H; F.E = E;
      window.seek = s => { if (s < E) { f0(s); V.forEach(e => e.style.opacity = 1); return; } const u = s - E, p = ez(Math.min(1, u / (A + Z))); if (u < A) { f0(E - .001) /* E itself wraps to zero */; V.forEach(e => e.style.opacity = 1 - ez(u / A)); pill.style.opacity = 1 - ez(u / A); } else { s0(0); V.forEach(e => e.style.opacity = ez(Math.min(1, (u - A) / Z))); } S.forEach((e, i) => { const v = i === S.length - 1 ? 1 - p : 0; e.style.opacity = v; e.style.visibility = v ? 'visible' : 'hidden'; }); }; },
    quiet(T) { once(); const l = [...busy]; path.forEach(q => q.t >= 0 && l.push([q.t, q.t + q.d * .97])); cams.forEach(q => q.t > 0 && l.push([q.t, q.t + q.d * .9])); l.sort((a, b) => a[0] - b[0]); let z = 0; const o = []; l.concat([[T, T]]).forEach(([a, b]) => { if (a > z + .3) o.push([+z.toFixed(2), +a.toFixed(2)]); z = Math.max(z, b); }); return o; },
    pills(B) { B.forEach((b, i) => pills.push({ a: b.start + .12, z: (B[i + 1] ? B[i + 1].start : 1e9) - .16, x: b.pill })); },
    run(T) {
      F.T = T; F.off = 0; win.style.willChange = 'transform'; let hot = null; const stage = document.querySelector('.fs'); { const st = document.createElement('style'); st.textContent = '.hx.hov{background:rgb(255 255 255/.075)}'; document.head.append(st); }
      on(t => {
        // each move starts from wherever the last one is still heading, so nothing kinks when they overlap; at rest the view keeps creeping in, about half a percent a second
        const creep = (v, h) => { const k = 1 + .016 * (1 - Math.exp(-Math.max(0, h) / 4)), cx = v.near ? 0 : ST.w / 2, cy = ST.t; return { s: v.s * k, tx: v.near ? -SB * v.s * k : cx - (cx - v.tx) * k, ty: cy - (cy - v.ty) * k }; };
        let v0 = creep(cams[0], t); for (let i = 1; i < cams.length && t >= cams[i].t; i++) { const q = cams[i], u = t - q.t, e = CAMERA(cl(u / q.d, 0, 1)), g = creep(q, u - q.d * .55); v0 = { s: v0.s + (g.s - v0.s) * e, tx: v0.tx + (g.tx - v0.tx) * e, ty: v0.ty + (g.ty - v0.ty) * e }; }
        const hm = (x => x * x * (3 - 2 * x))(cl((t - T + 1.1) / .8, 0, 1)); { const g = cams[0]; v0 = { s: v0.s + (g.s - v0.s) * hm, tx: v0.tx + (g.tx - v0.tx) * hm, ty: v0.ty + (g.ty - v0.ty) * hm }; } // home again before the loop, to the pixel
        const { s, tx, ty } = v0; if (!PH) { const z = cl((s - 1.04) / .2, 0, 1), y = (ST.h - ty) / s; foot.style.opacity = z; foot.style.top = y - 46 / s + 'px'; foot.style.height = 48 / s + 'px'; } win.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
        // the title bar stays whole: its name, clock and status hold to the edges of what the camera can see, and the clock sits under the callout
        bar[0].style.transform = `translateX(${Math.max(0, -tx / s)}px)`; bar[2].style.transform = `translateX(${Math.min(0, (ST.w - tx) / s - WW)}px)`; bar[1].style.transform = `translateX(${(ST.w / 2 - tx) / s}px) translateX(-50%)`;
        // the cursor travels in arcs, slow out and slow in, like a wrist
        let x = path[0].x, y = path[0].y; for (let i = 1; i < path.length; i++) { const q = path[i], p = path[i - 1]; if (t < q.t) break; const e = GLIDE(cl((t - q.t) / q.d, 0, 1)), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, b = Math.min(L * .2, 84) * 4 * e * (1 - e) * (dx * dy > 0 ? 1 : -1); x += (q.x - x) * e - dy / L * b; y += (q.y - y) * e + dx / L * b; }
        { const w = Math.min(1, t / 1.2) * (1 - hm); x += w * (2.6 * Math.sin(t * 1.1) + 1.2 * Math.sin(t * 2.3 + 1)); y += w * (2 * Math.sin(t * .9 + .6) + 1 * Math.sin(t * 1.9)); }
        x += (path[0].x - x) * hm; y += (path[0].y - y) * hm;
        let dn = 0; press.forEach(q => { const u = t - q.t; if (u > -.07 && u < .16) dn = Math.max(dn, 1 - Math.abs(u) / (u < 0 ? .07 : .16)); if (q.e) q.e.classList.toggle('dn', u > -.04 && u < .12); });
        cur.style.transform = `translate(${tx + x * s}px,${ty + y * s}px) scale(${(PH ? 1.05 : 1) * (1 - .14 * dn)})`;
        let v = views[0].n; views.forEach(q => { if (t >= q.t) v = q.n; }); document.querySelectorAll('.vw').forEach(e => e.classList.toggle('on', e.dataset.v === v)); document.querySelectorAll('.cc-r [data-to]').forEach(e => e.classList.toggle('on', v.startsWith(e.dataset.to)));
        // where each box is right now, not where it was when the film began: rows land, cards move and panels slide, and the light follows the cursor exactly
        if (!hot) hot = [...new Set([...document.querySelectorAll('[data-h]'), ...hotX])].map(e => [e, e.closest('.vw')]); { const o = stage.getBoundingClientRect(), px = o.x + tx + x * s, py = o.y + ty + y * s; hot.forEach(([e, w]) => { const r = e.getBoundingClientRect(); e.classList.toggle('hov', r.width > 0 && (!w || w.dataset.v === v) && +(e.style.opacity || 1) > .5 && px > r.left && px < r.right && py > r.top && py < r.bottom); }); }
        const q = pills.find(q => t >= q.a && t < q.z + .2); if (!q) { pill.style.opacity = 0; return; } if (pill.__x !== q.x) { pill.__x = q.x; pill.firstChild.textContent = q.x; } const i = CAMERA(cl((t - q.a) / .42, 0, 1)), o = cl((t - q.z) / .16, 0, 1); pill.style.opacity = i * (1 - o); pill.style.filter = i < 1 ? `blur(${(1 - i) * 7}px)` : 'none'; pill.style.transform = `translateX(-50%) translateY(${(1 - i) * -7}px)`;
      });
    },
  };
})();
