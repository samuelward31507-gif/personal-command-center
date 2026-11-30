# Field notes, built to the homepage standard. Prefix xfn-.
# Hero: a crew voice note plays, the words come in, and the job record fills itself: notes, materials, next steps, a flag for the office.
# Then: the forgetting curve (Ebbinghaus), the serif beat with the three pains, a minute becomes the record (dark split scroll),
# spoken in Spanish and written in English, the office reads the job and the invoice fills in, what changes, questions as voice notes.
import re
AKNEW.add('field-notes')

def _xfn_wave(n=46, seed=3, cls='xfn-wv'):
    import random
    r = random.Random(seed)
    return '<span class="%s">%s</span>' % (cls, ''.join('<i style="height:%d%%;--k:%d"></i>' % (18 + int(r.random() * 82 * (0.55 + 0.45 * abs(((k % 17) - 8) / 8))), k) for k in range(n)))

def _xfn_hero():
    note = ('<div class="xfn-vn"><div class="xfn-vh">%s<div><b>Mike Torres</b><span>Voice note &middot; at the truck &middot; 4:06 PM</span></div><em class="xfn-len">0:48</em></div>'
            '<div class="xfn-pl"><i class="xfn-pb"></i>%s</div>'
            '<p class="xcq-lb">What he said</p><p class="xfn-tr"><span class="xfn-tt"></span></p></div>' % (aw_av('Mike Torres', 0), _xfn_wave()))
    rec = ('<div class="xfn-rc"><p class="xcq-lb">Job 221 &middot; written up</p>'
           '<div class="xfn-bl xfn-b1"><b>Notes</b><ul><li>Back section finished and cleaned up.</li><li>Found damage behind the old panel. Photos on the job.</li><li>Customer happy, asked about adding work out front.</li></ul></div>'
           '<div class="xfn-bl xfn-b2"><b>Materials used</b><p><span>Fasteners</span><em>2 boxes</em></p><p><span>Sealant</span><em>3 tubes</em></p><p><span>Replacement panel</span><em>1, to order</em></p></div>'
           '<div class="xfn-bl xfn-b3"><b>Next steps</b><p class="xfn-ts">%s<span>Order the replacement panel</span></p><p class="xfn-ts">%s<span>Return visit Thursday, 9 AM</span></p></div>'
           '<p class="xfn-fl">%s Flagged for the office: customer wants a quote for out front</p></div>' % (ak_ic('truck', ''), ak_ic('cal', ''), ak_ic('bell', '')))
    jobs = ''.join('<div class="xfn-jr%s"><b>%s</b><span>%s</span><em class="xfn-js">%s</em></div>' % (' xfn-new' if k == 0 else '', j, a, s) for k, (j, a, s) in enumerate(
        [('Job 221', 'Hill St, Monument', 'Recording'), ('Job 219', 'Ridge Rd, Monument', 'Notes done'), ('Job 218', 'Palmer Lake', 'Notes done'), ('Job 214', 'Woodmoor', 'Notes done')]))
    body = '<div class="xfn-hg"><div class="xfn-l"><p class="xcq-lb">Today&rsquo;s jobs</p>%s</div><div class="xfn-c">%s</div>%s</div>' % (jobs, note, rec)
    inner = aw('Jobs', 'Jobs <span>/</span> <b>Job 221</b> <span>/</span> Field notes', body, aw_chip('Notes on', 'b') + aw_btn('Open job'), frame='win')
    said = ('Okay, job 221. Back section is done and cleaned up. Found some damage behind the old panel, took photos. '
            'Used two boxes of fasteners and three tubes of sealant. We need one replacement panel, so order that. '
            'Coming back Thursday morning. Oh, and she asked about doing the front too.')
    steps = [['wait', 700], ['add', '.xfn-vn', 'xfn-play', 0], ['type', '.xfn-tt', said, 17], ['rm', '.xfn-vn', 'xfn-play', 200], ['text', '.xfn-new .xfn-js', 'Writing up', 500],
             ['add', '.xfn-b1', 'xfn-on', 700], ['add', '.xfn-b2', 'xfn-on', 700], ['add', '.xfn-b3', 'xfn-on', 700], ['add', '.xfn-fl', 'xfn-on', 300],
             ['text', '.xfn-new .xfn-js', 'Notes done', 4200]]
    return ak_play(inner, steps, cls='xfn-pls')

