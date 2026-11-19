import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  ALLOWED_HIGH_CRITICAL_GHSAS,
  evaluateHighCriticalAudit,
} from './audit-dependencies.mjs'

// Fixtures exercise explicit exception semantics independently of release policy.
const FIXTURE_ALLOWLIST = ['GHSA-abcd-abcd-abcd', 'GHSA-bcde-bcde-bcde', 'GHSA-cdef-cdef-cdef']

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
  it('release policy has no exceptions and rejects every high/critical advisory', () => {
    assert.deepEqual(ALLOWED_HIGH_CRITICAL_GHSAS, [])
    assert.equal(evaluateHighCriticalAudit(reportFrom([])).ok, true)
    for (const severity of ['high', 'critical']) {
      assert.equal(evaluateHighCriticalAudit(reportFrom([advisory('GHSA-abcd-abcd-abcd', severity)])).ok, false)
    }
  })

  it('passes when high/critical set is exactly the allowlist', () => {
    const report = reportFrom(
      FIXTURE_ALLOWLIST.map((id, i) =>
        advisory(id, i === 0 ? 'critical' : 'high', `pkg-${i}`),
      ),
    )
    const result = evaluateHighCriticalAudit(report, FIXTURE_ALLOWLIST)
    assert.equal(result.ok, true)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [])
    assert.deepEqual(
      result.allowedPresent.slice().sort(),
      [...FIXTURE_ALLOWLIST].map((id) => id.toUpperCase()).sort(),
    )
  })

  it('fails on unexpected high/critical GHSA', () => {
    const report = reportFrom([
      ...FIXTURE_ALLOWLIST.map((id) => advisory(id, 'high')),
      advisory('GHSA-aaaa-bbbb-cccc', 'high', 'evil'),
    ])
    const result = evaluateHighCriticalAudit(report, FIXTURE_ALLOWLIST)
    assert.equal(result.ok, false)
    assert.ok(result.unexpected.includes('GHSA-AAAA-BBBB-CCCC'))
    assert.deepEqual(result.missing, [])
  })

  it('fails when an allowlisted GHSA is missing/stale', () => {
    const incomplete = FIXTURE_ALLOWLIST.slice(0, 2)
    const report = reportFrom(incomplete.map((id) => advisory(id, 'high')))
    const result = evaluateHighCriticalAudit(report, FIXTURE_ALLOWLIST)
    assert.equal(result.ok, false)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [
      FIXTURE_ALLOWLIST[2].toUpperCase(),
    ])
  })

  it('treats allowlisted GHSA reported only as moderate as stale/missing', () => {
    const moderateOnly = FIXTURE_ALLOWLIST[0]
    const stillHigh = FIXTURE_ALLOWLIST.slice(1)
    const report = reportFrom([
      advisory(moderateOnly, 'moderate'),
      ...stillHigh.map((id) => advisory(id, 'high')),
    ])
    const result = evaluateHighCriticalAudit(report, FIXTURE_ALLOWLIST)
    assert.equal(result.ok, false)
    assert.deepEqual(result.unexpected, [])
    assert.deepEqual(result.missing, [moderateOnly.toUpperCase()])
    assert.ok(!result.allowedPresent.includes(moderateOnly.toUpperCase()))
  })

  it('does not fail on low/moderate advisories when allowlist is present', () => {
    const report = reportFrom([
      ...FIXTURE_ALLOWLIST.map((id) => advisory(id, 'high')),
      advisory('GHSA-llll-oooo-wwww', 'low', 'low-pkg'),
      advisory('GHSA-mmmm-oooo-dddd', 'moderate', 'mod-pkg'),
    ])
    const result = evaluateHighCriticalAudit(report, FIXTURE_ALLOWLIST)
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
