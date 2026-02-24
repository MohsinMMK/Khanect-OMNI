#!/usr/bin/env bash
# sync-agent-configs.sh
# Bidirectional sync: finds the most recently modified file among
# AGENTS.md, CLAUDE.md, GEMINI.md and copies it to the other two.
#
# Usage: bash scripts/sync-agent-configs.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Find newest file
NEWEST=$(ls -t "$ROOT_DIR/AGENTS.md" "$ROOT_DIR/CLAUDE.md" "$ROOT_DIR/GEMINI.md" | head -1)
NEWEST_NAME=$(basename "$NEWEST")

for f in "$ROOT_DIR/AGENTS.md" "$ROOT_DIR/CLAUDE.md" "$ROOT_DIR/GEMINI.md"; do
  if [ "$f" != "$NEWEST" ]; then
    cp "$NEWEST" "$f"
  fi
done

echo "✅ All agent configs synced from $NEWEST_NAME (most recently modified)"
