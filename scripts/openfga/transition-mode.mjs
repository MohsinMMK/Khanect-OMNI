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
 *   cd apps/web-vite
 *   node ../../scripts/openfga/transition-mode.mjs --dry-run
 *   node ../../scripts/openfga/transition-mode.mjs --apply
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
    return { ok: true, typeDefinitions: data.type_definitions?.length ?? 0 }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

async function checkTupleSync() {
  // We spawn the sync script in verify mode and capture its exit code.
  const { spawn } = await import('node:child_process')
  const scriptPath = new URL('sync-tuples.mjs', import.meta.url).pathname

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

async function main() {
  const isDryRun = !getFlag('apply')
  const config = createOpenFgaConfig()

  console.log('='.repeat(60))
  console.log('OpenFGA Shadow → Enforce Transition Readiness Check')
  console.log('='.repeat(60))
  console.log(`Mode: ${isDryRun ? 'DRY-RUN (read-only)' : 'APPLY (would update)'}`)
  console.log(`Store: ${config.storeId}`)
  console.log(`Model: ${config.authorizationModelId}`)
  console.log()

  // 1. Server health
  process.stdout.write('1. OpenFGA server health ................ ')
  const health = await checkServerHealth(config)
  if (!health.ok) {
    console.log(`FAIL (${health.status ?? health.error})`)
    process.exit(1)
  }
  console.log(`OK (${health.status})`)

  // 2. Model published
  process.stdout.write('2. Authorization model published ........ ')
  const model = await checkModelPublished(config)
  if (!model.ok) {
    console.log(`FAIL (${model.status ?? model.error})`)
    process.exit(1)
  }
  console.log(`OK (${model.typeDefinitions} types)`)

  // 3. Tuple sync drift
  process.stdout.write('3. Tuple sync verification .............. ')
  const sync = await checkTupleSync()
  if (!sync.ok) {
    console.log(`DRIFT DETECTED`)
    if (sync.output) {
      console.log(`   Writes: ${sync.output.changes?.tenantWrites ?? '?'} tenant, ${sync.output.changes?.resourceWrites ?? '?'} resource, ${sync.output.changes?.domainWrites ?? '?'} domain`)
      console.log(`   Deletes: ${sync.output.changes?.tenantDeletes ?? '?'} tenant, ${sync.output.changes?.resourceDeletes ?? '?'} resource, ${sync.output.changes?.domainDeletes ?? '?'} domain`)
    }
    console.log(`\nRun: node scripts/openfga/sync-tuples.mjs --apply`)
    process.exit(1)
  }
  console.log(`OK (no drift)`)

  // 4. Shadow log summary (best-effort — we can't query logs programmatically
  // without a logging backend, so we print guidance)
  console.log()
  console.log('4. Shadow-mode would-deny events')
  console.log('   Manual step: query your observability stack for logs with')
  console.log('   {"wouldDeny":true} in the last 7 days. If the count is >0,')
  console.log('   investigate before enforcing.')
  console.log()

  // Summary
  console.log('='.repeat(60))
  console.log('RESULT: All automated checks passed.')
  console.log('='.repeat(60))

  if (isDryRun) {
    console.log()
    console.log('Next steps to enable enforce mode:')
    console.log('  a) Verify shadow logs show zero unexpected would-deny events.')
    console.log('  b) Set OPENFGA_ENFORCE_CANARY_TENANTS for a gradual rollout.')
    console.log('  c) Update the web-vite-env secret:')
    console.log('       kubectl -n apps-staging patch secret web-vite-env --type merge \\')
    console.log('         -p \'{"data":{"OPENFGA_ENFORCEMENT_MODE":"'+ Buffer.from('enforce').toString('base64') + '"}}\'')
    console.log('  d) Re-run this script with --apply after patching.')
  } else {
    console.log()
    console.log('Apply mode does not automatically patch secrets.')
    console.log('Use the kubectl command above to update the runtime environment.')
  }
}

main().catch((err) => {
  console.error(`\nERROR: ${err.message}`)
  process.exit(1)
})
