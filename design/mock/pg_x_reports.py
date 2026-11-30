"""Reports: open the Monday issue, trace the booking, decide who to call."""
AKNEW.add('reports')


def _xrm_spark():
    return '''<svg viewBox="0 0 320 65" aria-hidden="true" preserveAspectRatio="none">
      <path d="M0 52H320M0 30H320M0 8H320" stroke="#e7eaf3" fill="none"/>
      <path d="M0 51 42 44 70 48 113 27 154 32 194 18 237 23 277 11 320 6V65H0Z" fill="#eaeafd"/>
      <path d="M0 51 42 44 70 48 113 27 154 32 194 18 237 23 277 11 320 6" stroke="#7169b3" stroke-width="2.5" fill="none"/></svg>'''


def _xrm_issue():
    metrics = ''.join(f'<div><small>{k}</small><b>{v}</b></div>' for k,v in
                      [('Enquiries','24'),('Jobs booked','14'),('Open quotes','7'),('Money owed','$3,840')])
    return f'''<article class="xrm-view xrm-over">
      <small>Week of May 11–17</small><h3>The Monday report</h3>
      <div class="xrm-metrics">{metrics}</div><div class="xrm-line"><b>Enquiries this week</b>{_xrm_spark()}</div>
      <div class="xrm-row xrm-qopen">{ak_ic('doc')}<div><b>Quotes awaiting a reply</b><small>Oldest conversation · Tuesday</small></div><strong>2 &nbsp; ›</strong></div>
      <div class="xrm-row">{ak_ic('cash')}<div><b>Invoices past due</b><small>Oldest due · May 8</small></div><strong>3 &nbsp; ›</strong></div></article>
      <article class="xrm-view xrm-queue"><small>Weekly report / Quotes</small><h3>Waiting for a reply</h3>
      <p>Two of seven open quotes have gone quiet.</p>
      <div class="xrm-row xrm-mara">{aw_av('Mara Ellis',2)}<div><b>Mara Ellis</b><small>Estimate #1042 · Sent Tuesday</small></div><strong>Open ›</strong></div>
      <div class="xrm-row">{aw_av('Ben Lewis',3)}<div><b>Ben Lewis</b><small>Estimate #1047 · Sent Wednesday</small></div></div></article>
      <article class="xrm-view xrm-record"><small>Quotes / Estimate #1042</small><h3>Mara Ellis</h3>
      <div class="xrm-note"><small>Tuesday · 10:42 AM</small><p>“Could you send the two options over? I’ll take a look this week.”</p></div>
      <div class="xrm-row">{ak_ic('doc')}<div><b>Two options sent</b><small>Tuesday · 11:08 AM</small></div></div>
      <div class="xrm-task"><b>Monday follow-up</b><p>Call Mara about the two options.</p></div></article>'''


def _xrm_sources():
    rows = ''.join(f'<div class="xrm-srcrow {cls}"><b>{name}</b><span>{leads}</span><strong>{jobs} ›</strong></div>'
                   for name,leads,jobs,cls in [('Local search',13,8,'xrm-local'),('Returning customers',7,4,''),('Referrals',4,2,'')])
    return f'''<article class="xrm-view xrm-over"><small>May 11–17</small><h3>Booking sources</h3>
      <p>Match each new enquiry to the booking it produced.</p>
      <div class="xrm-srcrow xrm-labels"><span>First contact</span><span>Enquiries</span><span>Booked</span></div>{rows}
      <div class="xrm-srcrow"><b>Total</b><b>24</b><b>14</b></div></article>
      <article class="xrm-view xrm-queue"><small>Booking sources / Local search</small><h3>8 booked jobs</h3>
      <p>Recent bookings from local search</p>
      <div class="xrm-row xrm-lee">{aw_av('Lee Park',1)}<div><b>Lee Park</b><small>Thursday · 2:00 PM</small></div><strong>View job ›</strong></div>
      <div class="xrm-row">{aw_av('Ari Gray',2)}<div><b>Ari Gray</b><small>Thursday · 4:30 PM</small></div></div></article>
      <article class="xrm-view xrm-record"><small>Jobs / Lee Park</small><h3>From search to booked.</h3>
      <div class="xrm-history"><p><b>Found you in local search</b><small>Monday · First call</small></p>
      <p><b>Sent a photo in the same thread</b><small>Monday · One enquiry on record</small></p>
      <p><b>Confirmed Thursday at 2 PM</b><small>Tuesday · Added to the calendar</small></p></div></article>'''


