(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reveal on scroll, with a small stagger inside each group */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var i = groups.get(parent) || 0;
    el.style.setProperty('--d', Math.min(i * 0.07, 0.35) + 's');
    groups.set(parent, i + 1);
  });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Nav border on scroll */
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('.hero');
  var finalCta = document.getElementById('final-cta');
  var sticky = document.querySelector('.sticky-cta');
  var stickyLinks = sticky ? sticky.querySelectorAll('a') : [];

  function setSticky(on) {
    if (!sticky) return;
    sticky.classList.toggle('is-on', on);
    sticky.setAttribute('aria-hidden', on ? 'false' : 'true');
    Array.prototype.forEach.call(stickyLinks, function (a) {
      if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1');
    });
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-scrolled', y > 8);
    if (sticky) {
      var heroBottom = hero.getBoundingClientRect().bottom;
      var ctaTop = finalCta.getBoundingClientRect().top;
      var vh = window.innerHeight;
      setSticky(heroBottom < 80 && ctaTop > vh - 40);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('mobile-menu');
  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    menu.hidden = true;
  }
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') === 'true';
    if (open) { closeMenu(); return; }
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    menu.hidden = false;
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { closeMenu(); toggle.focus(); }
  });
  window.matchMedia('(min-width: 921px)').addEventListener('change', function (m) { if (m.matches) closeMenu(); });

  /* Mockup: buttons go nowhere yet */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
})();
