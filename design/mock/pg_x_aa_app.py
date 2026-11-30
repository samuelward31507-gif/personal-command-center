# Shared app window: the real Cinder app's sidebar and top bar around a product screen, so every panel shows the product itself. Prefix aw-.
_AW_NAV = [('Today', 'home'), ('Inbox', 'msg'), ('Jobs', 'tool'), ('Quotes', 'doc'), ('Calendar', 'cal'), ('Money', 'cash'), ('Numbers', 'chart')]
_AW_REC = [('Customers', 'user'), ('Service plans', 'repeat'), ('Campaigns', 'mail'), ('Local search', 'pin'), ('Job photos', 'cam'), ('Hiring', 'flag')]
def aw(active, crumb, body, actions='', badge=None, frame='bleed'):
    def item(n, ic):
        b = ('<em>%s</em>' % badge[1]) if badge and badge[0] == n else ''
        return '<li class="%s">%s<span>%s</span>%s</li>' % ('on' if n == active else '', ak_ic(ic, ''), n, b)
    side = ('<aside class="cxa-sd"><div class="cxa-ws">' + _MK + '<b>Cinder Revenue</b></div><div class="cxa-sr">Search<kbd>/</kbd></div>'
            '<ul>%s</ul><p class="cxa-sl">Records</p><ul>%s</ul></aside>' % (''.join(item(*x) for x in _AW_NAV), ''.join(item(*x) for x in _AW_REC)))
    top = '<div class="cxa-tb"><p class="cxa-cr">%s</p><div class="cxa-ac">%s</div></div>' % (crumb, actions)
    inner = '<div class="cxa-w">%s<div class="cxa-m">%s<div class="cxa-b">%s</div></div></div>' % (side, top, body)
    if frame == 'win':
        return '<div class="ak-win cxa-win"><div class="zz-bar cxa-bar"><i></i><i></i><i></i><u>%s</u></div>%s</div>' % (_EX, inner)
    return '<div class="aw">%s</div>' % inner
def aw_btn(t, primary=False):
    return '<u class="cxa-bt%s">%s</u>' % (' p' if primary else '', t)
def aw_chip(t, c=''):
    return '<em class="cxa-ch %s">%s</em>' % (c, t)
def aw_av(name, k=0):
    ini = ''.join(w[0] for w in name.split()[:2])
    return '<i class="cxa-av c%d">%s</i>' % (k % 5, ini)
