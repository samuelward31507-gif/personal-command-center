/* Motion for the Rueda truck template: smooth scrolling, headline reveals, the craft zoom,
   the route the truck drives along, and the menu photo that follows the dish you're on.
   Everything is skipped for people who ask for reduced motion; the page works fully without it. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hd = $(".hd"), pb = $(".pb");

  // Header: solid after the hero, hides while scrolling down, comes back on the way up. Phone bar shows after the hero.
  let lastY = 0;
  const onScroll = y => {
    const past = y > innerHeight * .7;
    hd.classList.toggle("is-solid", y > 40);
    hd.classList.toggle("is-hidden", past && y > lastY + 4 && !document.activeElement?.closest?.(".hd"));
    if (y < lastY - 4) hd.classList.remove("is-hidden");
    if (pb) { pb.classList.toggle("on", past); pb.inert = !past; if (!past) pb.setAttribute("aria-hidden", "true"); else pb.removeAttribute("aria-hidden"); }
    lastY = y;
  };
  addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);

  // Menu: the photo and price follow the dish in the middle of the screen (works without GSAP too).
  const pics = $$(".menu .pics img"), price = $(".menu .price"), dishes = $$(".dish"), list = $(".dishes");
  const setDish = i => {
    pics.forEach((p, j) => p.classList.toggle("on", j === i));
    dishes.forEach((d, j) => d.classList.toggle("on", j === i));
    if (price) price.textContent = dishes[i]?.dataset.price || "";
  };
  dishes.forEach((d, i) => d.addEventListener("mouseenter", () => setDish(i)));
  const dio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setDish(+e.target.dataset.i)), { rootMargin: "-45% 0px -45% 0px" });
  dishes.forEach(d => dio.observe(d));
  list?.classList.add("has-on");

  const root = document.documentElement;
  if (reduce || !window.gsap || !window.ScrollTrigger) { root.classList.remove("has-intro"); return; }
  gsap.registerPlugin(ScrollTrigger, window.SplitText);

  // Smooth scrolling, driven by GSAP's clock so pinned sections stay in sync.
  let lenisRef = null;
  if (window.Lenis) {
    const lenis = lenisRef = new Lenis({ lerp: .11, smoothWheel: true });
    lenis.on("scroll", e => { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href"); if (id.length < 2) return; const t = $(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === "#top" ? 0 : -70, duration: 1.3 });
    }));
  }

  // Headlines build line by line.
  const split = el => window.SplitText ? new SplitText(el, { type: "lines,words", linesClass: "split-line" }) : null;
  const hero = $("#h1"), heroSplit = split(hero);
  const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  if (heroSplit) intro.from(heroSplit.words, { yPercent: 110, duration: 1.3, stagger: .06 });
  intro.from("[data-rise]", { y: 24, opacity: 0, duration: 1, stagger: .08 }, "-=.9")
    .from(".hero .vid", { clipPath: "inset(18% 12% 18% 12% round 28px)", duration: 1.6, ease: "expo.inOut" }, 0)
    .from(".hero .vid .hm", { scale: 1.4, duration: 2, ease: "expo.out" }, .2)
    .from(".td", { y: 40, opacity: 0, duration: 1.1 }, .8);


  // Opening shot: the plancha plays inside "Rueda", then the word opens into the site. Once per visit; skippable.
  const introEl = $(".intro");
  if (introEl && !root.classList.contains("has-intro")) introEl.remove();
  if (root.classList.contains("has-intro") && introEl) {
    introEl.querySelector("video")?.play().catch(() => {});
    lenisRef?.stop();
    const word = $(".intro-mask span"), mask = $(".intro-mask");
    let fin = false;
    const done = () => { if (fin) return; fin = true; root.classList.remove("has-intro"); try { sessionStorage.setItem("introSeen", "1"); } catch {} lenisRef?.start(); intro.play(0); };
    const op = gsap.timeline({ onComplete: done });
    op.fromTo(word, { opacity: 0, scale: .86, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "expo.out" })
      .to(mask, { scale: 9, duration: 1.25, ease: "expo.in" }, "+=.55")
      .to(mask, { opacity: 0, duration: .35, ease: "none" }, "-=.35")
      .to(introEl, { opacity: 0, duration: .5, ease: "power2.out" });
    const skip = () => { op.progress(1); };
    $(".intro-skip").addEventListener("click", skip);
    addEventListener("wheel", skip, { once: true, passive: true });
    addEventListener("touchmove", skip, { once: true, passive: true });
    addEventListener("keydown", skip, { once: true });
  } else intro.play(0);

  $$("[data-split]").filter(el => el !== hero).forEach(el => {
    const s = split(el); if (!s) return;
    gsap.from(s.words, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: el, start: "top 85%" } });
  });

  // Hero video drifts as you leave it.
  gsap.to(".hero .vid .hm", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // The craft band: the photo drifts slower than the page.
  gsap.fromTo(".craft .frame", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".craft", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".craft .t p, .craft .t .eb", { y: 24, opacity: 0, stagger: .1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".craft", start: "top 55%" } });

  // The route: when the week comes into view the truck drives the road once (about 2 seconds),
  // lighting up each day as it passes. No scroll-jacking.
  const mm = gsap.matchMedia();
  const buildRoute = () => {
    if (!$(".route .road")) { ScrollTrigger.sort(); ScrollTrigger.refresh(); return; }
    mm.add("(min-width: 901px)", () => {
      const road = $(".road-in"), truck = $(".truck"), done = $(".road .done"), cards = $$(".wk");
      gsap.set(cards, { y: 26, opacity: 0 });
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(truck, { x: 0 }, { x: () => road.clientWidth - 58, duration: 2.1, ease: "power2.inOut" }, 0)
        .fromTo(done, { width: 0 }, { width: () => road.clientWidth, duration: 2.1, ease: "power2.inOut" }, 0);
      cards.forEach((c, i) => tl.to(c, { y: 0, opacity: 1, duration: .7, ease: "expo.out", onStart: () => c.classList.add("hit") }, .12 + i * (1.8 / cards.length)));
      ScrollTrigger.create({ trigger: ".route .road", start: "top 75%", once: true, onEnter: () => tl.play() });
    });
    mm.add("(max-width: 900px)", () => {
      $$(".wk").forEach(c => gsap.fromTo(c, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 88%", onEnter: () => c.classList.add("hit") } }));
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };
  document.addEventListener("stops:ready", buildRoute, { once: true });

  // Hours and location (fixed-location sites).
  gsap.fromTo(".visit .hrs li", { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .05, clearProps: "opacity,transform", scrollTrigger: { trigger: ".visit .hrs", start: "top 80%" } });
  gsap.fromTo(".visit .vph", { clipPath: "inset(14% 14% 14% 14% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".visit", start: "top 70%" } });

  // Menu rows rise in; the sticky photo eases in.
  gsap.from(".menu .pics", { clipPath: "inset(10% 10% 10% 10% round 24px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".menu", start: "top 70%" } });
  gsap.fromTo(".dish", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: .08, clearProps: "opacity,transform",
    onStart() { this.targets().forEach(d => d.classList.add("rev")); }, onComplete() { this.targets().forEach(d => d.classList.remove("rev")); },
    scrollTrigger: { trigger: ".dishes", start: "top 80%" } });

  // Catering form slides up.
  gsap.fromTo(".cf", { y: 60, opacity: 0 }, { y: 0, opacity: 1, clearProps: "opacity,transform", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".cat", start: "top 70%" } });

  // The big wordmark rises letter by letter.
  gsap.from(".ft .big span", { yPercent: 100, duration: 1.2, ease: "expo.out", stagger: .06, scrollTrigger: { trigger: ".ft", start: "top 75%" } });

  // The ticket prints: it slides up the first time, each new line feeds in, the total pops.
  document.addEventListener("ticket:change", e => {
    const { show, was, changed } = e.detail, tk = $("#ticket");
    if (show && !was) gsap.fromTo(tk, { y: 60, opacity: 0, rotate: 3 }, { y: 0, opacity: 1, rotate: 0, duration: .8, ease: "expo.out" });
    if (show && changed) {
      const li = $$("#tk-lines li").find(l => l.dataset.n === changed);
      if (li) gsap.fromTo(li, { backgroundColor: getComputedStyle(root).getPropertyValue("--accent-soft").trim() || "#fdf0ec", x: -6 }, { backgroundColor: "rgba(0,0,0,0)", x: 0, duration: .7, ease: "expo.out", clearProps: "backgroundColor" });
      gsap.fromTo("#tk-total", { scale: 1.12 }, { scale: 1, duration: .5, ease: "back.out(3)" });
    }
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
