#!/usr/bin/env python3
"""One Studio QA bot: static checks that keep a site working and findable.

Usage:
  python3 scripts/qa.py [SITE_DIR]            # preview mode (default: repo root)
  python3 scripts/qa.py --launch SITE_DIR     # launch mode: also blocks noindex,
                                              # missing canonical, robots.txt, sitemap.xml

Exit code 1 if any ERROR is found. WARN lines never fail the run.
Standard library only, so it runs anywhere Python 3.8+ runs.
"""
import argparse
import os
import re
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

SKIP_DIRS = {".git", ".github", "node_modules", "review", "studies", "portfolio-preview", "scripts"}
IMAGE_EXT = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")
MAX_IMAGE_KB = 300  # same limit as ops/brand-facts.json thresholds.max_image_kb
EXTERNAL = ("http://", "https://", "//", "mailto:", "tel:", "sms:", "javascript:", "data:")


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.title = ""
        self._in_title = False
        self.meta = {}
        self.canonical = None
        self.links = []  # (attr, url, line)
        self.ids = set()
        self.imgs_no_alt = []
        self.tel_links = []
        self.empty_links = []
        self.demo_booking = []  # sample-site booking buttons (placeholder dialog)
        self._a_stack = []
        self.h1_lines = []
        self.imgs_unsized = []
        self.style_switch = False  # "One ___" samples show one style (and one h1) at a time
        self.inline_css = ""
        self.css_links = []
        self._in_style = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        if "id" in a and a["id"]:
            self.ids.add(a["id"])
        if tag == "a" and a.get("name"):
            self.ids.add(a["name"])
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "title":
            self._in_title = True
        elif tag == "meta":
            key = (a.get("name") or a.get("property") or "").lower()
            if key:
                self.meta[key] = a.get("content") or ""
        elif tag == "link":
            rel = (a.get("rel") or "").lower().split()
            if "canonical" in rel:
                self.canonical = a.get("href")
            if a.get("href") and not {"preconnect", "dns-prefetch", "canonical"} & set(rel):
                self.links.append(("href", a["href"], line))
        elif tag == "img":
            if "alt" not in a:
                self.imgs_no_alt.append((a.get("src", "?"), line))
            if not a.get("width") or not a.get("height"):
                self.imgs_unsized.append((a.get("src", "?"), line))
        elif tag == "h1":
            self.h1_lines.append(line)
        elif tag == "style":
            self._in_style = True
        if "os-switch" in (a.get("class") or "").split():
            self.style_switch = True
        if tag == "link" and "stylesheet" in (a.get("rel") or "").lower().split() and a.get("href"):
            self.css_links.append(a["href"])
        if tag == "a":
            href = a.get("href")
            if href is not None:
                if "data-book" in a:
                    self.demo_booking.append((href, line))
                else:
                    self.links.append(("href", href, line))
                if href.lower().startswith("tel:"):
                    self.tel_links.append((href, line))
            self._a_stack.append([href, line, bool(a.get("aria-label") or a.get("title")), False])
        for attr in ("src", "poster"):
            if tag != "a" and a.get(attr):
                self.links.append((attr, a[attr], line))
        if tag in ("img", "svg") and self._a_stack:
            self._a_stack[-1][3] = True
        if tag == "source" and a.get("srcset"):
            for part in a["srcset"].split(","):
                url = part.strip().split(" ")[0]
                if url:
                    self.links.append(("srcset", url, line))
        if tag == "img" and a.get("srcset"):
            for part in a["srcset"].split(","):
                url = part.strip().split(" ")[0]
                if url:
                    self.links.append(("srcset", url, line))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "style":
            self._in_style = False
        elif tag == "a" and self._a_stack:
            href, line, labelled, has_content = self._a_stack.pop()
            if href is not None and not labelled and not has_content:
                self.empty_links.append((href, line))

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_style:
            self.inline_css += data
        if self._a_stack and data.strip():
            self._a_stack[-1][3] = True


