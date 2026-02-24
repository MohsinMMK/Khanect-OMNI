# sync-agent-configs.ps1
# Copies AGENTS.md → CLAUDE.md and GEMINI.md
# Run manually or via git pre-commit hook
#
# Usage: .\scripts\sync-agent-configs.ps1

$rootDir = Split-Path -Parent $PSScriptRoot

Copy-Item "$rootDir\AGENTS.md" "$rootDir\CLAUDE.md" -Force
Copy-Item "$rootDir\AGENTS.md" "$rootDir\GEMINI.md" -Force

Write-Host "✅ CLAUDE.md and GEMINI.md synced from AGENTS.md"
