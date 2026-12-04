---
name: qa-gate
description: Run One Studio's deterministic QA gate on a site folder and interpret the result. Use before saying any build, fix or revision is done, and before a site goes to independent review or launch.
---
# QA gate

1. Pick the mode: `preview` (builder self-check), `independent` (before qa-reviewer and Zee), `launch` (after balance, before go-live).
2. Run: `python3 scripts/qa_gate.py <site_dir> --mode <mode> --json <report.json>`
3. Exit 0 = PASS. Exit 1 = FAIL: fix each FAIL line, rerun. Exit 2 = tooling error: report it; never treat it as PASS.
4. Thresholds live in `ops/brand-facts.json` (Lighthouse mobile perf 90, a11y 95, best practices 95; 0 contrast failures; CLS ≤ 0.1; images ≤ 300 KB; text overlap with any sample ≤ 0.5).
5. Prices: any CA$ amount not in `allowed_cad_amounts` fails. If 01 changed, Zee updates brand-facts.json in a PR first; never "fix" a page by adding a price to the allow-list yourself.
6. Paste the printed summary into the job's build notes. Quote, don't paraphrase.

## QA bot warnings (scripts/qa.py)
WARN lines never fail a run, but treat each one as a defect to fix or explain in the build notes:
- image over 300 KB; `<img>` without width and height (layout shift);
- more than one `<h1>` on a page (pages with the sample style switch are exempt, since only one style shows at a time);
- CSS animation with no `prefers-reduced-motion` rule on the page;
- sample booking buttons and `noindex` (expected in previews, errors in launch mode).

## Launch checklist (after the balance clears, before go-live)
Automated, must PASS:
1. `python3 scripts/qa.py --launch site/` (noindex removed, canonical, robots.txt, sitemap.xml, real booking links).
2. `python3 scripts/qa_gate.py site/ --mode launch` (QA bot, html-validate, prices and brand against 01, image weight, anti-template overlap, Lighthouse mobile: Performance 90+, Accessibility 95+, Best practices 95+, 0 colour-contrast failures, CLS 0.1 or less).

Manual, record each result in the job's build notes (the scripts cannot see these):
3. axe-core (WCAG 2.1 A/AA) in a real browser at 375, 768 and 1280 px, on every page and every interaction state (menu open, details open, style or tab switches): 0 serious or critical issues.
4. Keyboard only: every link, button and form field reachable in order, focus always visible, the menu closes with Escape.
5. Reduced motion on (OS setting): no animation or smooth scrolling.
6. Real phone (iOS Safari if available): Book, Call and Directions each work in one tap; no sideways scrolling.
7. After go-live, rerun Lighthouse mobile on the live HTTPS URL (the gate measures localhost) and confirm the same thresholds; check email still works if DNS was touched.

