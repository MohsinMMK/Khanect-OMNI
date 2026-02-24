# sync-agent-configs.ps1
# Bidirectional sync: finds the most recently modified file among
# AGENTS.md, CLAUDE.md, GEMINI.md and copies it to the other two.
#
# Usage: .\scripts\sync-agent-configs.ps1

$rootDir = Split-Path -Parent $PSScriptRoot

$files = @("$rootDir\AGENTS.md", "$rootDir\CLAUDE.md", "$rootDir\GEMINI.md")
$newest = $files | Sort-Object { (Get-Item $_).LastWriteTime } -Descending | Select-Object -First 1
$newestName = Split-Path $newest -Leaf

foreach ($f in $files) {
    if ($f -ne $newest) {
        Copy-Item $newest $f -Force
    }
}

Write-Host "✅ All agent configs synced from $newestName (most recently modified)"
