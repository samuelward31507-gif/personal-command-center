/* Marquee pause, and the product explorer. */
(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const banner=document.querySelector('.bakery-banner'),toggle=document.querySelector('.ticker-toggle');
  if(banner&&toggle){
    new IntersectionObserver(([e])=>banner.classList.toggle('is-inview',e.isIntersecting)).observe(banner);
    toggle.addEventListener('click',()=>{
      const paused=banner.classList.toggle('is-paused');
      toggle.setAttribute('aria-label',paused?'Play banner animation':'Pause banner animation');
      toggle.title=toggle.getAttribute('aria-label');
    });
  }
  const buttons=[...document.querySelectorAll('.product-choice')],photos=[...document.querySelectorAll('.product-photo')];
  const rail=document.querySelector('.active-rail'),say=document.getElementById('counter-announcement');
  let index=0,layer=1;
  const place=()=>{const b=buttons[index];rail.style.transform=`translateY(${b.offsetTop}px) scaleY(${b.offsetHeight/100})`};
  place();addEventListener('resize',place,{passive:true});document.fonts?.ready.then(place);
  function choose(n){
    if(n===index)return;
    const down=n>index,next=photos[n];index=n;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    say.textContent=buttons[n].querySelector('strong').textContent+' selected';place();
    // The old photo holds still while the new one wipes over it, following the direction of the list.
    next.getAnimations().forEach(a=>a.cancel());
    next.hidden=false;next.style.zIndex=++layer;
    const settle=()=>{if(index===n)photos.forEach((p,i)=>{p.hidden=i!==n})};
    if(reduce.matches)return settle();
    next.decode?.().catch(()=>{}).then(()=>{
      if(index!==n)return;
      next.animate([{clipPath:down?'inset(100% 0 0 0)':'inset(0 0 100% 0)',transform:'scale(1.05)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],
        {duration:440,easing:'cubic-bezier(.65,.08,.18,1)',fill:'backwards'}).finished.then(settle).catch(()=>{});
    });
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>choose(i));
    b.addEventListener('keydown',e=>{
      const last=buttons.length-1,n={ArrowDown:i===last?0:i+1,ArrowRight:i===last?0:i+1,ArrowUp:i?i-1:last,ArrowLeft:i?i-1:last,Home:0,End:last}[e.key];
      if(n===undefined)return;
      e.preventDefault();buttons[n].focus({preventScroll:true});choose(n);
    });
  });
})();
