#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = resolve(__filename, '..')
const repoRoot = resolve(__dirname, '..')
const backendRoot = resolve(repoRoot, 'services', 'backend')
const configPaths = process.argv.length > 2
  ? process.argv.slice(2).map((arg) => resolve(repoRoot, arg))
  : [
      resolve(backendRoot, 'infra-config.staging.json'),
      resolve(backendRoot, 'infra-config.production.json'),
    ]

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const fullPath = resolve(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath, files)
      continue
    }
    if (entry.isFile() && fullPath.endsWith('.go')) {
      files.push(fullPath)
    }
  }
  return files
}

function collectRequiredResources() {
  const databases = new Set()
  const secrets = new Set()

  for (const filePath of walk(backendRoot)) {
    const content = readFileSync(filePath, 'utf8')

    for (const match of content.matchAll(/sqldb\.NewDatabase\("([^"]+)"/g)) {
      databases.add(match[1])
    }

    for (const block of content.matchAll(/var\s+secrets\s+struct\s*\{([\s\S]*?)\n\}/g)) {
      for (const field of block[1].matchAll(/^\s*([A-Z][A-Za-z0-9_]*)\s+string\b/gm)) {
        secrets.add(field[1])
      }
    }
  }

  return {
    databases: [...databases].sort(),
    secrets: [...secrets].sort(),
  }
}

function readConfig(configPath) {
  return JSON.parse(readFileSync(configPath, 'utf8'))
}

function validateConfig(configPath, required) {
  const config = readConfig(configPath)
  const declaredDatabases = new Set(
    (config.sql_servers ?? []).flatMap((server) => Object.keys(server.databases ?? {})),
  )
  const declaredSecrets = new Set(Object.keys(config.secrets ?? {}))
  const missingDatabases = required.databases.filter((name) => !declaredDatabases.has(name))
  const missingSecrets = required.secrets.filter((name) => !declaredSecrets.has(name))

  return {
    configPath,
    missingDatabases,
    missingSecrets,
  }
}

const required = collectRequiredResources()
const failures = configPaths
  .filter((configPath) => statSync(configPath).isFile())
  .map((configPath) => validateConfig(configPath, required))
  .filter((result) => result.missingDatabases.length > 0 || result.missingSecrets.length > 0)

if (failures.length > 0) {
  console.error('Encore infra config drift detected.\n')
  for (const failure of failures) {
    console.error(`${relative(repoRoot, failure.configPath)}:`)
    if (failure.missingDatabases.length > 0) {
      console.error(`  missing databases: ${failure.missingDatabases.join(', ')}`)
    }
    if (failure.missingSecrets.length > 0) {
      console.error(`  missing secrets: ${failure.missingSecrets.join(', ')}`)
    }
    console.error('')
  }
  process.exit(1)
}

console.log('Encore infra config validation passed.')
