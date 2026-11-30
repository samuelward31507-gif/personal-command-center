"""The weekly report, shown through the records an owner can act on."""
AKNEW.add('reports')


def _xrm_press():
    """A continuous-feed report emerging from a desktop printer, in axonometric projection."""
    def pt(x,y,z):
        return f'{273+.89*x-.76*y:.1f},{205+.34*x+.46*y-z:.1f}'
    def face(points, fill, stroke='#535c62', width=1):
        return '<polygon points="'+' '.join(pt(*p) for p in points)+f'" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round"/>'
    def line(points, ink='#778188', width=1):
        return '<polyline points="'+' '.join(pt(*p) for p in points)+f'" fill="none" stroke="{ink}" stroke-width="{width}" stroke-linecap="round"/>'
    art=''
    for x in range(-150,226,25): art+=line([(x,-54,0),(x,206,0)],'#d9dfe1',.6)
    for y in range(-44,207,25): art+=line([(-161,y,0),(235,y,0)],'#d9dfe1',.6)
    def box(x,y,w,d,z,height,top,left,right):
        a,b,c,e=(x,y,z),(x+w,y,z),(x+w,y+d,z),(x,y+d,z)
        def up(p): return (*p[:2],p[2]+height)
        return face([e,c,up(c),up(e)],left)+face([c,b,up(b),up(c)],right)+face([up(a),up(b),up(c),up(e)],top)
    art+=box(-98,0,220,94,8,12,'#d7dfe3','#d9dfe2','#bdc9cd')
    art+=box(-106,-5,236,98,20,54,'#fcfcf9','#e6e8e7','#c7d2d5')
    for x in range(-90,17,4):art+=line([(x,93,32),(x,93,57)],'#9ba5a8',1)
    art+=box(-96,4,174,47,74,4,'#e4e9e9','#c5ccce','#adb9be')
    art+=box(-82,18,151,7,78,2,'#505c61','#5a666a','#465156')
    for x in (95,107):art+=box(x,51,6,8,74,2,'#95ac9d','#74867e','#657770')
    # The sheet turns twice. The chart, perforations and type all sit on its faces.
    def sheet(y0,z0,y1,z1):
        return face([(-80,y0,z0),(63,y0,z0),(63,y1,z1),(-80,y1,z1)],'#fffefa','#697277',1.3)
    art+=sheet(21,81,-6,153)+sheet(-6,153,38,218)+sheet(38,218,10,256)
    for y0,z0,y1,z1 in [(21,81,-6,153),(-6,153,38,218),(38,218,10,256)]:
        for i in range(1,9):
            t=i/10;y=y0+(y1-y0)*t;z=z0+(z1-z0)*t
            for x in (-75,58):art+=f'<circle cx="{pt(x,y,z).split(",")[0]}" cy="{pt(x,y,z).split(",")[1]}" r="1.3" fill="#a7b1b6"/>'
        art+=line([(-68,y0,z0),(-68,y1,z1)],'#d6dad9',.7)
        art+=line([(51,y0,z0),(51,y1,z1)],'#d6dad9',.7)
    for i,w in enumerate([80,62,89,47,76]):
        art+=line([(-57,16-i*3,91+i*8),(-57+w,16-i*3,91+i*8)],'#929fa2',1.5)
    for i,h in enumerate([13,21,15,32,26,37,31,44]):
        x=-55+i*12
        art+=face([(x,-1,161),(x+7,-1,161),(x+7,-1+h*.67,161+h),(x,-1+h*.67,161+h)],'#849ba0','#536a70',.6)
    for i,w in enumerate([93,77,38]):art+=line([(-56,25+i*3,236-i*4),(-56+w,25+i*3,236-i*4)],'#79878b',1.5)
    return f'<svg viewBox="60 -90 455 460" role="img" aria-label="Technical drawing of a weekly report rolling out of a printer">{art}</svg>'


def _xrm_dayplot():
    days=[('Mon',4,3),('Tue',5,2),('Wed',3,2),('Thu',4,3),('Fri',4,2),('Sat',3,1),('Sun',1,1)]
    return '<div class="xrm-days">'+''.join(f'<div><div class="xrm-bars"><i style="height:{a*17}%"></i><i style="height:{b*17}%"></i></div><span>{d}</span></div>' for d,a,b in days)+'</div>'


