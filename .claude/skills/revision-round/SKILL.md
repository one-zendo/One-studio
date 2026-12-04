---
name: revision-round
description: Apply one consolidated client revision round (Starter includes up to 2). Use when a job returns to building with revisions/round-N.md.
---
# Revision round

1. Read `revisions/round-N.md` (one consolidated list from the client via Grokbot). N > 2 means stop: out-of-scope quote goes to Zee.
2. Split items: in scope (change to agreed pages/content) vs out of scope (new pages, features). Out-of-scope items go back to Grokbot, not into the build. Studio mistakes are fixed free and don't count as a round.
3. Make in-scope changes with the frontend-builder subagent; record each item → file in `build-notes.md`.
4. Run the qa-gate skill (preview) to PASS, then `orchestrator.py run <id>`.
