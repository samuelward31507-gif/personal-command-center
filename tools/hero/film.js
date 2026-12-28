// The clock for the hero clips. Every movement is a function of time, so a clip is the same every time it is filmed and the last frame meets the first.
// seek(t) draws the picture at t seconds. tools/hero/record.py steps through it.
(function () {
  const TR = new Map(); // element -> property -> [{t0,t1,from,to,e}]
  const out = x => 1 - Math.pow(1 - x, 3), inout = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, lin = x => x;
  const E = { out, inout, lin };
  function tw(el, prop, from, to, t0, d, e) { if (!el) return; if (Array.isArray(el) || el instanceof NodeList) { [...el].forEach(x => tw(x, prop, from, to, t0, d, e)); return; } if (!TR.has(el)) TR.set(el, {}); const o = TR.get(el); (o[prop] = o[prop] || []).push({ t0, t1: t0 + d, from, to, e: E[e || 'out'] }); }
  const val = (l, t) => { let b = null; for (const k of l) if (t >= k.t0 && (!b || k.t0 >= b.t0)) b = k; if (!b) { b = l.reduce((a, k) => k.t0 < a.t0 ? k : a); return b.from; } if (t >= b.t1) return b.to; const p = b.e((t - b.t0) / (b.t1 - b.t0)); return typeof b.from === 'number' ? b.from + (b.to - b.from) * p : p < .5 ? b.from : b.to; };
  const FN = []; // free functions of time
  window.F = {
    T: 9, off: 0, tw, on: f => FN.push(f), q: (s, r) => (r || document).querySelector(s), qa: (s, r) => [...(r || document).querySelectorAll(s)].filter(e => e.getClientRects().length),
    /* gone at the start of the loop, then in: the everyday entrance */
    come: (el, clear, at, d = .5, y = 8) => { tw(el, 'o', 1, 0, clear, .35); tw(el, 'y', 0, y, clear + .36, .001); tw(el, 'o', 0, 1, at, d); tw(el, 'y', y, 0, at, d); },
    text: (el, l) => { const base = el.innerHTML; FN.push(t => { let v = base; for (const [a, x] of l) if (t >= a) v = x; if (el.__v !== v) { el.__v = v; el.innerHTML = v; } }); },
    num: (el, from, to, t0, d, f = n => Math.round(n).toLocaleString('en-US')) => FN.push(t => { el.textContent = f(t < t0 ? from : t > t0 + d ? to : from + (to - from) * inout((t - t0) / d)); }),
  };
  window.seek = s => {
    const t = (s + F.off) % F.T; FN.forEach(f => f(t));
    for (const [el, o] of TR) {
      const g = (k, z) => o[k] ? val(o[k], t) : z, st = el.style;
      if (o.o) { const v = g('o', 1); st.opacity = v; st.visibility = v < .004 ? 'hidden' : ''; } if (o.x || o.y || o.s) st.transform = `translate(${g('x', 0)}px,${g('y', 0)}px) scale(${g('s', 1)})`; if (o.sy) { st.transformOrigin = '50% 100%'; st.transform = `scaleY(${g('sy', 1)})`; } if (o.sx) { st.transformOrigin = '0 50%'; st.transform = `scaleX(${g('sx', 1)})`; }
      if (o.clip) st.clipPath = `inset(0 ${g('clip', 0)}% 0 0)`; if (o.bright) st.filter = `brightness(${g('bright', 1)})`; if (o.top) st.top = g('top', 0) + '%';
    }
  };
  /* any Command Center window: the messages arrive one by one, each line lights up as its result lands, the button gets its press. It opens and closes on the finished screen */
  window.auto = root => {
    const { q, qa, come } = F, CL = .35; F.T = 9; F.off = 0;
    const seq = (l, a, b, f) => l.forEach((e, i) => f(e, l.length < 2 ? a : a + (b - a) * i / (l.length - 1), i));
    const chat = qa('.tm>p,.x-c>p,.x-d,.ev,.qt,.x-q,.sr,.po2', root), used = new Set();
    seq(chat, 1.1, 6.2, (e, t) => come(e, CL, chat.length < 2 && e.matches('.x-d,.ev') ? 6.2 : t, .45, 10)); // what was booked lands last
    const pills = qa('.pl', root).filter(p => !chat.some(c => c.contains(p)));
    seq(pills, 1, 6, (p, t) => { const r = p.closest('.tr,.ld1>p,.x-r>p,.kc,.rw,.qu>*') || p; used.add(r); tw(p, 'o', 1, 0, CL, .3); tw(p, 's', 1, .86, CL + .31, .001); tw(p, 'o', 0, 1, t + .18, .3); tw(p, 's', .86, 1, t + .18, .4); [...r.children].flatMap(k => k.contains(p) && k !== p ? [...k.children] : [k]).filter(k => k !== p && !k.contains(p)).forEach(k => { tw(k, 'o', 1, .3, CL, .35); tw(k, 'o', .3, 1, t, .35); }); });
    seq(qa('.cg>*,.gt [style*="left"],.gt [style*="grid-column"]', root), 1, 5.4, (e, t) => { if (!used.has(e)) come(e, CL, t, .4, 6); });
    seq(qa('.br i', root), 1, 2.6, (e, t) => { tw(e, 'sy', 1, 0, CL, .4, 'inout'); tw(e, 'sy', 0, 1, t, .9); }); seq(qa('.br b', root), 1.5, 3.1, (e, t) => come(e, CL, t, .4, 0));
    seq(qa('.wv i', root), .9, 2.6, (e, t) => { tw(e, 'o', 1, .2, CL, .3); tw(e, 'o', .2, 1, t, .1); });
    seq(qa('.fl>li,.x-n>p,.v-ship .on,.v-ship .l>p,.v-life>div,.v-jobs .w2 i,.v-jobs .q b,.lp>*', root), 1.1, 4.8, (e, t) => come(e, CL, t, .45, 8));
    // the numbers on top land as the work does
    qa('.st b,.x-s b', root).forEach(b => { const m = b.innerHTML.match(/^(\D*?)([\d,]+)(.*)$/s); if (!m || /^0$|[.]/.test(m[2] + (m[3][0] === '.' ? '.' : ''))) return; const n = +m[2].replace(/,/g, ''); if (n < 3) return; const lo = n - Math.max(1, Math.round(n * (n > 60 ? .12 : .3))); F.on(t => { const p = t < .35 ? 1 : t < .7 ? 1 - (t - .35) / .35 : t < 1.1 ? 0 : Math.min(1, (t - 1.1) / 4.9); const s = m[1] + Math.round(lo + (n - lo) * p).toLocaleString('en-US') + m[3]; if (b.innerHTML !== s) b.innerHTML = s; }); });
    qa('.bt .y,.x-o em', root).forEach((b, i) => { tw(b, 's', 1, .92, 6.7 + i * .5, .14, 'inout'); tw(b, 's', .92, 1, 6.86 + i * .5, .3); const a = b.closest('.ap,.x-o'); if (a) { tw(a, 'o', 1, .45, CL, .35); tw(a, 'o', .45, 1, 5.4 + i * .5, .5); } });
  };
})();
