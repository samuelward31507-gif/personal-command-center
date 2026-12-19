// Hero: settle the photo in, fade the header solid on scroll, slow parallax on the photo.
(function () {
  var hero = document.querySelector('[data-hero]'), top = document.querySelector('[data-top]'), img = hero && hero.querySelector('.hero-ph img');
  requestAnimationFrame(function () { hero && hero.classList.add('ready'); });
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches, tick = false;
  function on() {
    var y = scrollY; top.classList.toggle('solid', y > 40);
    if (!rm && img && y < innerHeight * 1.2) img.style.translate = '0 ' + (y * .25).toFixed(1) + 'px';
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(on); } }, { passive: true }); on();
  var v = document.querySelector('.hero-vid'), src = v && v.getAttribute('data-src');
  if (v && src && !rm) { v.src = src; v.addEventListener('canplay', function () { v.classList.add('on'); v.play(); }, { once: true }); }
})();

// Request form. There is no live calendar or text-message service connected, so nothing here books a time:
// detailing sends a time request, pressure washing and lawn care send a quote request, and the McCoys confirm by text.
// To go live, set SEND_URL to the endpoint that delivers the request. Until then the form shows a "preview, not sent" state.
// Test the failure path with ?wsTest=fail.
(function () {
  var SEND_URL = '';
  var f = document.querySelector('[data-wo]'); if (!f) return;
  var go = f.querySelector('[data-go]'), back = f.querySelector('[data-back]'), s1 = f.querySelector('.wo-s1'), s2 = f.querySelector('.wo-s2'), s3 = f.querySelector('.wo-s3'),
      err = f.querySelector('[data-err]'), title = f.querySelector('[data-wo-title]'), photo = f.querySelector('.photo'), step = 1, busy = false;
  var test = (location.search.match(/wsTest=(\w+)/) || [])[1];
  function v(n) { var e = f.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function all(n) { return [].map.call(f.querySelectorAll('[name="' + n + '"]:checked'), function (e) { return e.value; }); }
  function svc() { return v('svc'); }
  function quote() { return svc() !== 'Car detail'; }
  function set(k, t) { var d = f.querySelector('[data-k="' + k + '"]'); if (d.textContent !== t) { d.textContent = t; d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); } }
  function label() { return quote() ? 'Request a quote' : 'Request a time'; }
  function sync() {
    // show only the questions for this service; hidden groups are disabled so their values are never sent
    f.querySelectorAll('.grp').forEach(function (g) {
      var on = g.getAttribute('data-for') === svc(); g.hidden = !on;
      g.querySelectorAll('input').forEach(function (i) { i.disabled = !on; });
    });
    photo.hidden = !quote(); photo.querySelector('input').disabled = !quote();
    title.textContent = label(); if (step === 1) go.textContent = label();
    var job = svc();
    if (svc() === 'Car detail') job += ' \u00b7 ' + v('veh') + ' \u00b7 ' + v('lvl');
    else { var l = all(svc() === 'Pressure washing' ? 'surf' : 'lawn'); job += l.length ? ' \u00b7 ' + l.join(', ') : ''; }
    set('job', job); set('where', f.town.value.trim() || 'Add your town or ZIP');
    set('when', quote() ? 'Price by text, then a time' : (f.day.value || 'Any time') + ', confirmed by text');
  }
  function showErr(t, el) { err.textContent = t; err.hidden = !t; if (el) el.focus(); }
  function reset() { step = 1; busy = false; s1.hidden = false; s2.hidden = s3.hidden = true; go.hidden = false; go.disabled = false; back.hidden = true; s3.className = 'wo-s3'; showErr(''); sync(); }
  f.addEventListener('change', sync); f.addEventListener('input', sync); sync();
  back.onclick = function () { reset(); s1.querySelector('input').focus(); };
  f.querySelector('[data-again]').onclick = function () { f.reset(); reset(); s1.querySelector('input').focus(); };
  function done(kind) {
    s2.hidden = true; go.hidden = true; back.hidden = true; s3.hidden = false; s3.className = 'wo-s3 ' + kind;
    var b = f.querySelector('[data-s3b]'), t = f.querySelector('[data-s3t]');
    if (kind === 'sent') { b.textContent = 'Request sent. Not booked yet.'; t.textContent = 'The McCoys will text ' + f.tel.value + ' to confirm ' + (quote() ? 'a price and a time.' : 'a time.'); }
    else { b.textContent = 'Preview only. Nothing was sent.'; t.textContent = 'On the live site this request goes to the McCoys, and they text you back to confirm. No booking was made and no text was sent.'; }
    s3.focus();
  }
  go.onclick = function () {
    if (busy) return;
    if (step === 1) {
      var town = f.town.value.trim();
      if (quote() && !all(svc() === 'Pressure washing' ? 'surf' : 'lawn').length) { f.querySelector('.grp:not([hidden]) legend .rq').classList.add('bad'); f.querySelector('.grp:not([hidden]) input').focus(); return; }
      if (!town) { f.town.focus(); f.town.classList.add('bad'); return; }
      step = 2; s1.hidden = true; s2.hidden = false; back.hidden = false; go.textContent = 'Send request'; f.name.focus({ preventScroll: true }); return;
    }
    var digits = f.tel.value.replace(/\D/g, '');
    if (!f.name.value.trim()) return showErr('Add your name so the brothers know who to text.', f.name);
    if (digits.length < 10) return showErr('Add a mobile number with area code so the brothers can text you back.', f.tel);
    showErr('');
    if (!SEND_URL && test !== 'fail') return done('demo');
    busy = true; go.disabled = true; go.textContent = 'Sending\u2026';
    var fail = function () { busy = false; go.disabled = false; go.textContent = 'Try again'; showErr('That didn\u2019t go through, and nothing was sent. Try again, or call or text (803) 280-1282.'); };
    if (test === 'fail') return setTimeout(fail, 600);
    var data = new FormData(f);
    fetch(SEND_URL, { method: 'POST', body: data }).then(function (r) { if (!r.ok) throw 0; busy = false; done('sent'); }).catch(fail);
  };
  document.querySelectorAll('[data-pick]').forEach(function (a) { a.addEventListener('click', function () {
    var r = f.querySelector('[name=svc][value="' + a.getAttribute('data-pick') + '"]'); if (r) { r.checked = true; reset(); }
  }); });
  f.town.addEventListener('input', function () { f.town.classList.remove('bad'); });
  f.addEventListener('change', function () { var b = f.querySelector('.rq.bad'); if (b) b.classList.remove('bad'); });
  window.__wo = f;
})();

