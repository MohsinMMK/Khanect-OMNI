import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

function sandbox(run) {
  const dir = mkdtempSync(join(tmpdir(), 'omni-ci-preflight-'))
  try { run(dir) } finally { rmSync(dir, { recursive: true, force: true }) }
}

test('PostgreSQL preflight exposes official-image pull errors and stops', () => sandbox(dir => {
  const calls = join(dir, 'calls')
  writeFileSync(join(dir, 'docker'), `#!/bin/sh
echo "$*" >> "$CALLS"
if [ "$1" = info ]; then exit 0; fi
echo "fixture registry pull error" >&2
exit 23
`, { mode: 0o755 })
  const result = spawnSync('bash', ['scripts/ci/prepare-encore-postgres.sh'], {
    encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, CALLS: calls },
  })
  assert.equal(result.status, 23)
  assert.match(result.stderr, /fixture registry pull error/)
  assert.deepEqual(readFileSync(calls, 'utf8').trim().split('\n'), ['info', 'pull encoredotdev/postgres:18'])
}))

test('PostgreSQL preflight does not pull without an available daemon', () => sandbox(dir => {
  writeFileSync(join(dir, 'docker'), '#!/bin/sh\n[ "$1" = info ] && exit 1\necho unexpected-pull >&2\nexit 99\n', { mode: 0o755 })
  const result = spawnSync('bash', ['scripts/ci/prepare-encore-postgres.sh'], {
    encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
  })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /Docker daemon is unavailable/)
  assert.doesNotMatch(result.stderr, /unexpected-pull/)
}))

test('Encore toolchain rejects a corrupted archive before extracting or selecting it', () => sandbox(dir => {
  writeFileSync(join(dir, 'curl'), `#!/bin/sh
while [ "$#" -gt 0 ]; do
  if [ "$1" = --output ]; then shift; printf corrupt > "$1"; exit 0; fi
  shift
done
exit 99
`, { mode: 0o755 })
  writeFileSync(join(dir, 'tar'), '#!/bin/sh\necho unexpected-extraction >&2\nexit 99\n', { mode: 0o755 })
  const envFile = join(dir, 'env')
  writeFileSync(envFile, '')
  const result = spawnSync('bash', [resolve('scripts/ci/prepare-encore-go.sh')], {
    encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, RUNNER_TEMP: dir, GITHUB_ENV: envFile },
  })
  assert.notEqual(result.status, 0)
  assert.match(result.stdout + result.stderr, /checksum did NOT match|FAILED/)
  assert.doesNotMatch(result.stderr, /unexpected-extraction/)
  assert.equal(readFileSync(envFile, 'utf8'), '')
}))
