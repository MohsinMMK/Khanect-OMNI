#!/usr/bin/env node
/**
 * OpenFGA Shadow → Enforce Transition Helper
 *
 * Validates readiness before flipping OPENFGA_ENFORCEMENT_MODE from shadow
 * to enforce. Checks:
 *   1. OpenFGA server connectivity and model publishing
 *   2. Tuple sync drift (runs sync-tuples.mjs --verify)
 *   3. Recent shadow-mode would-deny event count
 *
 * USAGE:
 *   node scripts/openfga/transition-mode.mjs --verify-only
 *   node scripts/openfga/transition-mode.mjs --dry-run
 *   node scripts/openfga/transition-mode.mjs --apply
 *
 * ENV:
 *   OPENFGA_API_URL, OPENFGA_STORE_ID, OPENFGA_AUTHORIZATION_MODEL_ID
 *   OPENFGA_API_TOKEN (optional)
 *   SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY
 */

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function hasValue(value) {
  return normalizeText(value).length > 0
}

function getFlag(name) {
  return process.argv.slice(2).includes(`--${name}`)
}

function createOpenFgaConfig() {
  const config = {
    apiUrl: normalizeText(process.env.OPENFGA_API_URL),
    storeId: normalizeText(process.env.OPENFGA_STORE_ID),
    authorizationModelId: normalizeText(process.env.OPENFGA_AUTHORIZATION_MODEL_ID),
    apiToken: normalizeText(process.env.OPENFGA_API_TOKEN) || null,
  }
  const missing = Object.entries(config)
    .filter(([, v]) => !hasValue(v) && v !== null)
    .map(([k]) => k)
  if (missing.length > 0) {
    throw new Error(`Missing OpenFGA configuration: ${missing.join(', ')}`)
  }
  return config
}

function buildHeaders(config) {
  const headers = { 'Content-Type': 'application/json' }
  if (config.apiToken) headers.Authorization = `Bearer ${config.apiToken}`
  return headers
}