def _xrm_movie(name, content, first, second, title):
    stage = '<div class="xrm-screen">'+content+'</div>'
    steps = [['wait',850],['move',first,750],['click',first],['add','.xrm-screen','xrm-level1',1600],
             ['move',second,750],['click',second],['add','.xrm-screen','xrm-level2',2400]]
    live = ak_play(aw('Numbers','Numbers / Weekly report',stage,frame='win'),steps,'xrm-demo')
    return f'''<figure class="xrm-film" aria-label="{title}">{live}
      <video muted playsinline loop preload="none" hidden aria-label="{title}">
      <source media="(max-width:650px)" src="/assets/reports/{name}-phone.mp4" type="video/mp4">
      <source src="/assets/reports/{name}.mp4" type="video/mp4"></video>
      <button type="button" class="xrm-switch" hidden aria-label="Pause walkthrough">Ⅱ</button></figure>'''


def _xrm_plates():
    # Draw the actual records on three projected sheets. Offset registration marks
    # and the folded edges keep the record types legible in the exploded view.
    wave = ''.join(f'<path d="M{12+i*3} {46-h/2}v{h}"/>' for i,h in enumerate(
        [2,4,8,14,7,20,30,16,6,18,9,4,8,15,22,37,24,12,5,11,15,7,5,3,8,16,26,14,6,2]))
    phone = f'<text x="12" y="16">CALL RECORD</text><path d="M10 23h136"/>{wave}<path d="M12 74h81m-81 7h49"/>'
    calendar = '<text x="12" y="16">JOB CALENDAR</text><path d="M10 23h136"/>'
    for row in range(2):
        for col in range(7):
            fill = '#98b8a9' if (row,col) in [(0,2),(0,4),(1,3),(1,5)] else '#fff'
            calendar += f'<rect x="{11+col*19}" y="{32+row*23}" width="16" height="18" rx="1" fill="{fill}"/>'
    ledger = '<text x="12" y="16">INVOICE LEDGER</text><path d="M10 23h136"/>'
    for i,length in enumerate([61,46,70,55]):
        ledger += f'<path d="M12 {36+i*12}h{length}m{93-length} 0h28"/>'
    plates=''
    for i,(y,ink,fill,face) in enumerate([(259,'#617267','#e6eee8',ledger),(187,'#566b60','#edf4ef',calendar),(108,'#4a6355','#f9fbf9',phone)]):
        plates+=f'''<g class="xrm-layer" style="--i:{i}"><g transform="matrix(1.28 .49 -1.04 .59 180 {y})" stroke="{ink}" stroke-width="1.1">
          <rect x="1" y="5" width="156" height="93" rx="4" fill="#c7d6cd"/><rect width="156" height="93" rx="4" fill="{fill}"/>
          <g fill="none">{face}</g></g></g>'''
    return f'''<svg class="xrm-stack" viewBox="0 0 480 430" aria-hidden="true">
      <defs><pattern id="xrm-mesh" width="23" height="17" patternUnits="userSpaceOnUse"><path d="M0 8.5 11.5 3l11.5 5.5-11.5 5.5Z" fill="none" stroke="#dae1da" stroke-width=".55"/></pattern></defs>
      <path d="M22 309 179 230 455 320 277 412Z" fill="url(#xrm-mesh)"/>
      <g fill="none" stroke="#87978b" stroke-dasharray="3 5"><path d="M180 88v190m200-78v155M82 155v174m200-97v157"/></g>{plates}
      <g stroke="#8d9d93" fill="none"><path d="M248 126l40-40h100M357 252l32-18h58M123 323l-26 26H34"/></g>
      <g fill="#39483e" font-size="12" font-family="monospace"><text x="289" y="79">Phone + inbox</text><text x="388" y="227">Bookings</text><text x="34" y="366">Books</text></g></svg>'''