def _xfn_curve():
    pts = [(0, 100), (0.33, 58.2), (1, 44.2), (9, 35.8), (24, 33.7), (48, 27.8), (144, 25.4)]
    import math
    X = lambda h: 50 + math.log10(h * 3 + 1) / math.log10(144 * 3 + 1) * 560
    Y = lambda v: 20 + (100 - v) / 100 * 200
    xy = [(X(h), Y(v)) for h, v in pts]
    d = 'M%.1f,%.1f' % xy[0] + ''.join(' L%.1f,%.1f' % p for p in xy[1:])
    dots = ''.join('<g class="xfn-pt" style="--d:%dms"><circle cx="%.1f" cy="%.1f" r="4"/><text x="%.1f" y="%.1f">%d%%</text></g>' % (k * 160, x, y, x, y - 12, round(v)) for k, ((x, y), (h, v)) in enumerate(zip(xy, pts)) if k)
    ticks = ''.join('<text class="xfn-tk" x="%.1f" y="248">%s</text>' % (X(h), t) for h, t in [(0, 'Learned'), (1, '1 hour'), (9, '9 hours'), (24, '1 day'), (48, '2 days'), (144, '6 days')])
    grid = ''.join('<line x1="50" x2="610" y1="%.1f" y2="%.1f"/><text class="xfn-yl" x="40" y="%.1f">%d%%</text>' % (Y(v), Y(v), Y(v) + 4, v) for v in (0, 25, 50, 75, 100))
    fri = X(96)
    svg = ('<svg class="xfn-cv xjz-anim" viewBox="0 0 640 260"><g class="xfn-gr">%s</g>'
           '<rect class="xfn-fr" x="%.1f" y="20" width="%.1f" height="200"/><text class="xfn-frt" x="%.1f" y="36">By Friday</text>'
           '<path class="xfn-ln" pathLength="1" d="%s"/>%s%s</svg>' % (grid, fri - 24, 48, fri, d, dots, ticks))
    return ('<section class="xfn-st"><div class="w xfn-sti"><div class="xfn-stl">%s<p class="xfn-big"><b>66%%</b><span>of a memorised list was gone a day later</span></p>'
            '<p class="xcx-src">Ebbinghaus&rsquo; forgetting curve: how much of a memorised list was kept, measured by how much faster it was relearned. A lab memory test, not a job site, replicated in 2015. '
            '<a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0120644" rel="nofollow noopener" target="_blank">Read it</a></p></div>'
            '<div class="xfn-cw">%s</div></div></section>' % (ak_h('What the crew saw is fading before the truck is home.', 'Memory drops fastest in the first hours.'), svg))

def _xfn_pains():
    # three small line drawings of what goes wrong today
    done = ('<svg viewBox="0 0 200 120"><rect x="30" y="14" width="140" height="92" rx="8"/><path d="M46 36h70"/><text x="46" y="70">Notes: done.</text><path class="f" d="M46 86h40"/></svg>')
    mats = ('<svg viewBox="0 0 200 120"><rect x="30" y="14" width="140" height="92" rx="8"/><path d="M46 36h60"/><path d="M46 56h108M46 72h108"/><text x="46" y="96">+ ? ? ?</text><circle class="q" cx="150" cy="30" r="10"/><text class="qt" x="150" y="34">?</text></svg>')
    ret = ('<svg viewBox="0 0 200 120"><rect x="30" y="14" width="140" height="92" rx="8"/><path d="M30 38h140"/><path d="M58 14v-6M142 14v-6"/>'
           '%s<rect class="e" x="108" y="78" width="16" height="14" rx="3"/></svg>' % ''.join('<rect x="%d" y="%d" width="16" height="14" rx="3"/>' % (44 + c * 22, 48 + r * 22) for r in range(3) for c in range(5) if not (r == 1 and c == 3)))
    cards = ''.join('<div class="xfn-pn"><div class="xfn-pd">%s</div><b>%s</b><p>%s</p></div>' % x for x in [
        (done, 'Job notes that just say &ldquo;done&rdquo;', 'Nobody wants to type at the end of a long day.'),
        (mats, 'Materials remembered at invoice time', 'Or not remembered, and not billed.'),
        (ret, 'Return visits nobody scheduled', 'It was said on site, and it stayed there.')])
    return ('<section class="xfn-dt"><div class="w xfn-dti"><p class="xcx-se">What the crew saw on site is worth more than what anyone remembers on Friday. <span>Today, it stays in someone&rsquo;s head until it doesn&rsquo;t.</span></p>'
            '<div class="xfn-pns">%s</div></div></section>' % cards)

