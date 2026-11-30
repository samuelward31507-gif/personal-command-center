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


def _xrm_movie(name, contents, first, second, title, description):
    stage = '<div class="xrm-screen">'+contents+'</div>'
    steps = [['wait',1050], ['move',first,850], ['click',first], ['add','.xrm-screen','xrm-level1',1900],
             ['move',second,850], ['click',second], ['add','.xrm-screen','xrm-level2',3200]]
    fallback = ak_play(aw('Numbers','Numbers / Weekly report',stage,frame='win'),steps,'xrm-demo')
    return f'''<figure class="xrm-movie" data-film="{name}"><div class="xrm-media">
      {fallback}<video muted playsinline controls preload="none" aria-label="{title}" hidden>
      <source media="(max-width:650px)" src="/assets/reports/{name}-phone.mp4" type="video/mp4">
      <source src="/assets/reports/{name}.mp4" type="video/mp4"></video></div>
      <figcaption><b>{title}</b><span>{description}</span></figcaption></figure>'''


def _xrm_signal():
    return f'''<section class="xrm-signal"><div class="w xrm-signalgrid">
       <div>{ak_h('The phone got busier.', 'The calendar didn’t.')}
       <p>Last week, 16 of 22 enquiries became jobs. This week, 14 of 24 did. If you only count the calls, you miss the change.</p>
       <p>Before spending more to bring in leads, check where the bookings came from.</p></div>
       <figure class="xrm-graph xjz-anim"><figcaption>Enquiries and bookings <small>{_EX}</small></figcaption>
       <svg viewBox="0 0 450 241" role="img" aria-label="Over three weeks, enquiries rose from 19 to 22 to 24. Bookings went from 14 to 16 to 14.">
       <defs><pattern id="xrm-grid" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#c7d2e3"/></pattern></defs>
       <rect x="0" y="0" width="450" height="204" fill="url(#xrm-grid)"/>
       <path d="M35 97 220 59 410 30L410 162 220 135 35 162Z" fill="#e2e8f5"/>
       <g fill="none" stroke-width="3"><path class="xrm-draw" d="M35 97 220 59 410 30" stroke="#435f9d"/><path class="xrm-draw" d="M35 162 220 135 410 162" stroke="#2b394d"/></g>
       <g font-size="17" text-anchor="middle" fill="#273442"><text x="35" y="86">19</text><text x="220" y="47">22</text><text x="410" y="20">24</text>
       <text x="35" y="185">14</text><text x="220" y="157">16</text><text x="410" y="185">14</text>
       <text x="39" y="228">Apr 27</text><text x="220" y="228">May 4</text><text x="407" y="228">May 11</text></g></svg>
       <div class="xrm-key"><span>Enquiries</span><span>Jobs booked</span></div></figure></div></section>'''


def _xrm_receipt():
    return f'''<section class="xrm-paperband"><div class="w xrm-papergrid">
     <header>{ak_h('What needs you', 'before the week gets away?')}<p>Read the two exceptions first. One tells you who is waiting on a decision. The other tells you which payments are actually late.</p></header>
     <div class="xrm-receipt xjz-anim"><div class="xrm-receipthead"><span>Monday, May 18</span><b>Owner’s copy</b></div>
     <h3>Follow up this morning</h3>
     <article><div class="xrm-pencil">2</div><div><h4>Quotes with no reply</h4><p>Five of seven were sent recently. Start with Mara and Ben, whose conversations went quiet last week.</p></div></article>
     <article><div class="xrm-pencil">3</div><div><h4>Invoices past their due date</h4><p>$1,440 is overdue. The other $2,400 is still within terms. Check the invoice due May 8 first.</p></div></article>
     <small>{_EX}</small></div></div></section>'''


