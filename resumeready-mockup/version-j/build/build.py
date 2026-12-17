import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from samples import gallery_html, viewer_docs_html
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
src = open(os.path.join(here, "index.src.html"), encoding="utf-8").read()
out = src.replace("{{GALLERY}}", gallery_html()).replace("{{VIEWER}}", viewer_docs_html())
open(os.path.join(root, "index.html"), "w", encoding="utf-8").write(out)
print("index.html", len(out))
