# One Studio ops: job state, gates and the orchestrator

Layer 1 (Directives) = Operating Guide v4.1 on Drive + `AGENTS.md`, `DESIGN-PRINCIPLE.md`, `.claude/agents/*`, `.claude/skills/*`, `ops/brand-facts.json`.
Layer 2 (Orchestration) = `scripts/orchestrator.py` run by Grokbot on its computer, state in `$OSOPS_HOME` (private; `ops/jobs/` is git-ignored so no client data ever lands in this public repo).
Layer 3 (Execution) = Claude Code subagents + deterministic scripts (`scripts/qa_gate.py`, `scripts/qa.py`).

## Pipeline and gates
| From → To | Gate | Kind |
|---|---|---|
| intake → brief_ready | brief_complete: required fields present, no MISSING | script |
| brief_ready → building | contract_and_deposit: approvals/agreement + approvals/deposit | Zee (human) |
| building → self_qa | build_exists (dispatches Claude if `OSOPS_BUILDER=claude`; usage limit → Blocked) | script |
| self_qa → independent_qa | qa_gate --mode preview | script |
| independent_qa → founder_review | qa_gate --mode independent (Lighthouse, contrast, anti-template) | script (+ qa-reviewer scorecard) |
| founder_review → client_review | approvals/founder | Zee |
| client_review → balance_due | approvals/client (or `revise` → back to building; max 2 rounds, 3rd → needs_founder) | client |
| balance_due → launch_qa | approvals/balance | Zee |
| launch_qa → ready_to_launch | qa_gate --mode launch | script |
| ready_to_launch → done | approvals/golive. The orchestrator never deploys. | Zee |

## state.json
`id, created, updated, state, status, last_good_state, site, resource, attempts{gate:n}, revision_rounds, history[], failure_reason, blocked, simulation, in_flight?`

## Reliability
- Atomic writes (temp file + rename). Append-only `log.jsonl`.
- Locks: `locks/<resource>.lock` created with O_EXCL; a second job on the same resource gets `lock_conflict` and `waiting_lock`. Locks are released when humans review.
- Retries: a failing gate is retried up to 3 attempts (`OSOPS_MAX_ATTEMPTS`), then `failed` with the reason.
- Crash recovery: `in_flight` is saved before a gate runs; `resume` returns to `last_good_state` and frees the job's own lock if its process is dead.
- A gate that crashes or whose tooling fails counts as FAIL, never PASS.
