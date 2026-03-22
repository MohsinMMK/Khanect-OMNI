import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const OWNED_SOURCE_DIRECTORIES = [
  'src/components/ui',
  'src/features/schedule',
  'src/features/billing',
  'src/features/statistics',
  'src/features/provider',
  'src/features/documents',
  'src/app/(auth)',
  'src/features/settings/components',
]

// Files where bg-white is intentional (e.g., forced-dark auth page with explicit white step cards)
const ALLOWLISTED_FILES = [
  'app/(auth)/layout.tsx',
]

function walkSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir)
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry)
    const stats = statSync(fullPath)

    if (stats.isDirectory()) {
      files.push(...walkSourceFiles(fullPath))
      continue
    }

    if (!/\.(ts|tsx)$/.test(entry) || /\.test\.(ts|tsx)$/.test(entry)) {
      continue
    }

    files.push(fullPath)
  }

  return files
}

describe('owned shared surfaces color migration', () => {
  it('avoids hardcoded white surfaces and legacy chart-series tokens', () => {
    const repoRoot = process.cwd()
    const ownedFiles = OWNED_SOURCE_DIRECTORIES.flatMap((relativeDir) =>
      walkSourceFiles(path.resolve(repoRoot, relativeDir)),
    )
    const forbiddenPatterns = [
      /\bbg-white\b/g,
      /var\(--chart-series-[1-5]\)/g,
    ]

    const violations = ownedFiles.flatMap((filePath) => {
      const relativePath = path.relative(path.resolve(repoRoot, 'src'), filePath)
      const normalizedPath = relativePath.replace(/\\/g, '/')
      if (ALLOWLISTED_FILES.some((allowed) => normalizedPath.endsWith(allowed))) {
        return []
      }
      const content = readFileSync(filePath, 'utf8')

      return forbiddenPatterns.flatMap((pattern) =>
        [...content.matchAll(pattern)].map((match) => {
          return `${relativePath} -> ${match[0]}`
        }),
      )
    })

    expect(violations).toEqual([])
  })
})
