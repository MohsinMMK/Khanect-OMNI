#!/usr/bin/env node
/**
 * Audit Supabase migrations for bare auth.uid() in RLS policies.
 * Official guidance: prefer (select auth.uid()) for initPlan caching.
 */

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const MIGRATIONS = path.join(ROOT, 'supabase/migrations')

const files = fs.readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()
const findings = []

for (const file of files) {
  const text = fs.readFileSync(path.join(MIGRATIONS, file), 'utf8')
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!/auth\.uid\(\)/.test(line)) continue
    if (/\(select\s+auth\.uid\(\)\)/i.test(line)) continue
    if (/get_my_tenant_id|current_setting/i.test(line)) continue
    findings.push({ file, line: i + 1, text: line.trim() })
  }
}

if (findings.length === 0) {
  console.log('RLS audit: no bare auth.uid() policies found in migrations.')
  process.exit(0)
}

console.log(`RLS audit: ${findings.length} bare auth.uid() occurrence(s):`)
for (const f of findings.slice(0, 40)) {
  console.log(`  ${f.file}:${f.line}  ${f.text}`)
}
if (findings.length > 40) {
  console.log(`  ... and ${findings.length - 40} more`)
}
process.exit(0)