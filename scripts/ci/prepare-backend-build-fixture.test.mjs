import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { makeBuildFixture } from './prepare-backend-build-fixture.mjs'

const template = JSON.parse(readFileSync('services/backend/infra-config.production.json', 'utf8'))

test('production template declares every database and secret required by current backend source', () => {
  const result = spawnSync('node', ['scripts/verify-encore-infra.cjs'], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stdout + result.stderr)
})

test('resource verifier rejects SQL database property silently ignored by pinned Encore', () => {
  const dir = mkdtempSync(join(tmpdir(), 'omni-infra-schema-'))
  try {
    const wrong = structuredClone(template)
    const entry = wrong.sql_servers[0].databases.agent
    entry.database = entry.name
    delete entry.name
    const file = join(dir, 'invalid-config.json')
    writeFileSync(file, JSON.stringify(wrong))
    const result = spawnSync('node', ['scripts/verify-encore-infra.cjs', file], { encoding: 'utf8' })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /agent: unsupported "database" field; use "name"/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('fixture preserves actual production config shape and compiler environment without live addresses', () => {
  const original = structuredClone(template)
  const fixture = makeBuildFixture(template)
  assert.deepEqual(template, original)
  function shape(value) {
    if (Array.isArray(value)) return value.map(shape)
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, shape(child)]))
    return typeof value
  }
  assert.deepEqual(shape(fixture), shape(template))
  assert.deepEqual(fixture.metadata, template.metadata)
  fixture.sql_servers.forEach((server, index) => {
    assert.match(server.host, /\.build-fixture\.invalid:5432$/)
    const actual = structuredClone(server.databases)
    const expected = structuredClone(template.sql_servers[index].databases)
    for (const [name, db] of Object.entries(actual)) {
      assert.equal(db.name, name)
      assert.ok(!Object.hasOwn(db, 'database'))
    }
    for (const db of Object.values(actual)) db.password = '${MANAGED_PG_PASSWORD}'
    assert.deepEqual(actual, expected)
  })
  assert.deepEqual(Object.keys(fixture.secrets), Object.keys(template.secrets))
  assert.match(fixture.redis.security.host, /\.build-fixture\.invalid:6379$/)
  assert.deepEqual(fixture.redis.security.auth, { ...template.redis.security.auth, password: 'nonsecret-build-fixture' })
  assert.match(fixture.secrets.LiveKitURL, /^wss:\/\/.*\.invalid$/)
  assert.doesNotMatch(JSON.stringify(fixture), /svc\.cluster\.local|\$\{/)
})

test('new unresolved credentials fail rather than reading ambient environment or silently building', () => {
  const changed = structuredClone(template)
  changed.secrets.NewProvider = '${NEW_PROVIDER_SECRET}'
  assert.throws(() => makeBuildFixture(changed), /Unsupported template placeholder: NEW_PROVIDER_SECRET/)
})
