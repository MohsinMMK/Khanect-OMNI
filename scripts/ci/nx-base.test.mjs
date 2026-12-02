import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'

const base = (event, branch = 'master') => execFileSync('bash', ['scripts/ci/nx-base.sh', event, branch], { encoding: 'utf8' }).trim()
test('PR affected checks compare with their target branch', () => {
  assert.equal(base('pull_request', 'release'), 'origin/release')
})
test('manual checks include the current commit even on the default branch', () => {
  assert.equal(base('workflow_dispatch'), 'HEAD~1')
})
test('push checks include the current commit', () => {
  assert.equal(base('push'), 'HEAD~1')
})