async function checkServerHealth(config) {
  const url = `${config.apiUrl.replace(/\/+$/, '')}/healthz`
  try {
    const res = await fetch(url, { headers: buildHeaders(config) })
    return { ok: res.ok, status: res.status }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

async function checkModelPublished(config) {
  const url = `${config.apiUrl.replace(/\/+$/, '')}/stores/${config.storeId}/authorization-models/${config.authorizationModelId}`
  try {
    const res = await fetch(url, { headers: buildHeaders(config) })
    if (!res.ok) return { ok: false, status: res.status }
    const data = await res.json()
    return { ok: true, typeDefinitions: data.authorization_model?.type_definitions?.length ?? 0 }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

async function checkTupleSync() {
  // We spawn the sync script in verify mode and capture its exit code.
  const { spawn } = await import('node:child_process')
  const { fileURLToPath } = await import('node:url')
  const scriptPath = fileURLToPath(new URL('sync-tuples.mjs', import.meta.url))

  return new Promise((resolve) => {
    const child = spawn('node', [scriptPath, '--verify'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => { stdout += d })
    child.stderr.on('data', (d) => { stderr += d })
    child.on('close', (code) => {
      try {
        const output = JSON.parse(stdout)
        resolve({ ok: code === 0, output, stderr })
      } catch {
        resolve({ ok: false, stdout, stderr })
      }
    })
  })
}

async function runChecks(config) {
  const results = {
    health: null,
    model: null,
    tupleSync: null,
    timestamp: new Date().toISOString(),
    storeId: config.storeId,
    modelId: config.authorizationModelId,
  }

  // 1. Server health
  results.health = await checkServerHealth(config)

  // 2. Model published
  results.model = await checkModelPublished(config)

  // 3. Tuple sync drift
  results.tupleSync = await checkTupleSync()

  return results
}

function printResults(results, isDryRun) {
  console.log('='.repeat(60))
  console.log('OpenFGA Shadow → Enforce Transition Readiness Check')
  console.log('='.repeat(60))
  console.log(`Mode: ${isDryRun ? 'DRY-RUN (read-only)' : 'APPLY (would update)'}`)
  console.log(`Store: ${results.storeId}`)
  console.log(`Model: ${results.modelId}`)
  console.log()

  const healthOk = results.health?.ok ?? false
  process.stdout.write('1. OpenFGA server health ................ ')
  console.log(healthOk ? `OK (${results.health.status})` : `FAIL (${results.health?.status ?? results.health?.error})`)

  const modelOk = results.model?.ok ?? false
  process.stdout.write('2. Authorization model published ........ ')
  console.log(modelOk ? `OK (${results.model.typeDefinitions} types)` : `FAIL (${results.model?.status ?? results.model?.error})`)

  const syncOk = results.tupleSync?.ok ?? false
  process.stdout.write('3. Tuple sync verification .............. ')
  if (syncOk) {
    console.log('OK (no drift)')
  } else {
    console.log('DRIFT DETECTED')
    if (results.tupleSync.output) {
      console.log(`   Writes: ${results.tupleSync.output.changes?.tenantWrites ?? '?'} tenant, ${results.tupleSync.output.changes?.resourceWrites ?? '?'} resource, ${results.tupleSync.output.changes?.domainWrites ?? '?'} domain`)
      console.log(`   Deletes: ${results.tupleSync.output.changes?.tenantDeletes ?? '?'} tenant, ${results.tupleSync.output.changes?.resourceDeletes ?? '?'} resource, ${results.tupleSync.output.changes?.domainDeletes ?? '?'} domain`)
    }
  }

  console.log()
  console.log('4. Shadow-mode would-deny events')
  console.log('   Manual step: query your observability stack for logs with')
  console.log('   {"wouldDeny":true} in the last 7 days. If the count is >0,')
  console.log('   investigate before enforcing.')
  console.log()

  const allOk = healthOk && modelOk && syncOk
  console.log('='.repeat(60))
  console.log(`RESULT: ${allOk ? 'All automated checks passed.' : 'One or more checks FAILED.'}`)
  console.log('='.repeat(60))

  if (allOk && isDryRun) {
    console.log()
    console.log('Next steps to enable enforce mode:')
    console.log('  a) Verify shadow logs show zero unexpected would-deny events.')
    console.log('  b) Set OPENFGA_ENFORCE_CANARY_TENANTS for a gradual rollout.')
    console.log('  c) Update the web-vite-env secret:')
    console.log('       kubectl -n apps-production patch secret web-vite-env --type merge \\')
    console.log('         -p \'{"data":{"OPENFGA_ENFORCEMENT_MODE":"'+ Buffer.from('enforce').toString('base64') + '"}}\'')
    console.log('  d) Re-run this script with --apply after patching.')
  } else if (allOk) {
    console.log()
    console.log('Apply mode does not automatically patch secrets.')
    console.log('Use the kubectl command above to update the runtime environment.')
  }

  return allOk
}

async function main() {
  const isVerifyOnly = getFlag('verify-only')
  const isDryRun = !getFlag('apply')
  const config = createOpenFgaConfig()

  const results = await runChecks(config)

  if (isVerifyOnly) {
    const allOk = (results.health?.ok ?? false) && (results.model?.ok ?? false) && (results.tupleSync?.ok ?? false)
    const report = {
      ok: allOk,
      timestamp: results.timestamp,
      storeId: results.storeId,
      modelId: results.modelId,
      checks: {
        health: { ok: results.health?.ok ?? false, status: results.health?.status, error: results.health?.error },
        model: { ok: results.model?.ok ?? false, typeDefinitions: results.model?.typeDefinitions, error: results.model?.error },
        tupleSync: { ok: results.tupleSync?.ok ?? false, output: results.tupleSync?.output, error: results.tupleSync?.stderr },
      },
    }
    console.log(JSON.stringify(report, null, 2))
    process.exit(allOk ? 0 : 1)
  }

  const allOk = printResults(results, isDryRun)
  if (!allOk) {
    if (!results.tupleSync?.ok) {
      console.log(`\nRun: node scripts/openfga/sync-tuples.mjs --apply`)
    }
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(`\nERROR: ${err.message}`)
  process.exit(1)
})
