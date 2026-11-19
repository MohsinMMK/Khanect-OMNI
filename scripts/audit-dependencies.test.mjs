import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  ALLOWED_HIGH_CRITICAL_GHSAS,
  PATCHED_HIGH_CRITICAL_EXCEPTIONS,
  evaluateHighCriticalAudit,
} from './audit-dependencies.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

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
  it('release policy only excepts advisories fixed by a registered pnpm patch', () => {
    assert.deepEqual(
      ALLOWED_HIGH_CRITICAL_GHSAS,
      PATCHED_HIGH_CRITICAL_EXCEPTIONS.map((exception) => exception.ghsa),
    )
    const workspace = readFileSync(path.join(ROOT, 'pnpm-workspace.yaml'), 'utf8')
    for (const { ghsa, dependency, patch } of PATCHED_HIGH_CRITICAL_EXCEPTIONS) {
      assert.match(ghsa, /^GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/)
      assert.match(
        workspace,
        new RegExp(`^  ${dependency.replace(/[.@]/g, '\\$&')}: ${patch.replace(/[.@/]/g, '\\$&')}\\r?$`, 'm'),
        `${ghsa}: ${dependency} must be patched by ${patch} in pnpm-workspace.yaml patchedDependencies`,
      )
      assert.ok(readFileSync(path.join(ROOT, patch), 'utf8').includes(ghsa), `${patch} must reference ${ghsa}`)
    }
    // Exceptions are exact: once upstream ships a fix, the stale entry fails the gate.
    assert.equal(evaluateHighCriticalAudit(reportFrom([])).ok, ALLOWED_HIGH_CRITICAL_GHSAS.length === 0)
    for (const severity of ['high', 'critical']) {
      assert.equal(evaluateHighCriticalAudit(reportFrom([advisory('GHSA-abcd-abcd-abcd', severity)])).ok, false)
    }
  })

  it('patched decode-uri-component keeps 0.2.2 output and decodes hostile input in linear time', () => {
    const fromApp = createRequire(path.join(ROOT, 'apps/mobile-patient/package.json'))
    const fromRouter = createRequire(fromApp.resolve('expo-router/package.json'))
    const fromQueryString = createRequire(fromRouter.resolve('query-string'))
    const decode = fromQueryString('decode-uri-component')

    const expected = new Map([
      ['test', 'test'],
      ['a+b', 'a b'],
      ['st%C3%A5le', 'ståle'],
      ['%', '%'],
      ['%C2', '�'],
      ['%C2%B5', 'µ'],
      ['%E0%A4%A', '%E0%A4%A'],
      ['%FE%FF', '��'],
      ['%FF%FE', '��'],
      ['%%7Bfoo%7D%%7Bbar%7D%', '%{foo}%{bar}%'],
      ['%7B%ab%%7C%de%%7D', '{%ab%|%de%}'],
      ['%f0%9f%98%80bad%e0%a4', '😀bad%e0%a4'],
    ])
    for (const [input, output] of expected) {
      assert.equal(decode(input), output, JSON.stringify(input))
    }
    assert.throws(() => decode(1), TypeError)

    // Unpatched 0.2.2 overflows the stack on this input; the backport is a single linear pass.
    const hostile = '%C0'.repeat(20000) + 'x' + '%ab%'.repeat(20000)
    const started = performance.now()
    decode(hostile)
    assert.ok(performance.now() - started < 5000, 'hostile input must decode in linear time')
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
