import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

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
  command('docker', ['cp', `${container}:${binaryPath}`, binary])
  command('docker', ['cp', `${container}:/encore/infra.config.json`, embeddedConfig])
  const compiler = command('go', ['version', '-m', binary])
  assert.match(compiler.split('\n')[0], /: go1\.27\.2-encore$/)
  const embedded = JSON.parse(readFileSync(embeddedConfig, 'utf8'))
  const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'))
  // Encore adds hosted-services/gateways and defaults while embedding. Every
  // resource/secret key must remain present with the dummy endpoint/value.
  for (const key of ['metadata', 'sql_servers', 'redis', 'secrets']) {
    assertSubset(embedded[key], fixture[key])
  }
  assert.ok(embedded.hosted_services.length > 0)
  const evidence = {
    source: command('git', ['rev-parse', 'HEAD']),
    image: inspect.Id,
    platform: `${inspect.Os}/${inspect.Architecture}`,
    compiler: compiler.split('\n')[0].split(': ').at(-1),
    hosted_services: embedded.hosted_services,
    sql_databases: fixture.sql_servers.flatMap(server => Object.keys(server.databases)),
    redis_clusters: Object.keys(fixture.redis),
    secret_names: Object.keys(fixture.secrets),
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
    for (const [key, value] of Object.entries(expected)) assertSubset(actual[key], value)
  } else assert.equal(actual, expected)
}