def _xfn_story_vis():
    wave = '<div class="xfn-sw"><i class="xfn-mic"><b></b></i>%s<em>0:48</em></div>' % _xfn_wave(40, 5, 'xfn-wv2')
    raw = '<p class="xfn-raw">&ldquo;okay job 221 um back section is done cleaned up found some damage behind the old panel took photos used two boxes of fasteners and uh three tubes&hellip;&rdquo;</p>'
    clean = '<p class="xfn-cln">Back section finished and cleaned up. Damage found behind the old panel; photos on the job.</p>'
    mats = '<div class="xfn-sm2"><p><span>Fasteners</span><em>2 boxes</em></p><p><span>Sealant</span><em>3 tubes</em></p><p><span>Replacement panel</span><em>1, to order</em></p></div>'
    tasks = '<div class="xfn-stk"><p>%s Order the replacement panel</p><p>%s Return visit Thursday, 9 AM</p></div>' % (ak_ic('truck', ''), ak_ic('cal', ''))
    filed = '<p class="xfn-fd">%s Filed on Job 221 &middot; seen by the office at 4:09 PM</p>' % ak_ic('check', '')
    return ('<div class="xfn-sv"><div class="xfn-sc1">%s</div><div class="xfn-sc2">%s%s</div><div class="xfn-sc3"><p class="xfn-sl">Materials</p>%s</div>'
            '<div class="xfn-sc4"><p class="xfn-sl">Next steps</p>%s</div>%s<p class="xfn-ex">Example business, sample data</p></div>' % (wave, raw, clean, mats, tasks, filed))

def _xfn_lang():
    es = 'Terminamos la parte de atrás y limpiamos. Usamos tres tubos de sellador. La clienta quiere que regresemos el jueves para revisar.'
    en = ['Back section finished and cleaned up.', 'Sealant: 3 tubes used.', 'Customer wants a return visit Thursday to check.']
    left = ('<div class="xfn-lc"><p class="xfn-lh">%s<b>Jose Ruiz</b><span>Spoke in Spanish</span></p>%s<p class="xfn-es"><span class="xfn-est"></span></p></div>' % (aw_av('Jose Ruiz', 1), _xfn_wave(34, 9, 'xfn-wv3')))
    right = ('<div class="xfn-lc xfn-lr"><p class="xfn-lh"><b>Job 218 &middot; notes</b><span class="xfn-tog"><u class="on">English</u><u>Espa&ntilde;ol</u></span></p><ul class="xfn-en">%s</ul></div>'
             % ''.join('<li class="e%d">%s</li>' % (k, t) for k, t in enumerate(en)))
    steps = [['wait', 900], ['type', '.xfn-est', es, 22], ['add', '.xfn-en .e0', 'xfn-on', 500], ['add', '.xfn-en .e1', 'xfn-on', 500], ['add', '.xfn-en .e2', 'xfn-on', 4200]]
    return ('<section class="xfn-lg"><div class="w xfn-lgi"><div class="xfn-lgh">%s<p>Spoken in one language, written in whichever the office reads. Each person can choose.</p></div>%s<p class="xfn-ex2">Example business, sample data</p></div></section>'
            % (ak_h('In English and Spanish.', 'Nobody on the crew has to write in their second language.', cls='c'), ak_play('<div class="xfn-lgg">%s<i class="xfn-arr"></i>%s</div>' % (left, right), steps, cls='xfn-lpl')))

def _xfn_office():
    lines = [('Labour, 4.5 hours', '$382.50', ''), ('Fasteners, 2 boxes', '$38.00', 'm'), ('Sealant, 3 tubes', '$27.00', 'm'), ('Replacement panel, 1', '$146.00', 'm')]
    rows = ''.join('<div class="xfn-ir %s r%d"><span>%s</span>%s<b>%s</b></div>' % (c, k, t, aw_chip('From Mike&rsquo;s note', 'b') if c else '', v) for k, (t, v, c) in enumerate(lines))
    note = ('<div class="xfn-on2"><p class="xcq-lb">Field notes on this job</p><div class="xfn-onc">%s<div><b>Mike Torres &middot; 4:06 PM</b><span>Back section finished. Damage behind the old panel, photos attached. Return visit Thursday.</span></div></div>'
            '<p class="xcq-lb">Open follow-ups</p><p class="xfn-fu">%s Quote for out front <em>From the note</em></p><p class="xfn-fu">%s Return visit Thu 9 AM <em>Booked</em></p></div>' % (aw_av('Mike Torres', 0), ak_ic('doc', ''), ak_ic('cal', '')))
    inv = ('<div class="xfn-inv"><div class="xfn-ih"><div><p class="xcq-lb">Invoice draft</p><b>Job 221 &middot; Hill St</b></div>%s</div>%s<div class="xfn-it"><span>Total</span><b class="xfn-tot">$382.50</b></div>'
           '<p class="xfn-in">Materials from the field note are added for you to check. Nothing is sent without your OK.</p></div>' % (aw_chip('Draft', ''), rows))
    inner = aw('Jobs', 'Jobs <span>/</span> <b>Job 221</b>', '<div class="xfn-og">%s%s</div>' % (note, inv), aw_btn('Edit') + aw_btn('Send invoice', True), frame='win')
    steps = [['wait', 1000], ['add', '.xfn-ir.r1', 'xfn-on', 0], ['text', '.xfn-tot', '$420.50', 600], ['add', '.xfn-ir.r2', 'xfn-on', 0], ['text', '.xfn-tot', '$447.50', 600],
             ['add', '.xfn-ir.r3', 'xfn-on', 0], ['text', '.xfn-tot', '$593.50', 4200]]
    return ('<section class="xfn-of"><div class="w xfn-ofi"><div class="xfn-ofh">%s<div class="xfn-ofp">%s</div></div>%s</div></section>'
            % (ak_h('The office reads the job.', 'Instead of calling the crew to ask.'),
               ''.join('<p><b>%s</b>%s</p>' % x for x in [('Materials reach the invoice.', ' Pulled from the note, so nothing used goes unbilled.'), ('Follow-ups become tasks.', ' The return visit and the new quote are not left in anyone&rsquo;s head.')]),
               ak_play(inner, steps, cls='xfn-opl')))