// Before/after slider.
document.querySelectorAll('[data-ba]').forEach(function (ba) {
  var r = ba.querySelector('.ba-r'); function s() { ba.style.setProperty('--p', r.value + '%'); } r.addEventListener('input', s); s();
});

// Assistant: answers common questions, sends people to the booking.
(function () {
  var a = document.querySelector('[data-ask]'); if (!a) return;
  var p = a.querySelector('.ask-p'), log = a.querySelector('.ask-log'), q = a.querySelector('.ask-q'), inp = a.querySelector('.ask-in'), started = false;
  var A = [[/come|mobile|travel|where|town|area/i, 'Yes, we come to you around Sharon, SC. Put your town or ZIP in the request and the brothers will confirm.'],
    [/price|cost|how much|charge/i, 'It depends on the job. Request a quote on this page, add a photo if you can, and the brothers text you a price before they start.'],
    [/book|appointment|schedule|available|open/i, 'Send a request on this page and the brothers text you back to confirm a time. Want me to take you there?']];
  function say(t, w) { var d = document.createElement('div'); d.className = 'm ' + w; d.textContent = t; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function chips(l) { q.innerHTML = ''; l.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { ask(t); }; q.appendChild(b); }); }
  function ask(t) {
    if (t === 'Request a time' || t === 'Take me there') { close(); location.hash = 'book'; return; }
    say(t, 'me'); var r = 'Good question. The brothers can answer that one best: call or text (803) 280-1282, or send a request on this page and they\u2019ll text you back.';
    for (var i = 0; i < A.length; i++) if (A[i][0].test(t)) { r = A[i][1]; break; }
    setTimeout(function () { say(r, 'bot'); chips(/take you there/.test(r) ? ['Take me there'] : ['Request a time', 'How much is it?', 'Do you come to me?']); }, window.__fast ? 0 : 450);
  }
  function open() { a.classList.add('open'); p.hidden = false; if (!started) { started = true; say('Hey! Ask me anything, or I can help you request a time.', 'bot'); chips(['Do you come to me?', 'How much is it?', 'Request a time']); } }
  function close() { a.classList.remove('open'); p.hidden = true; }
  a.querySelector('.ask-fab').onclick = function () { open(); inp.querySelector('input').focus(); }; a.querySelector('[data-askx]').onclick = function () { close(); a.querySelector('.ask-fab').focus(); };
  var ao = document.querySelector('[data-askopen]'); if (ao) ao.onclick = function () { open(); inp.querySelector('input').focus(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) { close(); a.querySelector('.ask-fab').focus(); } });
  inp.onsubmit = function (e) { e.preventDefault(); var t = inp.querySelector('input').value.trim(); if (t) { inp.querySelector('input').value = ''; ask(t); } };
})();

// Scroll reveals.
(function () {
  var els = document.querySelectorAll('[data-rv]');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  els.forEach(function (e) { io.observe(e); });
})();

// Phone: the quick-contact bar steps aside while the request form is on screen, so it never covers the form.
(function () {
  var d = document.querySelector('.dock'), f = document.querySelector('[data-wo]'); if (!d || !f || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { d.classList.toggle('away', es[0].isIntersecting); }, { threshold: 0.15 }).observe(f);
})();

document.querySelectorAll('.stg').forEach(function(g){Array.prototype.forEach.call(g.children,function(c,i){c.style.setProperty('--i',i)})});
