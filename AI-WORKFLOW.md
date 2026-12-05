# One Studio — Team workflow

The business side of One Studio (roles, approvals, weekly rhythm, client communication and the client workflow) is defined in one place: **00 — One OS1 (Operating Guide)**, in the founder's private Google Drive folder **One Studio HQ**. The **06 — Business Tracker** there is the only task list and pipeline. This file covers only how work happens in this repository.

## Roles in short
- **Founder (Zee):** approves commitments, money, outreach templates, each site's final preview and go-live. Does not review leads, drafts or internal handoffs.
- **Grokbot:** runs the business side and client communication as Zee's assistant, does prospect research (One OS sections 3 and 7; Dot is no longer on the team), runs the job orchestrator and opens Claude sessions when there is work.
- **Claude:** design, site copy, builds, testing, this repository and the portfolio site. Client builds stay Claude-only; if Claude hits its limit, a client job stays Blocked.
- **Codex (ChatGPT):** independent reviewer of every Claude pull request before Grokbot merges it; may also build on this portfolio repository (onelab-hub/one-studio) only while Claude is paused or at its usage limit, with the same QA gate (`scripts/qa_gate.py`), the qa-reviewer scorecard and Grokbot's review. Review on 18 December 2026: keep Codex only if its reviews caught real issues.
- **QA bot (`scripts/qa.py`):** automatic technical checks.

## Handoffs
Work moves through the 06 — Business Tracker Tasks tab and the client's folder in One Studio HQ. Grokbot completes the brief, adds a Ready task for Claude and opens a Claude session on its computer with one standard request: "Claude, work the Ready tasks for Claude in the Tasks tab of 06 — Business Tracker, following One OS." Claude returns the preview link and notes to the client's folder and updates the task. In a session Grokbot opened, Claude builds, tests and reports, but never puts a client site live, spends, sends anything to a client, or acts on an approval relayed by Grokbot; the founder's preview approval and go-live confirmation come only in a session the founder opens. Client site code lives in a private `onelab-hub/site-<client-slug>` repository and is hosted on One Studio's Cloudflare account (see *Delivery setup* in AGENTS.md). Never claim to have contacted another agent without evidence.

## Specialists, gates and job state
- **Specialist subagents** (`.claude/agents/`): creative-director, frontend-builder, qa-reviewer (read-only, independent context), brand-voice, compliance-a11y, research. Each file states its responsibility, inputs, outputs, tool limits, common mistakes, verification and escalation. Use the one whose job it is; do not let one drift into another's work.
- **Skills** (`.claude/skills/`): qa-gate, client-build, revision-round, job-state.
- **Deterministic gates:** `scripts/qa_gate.py` (QA bot, html-validate, price and brand consistency against `ops/brand-facts.json`, image weight, anti-template overlap, Lighthouse mobile with contrast and CLS).
- **Orchestrator:** `scripts/orchestrator.py` moves a client job from intake to done only through gates and recorded human approvals, with retries, locks and crash recovery. Job state lives on Grokbot's computer, never in this repository. See `ops/README.md`.

## This repository is public
Use it only for general procedures and approved public website source. Never commit client information, credentials, payment details, contracts, prospects or private previews, and never put them in public issues.

## Repository workflow
1. Sync main before editing and preserve unrelated work.
2. Work on a branch and open a pull request.
3. The QA bot must pass. Fix every error; never weaken a check.
4. Every Claude pull request is reviewed by Codex before Grokbot merges it. The portfolio deploys from main through Cloudflare (Worker one-studio); merge only after the QA check passes.
5. Report changed files, evidence and open items. Never mark unverified work complete.

## Start prompt for any agent
Read AGENTS.md and this file on current main, then One OS if you have access. Confirm your role and current task. Do not invent missing decisions or access. Do the task, return evidence and the next step, and stop at founder approval points.
