// Films whose story is more than the working screen playing once (shot list, sections 3 to 5). t is seconds from the first frame.
// Each has T (length), init(box, phone) and at(t, box, phone), which returns a key: a new key means a new picture.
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
  const ripple = (box, x, y) => { const e = document.createElement('span'); e.className = 'tch'; e.style.cssText = `left:${x}px;top:${y}px;animation:none;opacity:0`; box.appendChild(e); return (t, at) => { const k = (t - at) / .8; e.style.opacity = k < 0 || k > 1 ? 0 : k < .25 ? k * 4 : 1 - (k - .25) / .75; e.style.scale = mix(.5, 1.3, cl(k)); }; };
  const S = window.__scripts = {};

  // The only film that walks through the tabs.
  S['hero-tour'] = { T: 14, init(b, m) {
    const f = $('iframe', b), tabs = $$('[role=tab]', b), st = f.contentDocument.createElement('style'); st.textContent = '#cur,#tap{display:none!important}'; f.contentDocument.head.appendChild(st);
    const ev = m ? [[2, 1], [5.6, 2], [9.2, 0]] : [[1.6, 1], [4.3, 2], [6.8, 3], [9.4, 4], [11.7, 0]];
    this.c = cues(ev.map(([t, i]) => [t, () => { tabs[i].click(); const g = tabs[i].parentNode; if (g.scrollWidth > g.clientWidth) this.sc = [t, g.scrollLeft, cl(tabs[i].offsetLeft - (g.clientWidth - tabs[i].offsetWidth) / 2, 0, g.scrollWidth - g.clientWidth), g]; }]));
    if (!m) { const p = tabs.map(x => mid(b, x)), W = b.offsetWidth, H = b.offsetHeight; this.u = cursor(b, [[0, 0, W * .66, H * .8], ...ev.map(([t, i], n) => [t - .1, n ? .9 : 1.1, ...p[i]]), [13.4, 1.3, W * .66, H * .8]], ev.map(e => e[0])); }
  }, at(t) { const n = this.c(t), k = this.sc ? seg(t, this.sc[0], .5) : 0; if (this.sc) this.sc[3].scrollLeft = mix(this.sc[1], this.sc[2], k); return n + '|' + k + (this.u ? this.u(t) : ''); } };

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
  }, at(t) { const n = this.c(t); let k = 0; if (this.m) { k = seg(t, 1.5, 1) + 2 * seg(t, 4.5, 1.3) + seg(t, 7, .9) - 4 * seg(t, 9.6, 1.1); this.J.scrollLeft = k * (this.C[1].offsetLeft - this.C[0].offsetLeft); } return n + '|' + k; } };

  // One silver dot travels a line past four stages.
  S['everything-hero'] = { T: 13, init(b, m) {
    const F = $('.ev-f', b), D = $$(':scope>div', F), R = F.getBoundingClientRect(); this.D = D; this.m = m; F.style.position = 'relative';
    this.P = D.map(d => { const r = $('.ev-k i', d).getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; });
    D.forEach(d => { const i = $('.ev-k i', d), c = $('.ev-c', d); i.style.transition = 'background-color .3s'; [...c.children].forEach(x => { x.style.transition = 'none'; }); });
    const o = this.o = document.createElement('i'); o.style.cssText = 'position:absolute;left:0;top:0;width:15px;height:15px;margin:-7.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgb(255 255 255/.16),0 0 26px 4px rgb(255 255 255/.4);z-index:4'; F.appendChild(o);
  }, at(t) {
    const A = [0, 2, 5, 8], g = 1.3; let p = 0; for (let i = 1; i < 4; i++) p += seg(t, A[i], g); const i = Math.min(2, Math.floor(p)), k = p - i, a = this.P[i], z = this.P[i + 1], back = seg(t, 11.2, .5), show = 1 - back + seg(t, 12.1, .5);
    const q = t >= 11.75 ? this.P[0] : [mix(a[0], z[0], k), mix(a[1], z[1], k)]; this.o.style.transform = `translate(${q[0]}px,${q[1]}px)`; this.o.style.opacity = show;
    this.D.forEach((d, n) => { const gone = n ? seg(t, 1, .4) : 0, kids = [...$('.ev-c', d).children]; $('.ev-c', d).style.opacity = n ? mix(1, $('.ev-c', d).classList.contains('pap') ? .07 : .45, gone) + ($('.ev-c', d).classList.contains('pap') ? .93 : .55) * gone * seg(t, A[n] + g - .3, .4) : 1; kids.forEach((c, j) => { const s = n ? seg(t, A[n] + g - .1 + j * .42, .45) : 1, v = n ? Math.max(1 - gone, s) : 1; c.style.opacity = v; c.style.transform = s < 1 && gone === 1 ? `translateY(${(1 - s) * 8}px)` : 'none'; }); });
    return t > 1 ? t : 0;
  } };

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
  } };

  // One cursor, one concept: where the truck is, the catering page, then an order.
  S['websites-hero'] = { T: 13, init(b, m) {
    const d = this.d = $('.ws-d', b), W = this.W = $('.ws-s', b), P = $$('.ws-p img', b), L = this.L = $$('.ws-l button', b); this.m = m; this.P = P; P.forEach(p => { p.style.transition = 'none'; });
    const w = document.createElement('div'); w.style.cssText = `position:relative;width:${d.offsetWidth}px;height:${d.offsetHeight}px;overflow:hidden;border-radius:${getComputedStyle(d).borderRadius}`; const cs = getComputedStyle(d); w.style.margin = cs.margin; w.style.gridArea = cs.gridArea; if (cs.position === 'absolute') { w.style.position = 'absolute'; w.style.left = cs.left; w.style.top = cs.top; } d.before(w); w.appendChild(d);
    d.style.cssText = `display:block;position:static;margin:0;width:${w.offsetWidth}px;height:auto;max-width:none;border-radius:0;transform-origin:top left`; d.src = '/__film/rueda.webp'; this.w = w;
    const bar = this.bar = document.createElement('div'); bar.style.cssText = `position:absolute;left:0;right:0;top:0;height:${8.95 / 86 * w.offsetHeight}px;background:url(/__film/rueda.webp) top/100% auto no-repeat;opacity:0;box-shadow:0 1px 0 rgb(0 0 0/.08)`; w.appendChild(bar);
    const at = (x, y) => { const B = b.getBoundingClientRect(), r = w.getBoundingClientRect(); return [r.left - B.left + r.width * x / 1440, r.top - B.top + r.height * y / 860]; }; this.sc = w.offsetWidth / 1440;
    if (!m) this.u = cursor(b, [[0, 0, ...at(1010, 560)], [2.1, 1.3, ...at(590, 50)], [5.2, 1.2, ...at(738, 50)], [8.3, 1.3, ...at(1330, 50)], [12.4, 1.3, ...at(1010, 560)]], [2.2, 5.3, 8.4]);
    return d.decode();
  }, at(t) {
    const y = 3950 * seg(t, 2.35, 1.1) + 840 * seg(t, 5.45, 1) - 4790 * seg(t, 11.3, 1.2); this.d.style.transform = `translateY(${-(y * this.sc).toFixed(2)}px)`; this.bar.style.opacity = cl(y / 80);
    const f = [1 - seg(t, 8.6, .45) + seg(t, 11.5, .5), seg(t, 8.6, .45) * (1 - seg(t, 10.2, .4)), seg(t, 10.2, .4) * (1 - seg(t, 11.5, .5))]; this.P.forEach((p, i) => { p.style.opacity = f[i]; p.style.visibility = f[i] > 0 ? 'visible' : 'hidden'; p.style.translate = i ? `0 ${(1 - cl(f[i] * 1.4)) * 0}px` : ''; });
    const n = t < 2.2 || t > 11.8 ? 0 : t < 8.4 ? 1 : t < 10.2 ? 2 : 3; if (n !== this.n) { this.n = n; this.L.forEach((l, i) => l.classList.toggle('now', i === n)); } return y.toFixed(1) + f.map(x => x.toFixed(2)) + n + (this.u ? this.u(t) : '');
  } };

  // One phone, touch only: the menu scrolls, an order slides up.
  S['websites-phone'] = { T: 11, init(b) {
    const p = $('.dv-p', b), h = p.clientHeight - 2 * parseFloat(getComputedStyle(p).paddingTop), I = $$('img', p); p.style.height = p.offsetHeight + 'px'; const w = document.createElement('div'); w.style.cssText = `position:relative;height:${h}px;overflow:hidden;border-radius:${getComputedStyle(I[0]).borderRadius}`; p.appendChild(w); w.append(...I);
    I[0].src = '/__film/rueda-m.webp'; I[0].style.cssText = 'display:block;width:100%;height:auto;border-radius:0'; I[1].style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:0;box-shadow:0 -20px 50px rgb(0 0 0/.4)'; this.I = I; this.h = h;
    const B = b.getBoundingClientRect(), r = w.getBoundingClientRect(), X = r.left - B.left, Y = r.top - B.top; this.k = r.width / 390; this.a = ripple(b, X + r.width * .5, Y + h * .72); this.b = ripple(b, X + r.width * .5, Y + h * .56); return Promise.all(I.map(i => i.decode()));
  }, at(t) {
    const y = (1000 * seg(t, 1.3, 1.3) + 1130 * seg(t, 2.9, 1.3)) * this.k * (1 - seg(t, 9.4, 1.1)), s = seg(t, 5.1, .7) - seg(t, 8.5, .7); this.I[0].style.transform = `translateY(${-y.toFixed(2)}px)`; this.I[1].style.transform = `translateY(${((1 - s) * (this.h + 60)).toFixed(2)}px)`; this.a(t, t < 2.7 ? 1.1 : 2.7); this.b(t, 4.8); return t > 1 ? t : 0;
  } };
})();
