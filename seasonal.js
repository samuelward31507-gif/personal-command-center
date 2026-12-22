/* Seasonal editorial feature. Availability is never inferred from the date. */
(() => {
 const section=document.getElementById('seasonal');
 if(!section)return;
 const md=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'}).formatToParts(new Date());
 const month=Number(md.find(x=>x.type==='month').value),day=Number(md.find(x=>x.type==='day').value);
 if(month!==12 && !(month===1 && day<=6))section.hidden=true;
})();
