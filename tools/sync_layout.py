#!/usr/bin/env python3
"""Stamp the shared header and footer into every page.

The site has no build step, so each HTML page carries its own copy of the nav
and footer. Edit partials/header.html or partials/footer.html, then run:

    python tools/sync_layout.py

Each page marks its top-level nav section with <body data-nav="...">
(solutions, experts, academy, research or company). That section is shown as
active. Pages listed in SKIP keep their own layout.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"404.html"}
SECTIONS = ["solutions", "experts", "academy", "research", "company"]

header_tpl = (ROOT / "partials" / "header.html").read_text(encoding="utf-8").strip()
footer_tpl = (ROOT / "partials" / "footer.html").read_text(encoding="utf-8").strip()

HEADER_RE = re.compile(
    r"(<!-- LAYOUT:HEADER:START -->.*?<!-- LAYOUT:HEADER:END -->|<header class=\"nav\".*?</header>)", re.S
)
FOOTER_RE = re.compile(
    r"(<!-- LAYOUT:FOOTER:START -->.*?<!-- LAYOUT:FOOTER:END -->|<footer class=\"footer\".*?</footer>)", re.S
)
NAV_RE = re.compile(r'<body[^>]*\bdata-nav="([a-z]*)"')


def render_header(active: str) -> str:
    html = header_tpl
    for key in SECTIONS:
        html = html.replace("{{a:%s}}" % key, " is-active" if key == active else "")
    return "<!-- LAYOUT:HEADER:START -->\n  " + html + "\n  <!-- LAYOUT:HEADER:END -->"


def main() -> int:
    changed = 0
    for page in sorted(ROOT.glob("*.html")):
        if page.name in SKIP:
            continue
        src = page.read_text(encoding="utf-8")
        m = NAV_RE.search(src)
        active = m.group(1) if m else ""
        out, n_h = HEADER_RE.subn(lambda _: render_header(active), src, count=1)
        footer = "<!-- LAYOUT:FOOTER:START -->\n  " + footer_tpl + "\n  <!-- LAYOUT:FOOTER:END -->"
        out, n_f = FOOTER_RE.subn(lambda _: footer, out, count=1)
        if not (n_h and n_f):
            print(f"!! {page.name}: header or footer not found", file=sys.stderr)
            continue
        if out != src:
            page.write_text(out, encoding="utf-8")
            changed += 1
            print(f"updated {page.name} (nav: {active or 'none'})")
    print(f"{changed} page(s) updated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
