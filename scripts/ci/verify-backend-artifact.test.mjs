import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { makeBuildFixture } from './prepare-backend-build-fixture.mjs'

function inspectFixture(compiler, changeConfig, check) {
  const dir = mkdtempSync(join(tmpdir(), 'omni-artifact-proof-'))
  try {
    const config = makeBuildFixture(JSON.parse(readFileSync('services/backend/infra-config.production.json', 'utf8')))
    writeFileSync(join(dir, 'fixture.json'), JSON.stringify(config))
    const embedded = structuredClone(config)
    embedded.hosted_services = ['auth', 'patients']
    changeConfig?.(embedded)
    writeFileSync(join(dir, 'source-config.json'), JSON.stringify(embedded))
    writeFileSync(join(dir, 'docker'), `#!/usr/bin/env node
const fs = require('fs'); const args = process.argv.slice(2);
fs.appendFileSync(process.env.FIXTURE_DIR + '/calls', JSON.stringify(args) + '\\n');
if (args[0] === 'image' && args[1] === 'inspect') console.log(JSON.stringify([{Os:'linux',Architecture:'amd64',Id:'sha256:fixture',Config:{Entrypoint:['/artifacts/0/build/encore_app_out']}}]));
else if (args[0] === 'create') console.log('fixture-container');
else if (args[0] === 'cp') { if(args[1].endsWith('infra.config.json')) fs.copyFileSync(process.env.FIXTURE_DIR + '/source-config.json',args[2]); else fs.writeFileSync(args[2],'fixture-binary'); }
else if (args[0] !== 'rm') process.exit(99);
`, { mode: 0o755 })
    writeFileSync(join(dir, 'go'), `#!/bin/sh\nprintf '%s: %s\\n' "$3" '${compiler}'\n`, { mode: 0o755 })
    const result = spawnSync('node', [resolve('scripts/ci/verify-backend-artifact.mjs'), 'fixture:sha', join(dir, 'fixture.json'), dir], {
      encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, FIXTURE_DIR: dir },
    })
    const calls = readFileSync(join(dir, 'calls'), 'utf8').trim().split('\n').map(line => JSON.parse(line))
    assert.deepEqual(calls.map(args => args[0]), ['image', 'create', 'cp', 'cp', 'rm'])
    assert.deepEqual(calls[1], ['create', '--network', 'none', 'fixture:sha'])
    check(result, dir)
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

test('artifact proof extracts without execution and records patched compiler', () => {
  inspectFixture('go1.27.2-encore', null, (result, dir) => {
    assert.equal(result.status, 0, result.stderr)
    const evidence = JSON.parse(readFileSync(join(dir, 'artifact-evidence.json'), 'utf8'))
    assert.equal(evidence.compiler, 'go1.27.2-encore')
    assert.equal(evidence.application_started, false)
    assert.equal(evidence.pushed, false)
  })
})

test('artifact proof rejects vulnerable embedded compiler and cleans up stopped container', () => {
  inspectFixture('go1.26.3-encore', null, result => assert.notEqual(result.status, 0))
})

test('artifact proof rejects embedded config drift and cleans up stopped container', () => {
  inspectFixture('go1.27.2-encore', config => { config.sql_servers[0].host = 'unexpected.invalid:5432' }, result => assert.notEqual(result.status, 0))
})
