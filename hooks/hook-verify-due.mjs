#!/usr/bin/env node
// hooks/hook-verify-due.mjs — PostToolUse hook (matcher: Edit|Write).
// (ouroboros-harness — generalized)
//
// When live source is edited, remind (or BLOCK) until a fresh reviewer receipt
// exists for this turn. Pairs with scripts/dev/verifier-receipt.mjs (the SSOT).
//
// Mode via HARNESS_VERIFIER_GATE: block (default) | warn | 0/off.
// A PostToolUse hook that exits 2 surfaces stderr to the model (does not block the
// edit itself — it nudges the model to run the reviewer before committing).

import process from "node:process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function isLiveSrc(f) {
  if (!f) return false;
  const s = String(f).replace(/\\/g, "/");
  if (!/\.(js|mjs|ts|tsx)$/.test(s)) return false;
  if (/\.test\.(js|mjs|ts|tsx)$/.test(s)) return false;
  if (/(^|\/)(tests?|node_modules|dist|build|public)\//.test(s)) return false;
  return /(^|\/)src\//.test(s) || /(^|\/)lib\//.test(s);
}

try {
  const mode = (process.env.HARNESS_VERIFIER_GATE || "block").toLowerCase();
  if (mode === "0" || mode === "off") process.exit(0);

  const raw = await readStdin();
  const payload = raw.trim() ? JSON.parse(raw) : {};
  const file = payload?.tool_input?.file_path;
  if (!isLiveSrc(file)) process.exit(0);

  // Lightweight reminder. The hard gate lives in the pre-commit hook
  // (verifier-receipt.mjs check). Here we just nudge.
  process.stderr.write(
    `[verify-due] live source edited: ${file}\n` +
    `  → Before committing, spawn the senior-code-reviewer sub-agent, then write a receipt:\n` +
    `      node scripts/dev/verifier-receipt.mjs write --verifier senior-code-reviewer --files ${file} --note "<verdict>"\n` +
    `  (mode=${mode}; set HARNESS_VERIFIER_GATE=warn to soften, =0 to disable)\n`
  );
  // PostToolUse exit 2 surfaces the message to the model without blocking the edit.
  process.exit(2);
} catch {
  process.exit(0);
}
