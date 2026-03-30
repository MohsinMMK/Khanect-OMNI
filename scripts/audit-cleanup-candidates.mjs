#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const EVIDENCE_TIERS = ['runtime-backed', 'build-backed', 'candidate-only']
const SECTION_ORDER = [
  'apps/web',
  'apps/web-vite',
  'apps/mobile-patient',
  'apps/mobile-staff',
  'packages/shared',
  'packages/data-layer',
  'packages/api-client',
  'packages/ui',
  'services/backend',
]

function readJson(relativePath) {
  const fullPath = path.join(ROOT, relativePath)
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'))
}

function readText(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
}

function fileExists(relativePath) {
  return fs.existsSync(path.join(ROOT, relativePath))
}

function findRootScripts(rootPackage, matcher) {
  return Object.entries(rootPackage.scripts ?? {})
    .filter(([name, command]) => matcher(name, command))
    .map(([name, command]) => ({ name, command }))
}

function loadWorkspacePackage(relativePath) {
  const manifest = readJson(relativePath)
  return {
    path: relativePath,
    name: manifest.name,
    scripts: manifest.scripts ?? {},
    dependencies: {
      ...(manifest.dependencies ?? {}),
      ...(manifest.devDependencies ?? {}),
      ...(manifest.peerDependencies ?? {}),
    },
  }
}

function collectWorkspacePackages() {
  const packagePaths = [
    'apps/web/package.json',
    'apps/web-vite/package.json',
    'apps/mobile-patient/package.json',
    'apps/mobile-staff/package.json',
    'packages/shared/package.json',
    'packages/data-layer/package.json',
    'packages/api-client/package.json',
    'packages/ui/package.json',
  ]

  return packagePaths.map(loadWorkspacePackage)
}

function findDependencyConsumers(packages, packageName) {
  return packages
    .filter(pkg => Object.prototype.hasOwnProperty.call(pkg.dependencies, packageName))
    .map(pkg => pkg.name)
}

