# Local search, rebuilt on the kit. Hero: a Google profile gets its week: photos, a post, a question answered, hours fixed. Second moment: twelve weeks side by side. Prefix xlo-.
AKNEW.add('local-search')
def _xlo_hero():
    prof = ('<div class="xlo-pf"><div class="xlo-ph"><b>Ridgeline Services</b><span>Service company &middot; <em class="xlo-op">Open now</em></span><p class="xlo-hr">Hours: <s>Mon&ndash;Fri 8&ndash;5</s><b class="xlo-nh">Mon&ndash;Sat 7&ndash;6</b></p></div>'
            '<div class="xlo-ps"><i class="xlo-p p0"></i><i class="xlo-p p1"></i><i class="xlo-p p2"></i><i class="xlo-p p3 xlo-new"></i><i class="xlo-p p4 xlo-new"></i></div>'
            '<div class="xlo-po ak-h"><em>New this week</em><b>Full install finished in Monument.</b></div>'
            '<div class="xlo-qa"><b>Do you do repairs?</b><p class="xlo-an"></p></div></div>')
    week = ''.join('<div class="xlo-d d%d"><b>%s</b><span>%s</span></div>' % (k, d, t) for k, (d, t) in enumerate([('Mon', 'Photos added'), ('Wed', 'Post published'), ('Fri', 'Question answered'), ('Sat', 'Hours updated')]))
    inner = ak_win('<div class="xlo-hw">%s<div class="xlo-wk"><p>This week</p>%s</div></div>' % (prof, week), who='Local search')
    steps = [['wait', 600], ['add', '.xlo-new', 'on', 300], ['add', '.d0', 'on', 900], ['add', '.xlo-po', 'on', 300], ['add', '.d1', 'on', 900],
             ['type', '.xlo-an', 'Yes. Repairs across Monument and Colorado Springs.', 28], ['add', '.d2', 'on', 900], ['add', '.xlo-hr', 'fx', 300], ['add', '.d3', 'on', 3400]]
    return ak_play(inner, steps, cls='xlo-pl')
def _xlo_weeks():
    def row(name, cls, acts):
        cells = ''.join('<div class="xlo-c w%d">%s</div>' % (k, ''.join('<i class="%s"></i>' % a for a in acts.get(k, ''))) for k in range(12))
        return '<div class="xlo-row %s"><p>%s</p><div class="xlo-cs">%s</div></div>' % (cls, name, cells)
    left = row('Last updated two years ago', 'old', {})
    acts = {k: (['xlo-b1'] if k % 1 == 0 else []) + (['xlo-b2'] if k % 2 == 0 else []) + (['xlo-b3'] if k % 3 == 1 else []) for k in range(12)}
    right = row('Updated every week', 'new', acts)
    head = '<div class="xlo-hd"><span></span><div class="xlo-cs">%s</div></div>' % ''.join('<b>W%d</b>' % (k + 1) for k in range(12))
    leg = '<p class="xlo-lg"><i class="xlo-b1"></i>Post <i class="xlo-b2"></i>Photos <i class="xlo-b3"></i>Question answered</p>'
    steps = [['wait', 600]] + [['add', '.xlo-wks', 'k%d' % k, 260] for k in range(12)] + [['wait', 3200]]
    return ak_play('<div class="xlo-wks">%s%s%s%s<p class="xlo-nt">Example business, sample data</p></div>' % (head, left, right, leg), steps, cls='xlo-wp')
LOCAL = (ak_hero_center('Local search', 'Your Google profile, kept current.', 'Regular posts, fresh photos, answered questions and correct details, without you logging in.', below=_xlo_hero(), cls='xlo-h')
         + ak_bigsplit('Twelve weeks, side by side.', 'Which one looks busy?', [
             ('Posts from real jobs', 'Recent work, in the towns you want more of.'), ('Questions answered', 'The ones people ask on your profile.'),
             ('Details kept right', 'Hours, services and service area.')], _xlo_weeks(), flip=True)
         + ak_grid4('What gets looked after.', 'Every week, without you logging in.', [
             ('Posts', ak_ic('msg', 'b'), 'Posts from real jobs', 'What was done and where, in your words.'), ('Photos', ak_ic('cam', 'g'), 'Fresh photos', 'From finished jobs, not stock pictures.'),
             ('Questions', ak_ic('search', 'o'), 'Answered questions', 'Short, correct answers on your profile.'), ('Pages', ak_ic('pin', 'p'), 'A page per service and town', 'On your site, written properly.')])
         + ak_faq('Questions.', [
             ('Do I need to log in to anything?', 'No. You give access once and it runs.'),
             ('Can it promise I will rank first?', 'No one honestly can. What it does is keep your profile active, accurate and full of real work.'),
             ('Where do the photos come from?', 'Your finished jobs. The Job photos build feeds it.'),
             ('Can I approve posts?', 'Yes, or let them post on their own.')])
         + CL + ak_js())
