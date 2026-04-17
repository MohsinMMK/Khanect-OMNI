import { describe, expect, it } from 'vite-plus/test'

describe('createChildEnv', () => {
  it('filters invalid env entries that break child process spawning on Windows', async () => {
    const moduleUrl = new URL('../../../scripts/run-web-command.mjs', import.meta.url)
    const { createChildEnv } = await import(moduleUrl.href)

    const result = createChildEnv({
      VALID_KEY: 'valid',
      '=C:': 'C:\\',
      'BAD_EQUALS=oops': 'x',
      NULL_VALUE: 'bad\u0000value',
      EMPTY_VALUE: '',
    })

    expect(result).toEqual({
      VALID_KEY: 'valid',
      EMPTY_VALUE: '',
    })
    expect(result).not.toHaveProperty('=C:')
    expect(result).not.toHaveProperty('BAD_EQUALS=oops')
    expect(result).not.toHaveProperty('NULL_VALUE')
  })
})

describe('resolvePackageManager', () => {
  it('uses cmd.exe with pnpm on Windows when pnpm is available', async () => {
    const moduleUrl = new URL('../../../scripts/run-web-command.mjs', import.meta.url)
    const { resolvePackageManager } = await import(moduleUrl.href)

    const probeCalls: string[] = []

    const result = resolvePackageManager({
      platform: 'win32',
      npmExecPath: '',
      sourceEnv: {
        Path: 'C:\\fake-bin',
      },
      probeCommand(command: string, args: string[]) {
        probeCalls.push(command)
        return command === 'cmd.exe' && args[3] === 'pnpm'
      },
    })

    expect(probeCalls[0]).toBe('cmd.exe')
    expect(result).toEqual({
      command: 'cmd.exe',
      prefixArgs: ['/d', '/s', '/c', 'pnpm'],
    })
  })
})
