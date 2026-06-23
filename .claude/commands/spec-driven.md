---
description: Before any big architectural change, run an ambiguity gate then force specify → plan → tasks → implement. Locks intent before code so the build doesn't drift.
---

# /spec-driven

Use BEFORE any "big" change: new module/worker, schema change, new rule, system-prompt
change, new sub-agent, new external integration. Follow the `spec-driven` skill.

1. **AMBIGUITY GATE** — surface hidden assumptions as explicit questions. If anything is
   ambiguous, ask (multiple-choice where possible) and wait. Do not code on a guess.
2. **SPECIFY** — write an immutable spec: goal, scope (in/out), success criteria, constraints.
3. **PLAN** — how: components, file:symbol touch-points, risks, rollback.
4. **TASKS** — break into small, verifiable, ordered units.
5. **IMPLEMENT** — execute via `/dev-loop`, each task suite-green.

The spec is the contract. Architecture drift = a spec that wasn't written. Write it first.
