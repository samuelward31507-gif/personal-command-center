# Review replies, rebuilt on the kit. Signature: a review feed; a five-star gets a real reply posted, a one-star goes to the owner's phone first with a draft. Prefix xt-.
AKNEW.add('review-replies')
def _xt_hero():
    def rv(k, who, stars, txt, cls=''):
        st = ''.join('<i class="%s"></i>' % ('on' if j < stars else '') for j in range(5))
        return '<div class="xt-rv ak-h xt-r%d %s"><div class="xt-rh"><b>%s</b><span class="xt-st">%s</span><em>Google &middot; just now</em></div><p>%s</p><div class="xt-rp"><b>Your reply</b><p class="xt-tx"></p></div></div>' % (k, cls, who, st, txt)
    feed = rv(0, 'Marcus T.', 5, 'Crew showed up on time and the work looks great.') + rv(1, 'Lena K.', 1, 'It started acting up after a month.', 'xt-bd')
    phone = ('<div class="xt-ph ak-h"><div class="xt-pn"><span>%s</span><div><b>One-star review</b><em>Sent to you first</em></div></div>'
             '<p class="xt-dr">Draft: I&rsquo;m sorry about that. That should not happen in a month. I&rsquo;ll call today to set a time to fix it.</p>'
             '<div class="xt-bt"><button class="xt-ed" type="button">Edit</button><button class="xt-ok" type="button">Post reply</button></div></div>' % ak_ic('bell', 'o'))
    inner = ak_win('<div class="xt-hw"><div class="xt-fd"><p class="xt-h2">Reviews</p>%s</div>%s</div>' % (feed, phone), who='Review replies')
    steps = [['wait', 500], ['add', '.xt-r0', 'on', 900], ['add', '.xt-r0', 'xt-y', 200], ['type', '.xt-r0 .xt-tx', 'Thank you, Marcus. That was a good one to work on. Enjoy it.', 26],
             ['add', '.xt-r0', 'xt-ok2', 900], ['add', '.xt-r1', 'on', 700], ['add', '.xt-r1', 'xt-hl', 300], ['add', '.xt-ph', 'on', 900],
             ['move', '.xt-ok', 900], ['click', '.xt-ok'], ['add', '.xt-ph', 'xt-sn', 0], ['text', '.xt-ok', 'Posted', 300],
             ['add', '.xt-r1', 'xt-y', 0], ['text', '.xt-r1 .xt-tx', 'I&rsquo;m sorry about that, Lena. That should not happen in a month. I&rsquo;ll call today to set a time to fix it.', 0], ['add', '.xt-r1', 'xt-ok2', 3400]]
    return ak_play(inner, steps, cls='xt-pl')
def _xt_voice():
    return ('<div class="xt-vc"><div class="xt-same"><p class="ak-lab">[Every reply the same]</p>%s</div><div class="xt-real ak-card"><p class="ak-lab">[A real reply each time]</p>%s</div></div>'
            % (''.join('<s>Thanks for the review.</s>' for _ in range(3)),
               ''.join('<p>%s</p>' % x for x in ['Glad it is working right again. Thanks for having us back.', 'Thank you. Getting it to match took a few tries and it was worth it.', 'Appreciate it. Say hello to the dog for us.'])))

def _xt_story_vis():
    rv = [('Dana R.', 5, 'Fast, clean, and they called ahead.', 'Thanks, Dana. Calling ahead is the least we can do.'), ('Owen B.', 5, 'Fair price and good work.', 'Appreciate it, Owen. Glad it came in where you expected.'),
          ('Chris M.', 2, 'Took two visits to get it right.', 'You&rsquo;re right, Chris, and I&rsquo;m sorry it took two trips. Thanks for sticking with us.'), ('Priya S.', 5, 'Would hire again.', 'Thank you, Priya. Anytime.')]
    out = ''
    for k, (n, st, t, r) in enumerate(rv):
        stars = ''.join('<i class="%s"></i>' % ('on' if j < st else '') for j in range(5))
        out += ('<div class="xts-r%s"><div class="xts-h"><b>%s</b><span class="xt-st">%s</span><em class="xts-no">No reply</em></div><p>%s</p><div class="xts-y"><b>Cinder Revenue</b>%s</div></div>'
                % (' xts-bd' if st < 3 else '', n, stars, t, r))
    return ('<div class="xts"><div class="xts-top"><b>Cinder Revenue</b><span>Reviews</span><em class="ak-chip g xts-all">Every review answered</em></div>%s'
            '<div class="xts-ph ak-card">%s<div><b>Sent to you first</b><span>Draft ready to approve</span></div></div></div>' % (out, ak_ic('bell', 'o')))
