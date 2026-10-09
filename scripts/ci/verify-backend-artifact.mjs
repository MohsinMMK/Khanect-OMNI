import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { declaredArtifactResources } from './encore-artifact-metadata.mjs'

const [image, fixturePath, outputDir] = process.argv.slice(2)
assert.ok(image && fixturePath && outputDir, 'Usage: node verify-backend-artifact.mjs IMAGE FIXTURE OUTPUT_DIR')
const command = (name, args) => execFileSync(name, args, { encoding: 'utf8' }).trim()
const inspect = JSON.parse(command('docker', ['image', 'inspect', image]))[0]
assert.equal(inspect.Os, 'linux')
assert.equal(inspect.Architecture, 'amd64')
const binaryPath = inspect.Config.Entrypoint[0]
assert.ok(binaryPath.startsWith('/') && !binaryPath.includes('supervisor'), 'Expected monolith binary entrypoint')

// A stopped container permits file extraction without starting the application,
// opening listeners, connecting to providers/DBs or applying migrations.
const container = command('docker', ['create', '--network', 'none', image])
try {
  const binary = join(outputDir, 'backend-binary')
  const embeddedConfig = join(outputDir, 'embedded-infra.json')
  const embeddedMetadata = join(outputDir, 'embedded-metadata.bin')
  command('docker', ['cp', `${container}:${binaryPath}`, binary])
  command('docker', ['cp', `${container}:/encore/infra.config.json`, embeddedConfig])
  command('docker', ['cp', `${container}:/encore/meta`, embeddedMetadata])
  const compiler = command('go', ['version', '-m', binary])
  assert.match(compiler.split('\n')[0], /: go1\.27\.2-encore$/)
  const embedded = JSON.parse(readFileSync(embeddedConfig, 'utf8'))
  const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'))
  assert.ok(embedded.hosted_services.length > 0)
  const required = declaredArtifactResources(readFileSync(embeddedMetadata), embedded.hosted_services)
  // Pinned exporter prunes resources unused by hosted services. Derive required
  // names from the image's own parser metadata; never waive a declared resource.
  const pick = (map, names) => Object.fromEntries(names.map(name => {
    assert.ok(Object.hasOwn(map, name), `Required fixture resource missing: ${name}`)
    return [name, map[name]]
  }))
  const fixtureDatabases = new Set(fixture.sql_servers.flatMap(server => Object.keys(server.databases)))
  for (const name of required.databases) assert.ok(fixtureDatabases.has(name), `Required fixture database missing: ${name}`)
  const expectedSql = fixture.sql_servers.map(server => ({ ...server,
    databases: Object.fromEntries(Object.entries(server.databases).filter(([name]) => required.databases.includes(name))),
  })).filter(server => Object.keys(server.databases).length > 0)
  assert.deepEqual(embedded.sql_servers.flatMap(server => Object.keys(server.databases)).sort(), required.databases)
  assertSubset(embedded.metadata, fixture.metadata)
  assertSubset(embedded.sql_servers, expectedSql)
  for (const [key, names] of [['redis', required.caches], ['secrets', required.secrets]]) {
    const actual = embedded[key] ?? {}
    assert.deepEqual(Object.keys(actual).sort(), names)
    assertSubset(actual, pick(fixture[key], names))
  }
  const evidence = {
    source: command('git', ['rev-parse', 'HEAD']),
    image: inspect.Id,
    platform: `${inspect.Os}/${inspect.Architecture}`,
    compiler: compiler.split('\n')[0].split(': ').at(-1),
    hosted_services: embedded.hosted_services,
    artifact_metadata_revision: required.revision,
    sql_databases: required.databases,
    redis_clusters: required.caches,
    pruned_unused_redis_clusters: Object.keys(fixture.redis).filter(name => !required.caches.includes(name)),
    secret_names: required.secrets,
    pruned_unused_secret_names: Object.keys(fixture.secrets).filter(name => !required.secrets.includes(name)),
    production_metadata: fixture.metadata,
    pushed: false,
    application_started: false,
    migrations_run: false,
    limitation: 'Production template build parity with nonsecret values and .invalid hosts; no live connectivity, credential validity or runtime behavior verified.',
  }
  writeFileSync(join(outputDir, 'artifact-evidence.json'), JSON.stringify(evidence, null, 2) + '\n')
  console.log(JSON.stringify(evidence, null, 2))
} finally {
  command('docker', ['rm', container])
}

function assertSubset(actual, expected) {
  if (expected && typeof expected === 'object') {
    assert.ok(actual && typeof actual === 'object', 'Required embedded config object missing')
    for (const [key, value] of Object.entries(expected)) assertSubset(actual[key], value)
  } else assert.equal(actual, expected)
}
