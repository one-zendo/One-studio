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
