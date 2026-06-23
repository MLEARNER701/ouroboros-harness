#!/usr/bin/env bash
# ouroboros-harness — installer
# Wires the closed dev-loop harness into a target project's Claude Code setup.
# Non-destructive: merges hooks into an existing .claude/settings.json (never clobbers),
# copies hooks/scripts/agents/skills/commands, and installs a pre-commit gate.
#
# Usage:
#   ./install.sh /path/to/your/project       # install into a project
#   ./install.sh                             # install into current directory
set -euo pipefail

HARNESS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-$(pwd)}"
TARGET="$(cd "$TARGET" && pwd)"

echo "ouroboros-harness → installing into: $TARGET"

if [ ! -d "$TARGET/.git" ]; then
  echo "⚠  $TARGET is not a git repo. The pre-commit gate needs git. Continue anyway? (hooks/skills still work)"
fi

mkdir -p "$TARGET/.claude/agents" "$TARGET/.claude/skills" "$TARGET/.claude/commands" \
         "$TARGET/hooks" "$TARGET/scripts/dev"

# 1) hooks + scripts (copy, don't overwrite existing same-named files unless --force)
cp -n "$HARNESS_DIR"/hooks/*.mjs           "$TARGET/hooks/"            2>/dev/null || cp "$HARNESS_DIR"/hooks/*.mjs "$TARGET/hooks/"
cp -n "$HARNESS_DIR"/scripts/dev/*.mjs     "$TARGET/scripts/dev/"      2>/dev/null || cp "$HARNESS_DIR"/scripts/dev/*.mjs "$TARGET/scripts/dev/"

# 2) agents / skills / commands
cp -rn "$HARNESS_DIR"/.claude/agents/*     "$TARGET/.claude/agents/"   2>/dev/null || true
cp -rn "$HARNESS_DIR"/.claude/skills/*     "$TARGET/.claude/skills/"   2>/dev/null || true
cp -rn "$HARNESS_DIR"/.claude/commands/*   "$TARGET/.claude/commands/" 2>/dev/null || true

# 3) settings.json — merge hooks (Python for a safe JSON deep-merge; falls back to template copy)
SETTINGS="$TARGET/.claude/settings.json"
TEMPLATE="$HARNESS_DIR/.claude/settings.template.json"
if command -v python3 >/dev/null 2>&1; then
  python3 - "$SETTINGS" "$TEMPLATE" <<'PY'
import json, sys, os
settings_path, template_path = sys.argv[1], sys.argv[2]
tmpl = json.load(open(template_path))
tmpl.pop("$schema", None)
if os.path.exists(settings_path):
    cur = json.load(open(settings_path))
else:
    cur = {}
hooks = cur.setdefault("hooks", {})
for event, arr in tmpl.get("hooks", {}).items():
    existing = hooks.setdefault(event, [])
    # avoid duplicate commands
    have = {h.get("command") for e in existing for h in e.get("hooks", [])}
    for entry in arr:
        new = [h for h in entry.get("hooks", []) if h.get("command") not in have]
        if new:
            existing.append({**({"matcher": entry["matcher"]} if "matcher" in entry else {}), "hooks": new})
json.dump(cur, open(settings_path, "w"), indent=2)
print(f"  merged hooks → {settings_path}")
PY
else
  [ -f "$SETTINGS" ] || cp "$TEMPLATE" "$SETTINGS"
  echo "  python3 not found — copied template to $SETTINGS (review manually)"
fi

# 4) pre-commit gate
HOOKS_DIR="$TARGET/.git/hooks"
if [ -d "$HOOKS_DIR" ]; then
  if [ -f "$HOOKS_DIR/pre-commit" ]; then
    echo "  pre-commit hook already exists — see hooks/pre-commit.sample to merge the gate manually."
  else
    cp "$HARNESS_DIR/hooks/pre-commit.sample" "$HOOKS_DIR/pre-commit"
    chmod +x "$HOOKS_DIR/pre-commit"
    echo "  installed pre-commit gate → $HOOKS_DIR/pre-commit"
  fi
fi

echo ""
echo "✓ Done. Restart Claude Code to pick up the new hooks/skills/commands."
echo "  Try:  /dev-loop   /spec-driven"
echo "  Config: .harness.json (test_cmd), env HARNESS_VERIFIER_GATE=block|warn|0"
