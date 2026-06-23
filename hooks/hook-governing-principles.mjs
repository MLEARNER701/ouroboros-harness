#!/usr/bin/env node
// hooks/hook-governing-principles.mjs — SessionStart hook.
// (ouroboros-harness — generalized)
//
// Injects the loop's governing principles at the start of every session so the
// model operates under the contract from turn 1 (instead of drifting until the
// user re-states the rules). Prints to stdout → injected as session context.
//
// CONFIG: HARNESS_PRINCIPLES_FILE (path) to point at a project-specific principles
// file; otherwise the built-in defaults below are used.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const ROOT = process.cwd();

const DEFAULT_PRINCIPLES = `## Governing principles (ouroboros-harness)
- pid ≠ progress. A task is "done" only with a closeout/test/artifact as evidence. No evidence ⇒ do not claim done.
- The verifier is the oracle and the moat. Never commit red. Never bypass the gate silently.
- Bounded + verifiable: pick ONE small task, finish it, verify it, then loop. Do not invent tasks.
- No destructive git (reset --hard / clean -f / rebase -i). No force-push. Branch stays fixed; push is owner-manual.
- Secrets stay out of git. No fabricated data — a missing value stays null, never invented.
- Measure, don't guess. Reproduce before fixing. Isolate + retry on error, then report.`;

function loadPrinciples() {
  const cfg = process.env.HARNESS_PRINCIPLES_FILE;
  if (cfg) {
    const p = resolve(ROOT, cfg);
    if (existsSync(p)) {
      try { return readFileSync(p, "utf8"); } catch {}
    }
  }
  // also auto-detect a conventional location
  for (const c of ["PRINCIPLES.md", ".harness/PRINCIPLES.md"]) {
    const p = resolve(ROOT, c);
    if (existsSync(p)) {
      try { return readFileSync(p, "utf8"); } catch {}
    }
  }
  return DEFAULT_PRINCIPLES;
}

try {
  console.log(loadPrinciples());
  process.exit(0);
} catch {
  process.exit(0);
}