def _xrm_flow():
    """Individual sample enquiries, grouped by source and joined to the calendar."""
    paths=''
    yes=no=0
    for source,(leads,booked,y) in enumerate([(13,8,27),(7,4,102),(4,2,155)]):
        for j in range(leads):
            start=y+3.6*j
            if j<booked:
                end=28+yes*5;yes+=1;color=['#3e756b','#665d99','#526b92'][source]
            else:
                end=133+no*4;no+=1;color='#c4cbd1'
            paths+=f'<path d="M133 {start:.1f} C235 {start:.1f} 252 {end} 364 {end}"/>'.replace('/>',f' stroke="{color}"/>')
    return f'''<svg class="xrm-river" viewBox="0 0 505 205" role="img" aria-label="Local search booked 8 of 13 enquiries, returning customers 4 of 7, referrals 2 of 4.">
      <g stroke="#d9dee2" stroke-dasharray="2 5"><path d="M133 12v174M364 12v174"/></g>
      <g fill="none" stroke-width="2.1">{paths}</g>
      <g font-size="13" fill="#283437"><text x="5" y="52">Local search</text><text x="5" y="119">Returning</text><text x="5" y="169">Referrals</text>
      <text x="373" y="64">14 booked</text><text x="373" y="155">10 unbooked</text></g></svg>'''


def _xrm_view(label,heading,body,cls):
    return f'<article class="xrm-view {cls}"><small>{label}</small><h3>{heading}</h3>{body}</article>'


def _xrm_row(name,sub,tag,cls=''):
    return f'<div class="xrm-log {cls}"><span><b>{name}</b><small>{sub}</small></span><em>{tag}</em></div>'


def _xrm_monday():
    overview=_xrm_view('Numbers / May 11–17','The weekly close',
        '<div class="xrm-figures"><div><b>24</b><small>Enquiries</small></div><div><b>14</b><small>Booked jobs</small></div><div><b>7</b><small>Open quotes</small></div></div>'
        +_xrm_dayplot()+'<p class="xrm-key">Enquiries <span>Booked jobs</span></p>','xrm-over')
    queue=_xrm_view('Numbers / Open quotes','Waiting on a reply',
        _xrm_row('Mara Ellis','Estimate 1042 · Tuesday','View quote →','xrm-select')+_xrm_row('Ben Lewis','Estimate 1047 · Wednesday','View quote →'),'xrm-queue')
    record=_xrm_view('Quotes / Estimate 1042','Mara Ellis',
        '<blockquote>“Could you send the two options over? I’ll take a look this week.”</blockquote>'+_xrm_row('Estimate emailed','Tuesday, 11:08 AM','2 options')+_xrm_row('Next follow-up','Monday morning','Call Mara'),'xrm-record')
    rail='<aside class="xrm-rail"><small>Needs your attention</small>'+_xrm_row('2 quiet quotes','Oldest reply on Tuesday','Open →','xrm-start')+_xrm_row('3 late invoices','$1,440 past due','Review')+'</aside>'
    return overview+queue+record+rail


def _xrm_source():
    overview=_xrm_view('Numbers / Booking sources','From enquiry to booked job',_xrm_flow(),'xrm-over')
    queue=_xrm_view('Bookings / Local search','Jobs from local search',
        _xrm_row('Lee Park','Thursday · 2:00 PM','View job →','xrm-select')+_xrm_row('Ari Gray','Thursday · 4:30 PM','Confirmed')+_xrm_row('Jo Lane','Friday · 9:00 AM','Confirmed'),'xrm-queue')
    record=_xrm_view('Jobs / Lee Park','One enquiry. One booking.',
        _xrm_row('First contact','Monday · Local search','Incoming call')+_xrm_row('Photo received','Monday · Same conversation','Inbox')+_xrm_row('Visit confirmed','Thursday · 2:00 PM','Calendar'),'xrm-record')
    rail='<aside class="xrm-rail"><small>Booked by source</small>'+_xrm_row('Local search','13 enquiries','8 jobs →','xrm-start')+_xrm_row('Returning customers','7 enquiries','4 jobs')+_xrm_row('Referrals','4 enquiries','2 jobs')+'</aside>'
    return overview+queue+record+rail


