import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

import {
  validateMobileReleaseReadiness,
  validateOpenFgaReleaseReadiness,
} from './lib/release-readiness.mjs'

const VALID_SURFACES = new Set(['all', 'openfga', 'mobile'])
const VALID_MODES = new Set(['report', 'strict'])

function getFlag(name, fallback) {
  const prefix = `--${name}=`
  const match = process.argv.slice(2).find((value) => value.startsWith(prefix))
  return match ? match.slice(prefix.length) : fallback
}

function toAbsolutePath(repoPath) {
  return path.resolve(process.cwd(), repoPath)
}

function loadJson(repoPath) {
  return JSON.parse(readFileSync(toAbsolutePath(repoPath), 'utf8'))
}

function createBlockedResult(scope, label, errorMessage) {
  return {
    scope,
    label,
    status: 'blocked',
    errors: [errorMessage],
    warnings: [],
    manualSteps: [],
  }
}

function hasValue(value) {
  return typeof value === 'string' ? value.trim().length > 0 : false
}

function loadOpenFgaCoverageReport() {
  const output = execFileSync('node', ['scripts/openfga/sync-tuples.mjs', '--dry-run'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  return JSON.parse(output)
}

function loadOpenFgaTransitionReport() {
  const output = execFileSync('node', ['scripts/openfga/transition-mode.mjs', '--verify-only'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  return JSON.parse(output)
}

function printUsageAndExit() {
  console.error(
    'Usage: node scripts/preflight-release-readiness.mjs [--surface=all|openfga|mobile] [--mode=report|strict]'
  )
  process.exit(1)
}

function printResult(result) {
  console.log(`- ${result.label}: ${result.status}`)

  for (const error of result.errors) {
    console.log(`  error: ${error}`)
  }

  for (const warning of result.warnings) {
    console.log(`  warning: ${warning}`)
  }

  for (const manualStep of result.manualSteps) {
    console.log(`  manual: ${manualStep}`)
  }

  if (result.scope === 'openfga' && result.details) {
    console.log(`  detail: tenant_count=${result.details.tenantCount ?? 0}`)
    console.log(`  detail: drift_detected=${Boolean(result.details.driftDetected)}`)

    const uncoveredTenants = Array.isArray(result.details.uncoveredTenants)
      ? result.details.uncoveredTenants
      : []
    if (uncoveredTenants.length > 0) {
      for (const tenant of uncoveredTenants) {
        const tenantId = tenant.tenantId ?? tenant.tenantName ?? 'unknown'
        const adminTupleCount = tenant.adminTupleCount ?? 'unknown'
        const tupleCount = tenant.tupleCount ?? 'unknown'
        console.log(
          `  detail: uncovered_tenant=${tenantId} admin_tuples=${adminTupleCount} tuple_count=${tupleCount}`
        )
      }
    }
  }
}

function collectResults(surface) {
  const results = []

  if (surface === 'all' || surface === 'openfga') {
    try {
      const lifecycleManifest = loadJson('config/openfga/lifecycle.json')
      const hasRequiredOpenFgaEnv =
        hasValue(process.env.OPENFGA_API_URL) &&
        hasValue(process.env.OPENFGA_STORE_ID) &&
        hasValue(process.env.OPENFGA_AUTHORIZATION_MODEL_ID)

      let coverageReport = null
      let coverageCollectionError = null

      let transitionReport = null
      let transitionCollectionError = null

      if (hasRequiredOpenFgaEnv) {
        try {
          coverageReport = loadOpenFgaCoverageReport()
        } catch (error) {
          coverageCollectionError =
            error instanceof Error ? error.message : 'unknown coverage collection error'
        }

        try {
          transitionReport = loadOpenFgaTransitionReport()
        } catch (error) {
          transitionCollectionError =
            error instanceof Error ? error.message : 'unknown transition check error'
        }
      }

      results.push(
        validateOpenFgaReleaseReadiness({
          env: process.env,
          lifecycleManifest,
          fileExists: (repoPath) => existsSync(toAbsolutePath(repoPath)),
          coverageReport,
          coverageCollectionError,
        })
      )

      // Separate result for enforce transition readiness
      if (transitionReport || transitionCollectionError) {
        const transitionResult = createBlockedResult('openfga', 'OpenFGA enforce transition')
        if (transitionCollectionError) {
          transitionResult.errors.push(`Failed to run transition readiness check: ${transitionCollectionError}`)
        } else if (!transitionReport.ok) {
          transitionResult.errors.push('OpenFGA enforce transition checks failed. Run `node scripts/openfga/transition-mode.mjs` for details.')
          const failedChecks = Object.entries(transitionReport.checks || {})
            .filter(([, v]) => !v.ok)
            .map(([k]) => k)
          if (failedChecks.length > 0) {
            transitionResult.errors.push(`Failed checks: ${failedChecks.join(', ')}`)
          }
        } else {
          transitionResult.status = 'ready'
          transitionResult.errors = []
        }
        results.push(transitionResult)
      }
    } catch (error) {
      results.push(
        createBlockedResult(
          'openfga',
          'OpenFGA lifecycle',
          `Failed to load OpenFGA lifecycle manifest: ${error instanceof Error ? error.message : 'unknown error'}`
        )
      )
    }
  }

  if (surface === 'all' || surface === 'mobile') {
    for (const appName of ['mobile-patient', 'mobile-staff']) {
      const appRootDir = `apps/${appName}`

      try {
        results.push(
          validateMobileReleaseReadiness({
            appLabel: appName,
            appRootDir,
            easConfig: loadJson(`${appRootDir}/eas.json`),
            appConfig: loadJson(`${appRootDir}/app.json`),
            fileExists: (repoPath) => existsSync(toAbsolutePath(repoPath)),
          })
        )
      } catch (error) {
        results.push(
          createBlockedResult(
            'mobile',
            appName,
            `Failed to load ${appRootDir} release config: ${error instanceof Error ? error.message : 'unknown error'}`
          )
        )
      }
    }
  }

  return results
}

const surface = getFlag('surface', 'all')
const mode = getFlag('mode', 'report')

if (!VALID_SURFACES.has(surface) || !VALID_MODES.has(mode)) {
  printUsageAndExit()
}

const results = collectResults(surface)
const hasBlockedResults = results.some((result) => result.status === 'blocked')

console.log(`Release readiness (${mode})`)
for (const result of results) {
  printResult(result)
}

console.log(`Overall status: ${hasBlockedResults ? 'blocked' : 'ready'}`)

if (hasBlockedResults && mode === 'report') {
  console.log(
    'Report mode completed without failing the process. Use --mode=strict to fail on blocked prerequisites.'
  )
}

if (hasBlockedResults && mode === 'strict') {
  process.exit(1)
}
