#!/usr/bin/env python3
"""One Studio QA gate: deterministic checks that decide whether a site may move to the next stage.

Usage:
  python3 scripts/qa_gate.py <site_dir> [--mode preview|independent|launch] [--json out.json]
         [--samples work] [--no-lighthouse]

Modes
  preview      QA bot (scripts/qa.py) + HTML validation + price/brand consistency + image weight
  independent  preview checks + Lighthouse mobile (perf/a11y/best-practices, contrast, CLS) + anti-template
  launch       independent checks + scripts/qa.py --launch (noindex removed, canonical, robots, sitemap)

Exit code 0 = PASS, 1 = FAIL, 2 = could not run (tooling problem; treat as FAIL, never as PASS).
Every check writes a line into the JSON report so the orchestrator can log exactly why a gate failed.
Free tools only: python3, npx html-validate, npx lighthouse, local Chrome.
"""
import argparse, json, os, re, shutil, socket, subprocess, sys, threading, time
import http.server, functools

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FACTS = json.load(open(os.path.join(ROOT, "ops", "brand-facts.json")))
TH = FACTS["thresholds"]


def html_files(site):
    for d, _, fs in os.walk(site):
        for f in fs:
            if f.endswith(".html"):
                yield os.path.join(d, f)


def visible_text(html):
    html = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", html)
    html = re.sub(r"(?s)<!--.*?-->", " ", html)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))


def check_qa_bot(site, launch=False):
    cmd = [sys.executable, os.path.join(ROOT, "scripts", "qa.py"), site] + (["--launch"] if launch else [])
    r = subprocess.run(cmd, capture_output=True, text=True)
    errs = [l for l in r.stdout.splitlines() if l.startswith("ERROR")]
    return {"check": "qa_bot" + ("_launch" if launch else ""), "pass": r.returncode == 0, "detail": errs[:20] or r.stdout.strip().splitlines()[-1:]}


def check_html_validate(site):
    if not shutil.which("npx"):
        return {"check": "html_validate", "pass": False, "tooling_error": True, "detail": ["npx not found"]}
    cfg = os.path.join(ROOT, "ops", "htmlvalidate.json")
    files = list(html_files(site))
    r = subprocess.run(["npx", "-y", "html-validate@8", "--config", cfg, "--formatter", "json"] + files,
                       capture_output=True, text=True, timeout=300)
    try:
        data = json.loads(r.stdout or "[]")
    except json.JSONDecodeError:
        return {"check": "html_validate", "pass": False, "tooling_error": True, "detail": [r.stderr[-300:]]}
    msgs = []
    for f in data:
        for m in f.get("messages", []):
            if m.get("severity") == 2:
                msgs.append(f"{os.path.relpath(f['filePath'], site)}:{m.get('line')} {m.get('ruleId')}: {m.get('message')}")
    return {"check": "html_validate", "pass": not msgs, "detail": msgs[:25]}


def check_prices_and_brand(site):
    allowed = set(FACTS["allowed_cad_amounts"])
    bad, warn = [], []
    for p in html_files(site):
        t = visible_text(open(p, encoding="utf-8", errors="replace").read())
        for m in re.finditer(r"(?:CA\$|C\$|\$)\s?(\d{1,3}(?:,\d{3})*|\d+)(?:\.\d\d)?", t):
            v = int(m.group(1).replace(",", ""))
            if v and v not in allowed and ("CA$" in m.group(0) or "C$" in m.group(0)):
                bad.append(f"{os.path.relpath(p, site)}: price {m.group(0)} is not in 01 (allowed {sorted(allowed)})")
        low = t.lower()
        for ph in FACTS["banned_phrases"]:
            if ph.lower() in low:
                bad.append(f"{os.path.relpath(p, site)}: banned phrase '{ph}'")
        for ph in FACTS.get("voice_warnings", []):
            if ph.lower() in low:
                warn.append(f"{os.path.relpath(p, site)}: voice warning '{ph}' (07 Founder Voice)")
    return {"check": "price_brand_consistency", "pass": not bad, "detail": bad[:25], "warnings": warn[:10]}


def check_image_weight(site):
    big = []
    for d, _, fs in os.walk(site):
        for f in fs:
            if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")) and "/review/" not in d + "/":
                kb = os.path.getsize(os.path.join(d, f)) / 1024
                if kb > TH["max_image_kb"]:
                    big.append(f"{os.path.relpath(os.path.join(d, f), site)}: {kb:.0f} KB > {TH['max_image_kb']} KB")
    return {"check": "image_weight", "pass": not big, "detail": big}


