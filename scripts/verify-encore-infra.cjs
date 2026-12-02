#!/usr/bin/env node

var fs = require('fs')
var path = require('path')

var repoRoot = path.resolve(__dirname, '..')
var backendRoot = path.resolve(repoRoot, 'services', 'backend')
var configPaths = process.argv.length > 2
  ? process.argv.slice(2).map(function (arg) {
      return path.isAbsolute(arg) ? arg : path.resolve(process.cwd(), arg)
    })
  : [
      path.resolve(backendRoot, 'infra-config.production.json'),
    ]

function walk(dir, files) {
  var collected = files || []
  var entries = fs.readdirSync(dir, { withFileTypes: true })

  for (var i = 0; i < entries.length; i += 1) {
    var entry = entries[i]
    if (entry.name.charAt(0) === '.') {
      continue
    }

    var fullPath = path.resolve(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath, collected)
      continue
    }

    if (entry.isFile() && /\.go$/.test(fullPath)) {
      collected.push(fullPath)
    }
  }

  return collected
}

function collectRequiredResources() {
  var databases = {}
  var secrets = {}
  var files = walk(backendRoot, [])

  for (var i = 0; i < files.length; i += 1) {
    var content = fs.readFileSync(files[i], 'utf8')
    var databaseRegex = /sqldb\.NewDatabase\("([^"]+)"/g
    var databaseMatch

    while ((databaseMatch = databaseRegex.exec(content)) !== null) {
      databases[databaseMatch[1]] = true
    }

    var secretBlockRegex = /var\s+secrets\s+struct\s*\{([\s\S]*?)\n\}/g
    var secretBlockMatch
    while ((secretBlockMatch = secretBlockRegex.exec(content)) !== null) {
      var fieldRegex = /^\s*([A-Z][A-Za-z0-9_]*)\s+string\b/gm
      var fieldMatch
      while ((fieldMatch = fieldRegex.exec(secretBlockMatch[1])) !== null) {
        secrets[fieldMatch[1]] = true
      }
    }
  }

  return {
    databases: Object.keys(databases).sort(),
    secrets: Object.keys(secrets).sort(),
  }
}

function readConfig(configPath) {
  return JSON.parse(fs.readFileSync(configPath, 'utf8'))
}

function validateConfig(configPath, required) {
  var config = readConfig(configPath)
  var declaredDatabases = {}
  var declaredSecrets = {}
  var invalidDatabaseFields = []
  var sqlServers = config.sql_servers || []
  var i

  for (i = 0; i < sqlServers.length; i += 1) {
    var databases = sqlServers[i].databases || {}
    var databaseNames = Object.keys(databases)
    for (var j = 0; j < databaseNames.length; j += 1) {
      declaredDatabases[databaseNames[j]] = true
      var database = databases[databaseNames[j]]
      // Encore 1.57.5 SQLDatabase uses JSON "name". Unknown "database" is
      // silently discarded during export, so resource-name coverage alone
      // cannot prove that intended database mapping fields survive embedding.
      if (Object.prototype.hasOwnProperty.call(database, 'database')) {
        invalidDatabaseFields.push(databaseNames[j] + ': unsupported "database" field; use "name"')
      }
    }
  }

  var secretNames = Object.keys(config.secrets || {})
  for (i = 0; i < secretNames.length; i += 1) {
    declaredSecrets[secretNames[i]] = true
  }

  return {
    configPath: configPath,
    missingDatabases: required.databases.filter(function (name) {
      return !declaredDatabases[name]
    }),
    missingSecrets: required.secrets.filter(function (name) {
      return !declaredSecrets[name]
    }),
    invalidDatabaseFields: invalidDatabaseFields,
  }
}

var required = collectRequiredResources()
var failures = []

for (var i = 0; i < configPaths.length; i += 1) {
  var configPath = configPaths[i]
  if (!fs.statSync(configPath).isFile()) {
    continue
  }

  var result = validateConfig(configPath, required)
  if (result.missingDatabases.length > 0 || result.missingSecrets.length > 0 || result.invalidDatabaseFields.length > 0) {
    failures.push(result)
  }
}

if (failures.length > 0) {
  console.error('Encore infra config drift detected.\n')
  for (var failureIndex = 0; failureIndex < failures.length; failureIndex += 1) {
    var failure = failures[failureIndex]
    console.error(path.relative(repoRoot, failure.configPath) + ':')
    if (failure.missingDatabases.length > 0) {
      console.error('  missing databases: ' + failure.missingDatabases.join(', '))
    }
    if (failure.missingSecrets.length > 0) {
      console.error('  missing secrets: ' + failure.missingSecrets.join(', '))
    }
    if (failure.invalidDatabaseFields.length > 0) {
      console.error('  invalid database config: ' + failure.invalidDatabaseFields.join(', '))
    }
    console.error('')
  }
  process.exit(1)
}

console.log('Encore infra config validation passed.')
