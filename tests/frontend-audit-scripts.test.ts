import { describe, expect, it } from 'vite-plus/test'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const COMMAND_SHELL = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : '/bin/sh'
const SHELL_ARGS_PREFIX = process.platform === 'win32' ? ['/d', '/s', '/c'] : ['-lc']

function runWebScript(scriptName: string) {
  const result = spawnSync(COMMAND_SHELL, [...SHELL_ARGS_PREFIX, `pnpm --filter @khanect/web run ${scriptName}`], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
  })

  return {
    status: result.status,
    output: `${result.stdout ?? ''}\n${result.stderr ?? ''}`,
  }
}

function expectNoPathRegression(output: string) {
  expect(output).not.toMatch(/apps[\\/]+web[\\/]+apps[\\/]+web/i)
  expect(output).not.toContain('Could not scan apps/web/src/components')
  expect(output).not.toContain('Could not scan apps/web/src/features')
  expect(output).not.toContain('Could not scan apps/web/src/app')
}

describe('frontend audit helper entrypoints', () => {
  it('audit:shadcn resolves frontend paths from the workspace root', () => {
    const result = runWebScript('audit:shadcn')

    expect(result.status).not.toBeNull()
    expectNoPathRegression(result.output)
  })

  it('audit:hardcoded resolves frontend paths from the workspace root', () => {
    const result = runWebScript('audit:hardcoded')

    expect(result.status).not.toBeNull()
    expectNoPathRegression(result.output)
  })

  it('lint:layout no longer references deleted layout files', () => {
    const result = runWebScript('lint:layout')

    expect(result.status).not.toBeNull()
    expectNoPathRegression(result.output)
    expect(result.output).not.toContain('File not found or unreadable')
  })
})
