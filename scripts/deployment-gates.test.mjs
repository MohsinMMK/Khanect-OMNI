import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const workflow = readFileSync(new URL('../.github/workflows/deploy-production.yaml', import.meta.url), 'utf8')
const deployJob = workflow.split('\n  build-and-deploy:\n')[1].split('\n    steps:')[0]
const condition = deployJob.match(/if: \$\{\{ (.+) \}\}/)[1]

function canDeploy({ confirm = 'success', prereq = 'success', ci = 'skipped', fresh = 'false', secrets = 'true', cancelled = false } = {}) {
  // Evaluate the actual workflow expression, including the skipped-CI promotion path.
  const expression = condition.replaceAll('needs.confirm-gate', 'needs.confirmGate')
    .replaceAll('needs.deploy-prereq', 'needs.deployPrereq')
    .replaceAll('needs.ci-gate', 'needs.ciGate')
  return runInNewContext(expression, {
    always: () => true,
    cancelled: () => cancelled,
    needs: {
      confirmGate: { result: confirm },
      deployPrereq: { result: prereq, outputs: { can_deploy: secrets, build_fresh: fresh } },
      ciGate: { result: ci },
    },
  })
}

test('promotion requires successful confirmation even when CI is skipped', () => {
  for (const confirm of ['failure', 'skipped', 'cancelled']) {
    assert.equal(canDeploy({ confirm }), false, confirm)
  }
  assert.match(deployJob, /needs: \[confirm-gate, ci-gate, deploy-prereq\]/)
})

test('promotion permits a confirmed existing image without rebuilding', () => {
  assert.equal(canDeploy(), true)
})

test('fresh builds require passing CI', () => {
  for (const ci of ['failure', 'skipped', 'cancelled']) {
    assert.equal(canDeploy({ fresh: 'true', ci }), false, ci)
  }
  assert.equal(canDeploy({ fresh: 'true', ci: 'success' }), true)
})

test('failed prerequisites, missing secrets and cancellation block deployment', () => {
  assert.equal(canDeploy({ prereq: 'failure' }), false)
  assert.equal(canDeploy({ secrets: 'false' }), false)
  assert.equal(canDeploy({ cancelled: true }), false)
})

// Verify source ordering in every compiler entry point; these tests never deploy.
test('fresh production backend builds select the same patched fork as CI before Encore starts', () => {
  const steps = workflow.split('      - name: ')
  const fork = steps.find(step => step.startsWith('Install patched Encore Go toolchain\n'))
  assert.ok(fork)
  assert.match(fork, /if: \$\{\{ needs\.deploy-prereq\.outputs\.build_fresh == 'true' && inputs\.deploy_backend \}\}/)
  assert.match(fork, /working-directory: \./)
  assert.match(fork, /run: bash scripts\/ci\/prepare-encore-go\.sh/)
  assert.ok(workflow.indexOf('Install patched Encore Go toolchain') < workflow.indexOf('Authenticate Encore CLI'))
  for (const file of ['ci.yaml', 'openapi-check.yml']) {
    const source = readFileSync(new URL(`../.github/workflows/${file}`, import.meta.url), 'utf8')
    assert.match(source, /run: bash scripts\/ci\/prepare-encore-go\.sh/)
    const firstDaemon = file === 'ci.yaml' ? 'Run Encore schema checks' : 'Generate OpenAPI spec'
    assert.ok(source.indexOf('Install patched Encore Go toolchain') < source.indexOf(firstDaemon))
  }
})
