(function(){
var NS="http://www.w3.org/2000/svg";
// canvas
var wf=document.querySelector(".wf");
if(wf){
 var svg=wf.querySelector(".wf-l"),E=[["n0","n1"],["n1","n2"],["n2","n3","t"],["n2","n4","f"],["n3","n5"],["n5","n6"],["n6","n7"]],run=["n0","n1","n2","n3","n5","n6","n7"],P={};
 function box(id){var n=wf.querySelector("[data-n="+id+"]"),r=wf.getBoundingClientRect(),b=n.getBoundingClientRect();return{l:b.left-r.left,r:b.right-r.left,t:b.top-r.top,b:b.bottom-r.top,y:(b.top+b.bottom)/2-r.top,x:(b.left+b.right)/2-r.left}}
 function draw(){svg.innerHTML="";E.forEach(function(e){var a=box(e[0]),b=box(e[1]),d;
  if(b.l>a.r){var mx=(a.r+b.l)/2;d="M"+a.r+" "+a.y+" C"+mx+" "+a.y+" "+mx+" "+b.y+" "+b.l+" "+b.y}
  else if(b.r<a.l){var m2=(a.l+b.r)/2;d="M"+a.l+" "+a.y+" C"+m2+" "+a.y+" "+m2+" "+b.y+" "+b.r+" "+b.y}
  else{d="M"+a.x+" "+a.b+" C"+a.x+" "+(a.b+40)+" "+b.x+" "+(b.t-40)+" "+b.x+" "+b.t}
  var p=document.createElementNS(NS,"path");p.setAttribute("d",d);svg.appendChild(p);
  if(e[2]!=="f"){var q=p.cloneNode();q.setAttribute("class","run");svg.appendChild(q);var L=q.getTotalLength();q.style.setProperty("--len",L);P[e[0]+e[1]]=q}})}
 var step=0,tm;
 function reset(){wf.querySelectorAll(".wn").forEach(function(n){n.classList.remove("on")});for(var k in P)P[k].classList.remove("on")}
 function tick(){if(step===0)reset();var id=run[step];if(id)wf.querySelector("[data-n="+id+"]").classList.add("on");
  var nx=run[step+1];if(nx&&P[id+nx])setTimeout(function(){P[id+nx].classList.add("on")},250);
  step=(step+1)%(run.length+2);tm=setTimeout(tick,step===0?1800:900)}
 var rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
 function start(){draw();if(rm){wf.querySelectorAll(".wn").forEach(function(n){n.classList.add("on")});for(var k in P)P[k].classList.add("on");return}clearTimeout(tm);step=0;tick()}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){start();io.disconnect()}})},{threshold:.35});io.observe(wf);
 addEventListener("resize",function(){draw();for(var k in P)if(wf.querySelector(".wn.on"))P[k].classList.add("on")});
}
// board
var jb=document.querySelector(".jb");
if(jb&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 var flow=[["c1","c2"],["c2","c3"],["c3","c4"],["c4","c5"],["c5","c1"]],i=0,on=false;
 function cnt(){jb.querySelectorAll(".jc").forEach(function(c){c.querySelector("em").textContent=c.querySelectorAll(".jk").length})}
 function move(){var f=flow[i%flow.length],from=jb.querySelector("[data-c="+f[0]+"]"),to=jb.querySelector("[data-c="+f[1]+"]"),k=from.querySelector(".jk[data-mv]");
  if(k){k.classList.add("out");setTimeout(function(){k.remove();k.classList.remove("out");k.classList.add("mv");var ag=k.querySelector(".ag");if(ag){ag.textContent="Just now";ag.classList.remove("hot")}to.insertBefore(k,to.querySelector(".jk"));cnt();setTimeout(function(){k.classList.remove("mv")},600)},350)}
  i++;setTimeout(move,2600)}
 new IntersectionObserver(function(es,o){if(es[0].isIntersecting&&!on){on=true;setTimeout(move,1200);o.disconnect()}},{threshold:.3}).observe(jb);
}
})();