def _xrm_evidence():
    rows=''
    for source,n,jobs in [('Local search',13,8),('Returning customers',7,4),('Referrals',4,2)]:
        marks=''.join(f'<i class="{"xrm-filled" if k<jobs else ""}" style="--i:{k}"></i>' for k in range(n))
        rows+=f'<div class="xrm-tally"><span>{source}</span><div aria-hidden="true">{marks}</div><b>{jobs} of {n}</b></div>'
    return f'''<section class="xrm-chapter"><div class="w xrm-frame">
      <header class="xrm-chhead">{ak_h('The phone rang more.', 'Fewer jobs made the calendar.')}
      <p>Enquiries rose from 22 to 24. Bookings slipped from 16 to 14. Before you spend more to bring in leads, see which conversations became work.</p></header>
      <figure class="xrm-weekline xjz-anim"><figcaption><b>Two Mondays, side by side.</b><small>{_EX}</small></figcaption>
      <svg viewBox="0 0 660 176" role="img" aria-label="May 4: 22 enquiries, 16 bookings. May 11: 24 enquiries, 14 bookings.">
      <defs><pattern id="xrm-weekticks" width="18" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#b4bec9"/></pattern></defs>
      <rect x="72" y="18" width="434" height="125" fill="url(#xrm-weekticks)"/>
      <path d="M83 54 492 26V130L83 110Z" fill="#e1eae9"/>
      <g fill="none" stroke-width="2"><path class="xrm-slope" d="M83 54 492 26" stroke="#36745e"/><path class="xrm-slope" d="M83 110 492 130" stroke="#4c525e"/></g>
      <g fill="#34715d"><circle cx="83" cy="54" r="4"/><circle cx="492" cy="26" r="4"/></g><g fill="#4c525e"><circle cx="83" cy="110" r="4"/><circle cx="492" cy="130" r="4"/></g>
      <g font-size="19" fill="#383e44"><text x="43" y="60">22</text><text x="43" y="117">16</text><text x="508" y="33">24 enquiries</text><text x="508" y="136">14 booked</text></g>
      <g font-size="15" fill="#61666b"><text x="65" y="166">May 4</text><text x="472" y="166">May 11</text></g></svg></figure>
      <div class="xrm-bookspread"><div class="xrm-counts"><h3>Where the 14 jobs came from</h3>
      <p>Each mark is an enquiry. A filled mark is a booking.</p>{rows}<small>{_EX} · May 11–17</small></div>
      <div class="xrm-sourcefilm">{_xrm_movie('sources',_xrm_sources(),'.xrm-local','.xrm-lee','Trace a local-search booking to its first call')}
      <p>Open local search. Lee’s call and photo belong to one enquiry. The confirmed Thursday appointment is what makes it a booking.</p></div></div></div></section>'''


def _xrm_triage():
    quote_marks = ''.join(f'<g transform="translate({30+i*26} {46-i*3})"><path d="M0 0h37l9 9v69H0Z" fill="{("#f5e8cf" if i>=5 else "#faf9f4")}"/><path d="M37 0v10h9M7 22h30m-30 8h24m-24 8h29"/></g>' for i in range(7))
    invoice_marks=''.join(f'<path d="M{18+9*i} 56v42" stroke="{("#687c9a" if i<15 else "#d8dfe7")}" stroke-width="6"/>' for i in range(40))
    return f'''<section class="xrm-desk"><div class="w xrm-frame"><header class="xrm-chhead">
      {ak_h('What can wait?', 'What needs you today?')}<p>A total tells you how much is open. The dates tell you who to call first.</p></header>
      <div class="xrm-diptych"><article><small>Quotes awaiting a decision</small>
      <svg viewBox="0 0 390 152" role="img" aria-label="Two of seven open quotes need follow-up"><g stroke="#7c705e" stroke-width="1.2" fill="none">{quote_marks}
      <path d="M220 55q29-22 57-17m-7-6 9 6-9 4"/></g><text x="284" y="43">2 to revisit</text></svg>
      <h3>Seven open. Two quiet.</h3><p>Five quotes went out recently. Mara and Ben haven’t replied since last week. Open their conversations before you start chasing all seven.</p></article>
      <article><small>Unpaid invoices</small>
      <svg viewBox="0 0 390 152" role="img" aria-label="Of 3,840 dollars outstanding, 1,440 is overdue and 2,400 is within terms">{invoice_marks}
      <path d="M15 48v-8h132v8m11 0v-8h214v8" fill="none" stroke="#788595"/>
      <text x="15" y="32">$1,440 past due</text><text x="190" y="32">$2,400 within terms</text></svg>
      <h3>Only part of the balance is late.</h3><p>Three invoices account for the overdue $1,440. Start with the one due May 8. The rest of the $3,840 can stay on its normal schedule.</p></article></div>
      <small class="xrm-footnote">{_EX} · May 11–17</small></div></section>'''


