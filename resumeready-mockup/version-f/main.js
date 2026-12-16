(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header hairline once the page scrolls
  var hdr = document.getElementById('hdr');
  function onScroll() { hdr.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  var btn = document.getElementById('menuBtn'), menu = document.getElementById('menu');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu';
    if (open) menu.removeAttribute('hidden'); else menu.setAttribute('hidden', '');
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); } });

  // the review pass: draft -> marked up -> final
  var doc = document.getElementById('doc');
  var ctl = document.querySelectorAll('.review-ctl button');
  var touched = false;
  function setState(s) {
    doc.setAttribute('data-state', s);
    ctl.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === s); });
  }
  ctl.forEach(function (b) {
    b.addEventListener('click', function () { touched = true; setState(b.getAttribute('data-s')); });
  });
  ctl.forEach(function (b, i) {
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = ctl[(i + d + ctl.length) % ctl.length]; n.focus(); n.click();
    });
  });

  // play the markup once, when the page is actually in view
  if (reduce) { setState('review'); }
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          io.disconnect();
          setTimeout(function () { if (!touched) setState('review'); }, 900);
        }
      });
    }, { threshold: 0.45 });
    io.observe(doc);
  } else setState('review');

  // phone: pinned CTA once the hero button has scrolled away, hidden again at the closing CTA
  var dock = document.getElementById('dock'), heroCta = document.getElementById('heroCta'), close = document.getElementById('close');
  if ('IntersectionObserver' in window) {
    var heroGone = false, closeIn = false;
    function upd() {
      var on = heroGone && !closeIn;
      dock.classList.toggle('on', on);
      dock.setAttribute('aria-hidden', !on);
      dock.querySelector('a').tabIndex = on ? 0 : -1;
    }
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; upd(); }).observe(heroCta);
    new IntersectionObserver(function (es) { closeIn = es[0].isIntersecting; upd(); }).observe(close);
  }
})();
