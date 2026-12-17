"""Inline CSS, JS, fonts and images into one self-contained HTML file."""
import base64, re, pathlib, mimetypes
R = pathlib.Path(__file__).resolve().parent.parent
def uri(p):
    p = R / p; m = {'.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'}[p.suffix]
    return f"data:{m};base64," + base64.b64encode(p.read_bytes()).decode()
html = (R/'index.html').read_text()
css = (R/'styles.css').read_text()
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f'url({uri(m.group(1))})', css)
html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="stylesheet" href="styles.css">', lambda m: f'<style>{css}</style>', html)
for js in ['config.js', 'main.js']:
    src = (R/js).read_text().replace('</script', '<\\/script')
    html = re.sub(rf'<script[^>]*src="{js}"[^>]*></script>', lambda m: f'<script>{src}</script>' if js=='config.js' else f'<script>document.addEventListener("DOMContentLoaded",function(){{{src}\n}});</script>', html)
html = re.sub(r'(src|href)="(img/[^"]+|favicon\.svg)"', lambda m: f'{m.group(1)}="{uri(m.group(2))}"', html)
out = R/'dist'/'resumeready-standalone.html'; out.parent.mkdir(exist_ok=True); out.write_text(html)
print(out, out.stat().st_size//1024, 'KB')
