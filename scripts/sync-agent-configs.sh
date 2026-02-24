#!/usr/bin/env bash
# sync-agent-configs.sh
# Copies AGENTS.md → CLAUDE.md and GEMINI.md
# Run manually or via git pre-commit hook
#
# Usage: ./scripts/sync-agent-configs.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cp "$ROOT_DIR/AGENTS.md" "$ROOT_DIR/CLAUDE.md"
cp "$ROOT_DIR/AGENTS.md" "$ROOT_DIR/GEMINI.md"

echo "✅ CLAUDE.md and GEMINI.md synced from AGENTS.md"
