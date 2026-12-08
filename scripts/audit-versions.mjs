#!/usr/bin/env node
/**
 * Report pinned toolchain, workspace package, Go module, and infra image versions.
 *
 * Usage:
 *   node scripts/audit-versions.mjs          # human-readable report
 *   node scripts/audit-versions.mjs --json     # machine-readable JSON
 *   node scripts/audit-versions.mjs --strict   # exit 1 on repository-owned version drift
 */

import fs from 'node:fs'
import path from 'node:path'

import { collectVersionFindings } from './version-consistency.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const jsonMode = process.argv.includes('--json')
const strictMode = process.argv.includes('--strict')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8')
}

function listPackageJsonFiles() {
  const dirs = ['.', 'apps', 'packages']
  const files = []

  for (const dir of dirs) {
    const abs = path.join(ROOT, dir)
    if (dir === '.') {
      files.push(path.join(abs, 'package.json'))
      continue
    }
    if (!fs.existsSync(abs)) continue
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const pkg = path.join(abs, entry.name, 'package.json')
      if (fs.existsSync(pkg)) files.push(pkg)
    }
  }

  return files.sort()
}

function parseGoMod(filePath) {
  const text = readText(filePath)
  const goVersion = text.match(/^go\s+(\S+)/m)?.[1] ?? null
  const requires = []

  for (const line of text.split('\n')) {
    const match = line.trim().match(/^([^\s/][^\s]*)\s+(v[^\s]+)$/)
    if (match && !line.includes('// indirect')) {
      requires.push({ module: match[1], version: match[2] })
    }
  }

  return { goVersion, requires }
}

function scanInfraImages() {
  const infraRoot = path.join(ROOT, 'infra')
  const images = []
  const floating = []

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(abs)
        continue
      }
      if (!/\.ya?ml$/.test(entry.name)) continue

      const rel = path.relative(ROOT, abs)
      const lines = readText(abs).split('\n')
      for (let i = 0; i < lines.length; i++) {
        const match = lines[i].match(/^\s*image:\s+(\S+)/)
        if (!match) continue
        const image = match[1]
        images.push({ file: rel, line: i + 1, image })
        if (/:latest\s*$/.test(image) || image.endsWith(':latest')) {
          floating.push({ file: rel, line: i + 1, image })
        }
      }
    }
  }

  if (fs.existsSync(infraRoot)) walk(infraRoot)
  return { images, floating }
}

const rootPkg = readJson(path.join(ROOT, 'package.json'))
const workspacePackages = listPackageJsonFiles().map((filePath) => {
  const pkg = readJson(filePath)
  const rel = path.relative(ROOT, filePath)
  const keyDeps = {}

  for (const [name, version] of Object.entries(pkg.dependencies ?? {})) {
    if (
      name.startsWith('@tanstack/') ||
      name.startsWith('@supabase/') ||
      name === 'expo' ||
      name === 'react' ||
      name === 'react-dom' ||
      name === 'react-native' ||
      name === 'typescript' ||
      name === 'vite-plus' ||
      name === 'livekit-client'
    ) {
      keyDeps[name] = version
    }
  }

  return {
    path: rel,
    name: pkg.name,
    version: pkg.version,
    engines: pkg.engines ?? null,
    packageManager: pkg.packageManager ?? null,
    keyDeps,
  }
})

const goMod = parseGoMod(path.join(ROOT, 'services/backend/go.mod'))
const infra = scanInfraImages()
const versionFindings = collectVersionFindings({
  nodeVersion: readText(path.join(ROOT, '.nvmrc')).trim(),
  goVersion: goMod.goVersion,
  rootPackage: rootPkg,
  workspaces: listPackageJsonFiles().map((filePath) => ({
    path: path.relative(ROOT, filePath).split(path.sep).join('/'),
    manifest: readJson(filePath),
  })),
  documents: {
    README: readText(path.join(ROOT, 'README.md')),
    AGENTS: readText(path.join(ROOT, 'AGENTS.md')),
    onboarding: readText(path.join(ROOT, 'docs/00-start/onboarding.md')),
  },
})

const report = {
  generatedAt: new Date().toISOString(),
  toolchain: {
    node: readText(path.join(ROOT, '.nvmrc')).trim(),
    nodeEngines: rootPkg.engines?.node ?? null,
    pnpm: rootPkg.packageManager ?? null,
    nx: rootPkg.devDependencies?.nx ?? null,
    typescript: rootPkg.devDependencies?.typescript ?? null,
    vitePlus: rootPkg.devDependencies?.['vite-plus'] ?? null,
    vitestOverride: readText(path.join(ROOT, 'pnpm-workspace.yaml')).match(/^\s*vitest:\s*(\S+)/m)?.[1] ?? null,
  },
  workspacePackages,
  backend: {
    encoreApp: readJson(path.join(ROOT, 'services/backend/encore.app')),
    goMod,
  },
  infra: {
    imageCount: infra.images.length,
    images: infra.images,
    floatingLatestTags: infra.floating,
  },
  consistency: {
    status: versionFindings.length === 0 ? 'pass' : 'fail',
    findings: versionFindings,
  },
  versioningPolicy: {
    workspaceSemver: 'All workspace packages remain at 0.1.0 until a release cut.',
    mobileStoreVersion: 'EAS appVersionSource is remote — store build numbers are not driven by package.json.',
    containerImages: 'Production deploy workflows set DOCR image tags to the git SHA at deploy time.',
  },
}

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log('Khanect Omni Health — version audit')
  console.log(`Generated: ${report.generatedAt}`)
  console.log('')
  console.log('Toolchain')
  console.log(`  Node (.nvmrc): ${report.toolchain.node}`)
  console.log(`  pnpm:          ${report.toolchain.pnpm}`)
  console.log(`  Nx:            ${report.toolchain.nx}`)
  console.log(`  TypeScript:    ${report.toolchain.typescript}`)
  console.log(`  Vite+:         ${report.toolchain.vitePlus}`)
  console.log(`  Vitest pin:    ${report.toolchain.vitestOverride}`)
  console.log('')
  console.log('Backend (go.mod direct requires)')
  console.log(`  Go ${goMod.goVersion}`)
  for (const req of goMod.requires) {
    console.log(`  ${req.module} ${req.version}`)
  }
  console.log('')
  console.log('Workspace packages')
  for (const pkg of workspacePackages) {
    const deps = Object.entries(pkg.keyDeps)
      .map(([name, version]) => `${name}@${version}`)
      .join(', ')
    console.log(`  ${pkg.name}@${pkg.version} (${pkg.path})${deps ? ` — ${deps}` : ''}`)
  }
  console.log('')
  console.log('Infra images')
  for (const entry of infra.images) {
    console.log(`  ${entry.file}:${entry.line}  ${entry.image}`)
  }
  if (infra.floating.length > 0) {
    console.log('')
    console.log('Floating :latest tags')
    for (const entry of infra.floating) {
      console.log(`  ${entry.file}:${entry.line}  ${entry.image}`)
    }
  } else {
    console.log('')
    console.log('No floating :latest container image tags found under infra/.')
  }
  console.log('')
  if (versionFindings.length === 0) {
    console.log('Version consistency checks passed.')
  } else {
    console.log('Version consistency findings')
    for (const finding of versionFindings) {
      console.log(`  - ${finding}`)
    }
  }
  console.log('')
  console.log('Versioning policy')
  for (const [key, value] of Object.entries(report.versioningPolicy)) {
    console.log(`  ${key}: ${value}`)
  }
}

if (strictMode && (infra.floating.length > 0 || versionFindings.length > 0)) {
  process.exit(1)
}
