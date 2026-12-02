# /software rebuilt as the sky-tear page (Dec 2). Markup and script live beside this file; CSS is x_softwaretear.css (scoped to .tp).
import pathlib as _pl
_d = _pl.Path(__file__).parent if '__file__' in globals() else _pl.Path('.')
SOFTWARE_TEAR = '<div class="tp">' + (_d / 'tear_body.html').read_text() + '</div><script>{' + (_d / 'tear_js.js').read_text() + '}</script>'
SOFTWARE = SOFTWARE_TEAR
AKNEW.add('software')
