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

// Work order: the ticket fills in as they choose. In the live build the open times come from their calendar
// and the booking is written into it.
(function () {
  var f = document.querySelector('[data-wo]'); if (!f) return;
  var veh = f.querySelector('.veh'), go = f.querySelector('[data-go]'), s1 = f.querySelector('.wo-s1'), s2 = f.querySelector('.wo-s2'), s3 = f.querySelector('.wo-s3'), step = 1;
  f.querySelector('[data-wo-no]').textContent = 'Work order #' + (1000 + Math.floor(Math.random() * 9000));
  function v(n) { var e = f.querySelector('[name="' + n + '"]:checked') || f.querySelector('[name="' + n + '"]'); return e ? e.value : ''; }
  function set(k, t) { var d = f.querySelector('[data-k="' + k + '"]'); if (d.textContent !== t) { d.textContent = t; d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); } }
  function sync() {
    var car = /Car detail|Full Shine/.test(v('svc')); veh.classList.toggle('off', !car);
    set('job', v('svc') + (car ? ' \u00b7 ' + v('veh') : '')); set('where', v('town') + ', SC'); set('when', v('day') + ' \u00b7 ' + v('time'));
  }
  f.addEventListener('change', sync); f.addEventListener('input', function (e) { if (e.target.tagName === 'SELECT') sync(); }); sync();
  go.onclick = function () {
    if (step === 1) { step = 2; s1.hidden = true; s2.hidden = false; go.textContent = 'Confirm booking'; f.querySelector('[name=name]').focus({ preventScroll: true }); return; }
    if (step === 2) {
      if (!f.name.value || !f.tel.value) { (f.name.value ? f.tel : f.name).focus(); return; }
      step = 3; s2.hidden = true; go.hidden = true; s3.hidden = false;
    }
  };
  document.querySelectorAll('[data-pick]').forEach(function (a) { a.addEventListener('click', function () {
    var r = f.querySelector('[name=svc][value="' + a.getAttribute('data-pick') + '"]'); if (r) { r.checked = true; step = 1; s1.hidden = false; s2.hidden = s3.hidden = true; go.hidden = false; go.textContent = 'Book with the McCoys'; sync(); }
  }); });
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
  var A = [[/come|mobile|travel|where|town|area/i, 'Yes, we come to you, at home or at work, around Sharon, York, Hickory Grove, McConnells, Clover and Rock Hill.'],
    [/price|cost|how much|charge/i, 'Starting prices are on the page. Text a photo and we send the exact price before we start.'],
    [/book|appointment|schedule|available|open/i, 'Pick a time in the booking box at the top. Want me to take you there?']];
  function say(t, w) { var d = document.createElement('div'); d.className = 'm ' + w; d.textContent = t; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function chips(l) { q.innerHTML = ''; l.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { ask(t); }; q.appendChild(b); }); }
  function ask(t) {
    if (t === 'Book a time' || t === 'Take me there') { close(); location.hash = 'book'; return; }
    say(t, 'me'); var r = 'Good question. I\u2019ll pass it to the brothers and they\u2019ll text you back.';
    for (var i = 0; i < A.length; i++) if (A[i][0].test(t)) { r = A[i][1]; break; }
    setTimeout(function () { say(r, 'bot'); chips(/take you there/.test(r) ? ['Take me there'] : ['Book a time', 'How much is it?', 'Do you come to me?']); }, window.__fast ? 0 : 450);
  }
  function open() { a.classList.add('open'); p.hidden = false; if (!started) { started = true; say('Hey! Ask me anything, or I can get you booked.', 'bot'); chips(['Do you come to me?', 'How much is it?', 'Book a time']); } }
  function close() { a.classList.remove('open'); p.hidden = true; }
  a.querySelector('.ask-fab').onclick = open; a.querySelector('[data-askx]').onclick = close;
  inp.onsubmit = function (e) { e.preventDefault(); var t = inp.querySelector('input').value.trim(); if (t) { inp.querySelector('input').value = ''; ask(t); } };
})();

// Scroll reveals.
(function () {
  var els = document.querySelectorAll('[data-rv]');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  els.forEach(function (e) { io.observe(e); });
})();
