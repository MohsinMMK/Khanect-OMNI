---
description: Sync CLAUDE.md and GEMINI.md from AGENTS.md after editing
---

# Sync Agent Config Files
Last Updated: 2026-02-26


AGENTS.md is the single source of truth. CLAUDE.md and GEMINI.md are auto-generated copies.

## Auto-Sync (Git Pre-Commit Hook)

When you commit changes to `AGENTS.md`, the pre-commit hook at `.githooks/pre-commit` will automatically:

1. Copy `AGENTS.md` → `CLAUDE.md`
2. Copy `AGENTS.md` → `GEMINI.md`
3. Stage both files

This requires `core.hooksPath` to be set:

```bash
git config core.hooksPath .githooks
```

## Manual Sync

If the git hook isn't active, run manually:

// turbo

```powershell
.\scripts\sync-agent-configs.ps1
```

Or on macOS/Linux:
// turbo

```bash
bash scripts/sync-agent-configs.sh
```

## Rules

1. **Never edit CLAUDE.md or GEMINI.md directly** — always edit AGENTS.md
2. After editing AGENTS.md, either commit (auto-syncs) or run the manual script
3. All three files should always be byte-identical

