#!/usr/bin/env python3
"""Build a standalone index.html from the Bloom design screens in design/.

Each design/*.dc.html screen holds markup (with {{ }} holes, <sc-for>, <sc-if>),
styles in <helmet>, and a small `class Component extends DCLogic` script.
This script bundles them all with a tiny runtime so the prototype runs in any
browser, with no build tools needed. Run:  python3 build.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
DESIGN = ROOT / "design"

canvas = json.loads((DESIGN / "canvas.json").read_text(encoding="utf-8"))
order = [f for f in canvas["order"] if (DESIGN / f).exists()]

links, styles, templates, scripts = [], [], [], []
for f in order:
    src = (DESIGN / f).read_text(encoding="utf-8")
    name = f[: -len(".dc.html")]
    body = src.split("<x-dc>", 1)[1].split("</x-dc>", 1)[0]
    helmet = re.search(r"<helmet>(.*?)</helmet>", body, re.S)
    if helmet:
        h = helmet.group(1)
        for link in re.findall(r"<link[^>]*>", h):
            if link not in links:
                links.append(link)
        for css in re.findall(r"<style>(.*?)</style>", h, re.S):
            for line in css.strip().splitlines():
                if line not in styles:
                    styles.append(line)
        body = body.replace(helmet.group(0), "")
    templates.append(f'<template id="tpl-{name}">{body.strip()}</template>')
    code = re.search(r"<script[^>]*data-dc-script[^>]*>(.*?)</script>", src, re.S).group(1)
    scripts.append(f"screens[{json.dumps(name)}] = (function () {{\n{code.strip()}\nreturn Component;\n}})();")

title = canvas.get("title", "Bloom")
out = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Bloom: pregnancy app prototype</title>
<meta name="description" content="Interactive prototype of Bloom, a community, care and safety app for pregnant women.">
<meta name="theme-color" content="#5B2A86">
{chr(10).join(links)}
<style>
{chr(10).join(styles)}
html,body{{height:100%}}
body{{background:#EAE3F1;font-family:'Plus Jakarta Sans',system-ui,sans-serif;overflow:hidden}}
#stage{{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;gap:48px}}
#phone{{width:390px;height:844px;border-radius:44px;overflow:hidden;background:#fff;box-shadow:0 0 0 10px #1E1629,0 30px 80px rgba(36,27,47,.35);transform-origin:center;flex:none}}
#info{{max-width:300px;color:#241B2F}}
#info h1{{font-size:34px;margin:0 0 8px;font-weight:800;color:#5B2A86}}
#info p{{font-size:15px;line-height:1.55;color:#4A3F57;margin:0 0 12px}}
#info kbd{{background:#fff;border-radius:6px;padding:1px 6px;font-weight:700}}
@media (max-width: 860px){{#info{{display:none}}#phone{{box-shadow:none;border-radius:0}}body{{background:#F7F4FA}}}}
</style>
</head>
<body>
<div id="stage">
  <div id="phone"></div>
  <div id="info">
    <h1>Bloom</h1>
    <p>A community, care and safety app for pregnant women. This is an interactive prototype: tap around as if it were the real app.</p>
    <p>Try the SOS button, unlock the Safe Vault, time a contraction, or open the shield icon and try the calculator disguise (type <kbd>1234</kbd> then <kbd>=</kbd>).</p>
  </div>
</div>
{chr(10).join(templates)}
<script>
@@RUNTIME@@
var screens = {{}};
{chr(10).join(scripts)}
start({json.dumps(order[0][: -len(".dc.html")])});
</script>
</body>
</html>
"""

RUNTIME_JS = (ROOT / "runtime.js").read_text(encoding="utf-8")
out = out.replace("@@RUNTIME@@", RUNTIME_JS)
(ROOT / "index.html").write_text(out, encoding="utf-8")
print(f"Built index.html with {len(order)} screens: {', '.join(order)}")
