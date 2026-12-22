/* Marquee pause and interruptible, decoded product-photo transitions. */
(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const banner=document.querySelector('.bakery-banner'),toggle=document.querySelector('.ticker-toggle');
  if(banner&&toggle){
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>banner.classList.toggle('is-inview',e.isIntersecting)).observe(banner);
    else banner.classList.add('is-inview');
    toggle.addEventListener('click',()=>{
      const paused=banner.classList.toggle('is-paused');
      toggle.setAttribute('aria-label',paused?'Play banner animation':'Pause banner animation');
      toggle.title=toggle.getAttribute('aria-label');
    });
  }
  const buttons=[...document.querySelectorAll('.product-choice')],photos=[...document.querySelectorAll('.product-photo')];
  const rail=document.querySelector('.active-rail'),say=document.getElementById('counter-announcement');
  let selected=0,displayed=0,token=0,running=null,incoming=null;
  const place=()=>{const b=buttons[selected];rail.style.transform='translateY('+b.offsetTop+'px) scaleY('+(b.offsetHeight/100)+')'};
  place();addEventListener('resize',place,{passive:true});document.fonts?.ready.then(place);
  const show=n=>{photos.forEach((p,i)=>{p.hidden=i!==n;p.style.zIndex=i===n?'1':''});displayed=n;incoming=null};
  function choose(n){
    if(n===selected)return;
    const request=++token, direction=n>selected;
    if(running){running.cancel();running=null;if(incoming!==null)show(incoming);}
    selected=n;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    say.textContent=buttons[n].querySelector('strong').textContent+' selected';place();
    const next=photos[n];next.loading='eager';
    const ready=()=>{
      if(request!==token)return;
      if(n===displayed||reduce.matches||!next.naturalWidth){show(n);return;}
      // Begin only after decode; the previous photo remains visible until the new mask lands.
      photos[displayed].style.zIndex='1';next.hidden=false;next.style.zIndex='2';incoming=n;
      running=next.animate([{clipPath:direction?'inset(100% 0 0 0)':'inset(0 0 100% 0)',transform:'scale(1.035)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],
         {duration:420,easing:'cubic-bezier(.65,.08,.18,1)',fill:'backwards'});
      running.finished.then(()=>{if(request===token){running=null;show(n);}}).catch(()=>{});
    };
    if(next.complete&&next.naturalWidth)ready();else next.decode().then(ready).catch(()=>{if(request===token){selected=displayed;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===displayed)));place();say.textContent='Photo unavailable. Showing '+buttons[displayed].querySelector('strong').textContent;}});
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>choose(i));
    b.addEventListener('keydown',e=>{
      const last=buttons.length-1,n={ArrowDown:i===last?0:i+1,ArrowRight:i===last?0:i+1,ArrowUp:i?i-1:last,ArrowLeft:i?i-1:last,Home:0,End:last}[e.key];
      if(n===undefined)return;e.preventDefault();buttons[n].focus({preventScroll:true});choose(n);
    });
  });
})();