def shingles(text, n=5):
    w = re.findall(r"[a-z0-9']+", text.lower())
    return {" ".join(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}


def check_anti_template(site, samples_dir):
    """Fails when the candidate's visible text overlaps a portfolio sample too much (Guide sec 11: never rename a sample)."""
    cand = shingles(" ".join(visible_text(open(p, encoding="utf-8", errors="replace").read()) for p in html_files(site)))
    if not cand:
        return {"check": "anti_template", "pass": False, "detail": ["no visible text"]}
    worst = (0.0, "none")
    if os.path.isdir(samples_dir):
        for s in sorted(os.listdir(samples_dir)):
            sp = os.path.join(samples_dir, s)
            if not os.path.isdir(sp) or os.path.abspath(sp) == os.path.abspath(site):
                continue
            ref = shingles(" ".join(visible_text(open(p, encoding="utf-8", errors="replace").read()) for p in html_files(sp)))
            if ref:
                sim = len(cand & ref) / min(len(cand), len(ref))
                if sim > worst[0]:
                    worst = (sim, s)
    ok = worst[0] <= TH["max_template_similarity"]
    return {"check": "anti_template", "pass": ok, "detail": [f"max text overlap {worst[0]:.2f} with work/{worst[1]} (limit {TH['max_template_similarity']})"]}


def _serve(site):
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k):
            pass
    handler = functools.partial(Quiet, directory=site)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def check_lighthouse(site, pages=3):
    if not shutil.which("npx"):
        return {"check": "lighthouse", "pass": False, "tooling_error": True, "detail": ["npx not found"]}
    httpd, port = _serve(site)
    rel = sorted(os.path.relpath(p, site) for p in html_files(site))
    rel = (["index.html"] if "index.html" in rel else []) + [r for r in rel if r != "index.html"]
    fails, scores = [], {}
    try:
        for r in rel[:pages]:
            out = f"/tmp/lh-{os.getpid()}-{abs(hash(r))}.json"
            cmd = ["npx", "-y", "lighthouse@12", f"http://127.0.0.1:{port}/{r}", "--quiet", "--form-factor=mobile",
                   "--only-categories=performance,accessibility,best-practices", "--output=json", f"--output-path={out}",
                   "--chrome-flags=--headless=new --no-sandbox"]
            p = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
            if p.returncode != 0 or not os.path.exists(out):
                return {"check": "lighthouse", "pass": False, "tooling_error": True, "detail": [p.stderr[-300:]]}
            d = json.load(open(out)); os.remove(out)
            sc = {k: round(v["score"] * 100) for k, v in d["categories"].items()}
            cls = d["audits"]["cumulative-layout-shift"]["numericValue"]
            contrast = d["audits"]["color-contrast"].get("details", {}).get("items", []) if d["audits"]["color-contrast"].get("score") != 1 else []
            scores[r] = dict(sc, cls=round(cls, 3), contrast_failures=len(contrast))
            for k, lim in TH["lighthouse_mobile"].items():
                if sc.get(k, 0) < lim:
                    fails.append(f"{r}: {k} {sc.get(k)} < {lim}")
            if cls > TH["max_cls"]:
                fails.append(f"{r}: CLS {cls:.3f} > {TH['max_cls']}")
            if len(contrast) > TH["max_contrast_failures"]:
                fails.append(f"{r}: {len(contrast)} colour-contrast failures (WCAG 1.4.3)")
    finally:
        httpd.shutdown()
    return {"check": "lighthouse", "pass": not fails, "detail": fails, "scores": scores}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("site")
    ap.add_argument("--mode", choices=["preview", "independent", "launch"], default="preview")
    ap.add_argument("--json")
    ap.add_argument("--samples", default=os.path.join(ROOT, "work"))
    ap.add_argument("--no-lighthouse", action="store_true")
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    if not os.path.isdir(site):
        print(f"ERROR {site} is not a folder"); sys.exit(2)
    checks = [check_qa_bot(site), check_html_validate(site), check_prices_and_brand(site), check_image_weight(site)]
    if a.mode in ("independent", "launch"):
        checks.append(check_anti_template(site, a.samples))
        if not a.no_lighthouse:
            checks.append(check_lighthouse(site))
    if a.mode == "launch":
        checks.append(check_qa_bot(site, launch=True))
    tooling = any(c.get("tooling_error") for c in checks)
    ok = all(c["pass"] for c in checks)
    report = {"site": site, "mode": a.mode, "result": "PASS" if ok else ("ERROR" if tooling else "FAIL"),
              "time": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "checks": checks}
    for c in checks:
        print(f"{'PASS' if c['pass'] else 'FAIL'}  {c['check']}" + ("" if c["pass"] else "  " + "; ".join(map(str, c["detail"][:3]))))
    print(f"Result: {report['result']} ({a.mode})")
    if a.json:
        json.dump(report, open(a.json, "w"), indent=2)
    sys.exit(0 if ok else (2 if tooling else 1))


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:  # a crashing gate is a tooling error (exit 2), never a PASS
        print(f"ERROR gate crashed: {e!r}"); sys.exit(2)
