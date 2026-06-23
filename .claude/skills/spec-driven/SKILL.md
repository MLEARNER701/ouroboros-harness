---
name: spec-driven
description: Use BEFORE any "big" architectural change — new module/worker, DB schema change, new rule, system-prompt change, new sub-agent, new external integration. Runs an ambiguity gate, then forces specify → plan → tasks → implement. Locks intent before code so the build doesn't drift.
---

# spec-driven — lock intent before code

> Most AI coding fails at the INPUT, not the output. The bottleneck is human clarity.
> This skill front-loads that clarity: surface hidden assumptions, write an immutable
> spec, then implement against it.

## When
BEFORE any "big" change: a new module/worker, a schema change, a new rule or policy, a
system-prompt change, a new sub-agent, or a new external integration. For a small,
single-file, no-contract change — skip this and just code (then `/dev-loop`).

## The workflow

### 1. AMBIGUITY GATE
List the hidden assumptions in the request as explicit questions. If anything material is
ambiguous (scope, data shape, edge behavior, success criteria), ASK — multiple-choice
where possible — and wait. **Do not code on a guess.** This is the single highest-leverage
step: a vague spec produces rework no matter how good the model is.

### 2. SPECIFY (immutable)
Write a spec file (e.g. `specs/<feature>.md`):
- **Goal** — one sentence.
- **Scope** — explicitly in / out.
- **Success criteria** — how we'll know it works (testable).
- **Constraints** — invariants that must not break.

### 3. PLAN
- Components and their responsibilities.
- Touch-points: `file:symbol` you'll add/change.
- Risks + rollback.

### 4. TASKS
Break the plan into small, ordered, individually-verifiable units.

### 5. IMPLEMENT
Execute each task via `/dev-loop` — each one suite-green before the next.

## Rule
The spec is the contract. Architecture drift = a spec that was never written. Write it first,
keep it immutable, and let code conform to it (not the other way around).
