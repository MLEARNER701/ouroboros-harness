#!/usr/bin/env node
// hooks/hook-open-tasks.mjs — UserPromptSubmit hook.
// (ouroboros-harness — generalized)
//
// Injects the project's OPEN task list into context on every user prompt, so the
// model always knows "what's left" without being told. Reads a configurable task
// file (default: TASKS.md or .agent/TASKS.md). additionalContext is printed to
// stdout, which Claude Code injects ahead of the user's prompt.
//
// CONFIG: HARNESS_TASKS_FILE (path) overrides auto-detection.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const CANDIDATES = [
  process.env.HARNESS_TASKS_FILE,
  ".agent/TASKS.md",
  "TASKS.md",
  "docs/TASKS.md",
].filter(Boolean);

function findTasksFile() {
  for (const c of CANDIDATES) {
    const p = resolve(ROOT, c);
    if (existsSync(p)) return p;
  }
  return null;
}

try {
  const p = findTasksFile();
  if (!p) process.exit(0);
  const text = readFileSync(p, "utf8");
  // Pull lines that look like OPEN items: unchecked boxes "- [ ]" near OPEN markers.
  const open = text.split("\n").filter((l) => /- \[ \]/.test(l)).slice(0, 12);
  if (open.length === 0) process.exit(0);
  console.log("## Open tasks (from " + p.replace(ROOT + "/", "") + ")");
  console.log(open.join("\n"));
  console.log("\n(Pick ONE bounded task. Do not invent new tasks — triage priority only.)");
  process.exit(0);
} catch {
  process.exit(0);
}
