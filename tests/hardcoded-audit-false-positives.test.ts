import { describe, expect, it } from 'vite-plus/test'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const COMMAND_SHELL = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : '/bin/sh'
const SHELL_ARGS_PREFIX = process.platform === 'win32' ? ['/d', '/s', '/c'] : ['-lc']

function runHardcodedAudit() {
  const result = spawnSync(COMMAND_SHELL, [...SHELL_ARGS_PREFIX, 'node scripts/audit-hardcoded-values.mjs'], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
  })

  return `${result.stdout ?? ''}\n${result.stderr ?? ''}`
}

describe('hardcoded values audit false positives', () => {
  it('does not report test fixtures as production hardcoded-value violations', () => {
    const output = runHardcodedAudit()

    expect(output).not.toContain('layout-spacing.test.tsx')
  })

  it('does not flag the SVG namespace as an external hardcoded URL', () => {
    const output = runHardcodedAudit()

    expect(output).not.toContain('http://www.w3.org/2000/svg')
  })
})
