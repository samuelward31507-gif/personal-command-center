// Films whose story is more than the working screen playing once (shot list, sections 3 to 5). t is seconds from the first frame.
// Each has T (length), init(box, phone) and at(t, box, phone), which returns a key: a new key means a new picture.
// cam(box, phone) lists the camera moves: [time, what to look at (an element, a list of them or a rect), how far in at most]. Nothing to look at: the whole frame.
(() => {
  const $ = (s, e) => e.querySelector(s), $$ = (s, e) => [...e.querySelectorAll(s)], cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, seg = (t, a, d) => io(cl((t - a) / d)), mix = (a, b, k) => a + (b - a) * k;
  // cues: run once, in order
  const cues = l => { let i = 0; return (t, ...a) => { while (i < l.length && t >= l[i][0]) l[i++][1](...a); return i; }; };
  // one small cursor. stops: [time it arrives, seconds the move takes, x, y]; press: times
  function cursor(box, stops, press) {
    const c = document.createElement('span'); c.className = 'cur on'; c.style.transition = 'none'; c.innerHTML = '<svg viewBox="0 0 22 22"><path d="M4 2.6v14.2l3.9-3.5 2.5 5.7 2.7-1.2-2.5-5.6h5.2z"/></svg>'; box.appendChild(c); const v = c.firstChild; v.style.transition = 'none';
    return t => { let [, , x, y] = stops[0]; for (const [at, d, X, Y] of stops.slice(1)) { const k = seg(t, at - d, d); x = mix(x, X, k); y = mix(y, Y, k); } let s = 1; for (const p of press) { const u = Math.abs(t - p) / .14; if (u < 1) s = mix(.8, 1, u); } c.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; v.style.scale = s; return x.toFixed(1) + y.toFixed(1) + s; };
  }
  const mid = (box, el, fx = .55, fy = .6) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - b.left + r.width * fx, r.top - b.top + r.height * fy]; };
  const ring = (box, l) => { const R = l.map(([at, x, y, d = 30]) => { const e = document.createElement('span'); e.style.cssText = `position:absolute;z-index:4;left:${x}px;top:${y}px;width:${d}px;height:${d}px;margin:${-d / 2}px;border-radius:50%;border:1.5px solid rgb(9 9 11/.75);box-shadow:0 0 0 1px rgb(255 255 255/.7);opacity:0;pointer-events:none`; box.appendChild(e); return [at, e]; }); return t => R.map(([at, e]) => { const k = (t - at) / .55; e.style.opacity = k < 0 || k > 1 ? 0 : 1 - k; e.style.scale = mix(.35, 1.5, 1 - Math.pow(1 - cl(k), 3)); return k > 0 && k < 1 ? k.toFixed(2) : ''; }).join(); };
  const ripple = (box, x, y) => { const e = document.createElement('span'); e.className = 'tch'; e.style.cssText = `left:${x}px;top:${y}px;animation:none;opacity:0`; box.appendChild(e); return (t, at) => { const k = (t - at) / .8; e.style.opacity = k < 0 || k > 1 ? 0 : k < .25 ? k * 4 : 1 - (k - .25) / .75; e.style.scale = mix(.5, 1.3, cl(k)); }; };
  const S = window.__scripts = {};

  // The only film that walks through the tabs.
  S['hero-tour'] = { T: 14, init(b, m) {
    const f = $('iframe', b), tabs = $$('[role=tab]', b), st = f.contentDocument.createElement('style'); st.textContent = '#cur,#tap{display:none!important}'; f.contentDocument.head.appendChild(st);
    const ev = m ? [[2, 1], [5.6, 2], [9.2, 0]] : [[1.6, 1], [4.3, 2], [6.8, 3], [9.4, 4], [11.7, 0]];
    this.c = cues(ev.map(([t, i]) => [t, () => { tabs[i].click(); const g = tabs[i].parentNode; if (g.scrollWidth > g.clientWidth) this.sc = [t, g.scrollLeft, cl(tabs[i].offsetLeft - (g.clientWidth - tabs[i].offsetWidth) / 2, 0, g.scrollWidth - g.clientWidth), g]; }]));
    if (!m) { const p = tabs.map(x => mid(b, x)), W = b.offsetWidth, H = b.offsetHeight; this.u = cursor(b, [[0, 0, W * .66, H * .8], ...ev.map(([t, i], n) => [t - .1, n ? .9 : 1.1, ...p[i]]), [13.4, 1.3, W * .66, H * .8]], ev.map(e => e[0])); }
  }, at(t) { const n = this.c(t), k = this.sc ? seg(t, this.sc[0], .5) : 0; if (this.sc) this.sc[3].scrollLeft = mix(this.sc[1], this.sc[2], k); return n + '|' + k + (this.u ? this.u(t) : ''); }, cam(b, m) { if (m) return []; const tabs = $$('[role=tab]', b), f = $('iframe', b).getBoundingClientRect(), B = b.getBoundingClientRect(), mid = [f.left - B.left + f.width * .16, f.top - B.top + f.height * .16, f.width * .74, f.height * .7]; return [[1.6, 1], [4.3, 2], [6.8, 3], [9.4, 4], [11.7, 0]].flatMap(([t, i]) => [[t - .95, tabs[i], 1.24], [t + .3, mid, 1.13]]).concat([[12.6, null]]); } };

  // The only film where cards are carried from column to column. No cursor.
  S['job-board'] = { T: 11, init(b, m) {
    const J = $('.jb', b), C = $$('.jc', J), by = n => $$('.jk', J).find(k => k.textContent.includes(n)); this.J = J; this.C = C; this.m = m; J.style.scrollSnapType = 'none';
    const count = () => C.forEach(c => { $('em', c).textContent = $$('.jk', c).length; });
    const carry = (k, to, note) => { const a = k.getBoundingClientRect(), was = [...$$('.jk', J)].map(x => [x, x.getBoundingClientRect()]); to.insertBefore(k, $('.jk', to)); count(); if (note) $('.ag', k).textContent = note; k.style.position = 'relative'; k.style.zIndex = 3; const z = k.getBoundingClientRect(), g = 'cubic-bezier(.65,0,.35,1)'; if (m) return;
      const dx = a.left - z.left, dy = a.top - z.top, sh = '0 24px 40px -12px rgb(0 0 0/.9)';
      k.animate([{ transform: `translate(${dx}px,${dy}px)`, boxShadow: 'none' }, { transform: `translate(${dx}px,${dy - 4}px)`, boxShadow: sh, offset: .16 }, { transform: 'translate(0,-4px)', boxShadow: sh, offset: .86 }, { transform: 'none', boxShadow: 'none' }], { duration: 1500, easing: g });
      was.forEach(([x, r]) => { if (x === k) return; const n = x.getBoundingClientRect(), d = r.top - n.top; if (Math.abs(d) > 1) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 900, delay: 240, fill: 'backwards', easing: g }); }); };
    const H = by('Harper'), P = by('Patel'), F = by('Foster');
    this.c = cues([[1.4, () => carry(H, C[1], 'Just now')], [4.4, () => carry(P, C[3], 'Just now')], [7.4, () => F.animate([{ boxShadow: 'inset 0 0 0 1px rgb(255 255 255/.1)', transform: 'none' }, { boxShadow: 'inset 0 0 0 1.5px #fafafa', transform: 'scale(1.025)', offset: .4 }, { boxShadow: 'inset 0 0 0 1px rgb(255 255 255/.1)', transform: 'none' }], { duration: 1500, easing: 'ease-in-out' })]]);
  }, at(t) { const n = this.c(t); let k = 0; if (this.m) { k = seg(t, 1.5, 1) + 2 * seg(t, 4.5, 1.3) + seg(t, 7, .9) - 4 * seg(t, 9.6, 1.1); this.J.scrollLeft = k * (this.C[1].offsetLeft - this.C[0].offsetLeft); } return n + '|' + k; }, cam(b, m) { const C = $$('.jc', b); return m ? [] : [[1, [C[0], C[1]], 1.35], [3.8, [C[2], C[3]], 1.35], [7, C[4], 1.35], [9, null]]; } };

  // One silver dot travels a line past four stages. What it passes fills in, piece by piece; at the end the finished line is what the film opens on.
  S['everything-hero'] = { T: 14, A: [0, 3.9, 6.6, 9.3], G: 1.35, Q: .4, dof: 1, init(b, m) {
    const F = $('.ev-f', b), D = $$(':scope>div', F), R = F.getBoundingClientRect(); this.D = D; this.m = m; F.style.position = 'relative';
    this.P = D.map(d => { const r = $('.ev-k i', d).getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; });
    this.K = D.map(d => { const c = $('.ev-c', d), k = [...c.children]; [d, c, ...k].forEach(x => { x.style.transition = 'none'; }); const e = document.createElement('i'); e.style.cssText = 'position:absolute;inset:0;margin:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 1px rgb(255 255 255/.42),inset 0 1px 0 rgb(255 255 255/.5),0 0 40px -4px rgb(255 255 255/.16);background:linear-gradient(180deg,rgb(255 255 255/.05),transparent 70%)'; c.style.position = 'relative'; c.appendChild(e); return { h: [...d.children].filter(x => x !== c), k, e }; });
    const mk = c => { const e = document.createElement('i'); e.style.cssText = c; F.appendChild(e); return e; };
    this.l = mk('position:absolute;left:0;top:0;border-radius:2px;background:linear-gradient(90deg,rgb(255 255 255/.25),#fff);transform-origin:0 0;z-index:3;' + (m ? 'width:2px;height:1px;background:linear-gradient(180deg,rgb(255 255 255/.25),#fff)' : 'height:2px;width:1px'));
    this.o = mk('position:absolute;left:0;top:0;width:15px;height:15px;margin:-7.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgb(255 255 255/.16),0 0 30px 6px rgb(255 255 255/.45);z-index:4');
    const q = $('.ev-q', D[0]), tx = document.createRange(); tx.selectNodeContents(q.lastChild); const a = tx.getBoundingClientRect(), qb = q.getBoundingClientRect(); this.ca = document.createElement('i'); this.ca.style.cssText = `position:absolute;left:${a.right - qb.left + 2}px;top:${a.top - qb.top + 1}px;width:1.5px;height:${a.height - 2}px;background:#fafafa;opacity:0`; q.style.position = 'relative'; q.appendChild(this.ca);
    const c0 = $('.ev-c', D[0]), cb = c0.getBoundingClientRect(), rows = this.K[0].k.slice(1).map(e => e.getBoundingClientRect()), y0 = Math.min(...rows.map(e => e.top)) - cb.top, y1 = Math.max(...rows.map(e => e.bottom)) - cb.top; this.pk = document.createElement('i'); this.pk.style.cssText = `position:absolute;left:8px;right:8px;top:${y0 - 5}px;height:${y1 - y0 + 10}px;border-radius:9px;background:rgb(255 255 255/.08);box-shadow:inset 0 0 0 1px rgb(255 255 255/.2);opacity:0;pointer-events:none`; c0.appendChild(this.pk);
  }, at(t) {
    // the board is always populated: what hasn't happened yet waits at 40%, and lights up when the camera gets there
    const { A, G, P, Q } = this; let p = 0; for (let i = 1; i < 4; i++) p += seg(t, A[i] - G, G); const back = seg(t, 11.5, 1.75), rest = seg(t, 11.7, 1.3); p = p * (1 - back);
    const i = Math.min(2, Math.floor(p)), k = p - i, x = mix(P[i][0], P[i + 1][0], k), y = mix(P[i][1], P[i + 1][1], k); this.o.style.transform = `translate(${x}px,${y}px)`;
    this.l.style.transform = this.m ? `translate(${P[0][0] - 1}px,${P[0][1]}px) scaleY(${y - P[0][1]})` : `translate(${P[0][0]}px,${P[0][1] - 1}px) scaleX(${x - P[0][0]})`;
    this.ca.style.opacity = t > .5 && t < 2.1 && ((t - .5) % .8) < .45 ? 1 : 0; const pick = seg(t, 1.95, .35) - seg(t, 2.75, .6); this.pk.style.opacity = pick; this.pk.style.transform = `scale(${mix(.97, 1, seg(t, 1.95, .35))})`;
    this.K.forEach((c, n) => {
      const on = n ? seg(t, A[n] - .5, .6) * (1 - rest) : 1, now = n ? seg(t, A[n] - .5, .6) - seg(t, (A[n + 1] || 12.4) - .8, .7) : 1 - seg(t, A[1] - .8, .7) + seg(t, 12.2, .9);
      c.e.style.opacity = now; c.h.forEach(e => { e.style.opacity = mix(.5, 1, on); });
      c.k.forEach((e, j) => { const s = n ? seg(t, A[n] - .3 + j * .34, .55) : 1, v = n ? s * (1 - rest) : s; e.style.opacity = mix(Q, 1, cl(v)); e.style.transform = `translateY(${(-4 * Math.sin(Math.PI * cl(s)) * (n ? 1 - rest : 0)).toFixed(2)}px)`; });
    });
    return t < .4 || t > 13.5 ? 0 : t;
  }, cam(b, m) { const D = $$('.ev-f>div', b), z = m ? 1.17 : 1.35; return [[.1, D[0], z, 2.45], [2.6, D[1], z, 1.75], [5.3, D[2], z, 1.75], [8, D[3], z, 1.75], [11.45, null, 1, 1.95]]; } };

  // Three concepts, each scrolled slowly, one after the other. No cursor.
  S['sites-reel'] = { T: 14, init(b, m) {
    const R = this.R = $$('.rot', b), tabs = this.tabs = $$('.rot-t button', b); this.on = 0; tabs[0].click();
    const src = [['li', 1.08], ['rueda', 1.0], ['pg', 1.0]];
    R.forEach((r, i) => { r.style.cssText += ';transition:none;visibility:visible'; const ims = [$('.ph.shot img', r), $('.ph.app img', r)]; ims.forEach((im, j) => { im.removeAttribute('srcset'); const box = im.parentNode, h = box.offsetHeight; box.style.height = h + 'px'; box.style.overflow = 'hidden'; im.style.cssText += ';height:auto;max-height:none;object-fit:initial;object-position:top;aspect-ratio:auto;transform-origin:top'; im.src = '/__film/' + src[i][0] + (j ? '-m' : '') + '.webp'; }); r.__i = ims; });
    return Promise.all(R.flatMap(r => r.__i).map(i => i.decode()));
  }, at(t) {
    const N = 4.6, X = .6; let key = '';
    this.R.forEach((r, i) => { const s = i * N, inn = i ? seg(t, s - X, X) : 1 - seg(t, X * 0 + 4, X), out = i < 2 && i ? 1 - seg(t, s + N - X, X) : 1; let o = i === 0 ? (t < 4.6 ? inn : seg(t, 13.4, X)) : i === 2 ? inn * (1 - seg(t, 13.4, X)) : inn * out; r.style.opacity = o; r.style.zIndex = o > 0 ? 2 : 0;
      const back = i === 0 && t > 5, k = back ? 0 : seg(t, s + (i ? .1 : .7), 3.3); r.__i.forEach((im, j) => { const max = im.offsetHeight - im.parentNode.clientHeight, go = Math.min(max, im.parentNode.clientHeight * [[2.3, 1.75, 1.1], [1.6, 1.3, 1.12]][j][i]); im.style.transform = `translateY(${-(k * go).toFixed(2)}px)`; }); key += o.toFixed(3) + k.toFixed(4); });
    const w = t < 4.3 || t > 13.7 ? 0 : t < 8.9 ? 1 : 2; if (w !== this.on) { this.on = w; this.tabs[w].click(); this.R.forEach(r => { r.style.visibility = 'visible'; }); } return key + w;
  }, cam(b, m) { if (m) return []; const R = $$('.rot', b); return R.flatMap((r, i) => [[i * 4.6 + .9, $('.ph.shot', r), 1.12], [i * 4.6 + 2.7, $('.ph.app', r), 1.28]]).concat([[12.6, null]]); } };

  // One order on two screens. The phone does what the computer does, at the same moment, and the four words underneath keep up.
  // The pictures are the working concept: ru-d0 to 5 and ru-p0 to 5 are its stops, its order panel, two al pastor, one asada, and the order placed.
  S['websites-hero'] = { T: 14, init(b, m) {
    const W = this.W = $('.ws-s', b), d = $('.ws-d', b), pw = $('.ws-p', b), L = this.L = $$('.ws-l button', b), all = []; this.m = m;
    const pane = (w, strip, k, bar) => { const mk = (src, css) => { const i = document.createElement('img'); i.src = '/__film/' + src; i.style.cssText = 'position:absolute;left:0;top:0;width:100%;max-width:none;border-radius:0;transition:none;' + css; w.appendChild(i); all.push(i.decode()); return i; }; const s = mk(strip, 'height:auto;display:block'), B = document.createElement('div'); B.style.cssText = `position:absolute;left:0;right:0;top:0;height:${bar}%;overflow:hidden;opacity:0`; w.appendChild(B); const bi = document.createElement('img'); bi.src = `/__film/ru-${k}0.webp`; bi.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:auto;border-radius:0'; B.appendChild(bi); const S0 = mk(`ru-${k}0.webp`, 'height:100%;opacity:0'), dim = document.createElement('div'); dim.style.cssText = 'position:absolute;inset:0;background:#161616;opacity:0'; w.appendChild(dim);
      // the order panel is one solid card: it slides in, shrinks to the confirmation, slides out. It is never see-through.
      const c = w.offsetWidth / (k === 'd' ? 1900 : 640), RA = (k === 'd' ? [581, 69, 738, 996] : [0, 110, 640, 1262]).map(v => v * c), RB = (k === 'd' ? [581, 301, 738, 532] : [0, 642, 640, 730]).map(v => v * c), P = document.createElement('div'), rd = (k === 'd' ? 27 : 42) * c; P.style.cssText = `position:absolute;overflow:hidden;background:#fff;visibility:hidden;border-radius:${k === 'd' ? rd + 'px' : rd + 'px ' + rd + 'px 0 0'}`; w.appendChild(P);
      const M = [1, 2, 3, 4, 5].map(n => { const r = n < 5 ? RA : RB, i = document.createElement('img'); i.src = `/__film/ru-${k}${n}.webp`; i.style.cssText = `position:absolute;left:${-r[0]}px;top:${-r[1]}px;width:${w.offsetWidth}px;height:${w.offsetHeight}px;max-width:none;border-radius:0;transition:none;visibility:hidden${n < 5 ? '' : `;clip-path:inset(${RB[1] + 1}px ${w.offsetWidth - RB[0] - RB[2] + 1}px ${Math.max(0, w.offsetHeight - RB[1] - RB[3] + 1)}px ${RB[0] + 1}px round ${rd + 2}px)`}`; P.appendChild(i); all.push(i.decode()); return i; });
      return { w, s, B, S0, dim, P, M, RA, RB, rd: rd + 2, hd: (k === 'd' ? 152 : 214) * c, h: w.offsetHeight }; };
    const dw = document.createElement('div'), cs = getComputedStyle(d); dw.style.cssText = `position:relative;width:${d.offsetWidth}px;height:${d.offsetHeight}px;overflow:hidden;border-radius:${cs.borderRadius};box-shadow:${cs.boxShadow}`; d.replaceWith(dw);
    const im = $('img', pw), ph = document.createElement('div'); ph.style.cssText = `position:relative;height:${im.offsetHeight}px;overflow:hidden;border-radius:${getComputedStyle(im).borderRadius}`; pw.replaceChildren(ph);
    this.d = pane(dw, 'rueda.webp', 'd', 9.6); this.p = pane(ph, 'rueda-m.webp', 'p', 8.4); this.ks = dw.offsetWidth / 1440; this.kp = ph.offsetWidth / 390; this.dw = dw; this.pw = pw;
    const B = b.getBoundingClientRect(), r = dw.getBoundingClientRect(), q = ph.getBoundingClientRect(), D = (x, y) => [r.left - B.left + r.width * x / 1440, r.top - B.top + r.height * y / 860], F = (x, y) => [q.left - B.left + q.width * x / 390, q.top - B.top + q.height * y / 836];
    const hit = this.hit = [[1.95, 590, 48], [4.55, 1330, 48], [5.95, 956, 222], [6.5, 956, 222], [7.35, 956, 307], [8.75, 720, 732]];
    this.r1 = ring(b, m ? [[4.55, ...F(316, 32), 34], [5.95, ...F(346, 265), 30], [6.5, ...F(346, 265), 30], [7.35, ...F(346, 365), 30]] : hit.map(([t, x, y]) => [t + .05, ...D(x, y)]));
    if (!m) this.u = cursor(b, [[0, 0, ...D(980, 600)], ...hit.map(([t, x, y], i) => [t - .08, [1, 1.15, .95, .1, .6, .95][i], ...D(x, y)]), [12.9, 1.4, ...D(980, 600)]], hit.map(h => h[0]));
    this.R = D; this.F = F; return Promise.all(all);
  }, at(t) {
    const go = seg(t, 2.05, 1.25) - seg(t, 11.5, 1.4), pane = (o, y, k) => { o.s.style.transform = `translateY(${(-go * y * k).toFixed(2)}px)`; o.B.style.opacity = cl(go * 14); };
    pane(this.d, 3960, this.ks); pane(this.p, 5040, this.kp);
    const s0 = seg(t, 3.25, .25) - seg(t, 11.35, .15), up = seg(t, 4.62, .42), sh = seg(t, 8.85, .34), off = seg(t, 10.7, .4), dim = seg(t, 4.6, .28) - seg(t, 10.72, .3), v = t < 4.62 || off >= 1 ? -1 : t < 6.05 ? 0 : t < 6.6 ? 1 : t < 7.45 ? 2 : t < 8.85 ? 3 : 4;
    [this.d, this.p].forEach(o => { o.S0.style.opacity = s0; o.dim.style.opacity = .548 * dim; o.P.style.visibility = v < 0 ? 'hidden' : 'visible'; o.M.forEach((im, i) => { im.style.visibility = i === v ? 'visible' : 'hidden'; }); const wipe = seg(t, 9.14, .34), R = o.RB; o.M[4].style.clipPath = `inset(${R[1] + 1}px ${o.w.offsetWidth - R[0] - R[2] + 1}px ${Math.max(0, o.w.offsetHeight - R[1] - mix(o.hd, R[3], wipe) + 1)}px ${R[0] + 1}px round ${wipe < 1 ? 0 : o.rd}px)`; const r = o.RA.map((a, i) => mix(a, o.RB[i], sh)), y = r[1] + (o.h - r[1]) * (1 - up + off); o.P.style.left = r[0] + 'px'; o.P.style.top = y + 'px'; o.P.style.width = r[2] + 'px'; o.P.style.height = r[3] + 'px'; });
    const n = t < 2.05 || t > 11.7 ? 0 : t < 4.6 ? 1 : t < 8.85 ? 2 : 3; if (n !== this.n) { this.n = n; this.L.forEach((l, i) => l.classList.toggle('now', i === n)); }
    return [go.toFixed(4), s0.toFixed(2), up.toFixed(3), sh.toFixed(3), off.toFixed(3), dim.toFixed(3), seg(t, 9.14, .34).toFixed(3), v, n, this.r1(t), this.u ? this.u(t) : ''].join('|');
  }, cam(b, m) { const D = this.R, box = (x, y, w, h) => { const a = D(x, y), z = D(x + w, y + h); return [a[0], a[1], z[0] - a[0], z[1] - a[1]]; }, B = b.getBoundingClientRect(), pr = this.pw.getBoundingClientRect(), both = (x, y, h) => { const r = box(x, y, 100, h); return [r[0], r[1], pr.right - B.left - r[0], r[3]]; }; return m ? [[3.9, this.pw, 1.3], [10.5, null]] : [[1, box(400, 0, 420, 260), 1.35], [2.5, box(60, 60, 1300, 760), 1.06], [3.75, box(1040, 0, 400, 300), 1.35], [5, both(440, 0, 640), 1.24], [7.7, both(440, 330, 530), 1.3], [9, both(430, 150, 560), 1.22], [10.4, null]]; } };

  // One phone, touch only: the menu scrolls, an order slides up.
  S['websites-phone'] = { T: 11, init(b) {
    const p = $('.dv-p', b), h = p.clientHeight - 2 * parseFloat(getComputedStyle(p).paddingTop), I = $$('img', p); p.style.height = p.offsetHeight + 'px'; const w = document.createElement('div'); w.style.cssText = `position:relative;height:${h}px;overflow:hidden;border-radius:${getComputedStyle(I[0]).borderRadius}`; p.appendChild(w); w.append(...I);
    I[0].src = '/__film/rueda-m.webp'; I[0].style.cssText = 'display:block;width:100%;height:auto;border-radius:0'; I[1].style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:0;box-shadow:0 -20px 50px rgb(0 0 0/.4)'; this.I = I; this.h = h;
    const B = b.getBoundingClientRect(), r = w.getBoundingClientRect(), X = r.left - B.left, Y = r.top - B.top; this.k = r.width / 390; this.a = ripple(b, X + r.width * .5, Y + h * .72); this.b = ripple(b, X + r.width * .5, Y + h * .56); return Promise.all(I.map(i => i.decode()));
  }, at(t) {
    const y = (1000 * seg(t, 1.3, 1.3) + 1080 * seg(t, 2.9, 1.3)) * this.k * (1 - seg(t, 9.4, 1.1)), s = seg(t, 5.1, .7) - seg(t, 8.5, .7); this.I[0].style.transform = `translateY(${-y.toFixed(2)}px)`; this.I[1].style.transform = `translateY(${((1 - s) * (this.h + 60)).toFixed(2)}px)`; this.a(t, t < 2.7 ? 1.1 : 2.7); this.b(t, 4.8); return t > 1 ? t : 0;
  }, cam(b, m) { const p = $('.dv-p', b); return [[1, p, 1.18], [5, p, 1.3], [8.4, null]]; } };
})();
