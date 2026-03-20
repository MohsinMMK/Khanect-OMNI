import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  DEFAULT_COLOR_THEME,
  resolveColorTheme,
  THEME_OPTIONS,
} from './useColorTheme'

function readGlobalsCss() {
  return readFileSync(path.resolve(process.cwd(), 'src/app/globals.css'), 'utf8')
}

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

    if (!/\.(ts|tsx|css)$/.test(entry) || /\.test\.(ts|tsx)$/.test(entry)) {
      continue
    }

    files.push(fullPath)
  }

  return files
}

describe('preset palette theme contract', () => {
  it('uses emerald as the default palette and exposes only the curated preset themes', () => {
    expect(DEFAULT_COLOR_THEME).toBe('emerald')
    expect(THEME_OPTIONS.map(({ id }) => id)).toEqual(['emerald', 'sky', 'teal'])

    expect(resolveColorTheme('emerald')).toBe('emerald')
    expect(resolveColorTheme('sky')).toBe('sky')
    expect(resolveColorTheme('teal')).toBe('teal')
    expect(resolveColorTheme('black')).toBe('emerald')
    expect(resolveColorTheme('warm')).toBe('emerald')
    expect(resolveColorTheme('sage')).toBe('emerald')
    expect(resolveColorTheme('rose')).toBe('emerald')
    expect(resolveColorTheme(null)).toBe('emerald')
  })

  it('defines only emerald, sky, and teal palette blocks in globals.css', () => {
    const globalsCss = readGlobalsCss()

    expect(globalsCss).toContain('[data-color-theme="emerald"]')
    expect(globalsCss).toContain('[data-color-theme="sky"]')
    expect(globalsCss).toContain('[data-color-theme="teal"]')

    expect(globalsCss).not.toContain('[data-color-theme="black"]')
    expect(globalsCss).not.toContain('[data-color-theme="warm"]')
    expect(globalsCss).not.toContain('[data-color-theme="sage"]')
    expect(globalsCss).not.toContain('[data-color-theme="rose"]')
  })

  it('removes legacy palette vocabulary from the app source', () => {
    const srcRoot = path.resolve(process.cwd(), 'src')
    const files = walkSourceFiles(srcRoot)
    const forbiddenTokens = [
      'accent-pink',
      'accent-sage',
      'accent-yellow',
      'accent-green',
      'bg-cream',
      'cream-dark',
      '--text-primary:',
      '--text-muted:',
      '--color-text-primary:',
      '--color-text-muted:',
      '--color-cream:',
      '--color-cream-dark:',
      '--color-accent-pink:',
      '--color-accent-sage:',
      '--color-accent-yellow:',
      '--color-accent-green:',
      '[data-color-theme="black"]',
      '[data-color-theme="warm"]',
      '[data-color-theme="sage"]',
      '[data-color-theme="rose"]',
    ]

    const violations = files.flatMap((filePath) => {
      const content = readFileSync(filePath, 'utf8')

      return forbiddenTokens
        .filter((token) => content.includes(token))
        .map((token) => `${path.relative(srcRoot, filePath)} -> ${token}`)
    })

    expect(violations).toEqual([])
  })

  it('avoids hardcoded accent utility palettes in app source components', () => {
    const srcRoot = path.resolve(process.cwd(), 'src')
    // Status-indicator components legitimately use semantic Tailwind colors
    // (red=error/critical, emerald=success, amber=warning, blue=info) for
    // compliance dashboards, clinical copilots, and billing summaries.
    const statusIndicatorAllowlist = [
      'features/compliance/',
      'features/staff/',
      'features/dashboard/components/ClinicalWorklistPanel',
      'features/patients/pages/PatientDetailsPageContent',
      'features/provider/components/ProviderClinicalCopilotSidebar',
      'features/provider/components/ProviderComplianceCopilotSidebar',
      'components/shared/layout/RightSidebarDrawer',
    ]
    const files = walkSourceFiles(srcRoot)
      .filter((filePath) => /\.(ts|tsx)$/.test(filePath))
      .filter((filePath) => {
        const rel = path.relative(srcRoot, filePath).replace(/\\/g, '/')
        return !statusIndicatorAllowlist.some((prefix) => rel.startsWith(prefix))
      })
    const forbiddenUtilityPattern =
      /\b(?:bg|text|border|from|to|ring|shadow)-(pink|emerald|blue|green|amber|yellow|red|orange|violet|purple)-/g

    const violations = files.flatMap((filePath) => {
      const content = readFileSync(filePath, 'utf8')
      const matches = [...content.matchAll(forbiddenUtilityPattern)]

      return matches.map((match) => `${path.relative(srcRoot, filePath)} -> ${match[0]}`)
    })

    expect(violations).toEqual([])
  })
})
