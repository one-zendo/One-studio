# One Studio — Team workflow

The business side of One Studio (roles, approvals, weekly rhythm, client communication and the client workflow) is defined in one place: **00 — Start Here: One Studio Operating Guide**, in the founder's private Google Drive folder **One Studio HQ**. The **06 — Business Tracker** there is the only task list and pipeline. This file covers only how work happens in this repository.

## Roles in short
- **Founder (Zee):** approves commitments, money and go-live.
- **Grokbot:** runs the business side and client communication as Zee's assistant.
- **Claude:** design, site copy, builds, testing, this repository and the portfolio site.
- **QA bot (`scripts/qa.py`):** automatic technical checks.

## Handoffs
Grokbot and Claude are not connected to each other. Work moves through the client's folder in One Studio HQ: Grokbot completes the brief there, the founder starts a Claude session with it, and Claude returns the preview link and notes to the same folder. Client site code lives in a private `onelab-hub/site-<client-slug>` repository during the build and moves to the client's own GitHub account at launch (see *Delivery setup* in AGENTS.md). Never claim to have contacted another agent without evidence.

## This repository is public
Use it only for general procedures and approved public website source. Never commit client information, credentials, payment details, contracts, prospects or private previews, and never put them in public issues.

## Repository workflow
1. Sync main before editing and preserve unrelated work.
2. Work on a branch and open a pull request.
3. The QA bot must pass. Fix every error; never weaken a check.
4. Claude may merge its own pull requests. The portfolio deploys from main and stops if QA fails.
5. Report changed files, evidence and open items. Never mark unverified work complete.

## Start prompt for any agent
Read AGENTS.md and this file on current main, then the Start Here guide if you have access. Confirm your role and current task. Do not invent missing decisions or access. Do the task, return evidence and the next step, and stop at founder approval points.