def html_files(root):
    for d, dirs, files in os.walk(root):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
        for f in sorted(files):
            if f.endswith(".html"):
                yield os.path.join(d, f)


def resolve(page_path, url, root):
    """Return (local_path, fragment) for an internal URL, or None if external."""
    if not url or url.startswith(EXTERNAL):
        return None
    parts = urlsplit(url)
    path = unquote(parts.path)
    if not path:
        return (page_path, parts.fragment)
    base = root if path.startswith("/") else os.path.dirname(page_path)
    target = os.path.normpath(os.path.join(base, path.lstrip("/")))
    if path.endswith("/") or os.path.isdir(target):
        target = os.path.join(target, "index.html")
    return (target, parts.fragment)


ANIM_RE = re.compile(r"@keyframes|(?<![-\w])animation(?:-name)?\s*:\s*(?!\s|none\b)[^;}]+", re.I)


def css_animates_without_reduced_motion(css):
    """True if the CSS animates but never mentions prefers-reduced-motion."""
    return bool(ANIM_RE.search(css)) and "prefers-reduced-motion" not in css


def check(root, launch):
    errors, warns = [], []
    pages, titles = {}, {}
    root = os.path.abspath(root)

    def rel(p):
        return os.path.relpath(p, root)

    for path in html_files(root):
        p = Page()
        with open(path, encoding="utf-8", errors="replace") as fh:
            text = fh.read()
        try:
            p.feed(text)
        except Exception as exc:  # malformed HTML should not crash the bot
            errors.append(f"{rel(path)}: could not parse HTML ({exc})")
            continue
        pages[path] = (p, text)

    for path, (p, text) in pages.items():
        r = rel(path)
        robots = p.meta.get("robots", "").lower()
        # Basics every page needs to work and be findable
        if not p.lang:
            errors.append(f"{r}: <html> has no lang attribute")
        if not p.title.strip():
            errors.append(f"{r}: missing <title>")
        else:
            titles.setdefault(p.title.strip(), []).append(r)
        if not p.meta.get("description", "").strip():
            errors.append(f"{r}: missing meta description")
        if "width=device-width" not in p.meta.get("viewport", ""):
            errors.append(f"{r}: missing mobile viewport meta tag")
        for src, line in p.imgs_no_alt:
            errors.append(f"{r}:{line}: image has no alt text ({src})")
        for src, line in p.imgs_unsized:
            warns.append(f"{r}:{line}: image has no width/height, so the page can jump while it loads ({src})")
        if len(p.h1_lines) > 1 and not p.style_switch:
            warns.append(f"{r}: {len(p.h1_lines)} <h1> headings (lines {', '.join(map(str, p.h1_lines))}); use one per page")
        if css_animates_without_reduced_motion(p.inline_css):
            warns.append(f"{r}: inline CSS animates but has no prefers-reduced-motion rule")
        for href, line in p.empty_links:
            errors.append(f"{r}:{line}: link has no text or label ({href})")
        for href, line in p.tel_links:
            if len(re.sub(r"\D", "", href)) < 10:
                errors.append(f"{r}:{line}: phone link looks incomplete ({href})")
        for href, line in p.demo_booking:
            if launch:
                errors.append(f"{r}:{line}: booking button is still a sample placeholder ({href}); link the client's real booking page")
        if p.demo_booking and not launch:
            warns.append(f"{r}: {len(p.demo_booking)} sample booking button(s) — must point to the real booking app before launch")
        # Client edit markers must stay paired
        opens = len(re.findall(r"<!--\s*EDIT:", text))
        closes = len(re.findall(r"<!--\s*/EDIT\s*-->", text))
        if opens != closes:
            errors.append(f"{r}: EDIT markers unbalanced ({opens} open, {closes} close)")
        # Search visibility
        if "noindex" in robots:
            (errors if launch else warns).append(
                f"{r}: noindex is set{' (must be removed for launch)' if launch else ' (fine for previews)'}")
        if launch and not p.canonical:
            errors.append(f"{r}: missing canonical link (needed for launch)")
        # Links and assets
        for attr, url, line in p.links:
            res = resolve(path, url.strip(), root)
            if res is None:
                continue
            target, frag = res
            if not os.path.exists(target):
                errors.append(f"{r}:{line}: broken {attr} -> {url}")
                continue
            if frag and target.endswith(".html") and target in pages:
                if frag not in pages[target][0].ids and frag != "top":
                    errors.append(f"{r}:{line}: anchor #{frag} not found in {rel(target)}")

    # Stylesheets: animation needs a reduced-motion rule (in the same file or the page's other CSS)
    css_text = {}
    for d, dirs, files in os.walk(root):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
        for f in sorted(files):
            fp = os.path.join(d, f)
            if f.endswith(".css"):
                with open(fp, encoding="utf-8", errors="replace") as fh:
                    css_text[fp] = fh.read()
            elif f.lower().endswith(IMAGE_EXT):
                kb = os.path.getsize(fp) / 1024
                if kb > MAX_IMAGE_KB:
                    warns.append(f"{rel(fp)}: image is {kb:.0f} KB (limit {MAX_IMAGE_KB} KB); compress or resize it")
    for path, (p, text) in pages.items():
        linked = []
        for href in p.css_links:
            res = resolve(path, href.strip(), root)
            if res and res[0] in css_text:
                linked.append(res[0])
        all_css = p.inline_css + "".join(css_text[c] for c in linked)
        for c in linked:
            if css_animates_without_reduced_motion(css_text[c]) and "prefers-reduced-motion" not in all_css:
                warns.append(f"{rel(path)}: {rel(c)} animates but no stylesheet on the page has a prefers-reduced-motion rule")

    for title, where in titles.items():
        if len(where) > 1:
            warns.append(f"duplicate <title> '{title}' on: {', '.join(where)}")

    # Redirects (Cloudflare Pages / Netlify _redirects format)
    redirects = os.path.join(root, "_redirects")
    if os.path.exists(redirects):
        with open(redirects, encoding="utf-8") as fh:
            for n, line in enumerate(fh, 1):
                line = line.split("#", 1)[0].strip()
                if not line:
                    continue
                bits = line.split()
                if len(bits) < 2:
                    errors.append(f"_redirects:{n}: needs 'from to [code]'")
                    continue
                code = bits[2] if len(bits) > 2 else "302"
                if code not in ("301", "308"):
                    warns.append(f"_redirects:{n}: {code} redirect; use 301 for moved pages so search ranking carries over")
                dest = bits[1]
                if not dest.startswith(EXTERNAL) and "*" not in dest and ":" not in dest:
                    t = resolve(os.path.join(root, "index.html"), dest, root)
                    if t and not os.path.exists(t[0]):
                        errors.append(f"_redirects:{n}: destination does not exist ({dest})")

    if launch:
        for f in ("robots.txt", "sitemap.xml"):
            if not os.path.exists(os.path.join(root, f)):
                errors.append(f"missing {f} (needed for launch)")
        robots_txt = os.path.join(root, "robots.txt")
        if os.path.exists(robots_txt):
            with open(robots_txt, encoding="utf-8") as fh:
                body = fh.read()
            if re.search(r"(?im)^\s*disallow:\s*/\s*$", body):
                errors.append("robots.txt blocks the whole site (Disallow: /)")

    return len(pages), errors, warns


def main():
    ap = argparse.ArgumentParser(description="One Studio QA bot")
    ap.add_argument("site", nargs="?", default=".")
    ap.add_argument("--launch", action="store_true", help="apply go-live checks")
    args = ap.parse_args()
    if not os.path.isdir(args.site):
        print(f"ERROR: {args.site} is not a folder")
        return 1
    count, errors, warns = check(args.site, args.launch)
    mode = "LAUNCH" if args.launch else "PREVIEW"
    print(f"One Studio QA — {mode} checks on {args.site} ({count} pages)")
    for w in warns:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print(f"Result: {'FAIL' if errors else 'PASS'} — {len(errors)} errors, {len(warns)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
