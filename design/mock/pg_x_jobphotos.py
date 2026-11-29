# Job photos to posts, rebuilt on the kit. Hero: the crew snaps a finished job, a caption is written, it goes out to three places. Second moment: a three-year-old gallery refills with this week's work. Prefix xjp-.
AKNEW.add('job-photos')
def _xjp_pic(k=0):
    return '<i class="xjp-pic v%d"></i>' % (k % 4)
def _xjp_hero():
    cam = ('<div class="xjp-cam"><div class="xjp-vf">%s<i class="xjp-fl"></i></div><p class="xjp-by">From the crew &middot; 4:12 PM</p><button class="xjp-sh" type="button"></button></div>' % _xjp_pic(0))
    cap = '<div class="xjp-cap ak-h"><b>Caption</b><p class="xjp-ct"></p></div>'
    outs = ''.join('<div class="xjp-o ak-card ak-h o%d">%s<div><b>%s</b><span>%s</span></div></div>' % (k, _xjp_pic(0), t, x) for k, (t, x) in enumerate(
        [('Google profile', 'New install, finished today in Monument.'), ('Your site gallery', 'Full install &middot; Monument'), ('Facebook and Instagram', 'Another one done. Full install in Monument.')]))
    steps = [['wait', 700], ['move', '.xjp-sh', 800], ['click', '.xjp-sh'], ['add', '.xjp-cam', 'snap', 700], ['add', '.xjp-cap', 'on', 300],
             ['type', '.xjp-ct', 'New install, finished today in Monument. Cedar, black caps, gate on the side.', 22], ['add', '.o0', 'on', 400], ['add', '.o1', 'on', 400], ['add', '.o2', 'on', 3400]]
    return ak_play('<div class="xjp-hw"><div class="xjp-l">%s%s</div><div class="xjp-r">%s</div></div>' % (cam, cap, outs), steps, cls='xjp-pl')
def _xjp_gallery():
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Mon', 'Wed', 'Thu', 'Fri']
    tiles = ''.join('<div class="xjp-t t%d">%s<em class="old">2023</em><em class="new">%s</em></div>' % (k, _xjp_pic(k), d) for k, d in enumerate(days))
    steps = [['wait', 900]] + [['add', '.xjp-g .t%d' % k, 'f', 260] for k in range(9)] + [['add', '.xjp-gw', 'done', 3200]]
    return ak_play('<div class="xjp-gw"><div class="xjp-gh"><b>Your gallery</b><em class="xjp-gs"><i class="a">Last updated 2023</i><i class="b">Updated this week</i></em></div><div class="xjp-g">%s</div><p class="xjp-nt">Example business, sample data</p></div>' % tiles, steps, cls='xjp-gp')
JOB_PHOTOS = (ak_hero_split('Job photos to posts', 'Finished jobs turn into posts.', 'The crew takes a photo when the job is done. It becomes a post for your profile, your site and your social pages.', _xjp_hero(), cls='xjp-hs')
              + ak_bigsplit('Your gallery was three years old.', 'Now it is last week.', [
                  ('It posts when you finish a job', 'Not when you remember.'), ('Approve first, or let it run', 'Your call, per post or for good.')], _xjp_gallery())
              + ak_steps('One photo in. Three places out.', 'Nobody writes a caption.', [
                  ('Photo', 'Taken by the crew at the job.'), ('Caption', 'What was done and where, in your voice.'), ('Posted', 'Your profile, your site and your social pages.'), ('Saved', 'Kept against the job, for the next quote.')])
              + ak_faq('Questions.', [
                  ('Does the crew need a new app?', 'No. They send the photo the way they already would.'),
                  ('Will it post a bad photo?', 'Not if you approve first. Blurry or unfinished shots are held back.'),
                  ('Does it show customers&rsquo; addresses?', 'No. Only the town, never the street.'),
                  ('Does it work with Local search?', 'Yes. The photos keep your Google profile fresh.')])
              + CL + ak_js())
