#!/usr/bin/env python3
"""One Studio launch checks for a client site folder.

Usage:
  python3 check.py SITE_DIR                 run launch checks
  python3 check.py --edit OLD_FILE NEW_FILE confirm a self-edit only changed text inside EDIT spots
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

EDIT_OPEN = re.compile(r"<!-- EDIT: ([\w-]+).*?-->", re.S)
EDIT_CLOSE = "<!-- /EDIT -->"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.imgs_no_alt, self.title, self.desc, self.in_title = [], [], "", False, False
        self.comment_depth = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("a", "link") and a.get("href"):
            self.links.append(a["href"])
        if tag in ("img", "script") and a.get("src"):
            self.links.append(a["src"])
        if tag == "img" and "alt" not in a:
            self.imgs_no_alt.append(a.get("src", "?"))
        if tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.desc = True
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def edit_spots(text):
    """Return (problems, spots) where spots maps name -> list of inner texts."""
    problems, spots, pos = [], {}, 0
    while True:
        m = EDIT_OPEN.search(text, pos)
        if not m:
            break
        end = text.find(EDIT_CLOSE, m.end())
        nxt = EDIT_OPEN.search(text, m.end())
        if end == -1 or (nxt and nxt.start() < end):
            problems.append(f"EDIT: {m.group(1)} has no matching <!-- /EDIT -->")
            pos = m.end()
            continue
        spots.setdefault(m.group(1), []).append(text[m.end():end])
        pos = end + len(EDIT_CLOSE)
    if text.count(EDIT_CLOSE) != sum(len(v) for v in spots.values()):
        problems.append("unmatched <!-- /EDIT --> marker")
    return problems, spots


def check_site(site):
    site = Path(site)
    fails, warns = [], []
    pages = sorted(site.glob("*.html"))
    if not (site / "index.html").exists():
        fails.append("index.html missing")
    seen_spots = {}
    for page in pages:
        text = page.read_text(encoding="utf-8")
        name = page.name
        visible = re.sub(r"<!--.*?-->", "", text, flags=re.S)
        if "{{" in visible:
            fails.append(f"{name}: placeholders left: " + ", ".join(sorted(set(re.findall(r"\{\{[^}]{0,40}\}\}", visible)))[:5]))
        if 'name="robots" content="noindex' in visible and name not in ("privacy.html", "thanks.html"):
            warns.append(f"{name}: noindex still on (remove at launch)")
        p = Page()
        p.feed(visible)
        if not p.title.strip():
            fails.append(f"{name}: no <title>")
        if not p.desc and name not in ("thanks.html", "privacy.html"):
            warns.append(f"{name}: no meta description")
        for src in p.imgs_no_alt:
            fails.append(f"{name}: image without alt: {src}")
        for href in p.links:
            if re.match(r"^(https?:|mailto:|tel:|#|data:)", href):
                continue
            target = href.split("#")[0].split("?")[0]
            if target and not (site / target).exists():
                fails.append(f"{name}: broken link: {href}")
        probs, spots = edit_spots(text)
        fails += [f"{name}: {x}" for x in probs]
        for k in spots:
            if k != "business-details":
                seen_spots.setdefault(k, []).append(name)
    for k, files in seen_spots.items():
        if len(files) > 1:
            fails.append(f"EDIT: {k} appears in more than one page ({', '.join(files)}); each fact lives in one place")
    for k in ("hours", "contact", "address"):
        if k not in seen_spots:
            warns.append(f"no EDIT: {k} spot found")
    return fails, warns


def check_edit(old, new):
    a, b = Path(old).read_text(encoding="utf-8"), Path(new).read_text(encoding="utf-8")
    pa, sa = edit_spots(a)
    pb, sb = edit_spots(b)
    if pa or pb:
        return pa + pb
    strip = lambda t: re.sub(r"(<!-- EDIT: [\w-]+.*?-->).*?(<!-- /EDIT -->)", r"\1\2", t, flags=re.S)
    problems = []
    if strip(a) != strip(b):
        problems.append("text OUTSIDE the EDIT spots changed: undo and try again")
    if set(sa) != set(sb):
        problems.append("EDIT markers were added or removed")
    return problems


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "--edit":
        problems = check_edit(sys.argv[2], sys.argv[3])
        print("\n".join("FAIL " + x for x in problems) or "OK: only text inside EDIT spots changed")
        sys.exit(1 if problems else 0)
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    fails, warns = check_site(sys.argv[1])
    for w in warns:
        print("WARN", w)
    for f in fails:
        print("FAIL", f)
    print(f"{len(fails)} failures, {len(warns)} warnings")
    sys.exit(1 if fails else 0)