def _xrm_dispatch():
    return f'''<section class="xrm-dispatch"><div class="w xrm-frame xrm-dispatchgrid">
      <div class="xrm-printed"><header><span>Cinder Revenue</span><span>May 18</span></header><p>Monday report</p><h3>Your week at a glance.</h3>
      <dl><div><dt>New enquiries</dt><dd>24</dd></div><div><dt>Jobs booked</dt><dd>14</dd></div><div><dt>Quotes open</dt><dd>7</dd></div><div><dt>Outstanding</dt><dd>$3,840</dd></div></dl>
      <strong>First up this morning</strong><p>Call Mara about the two options. Check the payment due May 8.</p><small>{_EX}</small></div>
      <div>{ak_h('Monday morning.', 'Already on your phone.')}<p>The report covers the previous week and takes about two minutes to read. See what changed before the first call, then open a record when you need the details.</p></div></div></section>'''


def _xrm_setup():
    items=[('Where do the numbers come from?','During setup, we connect the phone, inbox, calendar and bookkeeping tools you already use. We agree which record counts as a new enquiry, a booked job or an unpaid invoice.'),
           ('Can I pick what’s in the report?','Yes. We start with enquiries, bookings, open quotes and money owed. Then we adjust the report to the decisions you actually make each week.'),
           ('What happens if someone calls twice?','Keep the follow-up call or photo on the original enquiry. The first contact supplies the source, and the booking record tells you whether it turned into work.'),
           ('Is this part of a package?','No. There are no packages. We build what your audit calls for and nothing else.')]
    return '<section class="xrm-setup"><div class="w xrm-frame xrm-setgrid">'+ak_h('Setting up', 'your report.')+'<div>'+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in items)+'</div></div></section>'


_XRM_PLAY = """<script>(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.xrm-film').forEach(f=>{
   const video=f.querySelector('video'), live=f.querySelector('.xrm-demo'), toggle=f.querySelector('.xrm-switch');
   let visible=false, paused=false, loaded=false;
   function sync(){
     const play=visible && !document.hidden && !paused && !reduce.matches;
     if(!play){video.pause();return;}
     if(!loaded){loaded=true;video.muted=true;video.load();}
     video.play().catch(()=>{});
   }
   video.addEventListener('playing',()=>{video.hidden=false;live.hidden=true;toggle.hidden=false;});
   video.addEventListener('error',()=>{video.hidden=true;live.hidden=false;toggle.hidden=true;});
   toggle.onclick=()=>{paused=!paused;toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?'Resume walkthrough':'Pause walkthrough');sync();};
   new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:0.01}).observe(f);
   reduce.addEventListener('change',()=>{if(reduce.matches){live.hidden=false;video.hidden=true;toggle.hidden=true;}sync();});
   document.addEventListener('visibilitychange',sync);
 });
})();</script>"""

REPORTS = (
  '<section class="xrm-opening"><div class="w xrm-frame"><header><a class="hm-p" href="/free-audit">Reports<i></i></a><h1>What did the week<br>add up to?</h1>'
  '<p>See what became a job, what went quiet and what’s still owed. One short report, on your phone every Monday.</p>'+ak_cta()+'</header><div class="xrm-studio">'
  +_xrm_movie('monday',_xrm_issue(),'.xrm-qopen','.xrm-mara','Open the Monday report and inspect a quiet quote')
  +'</div></div></section><section class="xrm-method"><div class="w xrm-frame xrm-methodgrid"><div>'
  +ak_h('Three places keep the score.', 'Read them together.')
  +'<p>A phone log can tell you who called. It takes a calendar to see who booked, and an invoice to see who still owes you. Read them separately and it’s easy to mistake a busy week for a good one.</p></div>'
  +'<figure class="xrm-exploded xjz-anim">'+_xrm_plates()+'</figure></div></section>'
  +_xrm_evidence()+_xrm_triage()+_xrm_dispatch()+_xrm_setup()
  +ak_motion('.xrm-demo','.xrm-weekline,.xrm-exploded,.xrm-counts,.xrm-printed,.xrm-diptych')+CL+ak_js()+_XRM_PLAY
)
