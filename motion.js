/* Scroll choreography. Each group plays once, on entry. Nothing is ever hidden by CSS:
   a group is only held back while it is still below the screen, so a jump, a slow script
   or a failed observer always leaves the finished page. */
(() => {
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const out='cubic-bezier(.23,1,.32,1)',mask='cubic-bezier(.25,.7,.15,1)',shown='inset(0 0 0 0)';
  const q=(e,s)=>[...e.querySelectorAll(s)];
  const settle=(els,y,d=380,delay=0,step=60)=>els.map((e,i)=>[e,[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],{duration:d,delay:delay+i*step,easing:out}]);
  const open=(e,from,d,delay=0)=>[e,[{clipPath:from},{clipPath:shown}],{duration:d,delay,easing:mask}];
  const ease=(e,s,d,delay=0)=>[e,[{transform:`scale(${s})`},{transform:'none'}],{duration:d,delay,easing:out}];
  const score={
    head:g=>settle(g.children.length?[...g.children]:[g],16),
    // photo opens downward like a case door, then the list follows on one rail
    counter:g=>[open(g.querySelector('.counter-stage'),'inset(0 0 100% 0)',480),ease(g.querySelector('.product-photo'),1.06,700),...settle(q(g,'.product-choice'),12,340,160,55)],
    // one after another: large, upper, lower
    gallery:g=>q(g,'.cake-image').flatMap((e,i)=>[open(e,'inset(100% 0 0 0)',500,i*85),ease(e.firstElementChild,1.05,700,i*85)]),
    // opens from the seam between photo and text
    season:g=>[open(g.querySelector('.seasonal-photo'),'inset(0 0 0 100%)',560),ease(g.querySelector('img'),1.05,800),...settle([...g.querySelector('.seasonal-body').children],14,360,220,55)],
    open:g=>[open(g,innerWidth>800?'inset(7% 9%)':'inset(5% 5%)',620),ease(g.firstElementChild,1.07,900)],
    mask:g=>[open(g.querySelector('img'),'inset(0 100% 0 0)',420)],
    word:g=>[[g.firstElementChild,[{transform:'translateY(105%)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.18,.78,.22,1)'}]]
  };
  if(!still&&'IntersectionObserver' in window){
    const held=new Map();
    const release=(g,how)=>{io.unobserve(g);(held.get(g)||[]).forEach(a=>a[how]());held.delete(g)};
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>e.isIntersecting&&held.has(e.target)&&release(e.target,'play'));
      // anything jumped over is simply finished
      [...held.keys()].forEach(g=>g.getBoundingClientRect().bottom<0&&release(g,'cancel'));
    },{rootMargin:'0px 0px -14% 0px'});
    document.querySelectorAll('[data-seq]').forEach(g=>{
      if(g.offsetParent===null||g.getBoundingClientRect().top<innerHeight*.86)return;
      held.set(g,score[g.dataset.seq](g).map(([e,k,o])=>{const a=e.animate(k,{...o,fill:'backwards'});a.pause();return a}));
      io.observe(g);
      // keyboard focus always finishes the group it lands in
      g.addEventListener('focusin',()=>held.has(g)&&release(g,'cancel'),{once:true});
    });
    addEventListener('beforeprint',()=>held.forEach(l=>l.forEach(a=>a.cancel())));
  }
  /* Phone bar: after the hero, away from the visit section and footer */
  const bar=document.querySelector('.thumb-bar'),seen=new Set();
  const watch=new IntersectionObserver(es=>{es.forEach(e=>seen[e.isIntersecting?'add':'delete'](e.target));bar.classList.toggle('is-on',!seen.size)});
  document.querySelectorAll('.campaign,.visit-feature,.closing-footer').forEach(e=>{seen.add(e);watch.observe(e)});
})();
