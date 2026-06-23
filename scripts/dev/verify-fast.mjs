#!/usr/bin/env node
// scripts/dev/verify-fast.mjs
// (ouroboros-harness — generalized fast inner verifier)
//
// The "inner gate" of the closed loop: runs in SECONDS so you check every change
// without paying for the full test suite. It does two cheap things over the
// CHANGED files only:
//   1. syntax check  (node --check on changed *.js/*.mjs)
//   2. scoped tests  (run the project's test command, optionally narrowed)
//
// Exit non-zero = something is red → fix before the full `npm test` (the outer gate).
//
// CONFIG (zero-config defaults, override via env or .harness.json):
//   HARNESS_TEST_CMD   shell command for tests        (default: auto-detect)
//   HARNESS_SRC_GLOB   regex of source files to check  (default: \.(js|mjs|ts|tsx)$)
//
// Auto-detect order for the test command:
//   .harness.json {"test_cmd": "..."}  >  package.json "scripts.test"  >  "npm test"

import { execFileSync, execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = process.cwd();

function loadConfig() {
  const cfgPath = resolve(ROOT, ".harness.json");
  let cfg = {};
  if (existsSync(cfgPath)) {
    try { cfg = JSON.parse(readFileSync(cfgPath, "utf8")); } catch {}
  }
  return cfg;
}

function detectTestCmd(cfg) {
  if (process.env.HARNESS_TEST_CMD) return process.env.HARNESS_TEST_CMD;
  if (cfg.test_cmd) return cfg.test_cmd;
  const pkgPath = resolve(ROOT, "package.json");
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      if (pkg.scripts && pkg.scripts.test) return "npm test";
    } catch {}
  }
  return null; // no test command found — skip scoped tests, only syntax-check
}

function changedFiles() {
  try {
    // staged + unstaged + untracked, deduped
    const out = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" });
    return out.split("\n")
      .map((l) => l.slice(3).trim())
      .filter(Boolean)
      .filter((f) => !f.includes("->")); // skip renames for simplicity
  } catch { return []; }
}

const cfg = loadConfig();
const SRC_RE = new RegExp(process.env.HARNESS_SRC_GLOB || cfg.src_glob || "\\.(js|mjs|ts|tsx)$");
const files = changedFiles().filter((f) => SRC_RE.test(f) && existsSync(resolve(ROOT, f)));

let failed = false;

// 1) syntax check (JS/MJS only — node --check)
for (const f of files) {
  if (!/\.(js|mjs)$/.test(f)) continue;
  if (/\.test\.(js|mjs)$/.test(f)) continue;
  try {
    execFileSync(process.execPath, ["--check", resolve(ROOT, f)], { stdio: "pipe" });
  } catch (e) {
    failed = true;
    process.stderr.write(`✗ syntax error: ${f}\n${e.stderr || e.message}\n`);
  }
}

// 2) scoped tests (run the full project test cmd — fast projects only need this;
//    large projects: set HARNESS_TEST_CMD to a narrowed command)
const testCmd = detectTestCmd(cfg);
if (files.length > 0 && testCmd) {
  try {
    execSync(testCmd, { cwd: ROOT, stdio: "inherit" });
  } catch {
    failed = true;
    process.stderr.write(`✗ tests failed (${testCmd})\n`);
  }
} else if (files.length === 0) {
  console.log("[verify-fast] no source changes — PASS");
}

if (failed) {
  console.error("\n✗ verify-fast FAILED — fix before committing (or git commit --no-verify to bypass)");
  process.exit(1);
}
console.log("✓ verify-fast PASS");
process.exit(0);