def _xfn_change():
    rows = [('Notes get written later, or never.', 'Notes are done before the truck leaves.'), ('The office calls the crew to ask.', 'The office reads the job.'),
            ('Details get lost between people.', 'They are on the record.'), ('Materials remembered at invoice time.', 'Materials are on the job already.')]
    body = ''.join('<div class="xrz-chr" style="--d:%dms"><p class="b">%s</p><i></i><p class="a">%s</p></div>' % (k * 120, a, b) for k, (a, b) in enumerate(rows))
    return ('<section class="xrz-cm"><div class="w xrz-cmi"><div class="xrz-cmh">%s<p class="xrz-cmd xfn-cmd">What the crew does: press, talk for a minute, send. What you do: choose where the notes go and which language the office reads. '
            'Nothing new to learn.</p></div><div class="xrz-cmt xjz-anim"><div class="xrz-chr h"><p class="b">Before</p><i></i><p class="a xfn-ah">With field notes</p></div>%s</div></div></section>'
            % (ak_h('What changes.', 'And what everyone does.'), body))

_XFN_Q = [('Does the crew need training?', 'No. If they can leave a voicemail, they can do this.'),
          ('What about poor signal?', 'It sends when the phone is back in range.'),
          ('Which languages?', 'English and Spanish. Spoken in one, written in whichever the office reads.'),
          ('What if it gets something wrong?', 'The recording and what was said stay on the job, so anyone can check and correct the note.'),
          ('Can more than one person record on a job?', 'Yes. Anyone you add can leave a note on the job they are on, and each one is kept with their name.'),
          ('Who sees the notes?', 'The office and anyone you add. They sit on the job record with everything else.'),
          ('Where do the materials go?', 'Onto the job, and into the invoice draft for you to check. Nothing is sent without your OK.'),
          ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')]

def _xfn_faq():
    cards = ''.join('<div class="xfn-q"><p class="xfn-qh"><i class="xfn-qp"></i>%s<em>%s</em></p><b>%s</b><p>%s</p></div>' % (_xfn_wave(22, k + 11, 'xfn-wv4'), '0:%02d' % (8 + k * 3), q, a) for k, (q, a) in enumerate(_XFN_Q))
    return ('<section class="xfn-fqs"><div class="w xfn-fqi"><div class="xfn-fqh"><h2 class="ak-t">Questions.</h2><p>Something else on your mind?</p>'
            '<button type="button" class="btn" onclick="window.cinderChatOpen&amp;&amp;window.cinderChatOpen()">Ask the assistant</button></div><div class="xfn-qg">%s</div></div></section>' % cards)

FIELD_NOTES = (ak_hero_center('Field notes', 'Talk for a minute.<br>The job notes write themselves.', 'The crew records a voice note at the job. It comes back as clean notes, a materials list and next steps on the job record, before the truck leaves.', below=_xfn_hero(), cls='xfn-h')
               + _xfn_curve() + _xfn_pains()
               + ak_story('A minute of talking becomes the job record.', 'Before the truck leaves.', [
                   ('Press and talk.', 'At the truck, the way they would leave a voicemail.'),
                   ('It is written down, cleanly.', 'The ums and the repeats come out. What was found stays in.'),
                   ('Materials are pulled out.', 'What was used, and what still needs ordering.'),
                   ('Next steps become tasks.', 'The return visit and the order, not left in anyone&rsquo;s head.'),
                   ('Filed on the job.', 'The office sees it minutes later, without calling anyone.')], _xfn_story_vis(), cls='xfn-so')
               + _xfn_lang() + _xfn_office() + _xfn_change() + _xfn_faq()
               + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xjz-anim").forEach(function(e){io.observe(e)})})();</script>'
               + CL + ak_js())
