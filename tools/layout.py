#!/usr/bin/env python3
"""Put the shared CanoeJunk layout (page menu, banner, footer) around every page.

Each page keeps its own content between the <!-- content --> and <!-- /content -->
markers, and its banner title in <title>. To add a page or change the menu, edit NAV
below and run:  python3 tools/layout.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Menu, in the same order and with the same names as the old Google Site.
NAV = [
    ("index.html", "Home"),
    ("paddle-spot-picker.html", "paddle spot picker"),
    ("game.html", "game"),
    ("shawi.html", "Shawi"),
    ("3d-printable-canoe-parts.html", "3d Printable Canoe Parts"),
    ("where-should-i-paddle-today.html", "where should I paddle today?"),
    ("general-clinton-canoe-regatta.html", "General Clinton Canoe Regatta"),
    ("ausable-river-canoe-marathon.html", "Ausable River Canoe Marathon"),
    ("classique-de-canots-quebec.html", "Classique de canots Quebec"),
    ("adk-90-miler.html", "ADK 90 miler"),
    ("random-helpful-math.html", "Random helpful math"),
    ("projects.html", "Projects"),
    ("cannonball.html", "cannonball"),
    ("yukon_1000.html", "Yukon_1000"),
    ("other-races-and-river-trip-resources.html", "Other races and river trip resources"),
    ("cross-country-skiing.html", "Cross Country Skiing"),
    ("fire-towers.html", "Fire Towers"),
    ("nordic-skating.html", "nordic skating"),
    ("contact.html", "Contact"),
]
EXTRA = [("https://mikkowus.com/", "Paddling &amp; Camping Maps")]

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&amp;family=Oswald:wght@400&amp;display=swap">
<link rel="stylesheet" href="assets/style.css">
<script src="assets/gage.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<button class="menu-toggle" id="menu-toggle" aria-controls="sidebar" aria-expanded="false" aria-label="Menu">&#9776;</button>
<div class="scrim" id="scrim"></div>
<aside class="sidebar" id="sidebar">
<nav aria-label="Pages">
<ul>
{nav}
</ul>
<ul class="extra">
{extra}
</ul>
</nav>
<p class="coffee"><a href="https://www.buymeacoffee.com/mikkowus">&#x1F4B2; Buy me Pizza &#x1F355;</a></p>
</aside>
<div class="page">
<header class="{hclass}">
<h1>{banner}</h1>
<span class="bar"></span>
<a class="maps-link" href="https://mikkowus.com/">&#x1F5FA;&#xFE0F; Paddling &amp; Camping Maps at mikkowus.com &rarr;</a>
</header>
<main id="main">
<!-- content -->
{content}
<!-- /content -->
</main>
{after}<footer>Get in touch with us on the <a href="contact.html">contact page</a></footer>
</div>
<script src="assets/menu.js"></script>
</body>
</html>
"""


def nav_html(current):
    out = []
    for href, name in NAV:
        cur = ' aria-current="page"' if href == current else ""
        out.append(f'<li><a href="{href}"{cur}><span>{name}</span></a></li>')
    return "\n".join(out)


def build(path):
    src = path.read_text(encoding="utf-8")
    m = re.search(r"<!-- content -->\n?(.*?)\n?<!-- /content -->", src, re.S)
    if not m:
        raise SystemExit(f"{path.name}: no <!-- content --> markers")
    content = m.group(1).strip("\n")
    hm = re.search(r'<header class="(banner(?: plain)?)">\s*<h1>(.*?)</h1>', src, re.S)
    hclass, banner = hm.group(1), hm.group(2).strip()
    after = ""
    a = re.search(r"<!-- after -->\n?(.*?)<!-- /after -->\n?", src, re.S)
    if a:
        after = "<!-- after -->\n" + a.group(1) + "<!-- /after -->\n"
    plain = html.unescape(re.sub(r"<[^>]+>", "", banner))
    title = "CanoeJunk" if path.name == "index.html" else f"{plain} · CanoeJunk"
    extra = "\n".join(f'<li><a href="{h}"><span>{n}</span></a></li>' for h, n in EXTRA)
    page = TEMPLATE.format(title=html.escape(title, quote=False), nav=nav_html(path.name), extra=extra,
                           hclass=hclass, banner=banner, content=content, after=after)
    path.write_text(page, encoding="utf-8")


if __name__ == "__main__":
    for href, _ in NAV:
        build(ROOT / href)
    print(f"Laid out {len(NAV)} pages.")
