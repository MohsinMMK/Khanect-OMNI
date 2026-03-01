#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const goArgs = process.argv.slice(2)

if (goArgs.length === 0) {
  console.error('Usage: node scripts/run-go-command.mjs <go args...>')
  process.exit(1)
}

const candidates = ['go']
const windowsGoPath = 'C:\\Program Files\\Go\\bin\\go.exe'

if (process.platform === 'win32' && existsSync(windowsGoPath)) {
  candidates.push(windowsGoPath)
}

for (const candidate of candidates) {
  const result = spawnSync(candidate, goArgs, {
    stdio: 'inherit',
    shell: false,
  })

  if (result.error && 'code' in result.error && result.error.code === 'ENOENT') {
    continue
  }

  process.exit(result.status ?? 1)
}

console.error('Unable to find a Go executable. Ensure `go` is in PATH or installed at C:\\Program Files\\Go\\bin\\go.exe')
process.exit(1)
