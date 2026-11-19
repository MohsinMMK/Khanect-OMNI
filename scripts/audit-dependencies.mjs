#!/usr/bin/env node
/**
 * High/critical dependency audit gate (non-mutating).
 *
 * Runs `pnpm audit --audit-level high --json` without --ignore so default
 * workspace audit config is never rewritten. Evaluates the JSON report and
 * fails on every high or critical advisory.
 *
 * Usage:
 *   node scripts/audit-dependencies.mjs
 */

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Exceptions are allowed only when the vulnerable code is removed by a reviewed
 * pnpm patch registered under `patchedDependencies` in pnpm-workspace.yaml.
 * `pnpm audit` matches by version and cannot see a patch, so each entry names the
 * patch that fixes it; audit-dependencies.test.mjs verifies the patch is wired up.
 */
export const PATCHED_HIGH_CRITICAL_EXCEPTIONS = Object.freeze([
  Object.freeze({
    // decode-uri-component <=0.5.0: quadratic replacement of percent-encoded runs.
    // Fixed upstream only in 0.5.1, which is ESM-only and cannot be require()d by
    // query-string@7 (expo-router). The patch backports the 0.5.1 single-pass decoder.
    ghsa: 'GHSA-qr28-fpjm-wq7f',
    dependency: 'decode-uri-component@0.2.2',
    patch: 'patches/decode-uri-component@0.2.2.patch',
  }),
])

export const ALLOWED_HIGH_CRITICAL_GHSAS = Object.freeze(
  PATCHED_HIGH_CRITICAL_EXCEPTIONS.map((exception) => exception.ghsa),
)

const GHSA_RE = /GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}/i

/**
 * @param {unknown} value
 * @returns {string | null}
 */
export function extractGhsaId(value) {
  if (value == null) return null
  if (typeof value === 'string') {
    const m = value.match(GHSA_RE)
    return m ? m[0].toUpperCase() : null
  }
  if (typeof value === 'object') {
    const obj = /** @type {Record<string, unknown>} */ (value)
    for (const key of ['github_advisory_id', 'ghsa', 'id', 'url', 'source']) {
      const found = extractGhsaId(obj[key])
      if (found) return found
    }
    if (Array.isArray(obj.via)) {
      for (const entry of obj.via) {
        const found = extractGhsaId(entry)
        if (found) return found
      }
    }
  }
  return null
}

/**
 * Normalize pnpm/npm advisory map|array into a list of records.
 * @param {unknown} advisories
 * @returns {Array<Record<string, unknown>>}
 */
export function listAdvisories(advisories) {
  if (Array.isArray(advisories)) {
    return advisories.filter((a) => a && typeof a === 'object')
  }
  if (advisories && typeof advisories === 'object') {
    return Object.values(advisories).filter((a) => a && typeof a === 'object')
  }
  return []
}

/**
 * Pure evaluator: high/critical findings must match the allowlist exactly.
 *
 * @param {unknown} report
 * @param {readonly string[]} [allowlist]
 * @returns {{
 *   ok: boolean,
 *   reason?: string,
 *   highCritical: Array<{ id: string, severity: string, package?: string }>,
 *   unexpected: string[],
 *   missing: string[],
 *   allowedPresent: string[],
 * }}
 */