def _xrm_film(name,content,title):
    # The template is the editable scene used to render the responsive motion assets.
    steps=[['move','.xrm-start',850],['click','.xrm-start'],['add','.xrm-screen','xrm-level1',1700],
           ['move','.xrm-select',850],['click','.xrm-select'],['add','.xrm-screen','xrm-level2',3600]]
    inner='<div class="xrm-screen">'+content+'</div>'
    demo=ak_play(aw('Numbers','Numbers / Weekly report',inner,frame='win'),steps,'xrm-demo')
    src='/assets/reports/'+name
    return f'''<figure class="xrm-film" data-film="{name}" aria-label="{title}">
      <picture><source media="(max-width:650px)" srcset="{src}-phone.webp"><img src="{src}.webp" alt="{title}" width="1200" height="510"></picture>
      <video muted playsinline loop preload="none" aria-hidden="true" hidden><source media="(max-width:650px)" src="{src}-phone.mp4"><source src="{src}.mp4"></video>
      <template>{demo}</template><button type="button" aria-label="Pause walkthrough" hidden>Pause</button></figure>'''


def _xrm_connections():
    return f'''<section class="xrm-work"><div class="w xrm-shell">
      <div class="xrm-spreadhead">{ak_h('Follow the jobs', 'back to the first call.')}
      <p>Twenty-four enquiries became fourteen bookings. Open a source to see which jobs it brought in and how each one reached the calendar.</p></div>
      <div class="xrm-stage">{_xrm_film('sources',_xrm_source(),'A cursor opens local search and follows Lee’s booking to the original call.')}</div>
      </div></section>''' + _xrm_trace()



def _xrm_trace():
    # One set of source records. All remain legible even before the scroll sequence runs.
    wave=''.join(f'<i style="height:{h}px"></i>' for h in [5,8,16,9,22,28,13,7,18,37,24,12,8,16,30,20,11,24,37,19,9,16,21,12,6,10,19,8,4])
    evidence=f'''<div class="xrm-file"><div class="xrm-filetab">Lee Park</div><div class="xrm-doc">
      <header><small>Customer history</small><b>May 11–17</b></header>
      <div class="xrm-slip xrm-slip-a"><small>Inbox · Incoming call</small><h4>Local search enquiry</h4><div class="xrm-wave" aria-hidden="true">{wave}</div></div>
      <div class="xrm-slip xrm-slip-b"><small>Conversation · Attachment</small><h4>Photo received</h4><p>Added to Lee’s original enquiry</p></div>
      <div class="xrm-slip xrm-slip-c"><small>Calendar · Confirmed</small><h4>Thursday, 2:00 PM</h4><p>Booking source · Local search</p></div>
      <footer>{_EX}</footer></div></div>'''
    return ak_story('How one enquiry', 'becomes a booked job.', [
       ('Lee calls on Monday.','The inbox keeps the first contact and the local-search source together. That gives the week one new enquiry.'),
       ('A photo comes through.','The photo stays with the same conversation. It adds context for the visit and keeps a second message from inflating the lead count.'),
       ('Thursday at two is confirmed.','The calendar supplies the booking. Monday’s report can now trace one of the eight local-search jobs to the call that started it.'),
    ],evidence,cls='xrm-history')


def _xrm_compare():
    def week(label,leads,booked):
        return f'<div class="xrm-week"><strong>{label}</strong><div><b>{leads}</b><span>enquiries</span></div><div><b>{booked}</b><span>bookings</span></div></div>'
    return '''<section class="xrm-compare"><div class="w xrm-shell xrm-compgrid"><header>'''+ak_h('A busier phone.', 'A quieter calendar.')+'''<p>Last week, sixteen jobs landed. This week, fourteen. Enquiries rose from 22 to 24. Check which enquiries still need a date before spending more to bring in leads.</p></header>
      <figure><figcaption>Weekly booking comparison</figcaption>'''+week('May 4–10',22,16)+week('May 11–17',24,14)+f'<small>{_EX}</small></figure></div></section>'


