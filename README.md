# ouroboros-harness

> **A closed, verifiable autonomous-coding loop for Claude Code.**
> The verifier lives *inside* the loop — red can't be committed by accident.

Most Claude Code hook setups stop at lint/format. This one wires a **verifier into the
loop as a hard gate**: a small task is picked, worked, and **only commits when the fast
checks pass AND a reviewer sub-agent has signed off**. Run it overnight and a broken
change never lands as a commit.

```
PICK ──► WORK ──► VERIFY ──► CLOSE ──► LOOP
 │                  │           │
 │            fast inner +   green → commit (gate-enforced)
 │            full outer     red  → revert + record SKIP
 └─ one bounded task         (never commit red)
```

## Why this exists

| Problem | Typical hook setup | ouroboros-harness |
|---|---|---|
| AI commits broken code overnight | lint catches syntax, not logic | **verifier-receipt gate** blocks live-src commits with no fresh review |
| "Looks good" ≠ verified | manual QA | reviewer sub-agent + 2-stage test gate |
| Architecture drifts mid-build | none | `/spec-driven` ambiguity gate locks intent before code |
| Model forgets the rules | re-stated each session | `SessionStart` hook injects governing principles turn 1 |

## What's inside

- **Hooks** (`hooks/`) — `governing-principles` (SessionStart), `open-tasks` (UserPromptSubmit),
  `guard-destructive` + `guard-secrets` (PreToolUse), `syntax-check` + `verify-due` (PostToolUse).
- **Scripts** (`scripts/dev/`) — `verify-fast` (fast inner gate), `verifier-receipt` (the SSOT
  for the commit-gate; the moat).
- **Agents** (`.claude/agents/`) — `senior-code-reviewer` (clears the commit gate),
  `qa-verifier` (independent adversarial QA, separate loop).
- **Skills** (`.claude/skills/`) — `dev-loop`, `spec-driven`, plus `explore-codebase`,
  `debug-issue`, `refactor-safely`, `review-changes`.
- **Commands** (`.claude/commands/`) — `/dev-loop`, `/spec-driven`.

## Install

```bash
git clone https://github.com/<you>/ouroboros-harness
cd ouroboros-harness
./install.sh /path/to/your/project
# restart Claude Code
```

The installer **merges** hooks into an existing `.claude/settings.json` (never clobbers),
copies the agents/skills/commands, and installs a `pre-commit` green gate.

## Configure (zero-config defaults)

| Knob | Where | Default |
|---|---|---|
| Test command | `.harness.json` `{"test_cmd": "..."}` or `HARNESS_TEST_CMD` | auto: `npm test` if present |
| Verifier gate | `HARNESS_VERIFIER_GATE` | `block` (`warn` / `0` to soften) |
| Task file | `HARNESS_TASKS_FILE` | auto: `.agent/TASKS.md` → `TASKS.md` |
| Principles | `PRINCIPLES.md` or `HARNESS_PRINCIPLES_FILE` | built-in defaults |

## The honest ceiling

The reviewer receipt is **model-written**. It proves "a review-shaped receipt exists and is
fresh for this turn" — NOT that a real review happened or was sound. The value: skipping the
verifier becomes an **explicit act** (fake the receipt, or `git commit --no-verify`), never a
silent omission. Treat it as an audit breadcrumb, not proof of quality. A rubber-stamp defeats
the loop — the reviewer agent is instructed to be rigorous.

## Credits

Generalized from a private financial-research agent OS's self-development harness. Inspired by
the spec-first philosophy of [Q00/ouroboros](https://github.com/Q00/ouroboros), the hook
lifecycle catalog in [disler/claude-code-hooks-mastery](https://github.com/disler/claude-code-hooks-mastery),
and Anthropic's [claude-code-security-review](https://github.com/anthropics/claude-code-security-review).

## License

MIT
