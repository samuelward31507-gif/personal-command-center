# Shared app window: the real Cinder app's sidebar and top bar around a product screen, so every panel shows the product itself. Prefix aw-.
_AW_NAV = [('Today', 'home'), ('Inbox', 'msg'), ('Jobs', 'tool'), ('Quotes', 'doc'), ('Calendar', 'cal'), ('Money', 'cash'), ('Numbers', 'chart')]
_AW_REC = [('Customers', 'user'), ('Service plans', 'repeat'), ('Campaigns', 'mail'), ('Local search', 'pin')]
def aw(active, crumb, body, actions='', badge=None, frame='bleed'):
    def item(n, ic):
        b = ('<em>%s</em>' % badge[1]) if badge and badge[0] == n else ''
        return '<li class="%s">%s<span>%s</span>%s</li>' % ('on' if n == active else '', ak_ic(ic, ''), n, b)
    side = ('<aside class="aw-sd"><div class="aw-ws">' + _MK + '<b>Cinder Revenue</b></div><div class="aw-sr">Search<kbd>/</kbd></div>'
            '<ul>%s</ul><p class="aw-sl">Records</p><ul>%s</ul></aside>' % (''.join(item(*x) for x in _AW_NAV), ''.join(item(*x) for x in _AW_REC)))
    top = '<div class="aw-tb"><p class="aw-cr">%s</p><div class="aw-ac">%s</div></div>' % (crumb, actions)
    inner = '<div class="aw-w">%s<div class="aw-m">%s<div class="aw-b">%s</div></div></div>' % (side, top, body)
    if frame == 'win':
        return '<div class="ak-win aw-win"><div class="zz-bar aw-bar"><i></i><i></i><i></i><u>%s</u></div>%s</div>' % (_EX, inner)
    return '<div class="aw">%s</div>' % inner
def aw_btn(t, primary=False):
    return '<u class="aw-bt%s">%s</u>' % (' p' if primary else '', t)
def aw_chip(t, c=''):
    return '<em class="aw-ch %s">%s</em>' % (c, t)
def aw_av(name, k=0):
    ini = ''.join(w[0] for w in name.split()[:2])
    return '<i class="aw-av c%d">%s</i>' % (k % 5, ini)