def _xrm_actions():
    return f'''<section class="xrm-actions"><div class="w xrm-shell">
      <header>{ak_h('Start Monday with', 'the calls that matter.')}<p>Seven open quotes and $3,840 owed can sound like a long morning. The dates narrow it down.</p></header>
      <div class="xrm-agenda"><div class="xrm-agendatitle"><small>May 18 · Monday</small><h3>Follow-up list</h3><span>{_EX}</span></div>
      <div class="xrm-entry"><div><span>Quotes</span><strong>02</strong></div><section><h4>Pick up the quiet conversations.</h4><p>Start with Mara and Ben. Five other quotes went out recently and can wait.</p><dl><dt>Mara Ellis</dt><dd>Last reply Tuesday</dd><dt>Ben Lewis</dt><dd>Last reply Wednesday</dd></dl></section></div>
      <div class="xrm-entry"><div><span>Invoices</span><strong>03</strong></div><section><h4>Check the oldest payment first.</h4><p>Three invoices account for $1,440 past due. Start with the one due May 8. The remaining $2,400 is still within terms.</p><dl><dt>Past due</dt><dd>$1,440</dd><dt>Within terms</dt><dd>$2,400</dd></dl></section></div></div></div></section>'''


def _xrm_setup():
    return '''<section class="xrm-close"><div class="w xrm-shell"><div><span>Weekly delivery</span><h2>One page, every Monday.</h2><p>Read last week’s report on your phone in about two minutes, before the first visit of the day.</p></div><div class="xrm-answers">'''+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in [
        ('What do you connect?','Your phone and inbox for first contact, your calendar for confirmed work, and your books for balances and due dates. We connect the tools you already use during setup.'),
        ('Can I choose the numbers?','Yes. Start with enquiries, bookings, open quotes and money owed. We adjust the report around the decisions you make each Monday.'),
        ('Do I need to log in?','The report comes to your phone. Open the underlying record when a number needs a closer look.'),
        ('Is this part of a package?','No. There are no packages. We build what your audit calls for and nothing else.')])+'</div></div></section>'


_XRM_PLAY = """<script>
document.querySelectorAll('.xrm-film').forEach(f=>{
 const v=f.querySelector('video'), btn=f.querySelector('button'), pic=f.querySelector('picture'), img=pic.querySelector('img'), source=pic.querySelector('source');
 const base='/assets/reports/'+f.dataset.film, reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let paused=false, visible=false;
 function sync(){
   const variant=paused?'-still':reduced.matches?'-quiet':'';
   source.srcset=base+'-phone'+variant+'.webp';
   img.src=base+variant+'.webp';
   btn.hidden=false;btn.textContent=paused?'Play':'Pause';btn.setAttribute('aria-label',btn.textContent+' walkthrough');
   if(paused || reduced.matches || !visible || document.hidden){v.pause();v.hidden=true;return;}
   v.muted=true;v.play().catch(()=>{v.hidden=true;});
 }
 v.addEventListener('playing',()=>{v.hidden=paused||!visible;});
 v.addEventListener('error',()=>{v.hidden=true;});
 btn.onclick=()=>{paused=!paused;sync();};
 reduced.addEventListener('change',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:0}).observe(f);
 document.addEventListener('visibilitychange',sync);
});
</script>"""

REPORTS=('<section class="xrm-hero"><div class="w xrm-shell"><header><div><small>Reports</small>'
         '<h1>Your week,<br>on one page.</h1><p>See where the jobs came from, whose quote went quiet and which payment to chase. On your phone every Monday.</p>'+ak_cta()+
         '</div><figure>'+_xrm_press()+'</figure></header><div class="xrm-stage">'+_xrm_film('monday',_xrm_monday(),'The Monday report opens two quiet quotes, then Mara’s estimate and follow-up.')+
         '</div></div></section>'+_xrm_compare()+_xrm_connections()+_xrm_actions()+_xrm_setup()+CL+ak_js()+_XRM_PLAY)
