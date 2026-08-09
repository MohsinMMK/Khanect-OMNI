import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  ALLOWED_HIGH_CRITICAL_GHSAS,
  evaluateHighCriticalAudit,
} from './audit-dependencies.mjs'

function advisory(id, severity, moduleName = 'pkg') {
  return {
    github_advisory_id: id,
    severity,
    module_name: moduleName,
    title: `${severity} in ${moduleName}`,
  }
}

function reportFrom(list) {
  const advisories = {}
  for (let i = 0; i < list.length; i++) {
    advisories[String(i + 1)] = list[i]
  }
  return { advisories, metadata: { vulnerabilities: {} } }
}

describe('evaluateHighCriticalAudit', () => {
  it('passes when high/critical set is exactly the allowlist', () => {
    const report = reportFrom(
      ALLOWED_HIGH_CRITICAL_GHSAS.map((id, i) =>
        advisory(id, i === 0 ? 'critical' : 'high', `pkg-${i}`),
      ),
    )
    const result = evaluateHighCriticalAudit(report)
    assert.equal(result.ok, true)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [])
    assert.deepEqual(
      result.allowedPresent.slice().sort(),
      [...ALLOWED_HIGH_CRITICAL_GHSAS].map((id) => id.toUpperCase()).sort(),
    )
  })

  it('fails on unexpected high/critical GHSA', () => {
    const report = reportFrom([
      ...ALLOWED_HIGH_CRITICAL_GHSAS.map((id) => advisory(id, 'high')),
      advisory('GHSA-aaaa-bbbb-cccc', 'high', 'evil'),
    ])
    const result = evaluateHighCriticalAudit(report)
    assert.equal(result.ok, false)
    assert.ok(result.unexpected.includes('GHSA-AAAA-BBBB-CCCC'))
    assert.deepEqual(result.missing, [])
  })

  it('fails when an allowlisted GHSA is missing/stale', () => {
    const incomplete = ALLOWED_HIGH_CRITICAL_GHSAS.slice(0, 2)
    const report = reportFrom(incomplete.map((id) => advisory(id, 'high')))
    const result = evaluateHighCriticalAudit(report)
    assert.equal(result.ok, false)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [
      ALLOWED_HIGH_CRITICAL_GHSAS[2].toUpperCase(),
    ])
  })

  it('treats allowlisted GHSA reported only as moderate as stale/missing', () => {
    const moderateOnly = ALLOWED_HIGH_CRITICAL_GHSAS[0]
    const stillHigh = ALLOWED_HIGH_CRITICAL_GHSAS.slice(1)
    const report = reportFrom([
      advisory(moderateOnly, 'moderate'),
      ...stillHigh.map((id) => advisory(id, 'high')),
    ])
    const result = evaluateHighCriticalAudit(report)
    assert.equal(result.ok, false)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [moderateOnly.toUpperCase()])
    assert.ok(!result.allowedPresent.includes(moderateOnly.toUpperCase()))
  })

  it('does not fail on low/moderate advisories when allowlist is present', () => {
    const report = reportFrom([
      ...ALLOWED_HIGH_CRITICAL_GHSAS.map((id) => advisory(id, 'high')),
      advisory('GHSA-llll-oooo-wwww', 'low', 'low-pkg'),
      advisory('GHSA-mmmm-oooo-dddd', 'moderate', 'mod-pkg'),
    ])
    const result = evaluateHighCriticalAudit(report)
    assert.equal(result.ok, true)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [])
  })

  it('fails when schema lacks advisories', () => {
    const result = evaluateHighCriticalAudit({ metadata: {} })
    assert.equal(result.ok, false)
    assert.match(result.reason ?? '', /advisories/)
  })
})
