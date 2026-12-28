"""Finds every wait longer than 0.3 s in the CRM films and writes it to manifest.json as a cut, so nothing on screen stands still. Run after changing a film:  node stage.js && python3 cuts.py && node stage.js"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
P = Path(__file__).resolve().parent / 'voice/manifest.json'; M = json.loads(P.read_text())
with sync_playwright() as p:
    b = p.chromium.launch()
    for n in sys.argv[1:] or M:
        g = b.new_page(viewport={'width': 1280, 'height': 720}); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); g.goto(f'http://localhost:8114/_stage/{n}.html'); g.wait_for_timeout(400); g.evaluate('start()'); g.evaluate('for (let t = 0; t < F.T; t += .5) seek(t)')
        M[n]['cut'] = g.evaluate('C.quiet(F.T - .4)'); d = sum(z - a - .25 for a, z in M[n]['cut']); s = [x['start'] - sum(max(0, min(x['start'], z) - a) * (1 - .25 / (z - a)) for a, z in M[n]['cut']) for x in M[n]['beats']]; print(n, round(M[n]['length'] - d, 1), 's, cut', round(d, 1), 'beats', [round(y - x, 1) for x, y in zip(s, s[1:])], er); g.close()
P.write_text(json.dumps(M, indent=1))