def _xrm_delivery():
    drawing = '''<svg viewBox="0 0 450 188" fill="none" aria-hidden="true">
     <g stroke="#89919b" stroke-width="1.5"><path d="M32 26h63l10 10v33H32z M95 26v11h10M44 43h36m-36 9h25"/>
     <path d="M19 83h76v40H19z M19 95h76m-59-17v12m40-12v12m-45 14h9m9 0h9m9 0h9"/>
     <path d="M43 137h59v35l-6-3-6 3-6-3-6 3-6-3-6 3-6-3-6 3-11-3z M53 148h39m-39 8h24"/></g>
     <g class="xrm-wires" stroke="#bec6d7" stroke-width="1.6"><path d="M113 49c65 0 46 47 111 47h60M106 103h51c24 0 27-7 49-7h78M112 151c62 0 52-55 112-55h60"/></g>
     <g stroke="#dce4f1" stroke-width="2"><rect x="287" y="8" width="105" height="170" rx="15"/><path d="M326 18h26m-24 149h23"/>
     <rect x="299" y="40" width="81" height="77" rx="5"/><path d="M310 54h48m-48 13h59m-59 12h45m-45 22 9-8 10 3 17-12"/></g></svg>'''
    return f'''<section class="xrm-deliver"><div class="w xrm-delivergrid"><div>{ak_h('One page.', 'On your phone by Monday.')}
     <p>Your inbox tells us who got in touch. Your calendar shows who booked. Your books show what’s owed. The previous week comes together before your first call.</p></div>
     <figure class="xrm-sketch xjz-anim">{drawing}<figcaption>Phone, calendar and books <span>Weekly report</span></figcaption></figure></div></section>'''


def _xrm_guide():
    items=[('What will I see first?','Leads in, jobs booked, open quotes and unpaid invoices. The report also shows where the work came from and which records need a closer look.'),
           ('Can we change what’s in it?','Yes. During setup we connect the tools you already use and choose the numbers that help you decide what to do each Monday.'),
           ('Does every message count as a lead?','A reply in the same conversation stays with the original enquiry. A booking needs a confirmed place on the calendar.'),
           ('Do I need to log in each week?','The short report comes to your phone every Monday. Read it in about two minutes, then go to the underlying record if something needs your attention.'),
           ('Is this part of a package?','No. There are no packages. We build what your audit calls for and nothing else.')]
    qa=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in items)
    return f'''<section class="xrm-guide"><div class="w xrm-guidegrid"><div>{ak_h('Your Monday report,', 'in practice.')}</div><div>{qa}</div></div></section>'''


_XRM_VIDEO_JS = """<script>(() => {
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.xrm-movie').forEach(f => {
   const v=f.querySelector('video'), demo=f.querySelector('.xrm-demo');
   let visible=false, manuallyPaused=false, autoPausing=false;
   function sync(){
     if(!visible || motion.matches){if(!v.paused){autoPausing=true;v.pause();} return;}
     if(!manuallyPaused && !v.ended) v.play().catch(()=>{});
   }
   v.addEventListener('loadeddata',()=>{v.hidden=false;demo.hidden=true;});
   v.addEventListener('error',()=>{demo.hidden=false;v.hidden=true;});
   v.addEventListener('pause',()=>{if(!autoPausing&&!v.ended) manuallyPaused=true;autoPausing=false;});
   v.addEventListener('play',()=>{manuallyPaused=false;});
   const io=new IntersectionObserver(([e])=>{
     visible=e.isIntersecting;
     if(visible && !v.dataset.loaded){v.dataset.loaded='yes';v.preload='auto';v.load();}
     sync();
   },{threshold:.25});
   io.observe(f);motion.addEventListener('change',sync);
 });
})();</script>"""

REPORTS = (
    ak_hero_center('Reports','Know how the week went by Monday.',
        'A full inbox can hide an empty calendar. Open one short report to see what turned into work, what went quiet and who needs a call.',
        below=_xrm_movie('monday',_xrm_issue(),'.xrm-qopen','.xrm-mara','Inside the Monday report','Open the quote list and follow one estimate back to the conversation.'),cls='xrm-hero')
    + _xrm_signal()
    + '<section class="xrm-origin"><div class="w"><header>'+ak_h('Which calls became jobs?', 'Follow one back to the source.')
    + '<p>Local search brought in 13 enquiries. Eight made it onto the calendar. Open one of those bookings to see how a call and a photo became a single job.</p></header>'
    + _xrm_movie('sources',_xrm_sources(),'.xrm-local','.xrm-lee','From lead source to booked job','Open local search, select Lee’s booking, and trace it back to the first call.')+'</div></section>'
    + _xrm_receipt()+_xrm_delivery()
    + '<section class="xrm-statement"><div class="w"><p class="xcx-se">You shouldn’t have to wait for tax time to find out how May went.</p></div></section>'
    + _xrm_guide()+ak_motion('.xrm-demo','.xrm-graph,.xrm-receipt,.xrm-sketch')+CL+ak_js()+_XRM_VIDEO_JS
)
