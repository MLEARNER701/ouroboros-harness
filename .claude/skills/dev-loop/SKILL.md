---
name: dev-loop
description: A small, verifiable, CLOSED development loop for autonomous coding — PICK (one bounded task) → WORK → VERIFY (2-stage: fast inner + full outer gate) → CLOSE (commit only when green; revert on red) → LOOP. The verifier is the oracle and the moat. Use when running multiple bounded units of work, especially self-driven or overnight. /dev-loop
allowed-tools: Bash, Read, Edit, Write, Grep, Glob, Agent, Skill
---

# /dev-loop — small, verifiable, closed loop for autonomous coding

> The core idea: **a verifier in the loop, made physical.** Red cannot be committed
> by accident. The model picks bounded work, does it, must pass a 2-stage gate, and
> only then commits. On red it reverts and moves on — never a broken commit.

## When
When developing a repo as **many bounded units** (especially self-driven / overnight).
For a single tiny fix, this is overkill — just code.

## One iteration = PICK → WORK → VERIFY → CLOSE → LOOP

### 0. FRESH (every iteration — no memory residue)
Re-read state from DISK, not memory: your task file (e.g. `TASKS.md`), recent commit
log (`git log -15`), and any project state docs. Don't trust the previous iteration's
in-context summary.

### 1. PICK (human-seeded; do NOT invent tasks)
Take ONE bounded task from the OPEN list. You may **triage priority** (what first) but
do NOT invent new tasks — bounded + verifiable is the whole point. Nothing open ⇒ idle/stop.

### 2. WORK
- Small (<10 lines, single file, no schema/prompt/rule change) = just code.
- Big (new module, schema, core loop, public contract) = run `/spec-driven` first
  (ambiguity gate → specify → plan → tasks → implement).
- Touching correctness-critical logic = wrap in a verify loop (spawn a reviewer agent).

### 3. VERIFY (2-stage — the verifier is the pass/fail oracle)
- **inner (seconds, every change)**: `node scripts/dev/verify-fast.mjs` — `node --check`
  on changed files + scoped tests. exit≠0 ⇒ fix immediately (before paying for full run).
- **outer gate (just before commit)**: full test suite green + (big change) ambiguity
  gate clear + (critical logic) a reviewer sub-agent passes AND writes a verifier receipt.

### 4. CLOSE
- **green** → Conventional Commit (one logical unit). The pre-commit hook enforces the
  receipt gate: live source staged with no fresh reviewer receipt is BLOCKED.
- **red** → **ONE fix attempt**. Still red ⇒ `git revert`/checkout that change, record a
  SKIP reason in a decisions doc, move to next task. **Never commit red.** (1-attempt cap
  prevents infinite fix loops.)

### 5. LOOP
Record what's done + what's next (handoff), then continue from §0 fresh, or stop if the
session budget is exhausted.

## HARD RAILS (invariant)
- Fixed branch · **no push** (owner-manual) · no secrets / no proprietary values leaked.
- **No red commits** · no destructive git (reset --hard / clean -f / rebase -i) · DB additive-only.
- Correctness core (verifier, gates) is owner-gated — read-only in autonomous/overnight runs.
- The verifier is the moat: if the test suite is slow or flaky, the loop degrades →
  keep the inner/outer 2-stage split and isolate flaky tests.

## Honest ceiling
The reviewer receipt is MODEL-WRITTEN — it proves "a reviewer-shaped receipt exists and is
fresh", NOT that a real review happened or was sound. Value: skipping the verifier becomes
an EXPLICIT act (fake receipt or `--no-verify`), not a silent omission. Treat it as an
audit breadcrumb, not proof of quality.