REVIEW_REPLIES = (ak_hero_center('Review replies', 'Every review gets a reply.<br>The hard ones come to you first.', 'Replies are drafted in your voice. Good reviews are answered quickly, and a bad one reaches you with a draft before anything is posted.', below=_xt_hero(), cls='xt-h')
                  + ak_bigsplit('Replies that sound like you.', 'People read the replies as closely as the stars.', [
                      ('Mentions the actual job', 'Not the same sentence under every review.'), ('Bad ones come to you', 'With a suggested reply and the job history.')], _xt_voice(), flip=True)
                  + ak_story('A profile that looks looked after.', 'People read the replies as closely as the stars.', [
                      ('Before', 'Good reviews with no reply look ignored. A bad one with no reply looks true.'), ('The good ones, answered', 'A real thank-you under each, mentioning the job.'),
                      ('The hard one comes to you', 'A two-star goes to your phone with a draft before anything is posted.'), ('You approve, it posts', 'Calm, public, and in your words.'),
                      ('Every review answered', 'Including last year&rsquo;s.')], _xt_story_vis())
                  + ak_vgrid('Every situation, and what happens.', 'Each handled the same way every time.', [
 (mc('&#9733;&#9733;&#9733;&#9733;&#9733; Jordan P.', 'Replied', 'Thank-you', mc_chat([('i', 'Job looks great, crew was quick.'), ('o', 'Thanks Jordan, glad the new install works for you.')]), 'g'), 'A five-star review', 'A thank-you that mentions the actual job.'),
 (mc('&#9733;&#9733;&#9733;&#9733;&#9733; No words', 'Replied', 'Short thanks', mc_chat([('o', 'Thank you, Kim. We appreciate it.')]), 'b'), 'A review with no words', 'A short thanks.'),
 (mc('&#9733;&#9733; Mike T.', 'To you first', 'Complaint', mc_steps([('9:02', 'Review in', 1), ('9:03', 'Sent to you', 1), ('9:20', 'Calm reply posted', 1)], 'o'), 'o'), 'A complaint', 'A calm public reply, and it comes to you first.'),
 (mc('&#9733; Unknown name', 'Flagged', 'Not a customer', mc_list([('In your records', 'No'), ('Jobs found', '0'), ('Next step', 'Report it')]), 'p'), 'Not a customer', 'Flagged to you, with how to report it.'),
 (mc('Old reviews', 'Answered', '23 caught up', mc_bars([8, 6, 5, 4], 'b', ['2023', '2024', '2025', '2026']), 'b'), 'Old reviews with no reply', 'Answered too, including last year&rsquo;s.'),
 (mc('Sites', 'Google first', '3 watched', mc_rows([('Google', '41', 100, 'b'), ('Facebook', '12', 30, 'p'), ('Yelp', '6', 15, 'o')]), 'g'), 'More than one site', 'Google first, others if they matter in your trade.'),
 (mc('&#9733;&#9733;&#9733;&#9733;&#9733; Ana G.', 'Replied', 'Names Luis', mc_chat([('i', 'Luis was so careful in our home.'), ('o', 'Thank you Ana, we will pass that on to Luis.')]), 'o'), 'A customer names a crew member', 'The reply thanks them by name.'),
 (mc('Edited review', 'Updated', '3 to 5 stars', mc_flow('3 stars', '5 stars', 'g'), 'p'), 'A review is edited', 'The reply is updated to match.')], 4)
                  + ak_faq('Questions.', [
                      ('Does anything post without me?', 'Only if you say so. You can approve every reply, or let good reviews post on their own and see the bad ones first.'),
                      ('Will replies sound like a robot?', 'No. They are written in your words and mention the job.'),
                      ('Which sites?', 'Google first. Others if they matter in your trade.'),
                      ('Does it get me more reviews?', 'That is the Reviews build. They work together.')])
                  + CL + ak_js())
