import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { makeBuildFixture } from './prepare-backend-build-fixture.mjs'
import { declaredArtifactResources } from './encore-artifact-metadata.mjs'

function field(number, value) {
  const bytes = Buffer.isBuffer(value) ? value : Buffer.from(value)
  const varint = value => {
    const out = []
    do { out.push((value & 127) | (value > 127 ? 128 : 0)); value = Math.floor(value / 128) } while (value)
    return Buffer.from(out)
  }
  return Buffer.concat([varint(number * 8 + 2), varint(bytes.length), bytes])
}

function metadata(config, cacheDeclared) {
  return Buffer.concat([
    field(5, Buffer.concat([field(1, 'auth'), ...Object.keys(config.sql_servers[0].databases).map(name => field(5, name))])),
    field(5, field(1, 'patients')),
    field(4, Buffer.concat([field(4, 'auth'), ...Object.keys(config.secrets).map(name => field(5, name))])),
    ...(cacheDeclared ? [field(11, Buffer.concat([field(1, 'security'), field(3, field(3, 'auth'))]))] : []),
  ])
}

function inspectFixture(compiler, changeConfig, check, cacheDeclared = false, changeFixture) {
  const dir = mkdtempSync(join(tmpdir(), 'omni-artifact-proof-'))
  try {
    const config = makeBuildFixture(JSON.parse(readFileSync('services/backend/infra-config.production.json', 'utf8')))
    const embedded = structuredClone(config)
    embedded.hosted_services = ['auth', 'patients']
    if (!cacheDeclared) delete embedded.redis // Official unused-resource pruning.
    changeConfig?.(embedded)
    writeFileSync(join(dir, 'source-config.json'), JSON.stringify(embedded))
    writeFileSync(join(dir, 'source-metadata.bin'), metadata(config, cacheDeclared))
    changeFixture?.(config)
    writeFileSync(join(dir, 'fixture.json'), JSON.stringify(config))
    writeFileSync(join(dir, 'docker'), `#!/usr/bin/env node
const fs = require('fs'); const args = process.argv.slice(2);
fs.appendFileSync(process.env.FIXTURE_DIR + '/calls', JSON.stringify(args) + '\\n');
if (args[0] === 'image' && args[1] === 'inspect') console.log(JSON.stringify([{Os:'linux',Architecture:'amd64',Id:'sha256:fixture',Config:{Entrypoint:['/artifacts/0/build/encore_app_out']}}]));
else if (args[0] === 'create') console.log('fixture-container');
else if (args[0] === 'cp') { if(args[1].endsWith('infra.config.json')) fs.copyFileSync(process.env.FIXTURE_DIR + '/source-config.json',args[2]); else if(args[1].endsWith('/encore/meta')) fs.copyFileSync(process.env.FIXTURE_DIR + '/source-metadata.bin',args[2]); else fs.writeFileSync(args[2],'fixture-binary'); }
else if (args[0] !== 'rm') process.exit(99);
`, { mode: 0o755 })
    writeFileSync(join(dir, 'go'), `#!/bin/sh\nprintf '%s: %s\\n' "$3" '${compiler}'\n`, { mode: 0o755 })
    const result = spawnSync('node', [resolve('scripts/ci/verify-backend-artifact.mjs'), 'fixture:sha', join(dir, 'fixture.json'), dir], {
      encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, FIXTURE_DIR: dir },
    })
    const calls = readFileSync(join(dir, 'calls'), 'utf8').trim().split('\n').map(line => JSON.parse(line))
    assert.deepEqual(calls.map(args => args[0]), ['image', 'create', 'cp', 'cp', 'cp', 'rm'])
    assert.deepEqual(calls[1], ['create', '--network', 'none', 'fixture:sha'])
    check(result, dir)
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

test('artifact proof extracts without execution and records patched compiler', () => {
  inspectFixture('go1.27.3-encore', null, (result, dir) => {
    assert.equal(result.status, 0, result.stderr)
    const evidence = JSON.parse(readFileSync(join(dir, 'artifact-evidence.json'), 'utf8'))
    assert.equal(evidence.compiler, 'go1.27.3-encore')
    assert.equal(evidence.application_started, false)
    assert.equal(evidence.pushed, false)
    assert.deepEqual(evidence.redis_clusters, [])
    assert.deepEqual(evidence.pruned_unused_redis_clusters, ['security'])
  })
})

test('artifact proof rejects vulnerable embedded compiler and cleans up stopped container', () => {
  inspectFixture('go1.26.3-encore', null, result => assert.notEqual(result.status, 0))
})

test('artifact proof rejects embedded config drift and cleans up stopped container', () => {
  inspectFixture('go1.27.3-encore', config => { config.sql_servers[0].host = 'unexpected.invalid:5432' }, result => assert.notEqual(result.status, 0))
})

test('artifact proof retains a metadata-declared hosted cache and checks exact dummy credentials', () => {
  inspectFixture('go1.27.3-encore', null, (result, dir) => {
    assert.equal(result.status, 0, result.stderr)
    const evidence = JSON.parse(readFileSync(join(dir, 'artifact-evidence.json'), 'utf8'))
    assert.deepEqual(evidence.redis_clusters, ['security'])
    assert.deepEqual(evidence.pruned_unused_redis_clusters, [])
  }, true)
  inspectFixture('go1.27.3-encore', config => { config.redis.security.auth.password = 'unexpected-credential' }, result => assert.notEqual(result.status, 0), true)
})

test('artifact proof rejects missing metadata-declared cache or secret', () => {
  inspectFixture('go1.27.3-encore', config => { delete config.redis }, result => assert.notEqual(result.status, 0), true)
  inspectFixture('go1.27.3-encore', config => { delete config.secrets.SupabaseJWTSecret }, result => assert.notEqual(result.status, 0))
})

test('artifact proof rejects required database missing from fixture even if embedded config contains it', () => {
  inspectFixture('go1.27.3-encore', null, result => {
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /Required fixture database missing: agent/)
  }, false, config => { delete config.sql_servers[0].databases.agent })
})

test('resource metadata reader rejects malformed or truncated protobuf input', () => {
  assert.throws(() => declaredArtifactResources(Buffer.from([0x80]), ['auth']), /Truncated metadata varint/)
  assert.throws(() => declaredArtifactResources(Buffer.from([0x2a, 0x40, 0x01]), ['auth']), /Truncated metadata field/)
})
