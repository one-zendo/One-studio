# One Studio — Team workflow 2.0

## Purpose and authority
Deliver original, commercially useful websites with a repeatable process, not repeatable visual templates, and grow recurring revenue. The founder approves commercial commitments, spending, contracts, payments and making a client site live. Existing design standards remain binding. No new spending without approval.

## Roles
- **Founder (Zee):** approves the weekly outreach batch, quotes outside the price list, agreements, payments, refunds, spending and go-live. Handles anything that legally needs a person.
- **Grokbot (Studio Lead):** runs the business side: prospect research, outreach drafts and approved sends, replies, quotes from the price list, client communication, project briefs, asset collection, invoices, pipeline and weekly scoreboard, review and referral requests.
- **Claude (Creative & Engineering Lead):** concepts, previews, art direction, site copy, builds, technical QA, launch checks, the portfolio site and this repository.
- **QA bot (`scripts/qa.py`):** automatic technical checks on every pull request; launch mode before any client site goes live.

One owner per task. Growth and Quality are not separate agents: research is Grokbot's job, quality is the QA bot plus Claude's rendered review plus the founder's final look. Do not add agents or tools before there is a paying client who needs them. A second opinion from another model is optional and only for a specific concern.

## Shared workspace and security
This repository is public. Use it for general procedures and approved public website source only. Keep the pipeline, client briefs, agreements, invoices, operational reports and private previews in the founder's private Google Drive folder **One Studio HQ**, which starts with **00 — Start Here: One Studio Operating Guide** (the business-side source of truth) and the **06 — Business Tracker** (the only task list and pipeline). Never commit client information, credentials, payment details, contracts, prospects or private previews here, and do not put them in public issues. Agents coordinate asynchronously; no agent may claim to have contacted or delegated to another without evidence.

## Client workflow
1. **Find** (Grokbot): qualified local businesses with a real website gap, with source and contact basis recorded.
2. **Preview** (Claude): a personalized phone-screenshot preview from the concept library.
3. **Pitch** (Grokbot): sends only the founder-approved weekly batch, CASL-compliant, with one easy next step.
4. **Close** (Grokbot + founder): scope (Schedule A), signed agreement and 50% deposit before production.
5. **Build** (Claude): from the complete project brief; follow AGENTS.md, including *Protect what already works* for any existing site.
6. **Check** (QA bot + Claude): QA passes, rendered desktop and mobile screens reviewed, `--launch` passes before go-live.
7. **Approve and launch** (client + founder): client approval, balance paid, founder approves go-live.
8. **Handover and grow** (Grokbot): filled-in HANDOVER.md, Care offer, review and referral request, portfolio permission.

## Repository workflow
Sync main before editing and preserve unrelated work. Work on a branch, open a pull request, let the QA bot pass, then merge; Claude may merge its own pull requests. The portfolio deploys from main and stops if QA fails. Never mark unverified work complete; report changed files, evidence and open items.

## Usage discipline
Reuse processes, checklists and technical foundations, never one client's visual identity for another. Batch related work, keep handoffs short, avoid repeated audits and unnecessary redesigns, and stop when acceptance criteria are met. Prioritize paid work and work that leads directly to a paying client.

## Start prompt for any agent
Read AGENTS.md and AI-WORKFLOW.md on current main. Confirm your role, current task and permitted changes. Do not invent missing decisions or access. Do the task, return evidence and the next step, and stop at founder approval points.
