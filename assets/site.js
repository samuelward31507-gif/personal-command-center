/* Macita's shared script: language toggle, header, reveals, live status, order sheet. */
(function(){
  var root=document.documentElement, btn=document.getElementById('lang');
  var pageLang=root.lang==='es'?'es':'en', lang=pageLang;
  var path=root.getAttribute('data-path'); // language-neutral path of this page, e.g. "/menu"; empty on 404
  function href(p,l){ if(l!=='es') return p; return p==='/'?'/es':(p.charAt(0)==='/'&&p.charAt(1)==='#'?'/es'+p.slice(1):'/es'+p); }
  function set(l,save){
    lang=l; root.lang=l;
    btn.textContent = l==='es' ? 'EN' : 'ES';
    btn.setAttribute('aria-label', l==='es' ? 'EN, switch to English' : 'ES, cambiar a español');
    document.querySelectorAll('[data-en]').forEach(function(el){ el.innerHTML = el.getAttribute('data-'+l); });
    document.querySelectorAll('[data-alt-en]').forEach(function(el){ el.alt = el.getAttribute('data-alt-'+l); });
    document.querySelectorAll('[data-label-en]').forEach(function(el){ el.setAttribute('aria-label', el.getAttribute('data-label-'+l)); });
    document.querySelectorAll('a[data-p]').forEach(function(a){ a.setAttribute('href', href(a.getAttribute('data-p'), l)); });
    document.querySelectorAll('a[data-alt-lang]').forEach(function(a){ var o=l==='es'?'en':'es'; a.setAttribute('href', href(a.getAttribute('data-alt-lang'), o)); a.setAttribute('hreflang', o); a.lang=o; a.textContent = o==='es'?'Español':'English'; });
    if(path && history.replaceState){ try{ history.replaceState(null,'',href(path,l)+location.hash); }catch(e){} }
    if(save){ try{localStorage.setItem('macitas-lang',l)}catch(e){} }
  }
  btn.addEventListener('click',function(){ set(lang==='es'?'en':'es', true); });
  var s=null; try{ s=localStorage.getItem('macitas-lang'); }catch(e){}
  if(!path){ set(s==='es'?'es':'en', false); }            // 404: no URL language, use preference
  else if(s && s!==pageLang){ set(s, false); }             // returning visitor with a saved choice
})();
(function(){
  var top=document.getElementById('top');
  addEventListener('scroll',function(){top.classList.toggle('scrolled',scrollY>8)},{passive:true});
  var b=document.getElementById('burger'),m=document.getElementById('mnav');
  b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded',false)}});
  // locations dropdown
  document.querySelectorAll('.dd').forEach(function(dd){
    var t=dd.querySelector('button');
    function shut(){dd.classList.remove('open');t.setAttribute('aria-expanded','false')}
    t.addEventListener('click',function(e){e.stopPropagation();var o=dd.classList.toggle('open');t.setAttribute('aria-expanded',o)});
    document.addEventListener('click',function(e){if(!dd.contains(e.target))shut()});
    dd.addEventListener('keydown',function(e){if(e.key==='Escape'){shut();t.focus()}});
    dd.addEventListener('focusout',function(e){if(!dd.contains(e.relatedTarget))shut()});
  });
  // scroll reveals
  var els=document.querySelectorAll('main section:not(.hero) .wrap > *, .dish, .loc, .gal > *, .emp-photos > div, .q, .tile, .photos3 > div');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){
      var sib=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;
      el.classList.add('rv'); el.style.transitionDelay=Math.min(sib,5)*70+'ms'; io.observe(el);
    });
  }
  // live open / closed (Miami time)
  var H={k:[[8,21],[7.5,21],[7.5,21],[7.5,21],[7.5,21],[7.5,21.5],[7.5,21.5]],c:[[8,21],[7.5,21],[7.5,21],[7.5,21],[7.5,21],[7.5,22],[7.5,22]]};
  function fmt(h){var hh=Math.floor(h),mm=h%1?':30':'',ap=hh>=12?'PM':'AM';hh=hh%12||12;return hh+mm+' '+ap}
  function status(){
    var es=document.documentElement.lang==='es';
    var n=new Date(new Date().toLocaleString('en-US',{timeZone:'America/New_York'}));
    var t=n.getHours()+n.getMinutes()/60,d=n.getDay();
    document.querySelectorAll('.open-now').forEach(function(el){
      var r=H[el.dataset.loc][d];
      el.innerHTML=(t>=r[0]&&t<r[1])?('<b>'+(es?'Abierto ahora':'Open now')+'</b> · '+(es?'cierra ':'until ')+fmt(r[1]))
        :((es?'Cerrado · abre ':'Closed · opens ')+fmt(t<r[0]?r[0]:H[el.dataset.loc][(d+1)%7][0]));
    });
    document.querySelectorAll('.hours tr[data-days]').forEach(function(tr){
      tr.classList.toggle('today', tr.getAttribute('data-days').split(',').indexOf(String(d))>-1);
    });
  }
  status(); setInterval(status,60000);
  var lb=document.getElementById('lang');
  lb.addEventListener('click',function(){document.body.classList.add('swap');setTimeout(function(){document.body.classList.remove('swap');status()},180)},true);

  // menu chips: highlight the section in view and keep its chip visible
  var mj=document.getElementById('mjump');
  if(mj && 'IntersectionObserver' in window){
    var row=mj.querySelector('.jrow'), chips={};
    mj.querySelectorAll('a').forEach(function(a){chips[a.getAttribute('href').slice(1)]=a});
    var spy=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting) return;
      var c=chips[e.target.id]; if(!c) return;
      mj.querySelectorAll('a.on').forEach(function(x){x.classList.remove('on')});
      c.classList.add('on');
      try{row.scrollTo({left:c.offsetLeft-row.clientWidth/2+c.clientWidth/2,behavior:'smooth'})}catch(err){row.scrollLeft=c.offsetLeft}
    })},{rootMargin:'-150px 0px -55% 0px'});
    document.querySelectorAll('section.mgroup').forEach(function(s){spy.observe(s)});
  }

  var sh=document.getElementById('sheet'),last;
  function openS(e){e.preventDefault();last=e.currentTarget;sh.hidden=false;document.body.classList.add('lock');status();sh.querySelector('.sheet-x').focus()}
  function closeS(){sh.hidden=true;document.body.classList.remove('lock');last&&last.focus()}
  document.querySelectorAll('[data-sheet]').forEach(function(a){a.addEventListener('click',openS)});
  sh.querySelectorAll('[data-close]').forEach(function(x){x.addEventListener('click',closeS)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!sh.hidden)closeS()});
})();
