---
name: revision-round
description: Apply a client revision request or consolidated major revision round under the signed scope and One OS. Use when a job returns to building with revisions/round-N.md.
---
# Revision round

1. Read `revisions/round-N.md` from Grokbot. For Starter, check the first private preview date, request date, written approval and signed scope. Unlimited minor requests and up to two consolidated major design rounds are included when requested within 14 calendar days of the first preview and before final approval. Count only major rounds toward the two-round limit; finish timely requests even after the window. Other packages follow the signed allowance. Quote late, excess or out-of-scope requests through Grokbot before work.
2. Split items: in scope (change to agreed pages/content) vs out of scope (new pages, features). Out-of-scope items go back to Grokbot, not into the build. Studio mistakes are fixed free and don't count as a round.
3. Make in-scope changes with the frontend-builder subagent; record each item → file in `build-notes.md`.
4. Run the qa-gate skill (preview) to PASS, then `orchestrator.py run <id>`.
