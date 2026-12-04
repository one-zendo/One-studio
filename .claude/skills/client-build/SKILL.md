---
name: client-build
description: The end-to-end procedure for building one client site under the orchestrator - direction, build, self-QA, hand-off. Use when Grokbot opens a session for a job in state brief_ready or building.
---
# Client build

Preconditions (the orchestrator enforces them; check anyway): agreement accepted and deposit verified by Zee (`approvals/agreement.json`, `approvals/deposit.json`). If either is missing, stop.

1. `python3 scripts/orchestrator.py status <id>`: confirm state is `building` and note `site`.
2. Use the **creative-director** subagent → `direction.md` (anti-template note required).
3. Use the **brand-voice** subagent → `copy.md` from verified brief facts.
4. Use the **frontend-builder** subagent → site in `site`, `build-notes.md`.
5. Run the `qa-gate` skill in `preview` mode until PASS (max 3 attempts, then stop and explain).
6. `python3 scripts/orchestrator.py run <id>`: the orchestrator runs preview and independent gates itself.
7. If it stops at `founder_review`, use the **qa-reviewer** subagent and save its scorecard to `reports/`. Done: Zee reviews next. Never mark Zee's approval yourself.

Never: push to main, deploy, email, edit the Guide/agreements/01, put client data in the public repo.
