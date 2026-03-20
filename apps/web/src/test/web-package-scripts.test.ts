import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

type PackageJson = {
  scripts: Record<string, string>
}

describe('web package scripts', () => {
  it('regenerates Next type artifacts before typecheck', () => {
    const testDirectory = path.dirname(fileURLToPath(import.meta.url))
    const packageJsonPath = path.resolve(testDirectory, '../../package.json')
    const packageJson = JSON.parse(
      readFileSync(packageJsonPath, 'utf8')
    ) as PackageJson

    expect(packageJson.scripts.typegen).toBe('next typegen')
    expect(packageJson.scripts.typecheck).toBe(
      'pnpm run typegen && tsc --noEmit'
    )
  })
})
