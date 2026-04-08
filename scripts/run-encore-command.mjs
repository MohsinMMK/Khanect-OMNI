#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const encoreArgs = process.argv.slice(2)

if (encoreArgs.length === 0) {
  console.error('Usage: node scripts/run-encore-command.mjs <encore args...>')
  process.exit(1)
}

const candidates = ['encore']

// Detect encore binary location based on platform
if (process.platform === 'win32') {
  // Windows: Check %USERPROFILE%\.encore\bin\encore.exe
  const windowsEncorePath = join(homedir(), '.encore', 'bin', 'encore.exe')
  if (existsSync(windowsEncorePath)) {
    candidates.unshift(windowsEncorePath)
  }
} else {
  // Unix: Check ~/.encore/bin/encore
  const unixEncorePath = join(homedir(), '.encore', 'bin', 'encore')
  if (existsSync(unixEncorePath)) {
    candidates.unshift(unixEncorePath)
  }
}

for (const candidate of candidates) {
  const result = spawnSync(candidate, encoreArgs, {
    stdio: 'inherit',
    shell: false,
  })

  if (result.error && 'code' in result.error && result.error.code === 'ENOENT') {
    continue
  }

  process.exit(result.status ?? 1)
}

console.error('Unable to find an Encore executable. Ensure `encore` is in PATH or installed at:')
console.error(`  - Windows: %USERPROFILE%\\.encore\\bin\\encore.exe`)
console.error(`  - Unix: ~/.encore/bin/encore`)
process.exit(1)
