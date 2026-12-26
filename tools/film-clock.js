// Runs inside the page while a film is recorded: time only moves when the recorder says so, so every frame is exact.
(() => {
  const R = { st: setTimeout, ct: clearTimeout, si: setInterval, ci: clearInterval, raf: requestAnimationFrame, caf: cancelAnimationFrame, now: performance.now.bind(performance), date: Date.now };
  let K = 1, on = false, t = 0, base = 0, dbase = 0, id = 1e6, Q = new Map(), F = new Map(), A = new Map();
  window.setTimeout = (f, d = 0, ...a) => { if (!on) return R.st.call(window, f, d, ...a); Q.set(++id, { at: t + Math.max(0, +d || 0) * K, f, a }); return id; };
  window.clearTimeout = i => { Q.delete(i); R.ct.call(window, i); }; window.setInterval = (f, d = 0, ...a) => { if (!on) return R.si.call(window, f, d, ...a); Q.set(++id, { at: t + Math.max(1, +d || 1) * K, f, a, ev: Math.max(1, +d || 1) * K }); return id; }; window.clearInterval = i => { Q.delete(i); R.ci.call(window, i); };
  window.requestAnimationFrame = f => { if (!on) return R.raf.call(window, f); F.set(++id, f); return id; }; window.cancelAnimationFrame = i => { F.delete(i); R.caf.call(window, i); };
  performance.now = () => on ? base + t : R.now(); Date.now = () => on ? dbase + t : R.date();
  const anims = box => { let live = 0; for (const a of box.getAnimations({ subtree: true })) { if (!A.has(a)) { if (a.playState === 'finished') continue; A.set(a, t - (a.__s ? 0 : Math.max(0, +a.currentTime || 0))); a.pause(); } const e = a.effect.getComputedTiming(), c = t - A.get(a); if (c >= e.endTime) { a.finish(); A.delete(a); live++; } else { a.currentTime = c; if (!(e.delay > c && e.fill === 'none')) live++; } } return live; };
  window.__raf = f => R.raf.call(window, f);
  const kids = box => [...box.querySelectorAll('iframe')].map(f => { try { return f.contentWindow.__film && [f.contentWindow.__film, f.contentDocument.documentElement]; } catch (e) { return null; } }).filter(Boolean);
  window.__film = {
    // k stretches the pauses between steps, never the movements
    on(k) { K = k || 1; document.querySelectorAll('iframe').forEach(f => { try { f.contentWindow.__film.on(); } catch (e) {} }); base = R.now(); dbase = R.date(); t = 0; on = true; },
    // move on by ms; true if anything on the stage may look different
    step(box, ms) { let hit = false; t += ms; for (;;) { let b = null; for (const [i, q] of Q) if (q.at <= t && (!b || q.at < b[1].at)) b = [i, q]; if (!b) break; if (b[1].ev) b[1].at += b[1].ev; else Q.delete(b[0]); hit = true; b[1].f(...b[1].a); } const fs = [...F.values()]; F.clear(); for (const f of fs) { hit = true; f(base + t); } box.offsetWidth; let sub = false; for (const [c, d] of kids(box)) sub = c.step(d, ms) || sub; return !!(anims(box) + hit) || sub; },
  };
})();