function buildFindings() {
  const rootPackage = readJson('package.json')
  const workspacePackages = collectWorkspacePackages()
  // Note: scripts/run-web-command.mjs and scripts/lib/load-web-env.mjs were removed in Phase 39-02
  const runWebCommandExists = fileExists('scripts/run-web-command.mjs')
  const loadWebEnvExists = fileExists('scripts/lib/load-web-env.mjs')

  const webRootScripts = findRootScripts(
    rootPackage,
    (name, command) =>
      ['dev', 'dev:web', 'build:web', 'build:web:deploy'].includes(name) &&
      command.includes('run-web-command.mjs')
  )
  // Phase 39-02: These scripts should no longer exist in package.json

  const webViteRootScripts = findRootScripts(
    rootPackage,
    (name, command) => name.includes('web-vite') || command.includes('apps/web-vite')
  )

  const mobilePatientRootScripts = findRootScripts(
    rootPackage,
    (name, command) =>
      name.includes('mobile-patient') || command.includes('mobile-patient')
  )

  const mobileStaffRootScripts = findRootScripts(
    rootPackage,
    (name, command) => name.includes('mobile-staff') || command.includes('mobile-staff')
  )

  const sharedConsumers = findDependencyConsumers(workspacePackages, '@khanect/shared')
  const dataLayerConsumers = findDependencyConsumers(
    workspacePackages,
    '@khanect/data-layer'
  )
  const apiClientConsumers = findDependencyConsumers(
    workspacePackages,
    '@khanect/api-client'
  )
  const uiConsumers = findDependencyConsumers(workspacePackages, '@khanect/ui')

  return [
    {
      section: 'apps/web',
      evidenceTier: 'runtime-backed',
      rationale:
        'Root dev/build web scripts still route through scripts/run-web-command.mjs, which resolves apps/web via load-web-env.mjs.',
      evidence: [
        ...webRootScripts.map(script => `root script: ${script.name} -> ${script.command}`),
        runWebCommandExists
          ? 'scripts/run-web-command.mjs exists (legacy - Phase 39-02 removal pending)'
          : 'scripts/run-web-command.mjs removed in Phase 39-02',
        loadWebEnvExists
          ? 'scripts/lib/load-web-env.mjs exists (legacy - Phase 39-02 removal pending)'
          : 'scripts/lib/load-web-env.mjs removed in Phase 39-02',
      ],
    },
    {
      section: 'apps/web-vite',
      evidenceTier: 'build-backed',
      rationale:
        'The migrated web surface has dedicated root scripts, package scripts, and shipped milestone artifacts, but the root web wrapper does not currently route to it.',
      evidence: [
        ...webViteRootScripts.map(
          script => `root script: ${script.name} -> ${script.command}`
        ),
        'apps/web-vite/package.json exports dedicated dev/build/check/test commands',
        'v3.0 milestone artifacts ship and deploy the web-vite surface',
      ],
    },
    {
      section: 'apps/mobile-patient',
      evidenceTier: 'build-backed',
      rationale:
        'The patient app has a root dev entrypoint and an active Expo package manifest, but no root production wrapper in package.json.',
      evidence: [
        ...mobilePatientRootScripts.map(
          script => `root script: ${script.name} -> ${script.command}`
        ),
        'apps/mobile-patient/package.json exposes Expo start/android/ios/web scripts',
      ],
    },
    {
      section: 'apps/mobile-staff',
      evidenceTier: 'build-backed',
      rationale:
        'The staff app has a root dev entrypoint and an active Expo package manifest, but no root production wrapper in package.json.',
      evidence: [
        ...mobileStaffRootScripts.map(
          script => `root script: ${script.name} -> ${script.command}`
        ),
        'apps/mobile-staff/package.json exposes Expo start/android/ios/web scripts',
      ],
    },
    {
      section: 'packages/shared',
      evidenceTier: sharedConsumers.length > 0 ? 'build-backed' : 'candidate-only',
      rationale:
        sharedConsumers.length > 0
          ? 'Shared workspace package is consumed by active apps and should be treated as an in-use foundation.'
          : 'No workspace consumer was detected from package manifests alone.',
      evidence: [
        `workspace consumers: ${sharedConsumers.length > 0 ? sharedConsumers.join(', ') : 'none'}`,
      ],
    },
    {
      section: 'packages/data-layer',
      evidenceTier: dataLayerConsumers.length > 0 ? 'build-backed' : 'candidate-only',
      rationale:
        dataLayerConsumers.length > 0
          ? 'Shared data-layer package is consumed by active apps and should be treated as an in-use foundation.'
          : 'No workspace consumer was detected from package manifests alone.',
      evidence: [
        `workspace consumers: ${dataLayerConsumers.length > 0 ? dataLayerConsumers.join(', ') : 'none'}`,
      ],
    },
    {
      section: 'packages/api-client',
      evidenceTier: apiClientConsumers.length > 0 ? 'build-backed' : 'candidate-only',
      rationale:
        apiClientConsumers.length > 0
          ? 'API-client package remains referenced by workspace apps.'
          : 'No workspace consumer was detected from package manifests alone.',
      evidence: [
        `workspace consumers: ${apiClientConsumers.length > 0 ? apiClientConsumers.join(', ') : 'none'}`,
      ],
    },
    {
      section: 'packages/ui',
      evidenceTier: uiConsumers.length > 0 ? 'build-backed' : 'candidate-only',
      rationale:
        uiConsumers.length > 0
          ? 'UI package remains referenced by the migrated web surface.'
          : 'No workspace consumer was detected from package manifests alone.',
      evidence: [
        `workspace consumers: ${uiConsumers.length > 0 ? uiConsumers.join(', ') : 'none'}`,
      ],
    },
    {
      section: 'services/backend',
      evidenceTier:
        fileExists('services/backend/go.mod') &&
        Object.prototype.hasOwnProperty.call(rootPackage.scripts ?? {}, 'verify:encore-infra')
          ? 'build-backed'
          : 'candidate-only',
      rationale:
        fileExists('services/backend/go.mod') &&
        Object.prototype.hasOwnProperty.call(rootPackage.scripts ?? {}, 'verify:encore-infra')
          ? 'Backend service is anchored by go.mod and a root Encore verification script, but package.json does not provide a full runtime wrapper.'
          : 'No root verification or module anchor was detected.',
      evidence: [
        fileExists('services/backend/go.mod')
          ? 'services/backend/go.mod exists'
          : 'services/backend/go.mod missing',
        Object.prototype.hasOwnProperty.call(rootPackage.scripts ?? {}, 'verify:encore-infra')
          ? `root script: verify:encore-infra -> ${rootPackage.scripts['verify:encore-infra']}`
          : 'verify:encore-infra root script missing',
      ],
    },
  ]
}

function formatTextReport(findings) {
  const lines = []
  lines.push('Cleanup audit candidate report')
  lines.push('')
  lines.push('Evidence tiers:')
  for (const tier of EVIDENCE_TIERS) {
    lines.push(`- ${tier}`)
  }
  lines.push('')
  lines.push('Section order:')
  for (const section of SECTION_ORDER) {
    lines.push(`- ${section}`)
  }
  lines.push('')

  for (const finding of findings) {
    lines.push(`${finding.section} [${finding.evidenceTier}]`)
    lines.push(`  Rationale: ${finding.rationale}`)
    lines.push('  Evidence:')
    for (const evidenceLine of finding.evidence) {
      lines.push(`  - ${evidenceLine}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

function printHelp() {
  console.log(`Usage: node scripts/audit-cleanup-candidates.mjs [--json] [--help]

Non-destructive cleanup audit collector.

Outputs a baseline section classification using these evidence tiers:
- runtime-backed
- build-backed
- candidate-only

Flags:
- --json   Print the findings as JSON
- --help   Show this help text`)
}

const args = new Set(process.argv.slice(2))

if (args.has('--help')) {
  printHelp()
  process.exit(0)
}

const findings = buildFindings()

if (args.has('--json')) {
  console.log(
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        evidenceTiers: EVIDENCE_TIERS,
        sectionOrder: SECTION_ORDER,
        findings,
      },
      null,
      2
    )
  )
  process.exit(0)
}

console.log(formatTextReport(findings))
