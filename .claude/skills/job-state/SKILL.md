---
name: job-state
description: How to read and move One Studio job state safely - states, gates, locks, logs, recovery. Use whenever you touch a client job or the orchestrator reports a conflict, failure or crash.
---
# Job state

- Never edit `state.json` by hand. Use `scripts/orchestrator.py` (new / advance / run / status / resume / approve / revise / block / unblock / unlock).
- States: intake → brief_ready → building → self_qa → independent_qa → founder_review → client_review → balance_due → launch_qa → ready_to_launch → done. Each arrow has one gate (see `ops/README.md`).
- Status values: ready, running, retry, needs_human, needs_founder, waiting_lock, blocked, failed, done.
- `lock_conflict` = another job owns the same site/branch. Wait or ask Grokbot; never delete another job's lock.
- After a crash: `orchestrator.py resume <id>` returns the job to `last_good_state`, releases its own dead lock and runs again.
- `log.jsonl` is append-only evidence. Read it to explain what happened; never rewrite it.
- Human approvals (agreement, deposit, founder, client, balance, golive) are recorded only from Zee's or the client's written words, by Grokbot, with `--by` naming who said it.