export function evaluateHighCriticalAudit(
  report,
  allowlist = ALLOWED_HIGH_CRITICAL_GHSAS,
) {
  if (report == null || typeof report !== 'object' || Array.isArray(report)) {
    return {
      ok: false,
      reason: 'invalid report: expected a JSON object',
      highCritical: [],
      unexpected: [],
      missing: [...allowlist],
      allowedPresent: [],
    }
  }

  const body = /** @type {Record<string, unknown>} */ (report)
  if (!Object.prototype.hasOwnProperty.call(body, 'advisories')) {
    return {
      ok: false,
      reason: 'schema lacks advisories',
      highCritical: [],
      unexpected: [],
      missing: [...allowlist],
      allowedPresent: [],
    }
  }
  if (body.advisories == null || typeof body.advisories !== 'object') {
    return {
      ok: false,
      reason: 'schema lacks advisories',
      highCritical: [],
      unexpected: [],
      missing: [...allowlist],
      allowedPresent: [],
    }
  }

  const allow = new Set(
    [...allowlist].map((id) => String(id).toUpperCase()),
  )
  /** @type {Array<{ id: string, severity: string, package?: string }>} */
  const highCritical = []

  for (const advisory of listAdvisories(body.advisories)) {
    const id = extractGhsaId(advisory)

    const severity = String(advisory.severity ?? '').toLowerCase()
    if (severity !== 'high' && severity !== 'critical') continue

    const pkg =
      (typeof advisory.module_name === 'string' && advisory.module_name) ||
      (typeof advisory.name === 'string' && advisory.name) ||
      undefined

    if (!id) {
      highCritical.push({
        id: 'UNKNOWN',
        severity,
        package: pkg,
      })
      continue
    }
    highCritical.push({ id, severity, package: pkg })
  }

  const highCriticalIds = new Set(
    highCritical.map((a) => a.id).filter((id) => id !== 'UNKNOWN'),
  )
  const unexpected = [...highCriticalIds]
    .filter((id) => !allow.has(id))
    .sort()
  // Unknown high/critical without GHSA id always unexpected
  if (highCritical.some((a) => a.id === 'UNKNOWN')) {
    unexpected.push('UNKNOWN')
  }
  // Allowlisted GHSAs count as present only while high/critical.
  const missing = [...allow].filter((id) => !highCriticalIds.has(id)).sort()
  const allowedPresent = [...allow]
    .filter((id) => highCriticalIds.has(id))
    .sort()

  const ok = unexpected.length === 0 && missing.length === 0
  return {
    ok,
    reason: ok
      ? undefined
      : [
          unexpected.length
            ? `unexpected high/critical: ${unexpected.join(', ')}`
            : null,
          missing.length
            ? `stale/missing allowlist: ${missing.join(', ')}`
            : null,
        ]
          .filter(Boolean)
          .join('; '),
    highCritical,
    unexpected,
    missing,
    allowedPresent,
  }
}

/**
 * @param {string} [cwd]
 * @returns {{ ok: boolean, code: number, evaluation?: ReturnType<typeof evaluateHighCriticalAudit>, error?: string }}
 */
export function runHighCriticalAuditGate(cwd = process.cwd()) {
  const result = spawnSync(
    'pnpm',
    ['audit', '--audit-level', 'high', '--json'],
    {
      cwd,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      env: process.env,
      // pnpm is a .cmd shim on Windows; constant args, so the shell adds no injection surface.
      shell: process.platform === 'win32',
    },
  )

  if (result.error) {
    return {
      ok: false,
      code: 1,
      error: `pnpm audit failed to execute: ${result.error.message}`,
    }
  }

  // pnpm audit: 0 = clean, 1 = vulns found (expected). Other statuses are failures.
  const status = result.status
  if (status !== 0 && status !== 1) {
    const stderr = (result.stderr ?? '').trim().slice(0, 400)
    return {
      ok: false,
      code: 1,
      error: `pnpm audit unexpected exit status ${status ?? 'null'}${
        stderr ? `: ${stderr}` : ''
      }`,
    }
  }

  // pnpm may emit warnings on stderr; JSON is on stdout. Exit 1 with vulns is expected.
  const stdout = (result.stdout ?? '').trim()
  if (!stdout) {
    return {
      ok: false,
      code: 1,
      error: `pnpm audit produced no JSON (exit ${status ?? 'null'})${
        result.stderr ? `: ${result.stderr.trim().slice(0, 400)}` : ''
      }`,
    }
  }

  let report
  try {
    report = JSON.parse(stdout)
  } catch (err) {
    return {
      ok: false,
      code: 1,
      error: `invalid audit JSON: ${err instanceof Error ? err.message : String(err)}`,
    }
  }

  const evaluation = evaluateHighCriticalAudit(report)
  return {
    ok: evaluation.ok,
    code: evaluation.ok ? 0 : 1,
    evaluation,
    error: evaluation.ok ? undefined : evaluation.reason,
  }
}

function main() {
  const outcome = runHighCriticalAuditGate(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))
  if (!outcome.ok) {
    const evaln = outcome.evaluation
    console.error('audit:deps:high FAIL')
    if (outcome.error) console.error(outcome.error)
    if (evaln) {
      if (evaln.unexpected.length) {
        console.error(`  unexpected: ${evaln.unexpected.join(', ')}`)
      }
      if (evaln.missing.length) {
        console.error(`  missing allowlist: ${evaln.missing.join(', ')}`)
      }
      if (evaln.highCritical.length) {
        for (const a of evaln.highCritical) {
          console.error(
            `  ${a.severity} ${a.id}${a.package ? ` (${a.package})` : ''}`,
          )
        }
      }
    }
    process.exit(outcome.code)
  }

  const evaln = outcome.evaluation
  console.log('audit:deps:high PASS')
  console.log(
    `  allowed residual high/critical: ${(evaln?.allowedPresent ?? []).join(', ') || '(none)'}`,
  )
  process.exit(0)
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirect) {
  main()
}
