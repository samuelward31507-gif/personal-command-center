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
    head:g=>settle(g.children.length?[...g.children]:[g],18,420),
    // the case door drops open, then the names follow
    counter:g=>[open(g.querySelector('.counter-stage'),'inset(0 0 58% 0)',620),ease(g.querySelector('.product-photo'),1.06,760),...(innerWidth>680?settle(q(g,'.product-choice'),12,340,140,55):[])],
    // one after another: large, upper, lower
    gallery:g=>q(g,'.cake-image').flatMap((e,i)=>[open(e,'inset(0 0 64% 0)',620,i*110),ease(e.firstElementChild,1.06,760,i*110)]),
    // opens sideways from the seam between photo and text
    season:g=>[open(g.querySelector('.seasonal-photo'),innerWidth>800?'inset(0 0 0 56%)':'inset(0 0 50% 0)',680),ease(g.querySelector('img'),1.05,820),...settle([...g.querySelector('.seasonal-body').children],14,380,200,60)],
    open:g=>[open(g,innerWidth>800?'inset(0 15% 0 15%)':'inset(0 9% 0 9%)',760),ease(g.firstElementChild,1.06,900)],
    mask:g=>[open(g.querySelector('img'),'inset(0 60% 0 0)',620)],
    word:g=>[[g.firstElementChild,[{transform:'translateY(105%)'},{transform:'none'}],{duration:680,easing:'cubic-bezier(.18,.78,.22,1)'}]]
  };
  // A group waits on its first pose while it is below the screen and plays once it is properly in view.
  // Photos wait part-open, so scrolling never uncovers an empty box. Anything jumped past is finished.
  if(!still&&'IntersectionObserver' in window){
    const held=new Map(),line={head:8,word:8,counter:24,gallery:24,season:26,open:20,mask:22};
    const release=(g,how)=>{const l=held.get(g);if(!l)return;held.delete(g);l.forEach(a=>a[how]())};
    const watchers={};
    const watcher=n=>watchers[n]||=new IntersectionObserver(es=>{
      es.forEach(e=>{if(e.isIntersecting){e.target&&watchers[n].unobserve(e.target);release(e.target,'play')}});
      [...held.keys()].forEach(g=>g.getBoundingClientRect().bottom<0&&release(g,'cancel'));
    },{rootMargin:`0px 0px -${n}% 0px`});
    document.querySelectorAll('[data-seq]').forEach(g=>{
      const n=line[g.dataset.seq];
      if(g.offsetParent===null||g.getBoundingClientRect().top<innerHeight*(1-n/100))return;
      held.set(g,score[g.dataset.seq](g).map(([e,k,o])=>{const a=e.animate(k,{...o,fill:'backwards'});a.pause();return a}));
      watcher(n).observe(g);
      g.addEventListener('focusin',()=>release(g,'cancel'),{once:true});
    });
    // The end of the page always shows everything.
    addEventListener('scroll',()=>{if(held.size&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)[...held.keys()].forEach(g=>release(g,'play'))},{passive:true});
    addEventListener('beforeprint',()=>[...held.keys()].forEach(g=>release(g,'cancel')));
  }

  // Keep fast contact actions available until the real visit buttons are visible.
  const bar=document.querySelector('.thumb-bar');
  if(bar&&'IntersectionObserver' in window){
    const visible=new Map(),targets=[document.querySelector('.campaign'),document.querySelector('.visit-actions'),document.querySelector('.closing-footer')];
    const update=()=>bar.classList.toggle('is-on',!targets.some(t=>visible.get(t)));
    const chromeWatch=new IntersectionObserver(es=>{for(const e of es){visible.set(e.target,e.isIntersecting)}update()});
    chromeWatch.observe(targets[0]);chromeWatch.observe(targets[2]);
    const actionWatch=new IntersectionObserver(es=>{for(const e of es){visible.set(e.target,e.isIntersecting&&e.intersectionRatio>=.3)}update()},{rootMargin:'0px 0px -56px 0px',threshold:[0,.3]});
    actionWatch.observe(targets[1]);
  }
})();
