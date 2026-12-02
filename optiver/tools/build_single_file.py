"""Bundle the site into one self-contained HTML file: dist/optiver-oa-prep.html

Usage:  python3 tools/build_single_file.py
The output opens straight from disk (double-click) and can be shared as a single file.
Fonts still load from Google Fonts when online; system fonts are used offline.
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")

html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>\n{css}</style>")
srcs = re.findall(r'<script src="(js/[^"]+)"></script>\n?', html)
bundle = "\n".join((ROOT / s).read_text(encoding="utf-8") for s in srcs)
html = re.sub(r'(<script src="js/[^"]+"></script>\n?)+', lambda m: f"<script>\n{{\n{bundle}\n}}\n</script>\n", html, count=1)

out = ROOT / "dist" / "optiver-oa-prep.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size:,} bytes)")
