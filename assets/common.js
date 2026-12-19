/* Mom Made NV: shared header, reveals, products, bag and shop helper chat */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MM=window.MM={};

/* Products: names describe what is in Janae's photos. Prices are hers to set, so they show as $– in this concept. */
MM.products=[
 {id:'rainbow-acrylic-earrings',name:'Rainbow acrylic earrings',cat:'Jewelry',img:'img/earrings-acrylic.jpg',pos:'50% 12%',line:'Big, bright statement earrings in bold acrylic.',kind:'jewelry'},
 {id:'patterned-leaf-earrings',name:'Patterned leaf earrings',cat:'Jewelry',img:'img/earrings-leaf.jpg',line:'Teal, tangerine and a little sunshine, on gold-tone hooks.',kind:'jewelry'},
 {id:'star-earrings',name:'Star earrings',cat:'Jewelry',img:'img/earrings-stars.jpg',line:'Iridescent stars that catch every bit of light.',kind:'jewelry'},
 {id:'cloud-charm-necklace',name:'Cloud charm necklace',cat:'Jewelry',img:'img/necklace-cloud.jpg',pos:'50% 30%',line:'A little cloud with a moon, a star and a lightning bolt.',kind:'jewelry'},
 {id:'custom-crewneck',name:'Custom crewneck',cat:'Apparel',img:'img/blank-crewneck.jpg',line:'Your words, your color. Janae makes it for you.',kind:'custom',sizes:['NB','2T','Youth','S','M','L','XL','2XL']},
 {id:'anxiety-university-crewneck',name:'Anxiety University crewneck',cat:'Apparel',img:'img/crewneck-gray.jpg',line:'Enrollment is always open.',kind:'apparel',sizes:['S','M','L','XL','2XL']},
 {id:'mama-tee',name:'MAMA tee',cat:'Apparel',img:'img/tee-mama.jpg',line:'Rainbow MAMA print on a soft black tee.',kind:'apparel',sizes:['S','M','L','XL','2XL']},
 {id:'stained-glass-tumbler',name:'Stained-glass tumbler',cat:'Tumblers',img:'img/tumbler-stained.jpg',pos:'50% 18%',line:'Every color at once, like a church window you can drink from.',kind:'tumbler'},
 {id:'purple-gold-tumbler',name:'Purple and gold tumbler',cat:'Tumblers',img:'img/tumbler.jpg',pos:'50% 25%',line:'Swirls of purple and gold.',kind:'tumbler'},
 {id:'sunflower-tumbler',name:'Sunflower tumbler',cat:'Tumblers',img:'img/tumbler-sunflower.jpg',pos:'50% 35%',line:'A sunflower that stays in bloom.',kind:'tumbler'},
];
MM.products.forEach(p=>p.price=28); /* sample price for the concept; Janae sets real prices */
MM.find=id=>MM.products.find(p=>p.id===id);
MM.fmt=n=>'$'+n.toFixed(2);
MM.checkWords=t=>{t=t.trim();if(!t)return 'Type the words you want printed.';if(t.length>18)return 'Keep it to 18 characters or fewer.';if(!/^[A-Za-z0-9 &'!?.,#+\-\u2019]+$/.test(t))return 'Use letters, numbers, spaces and simple punctuation (& \' ! ? . , # + -).';if(t.split(' ').some(w=>w.length>13))return 'Break up very long words with a space so they fit across the chest.';return ''};
MM.price=MM.fmt(28);
const FREE=35;

/* header */
const top=$('[data-top]'),hero=$('.hero');
const hs=()=>top&&top.classList.toggle('s',!hero||scrollY>hero.offsetHeight-80);addEventListener('scroll',hs,{passive:true});hs();

/* reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
MM.reveal=root=>$$('[data-rv]',root).forEach(el=>io.observe(el));MM.reveal(document);

/* bag (kept in this browser only) */
let bag=[];try{bag=JSON.parse(localStorage.getItem('mmnv-bag')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('mmnv-bag',JSON.stringify(bag))}catch(e){}};
document.body.insertAdjacentHTML('beforeend',`
<div class="bagx" data-bagx aria-hidden="true"></div>
<aside class="bag" data-bag aria-label="Your bag" aria-hidden="true">
 <header><b>Your bag</b><button type="button" data-bagclose aria-label="Close bag">&times;</button></header>
 <p class="bag-dm"><b>Demo shop.</b> Prices are samples and checkout is switched off, so nothing is charged or sent.</p>
 <div class="bag-l" data-bagl></div>
 <div class="bag-up" data-up></div>
 <footer>
  <div class="ship" data-ship><p data-shipt></p><i><b data-shipb></b></i></div>
  <div class="bag-r"><span>Subtotal</span><b data-sub></b></div>
  <p class="bag-n">Shipping and tax are added at checkout.</p>
  <button class="btn p w" type="button" data-checkout><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Checkout (demo)</button>
  <p class="bag-s">Checkout is off in this preview</p>
 </footer>
 <div class="bag-demo" data-demo hidden><b>This is where secure checkout opens.</b><p>Customers pay by card or Apple Pay on Stripe&rsquo;s checkout page, and the money goes straight to Janae. It switches on once she connects her Stripe account.</p><button class="btn g" type="button" data-demox>Back to bag</button></div>
</aside>
<div class="sr" aria-live="polite" data-live></div>`);
const bagEl=$('[data-bag]'),bagx=$('[data-bagx]'),bagl=$('[data-bagl]');
function renderBag(){
 const n=bag.reduce((a,i)=>a+i.q,0);$$('[data-count]').forEach(c=>{c.textContent=n;c.hidden=!n});
 const sub=bag.reduce((a,i)=>a+i.q*MM.find(i.id).price,0);$('[data-sub]').textContent=MM.fmt(sub);
 const left=FREE-sub;$('[data-shipt]').innerHTML=!bag.length?'Free shipping on orders of $35 or more.':left>0?`You&rsquo;re <b>${MM.fmt(left)}</b> away from free shipping.`:'<b>You&rsquo;ve got free shipping.</b>';
 $('[data-shipb]').style.width=Math.min(100,sub/FREE*100)+'%';
 const ids=new Set(bag.map(i=>i.id));const ups=MM.products.filter(p=>!ids.has(p.id)&&(p.kind==='jewelry'||p.kind==='tumbler')).slice(0,2);
 $('[data-up]').innerHTML=bag.length&&ups.length?'<b class="up-h">Pairs well with</b>'+ups.map(p=>`<div class="up"><img src="${p.img}" alt="" style="object-position:${p.pos||'50% 50%'}"><div><span>${p.name}</span><em>${MM.fmt(p.price)}</em></div><button type="button" data-upadd="${p.id}">Add</button></div>`).join(''):'';
 if(!bag.length){bagl.innerHTML='<div class="bag-e"><b>Your bag is empty.</b><p>Find something you love, or have Janae make it for you.</p><a class="btn g" href="shop.html">Shop the pieces</a></div>';$('[data-checkout]').disabled=true;return}
 $('[data-checkout]').disabled=false;
 bagl.innerHTML=bag.map((i,k)=>{const p=MM.find(i.id);return `<div class="bi"><img src="${p.img}" alt="" style="object-position:${p.pos||'50% 50%'}"><div><b>${p.name}</b><span>${[i.size&&('Size '+i.size),i.words&&('&ldquo;'+i.words.replace(/</g,'&lt;')+'&rdquo;'),i.color&&i.colorName].filter(Boolean).join(' &middot; ')}</span><div class="qty"><button type="button" data-dec="${k}" aria-label="One fewer ${p.name}">&minus;</button><em aria-label="Quantity">${i.q}</em><button type="button" data-inc="${k}" aria-label="One more ${p.name}">+</button></div>${p.kind==='custom'?`<a class="bi-e" href="product.html?p=${p.id}&edit=${k}" aria-label="Edit ${p.name}">Edit</a>`:''}</div><div class="bi-r"><b>${MM.fmt(p.price*i.q)}</b><button type="button" data-rm="${k}" aria-label="Remove ${p.name}">Remove</button></div></div>`}).join('');
}
let lastFocus=null;
bagEl.setAttribute('role','dialog');bagEl.setAttribute('aria-modal','true');bagEl.inert=true;
MM.openBag=()=>{if(!bagEl.classList.contains('open'))lastFocus=document.activeElement;bagEl.inert=false;bagEl.classList.add('open');bagx.classList.add('open');bagEl.setAttribute('aria-hidden','false');$('[data-demo]').hidden=true;setTimeout(()=>$('[data-bagclose]').focus(),60)};
MM.closeBag=()=>{if(!bagEl.classList.contains('open'))return;bagEl.classList.remove('open');bagx.classList.remove('open');bagEl.setAttribute('aria-hidden','true');bagEl.inert=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()};
bagEl.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=$$('button:not([disabled]),a[href],input',bagEl).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
const live=$('[data-live]');const say1=t=>{live.textContent='';setTimeout(()=>live.textContent=t,30)};
const same=(a,b)=>a.id===b.id&&a.size===b.size&&a.words===b.words&&a.color===b.color;
MM.add=(item)=>{const s=bag.find(i=>same(i,item));s?s.q+=item.q||1:bag.push({q:1,...item});save();renderBag();MM.openBag();say1(MM.find(item.id).name+' added to your bag.')};
MM.bagLine=k=>bag[k];
MM.replace=(k,item)=>{if(!bag[k])return MM.add(item);bag.splice(k,1);const s=bag.find(i=>same(i,item));s?s.q+=item.q:bag.splice(k,0,{...item});save();renderBag();MM.openBag();say1('Your changes are saved.')};
bagl.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const k=+(t.dataset.inc??t.dataset.dec??t.dataset.rm);
 const nm=MM.find(bag[k].id).name;if(t.dataset.inc!=null){bag[k].q++;say1(nm+': '+bag[k].q)}else if(t.dataset.dec!=null){bag[k].q--;if(bag[k].q<1){bag.splice(k,1);say1(nm+' removed.')}else say1(nm+': '+bag[k].q)}else if(t.dataset.rm!=null){bag.splice(k,1);say1(nm+' removed.')}save();renderBag();const nx=$$('button',bagl)[0]||$('[data-bagclose]');if(!bagl.contains(document.activeElement))nx.focus()});
$('[data-up]').addEventListener('click',e=>{const b=e.target.closest('[data-upadd]');if(b)MM.add({id:b.dataset.upadd})});
$$('[data-bagopen]').forEach(b=>b.onclick=MM.openBag);
/* mobile menu */
const mnu=$('[data-mnu]'),mnav=$('[data-mnav]');if(mnu){mnu.onclick=()=>{const o=!document.body.classList.contains('mopen');document.body.classList.toggle('mopen',o);mnu.setAttribute('aria-expanded',o);mnav.setAttribute('aria-hidden',!o)};$$('a',mnav).forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');mnu.setAttribute('aria-expanded',false)}))}
/* newsletter (concept: no email is sent anywhere) */
$$('[data-nl]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.hidden=true;f.parentElement.querySelector('[data-nlok]').hidden=false}));$('[data-bagclose]').onclick=MM.closeBag;bagx.onclick=MM.closeBag;
$('[data-checkout]').onclick=()=>{$('[data-demo]').hidden=false};$('[data-demox]').onclick=()=>{$('[data-demo]').hidden=true};
renderBag();

/* shop helper chat */
document.body.insertAdjacentHTML('beforeend',`
<div class="ask" data-ask>
  <section class="panel" aria-label="Ask Mom Made NV a question" aria-hidden="true">
    <div class="ph-h"><div class="av">M</div><div><b>Mom Made NV</b><small>Janae&rsquo;s shop helper &middot; answers right away</small></div><button type="button" data-x aria-label="Close">&times;</button></div>
    <div class="log" aria-live="polite" data-log></div>
    <div class="qk" data-qk></div>
    <form class="in" data-in><input aria-label="Type a question" placeholder="Ask about sizes, shipping, custom orders" autocomplete="off"><button type="submit">Send</button></form>
  </section>
  <button class="fab" type="button" data-fab aria-expanded="false"><span class="av">M</span><span class="dot" aria-hidden="true"></span><span class="lbl">Questions? Ask here</span></button>
</div>`);
const ask=$('[data-ask]'),panel=$('.panel',ask),log=$('[data-log]'),qk=$('[data-qk]'),fab=$('[data-fab]');let started=false;
const toCustom=()=>{close();const c=document.getElementById('custom');c?c.scrollIntoView({behavior:'smooth'}):location.href='index.html#custom'};
const A=[
 [/custom|personali|design|name|make me|how long|week/i,'Custom pieces arrive in about a week. Pick your words, color and size and Janae will text you to confirm everything.','custom'],
 [/buy|order|checkout|pay|cart|bag/i,'Tap Add to bag on any piece. Checkout is switched off in this preview, so nothing is charged. For something made just for you, start a custom order.','shop'],
 [/ship|deliver|mail/i,'Shipping is free on orders of $35 or more.'],
 [/size|fit|newborn|baby|kid|2xl/i,'Custom apparel comes in sizes from newborn to 2XL.'],
 [/gift|wrap/i,'Yes, gift wrapping is available. Just ask when you order.'],
 [/wash|care|dishwasher|clean/i,'Apparel: wash cold, tumble dry low, no fabric softener, and don\u2019t iron the design. Steel tumblers are dishwasher safe, but hand washing keeps them looking new. 16 oz tumblers are hand wash only, no soaking.'],
 [/market|in person|where|booth|event/i,'Janae sells at local markets around Elko County, like Titan\u2019s Holiday Market in Spring Creek and the Carlin Snowflake Festival. Follow her on Facebook for the next one.'],
 [/price|cost|how much|\$/i,'The prices shown are samples for this preview. Janae sets the real prices.','custom'],
];
const QK=['How long do custom orders take?','Do you ship?','What sizes?','Gift wrapping?'];
function say(txt,who,cta){const m=document.createElement('div');m.className='m '+who;m.textContent=txt;if(cta){const b=document.createElement(cta==='shop'?'a':'button');b.className='go';if(cta==='shop'){b.href='shop.html';b.textContent='Shop the pieces'}else{b.type='button';b.textContent='Start a custom order';b.onclick=toCustom}m.appendChild(document.createElement('br'));m.appendChild(b)}log.appendChild(m);log.scrollTop=log.scrollHeight}
function bot(txt,cta){const t=document.createElement('div');t.className='m b typing';t.innerHTML='<i></i><i></i><i></i>';log.appendChild(t);log.scrollTop=log.scrollHeight;setTimeout(()=>{t.remove();say(txt,'b',cta)},650)}
function answer(q){say(q,'u');const hit=A.find(([r])=>r.test(q));if(hit)bot(hit[1],hit[2]);else bot('Good question. Send it with a custom order request and Janae will text you back personally.','custom')}
function open(){ask.classList.add('open');panel.setAttribute('aria-hidden','false');fab.setAttribute('aria-expanded','true');if(!started){started=true;bot('Hi! Janae\u2019s busy making things, so I\u2019m here to help. Ask me about custom orders, sizes, shipping or care.');QK.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>answer(q);qk.appendChild(b)})}}
function close(){ask.classList.remove('open');panel.setAttribute('aria-hidden','true');fab.setAttribute('aria-expanded','false')}
MM.ask=(q,a,cta)=>{const was=started;open();setTimeout(()=>{say(q,'u');bot(a,cta)},was?0:1000)};
fab.onclick=()=>ask.classList.contains('open')?close():open();$('[data-x]').onclick=close;
$$('[data-dask]').forEach(b=>b.onclick=e=>{e.preventDefault();open()});
$('[data-in]').addEventListener('submit',e=>{e.preventDefault();const i=e.target.querySelector('input');if(i.value.trim()){answer(i.value.trim());i.value=''}});
addEventListener('keydown',e=>{if(e.key==='Escape'){close();MM.closeBag();document.body.classList.remove('mopen')}});
})();
