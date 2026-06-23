---
description: Run the closed dev loop on one bounded task — PICK → WORK → VERIFY (fast inner + full outer) → CLOSE (green commit / revert on red). The verifier is the oracle.
---

# /dev-loop

Run one iteration of the closed development loop. Follow the `dev-loop` skill exactly.

1. **FRESH** — re-read state from disk (task file, `git log -15`, state docs). No memory residue.
2. **PICK** — one bounded OPEN task. Triage priority only; do not invent tasks.
3. **WORK** — small = just code; big = `/spec-driven` first; critical logic = wrap in review.
4. **VERIFY** —
   - inner: `node scripts/dev/verify-fast.mjs`
   - outer (pre-commit): full tests green + reviewer sub-agent passes + writes a receipt
     (`node scripts/dev/verifier-receipt.mjs write --verifier senior-code-reviewer --files <...> --note "<verdict>"`)
5. **CLOSE** — green ⇒ Conventional Commit (pre-commit hook enforces the receipt gate).
   red ⇒ ONE fix attempt, else `git revert` + record SKIP reason. Never commit red.
6. **LOOP** — record done/next, continue fresh or stop.

HARD RAILS: fixed branch, no push, no destructive git, no secrets, no red commits.
