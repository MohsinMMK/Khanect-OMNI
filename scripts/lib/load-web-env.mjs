import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ENV_FILENAMES = ['.env.local', '.env']

function parseEnvValue(rawValue) {
  if (rawValue.length === 0) {
    return ''
  }

  if (rawValue.startsWith("'")) {
    const singleQuoteEnd = rawValue.lastIndexOf("'")
    return singleQuoteEnd > 0
      ? rawValue.slice(1, singleQuoteEnd)
      : rawValue.slice(1)
  }

  if (rawValue.startsWith('"')) {
    const doubleQuoteEnd = rawValue.lastIndexOf('"')
    const inner =
      doubleQuoteEnd > 0 ? rawValue.slice(1, doubleQuoteEnd) : rawValue.slice(1)
    return inner
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
  }

  const commentIndex = rawValue.search(/\s+#/)
  const valueWithoutComment =
    commentIndex >= 0 ? rawValue.slice(0, commentIndex) : rawValue
  return valueWithoutComment.trim()
}

function parseEnvFile(content) {
  const entries = {}
  const lines = content.split(/\r?\n/)

  for (const line of lines) {
    const trimmedLine = line.trim()
    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue
    }

    const normalizedLine = trimmedLine.startsWith('export ')
      ? trimmedLine.slice('export '.length).trimStart()
      : trimmedLine

    const separatorIndex = normalizedLine.indexOf('=')
    if (separatorIndex < 0) {
      continue
    }

    const key = normalizedLine.slice(0, separatorIndex).trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      continue
    }

    const rawValue = normalizedLine.slice(separatorIndex + 1).trim()
    entries[key] = parseEnvValue(rawValue)
  }

  return entries
}

function loadEnvFileIfPresent(filePath) {
  if (!existsSync(filePath)) {
    return null
  }

  const content = readFileSync(filePath, 'utf8')
  const parsed = parseEnvFile(content)

  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined) {
      process.env[key] = value
    }
  }

  return filePath
}

function getDefaultRootDir() {
  const currentDir = path.dirname(fileURLToPath(import.meta.url))
  return path.resolve(currentDir, '..', '..')
}

export function loadWebEnv(options = {}) {
  const rootDir = options.rootDir ?? getDefaultRootDir()
  const appDir = path.join(rootDir, 'apps', 'web')
  const loadedFiles = []

  const candidateFiles = [
    ...ENV_FILENAMES.map(filename => path.join(appDir, filename)),
    ...ENV_FILENAMES.map(filename => path.join(rootDir, filename)),
  ]

  for (const candidateFile of candidateFiles) {
    const loadedFile = loadEnvFileIfPresent(candidateFile)
    if (loadedFile) {
      loadedFiles.push(loadedFile)
    }
  }

  return {
    rootDir,
    appDir,
    loadedFiles,
  }
}
